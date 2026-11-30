import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.js'
import { Post, ContentStrategy, Schedule, SocialAccount, AIInsight } from '../models/index.js'
import { aiService } from '../services/ai/AIService.js'
import { isDbConnected } from '../config/database.js'
import { memoryStore } from '../config/memoryStore.js'
import { schedulePostJob, cancelScheduledJob } from '../workers/publisherQueue.js'
import { startOfWeek, addDays, parseISO, format } from 'date-fns'
import crypto from 'crypto'

export const plannerController = {
  /**
   * Generates a new 7-day weekly plan with 3 AI, 2 Fullstack, 2 Cybersecurity posts
   */
  async generateWeeklyPlan(req: AuthenticatedRequest, res: Response) {
    try {
      const workspaceId = req.workspaceId
      const weekStartDate = startOfWeek(new Date(), { weekStartsOn: 1 })

      let historicalNotes: string[] = []
      if (isDbConnected()) {
        try {
          const insights = await AIInsight.find({ workspaceId, isActive: true }).limit(5)
          historicalNotes = insights.map((i) => `${i.title}: ${i.finding}`)
        } catch (e) {}
      }

      const plan = await aiService.generateWeeklyPlan({
        startDate: weekStartDate,
        historicalInsights: historicalNotes,
      })

      const createdPosts = []
      for (const item of plan.posts) {
        const scheduledDateTime = parseISO(`${item.dateStr}T09:30:00+05:30`)
        const postId = 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)

        const postData: any = {
          _id: postId,
          id: postId,
          workspaceId,
          content: item.content,
          format: item.format,
          tags: item.tags,
          topic: item.topic,
          hookScore: item.hookScore,
          readabilityScore: 88,
          sentiment: 'educational',
          aiGenerated: true,
          aiPromptContext: item.rationale,
          status: 'review_pending',
          approvalStatus: 'pending',
          scheduledAt: scheduledDateTime,
          idempotencyKey: crypto.randomUUID(),
          createdAt: new Date(),
        }

        if (isDbConnected()) {
          try {
            const created = await Post.create(postData)
            createdPosts.push(created)
            continue
          } catch (e) {}
        }

        memoryStore.posts.set(postId, postData)
        createdPosts.push(postData)
      }

      res.json({
        success: true,
        message: 'Generated 7-day content plan. Awaiting your weekly review and approval.',
        plan: {
          theme: plan.theme,
          posts: createdPosts,
        },
      })
    } catch (err: any) {
      console.error('[Planner generateWeeklyPlan error]:', err)
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Retrieves current week's plan and review status
   */
  async getCurrentWeek(req: AuthenticatedRequest, res: Response) {
    try {
      const workspaceId = req.workspaceId
      const weekStartDate = startOfWeek(new Date(), { weekStartsOn: 1 })
      const weekEndDate = addDays(weekStartDate, 7)

      let posts: any[] = []

      if (isDbConnected()) {
        try {
          posts = await Post.find({
            workspaceId,
            $or: [
              { scheduledAt: { $gte: weekStartDate, $lte: weekEndDate } },
              { status: 'review_pending' },
            ],
          }).sort({ scheduledAt: 1 })
        } catch (e) {}
      }

      if (posts.length === 0 && memoryStore.posts.size > 0) {
        posts = Array.from(memoryStore.posts.values()).filter(
          (p) => p.workspaceId === workspaceId
        )
      }

      // If no posts exist yet, automatically generate the initial 7-day batch
      if (posts.length === 0) {
        const plan = await aiService.generateWeeklyPlan({ startDate: weekStartDate })

        for (const item of plan.posts) {
          const scheduledDateTime = parseISO(`${item.dateStr}T09:30:00+05:30`)
          const postId = 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)

          const postData: any = {
            _id: postId,
            id: postId,
            workspaceId,
            content: item.content,
            format: item.format,
            tags: item.tags,
            topic: item.topic,
            hookScore: item.hookScore,
            readabilityScore: 88,
            sentiment: 'educational',
            aiGenerated: true,
            aiPromptContext: item.rationale,
            status: 'review_pending',
            approvalStatus: 'pending',
            scheduledAt: scheduledDateTime,
            idempotencyKey: crypto.randomUUID(),
            createdAt: new Date(),
          }

          if (isDbConnected()) {
            try {
              const created = await Post.create(postData)
              posts.push(created)
              continue
            } catch (e) {}
          }

          memoryStore.posts.set(postId, postData)
          posts.push(postData)
        }
      }

      const pendingCount = posts.filter((p) => p.approvalStatus === 'pending').length
      const approvedCount = posts.filter((p) => p.approvalStatus === 'approved').length
      const rejectedCount = posts.filter((p) => p.approvalStatus === 'rejected').length

      res.json({
        weekStartDate,
        posts,
        stats: {
          total: posts.length,
          pendingCount,
          approvedCount,
          rejectedCount,
          allApproved: pendingCount === 0 && posts.length > 0,
        },
      })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * One-Click Approval for the entire weekly batch:
   * Only approved posts enter the publishing queue!
   */
  async approveAllWeekly(req: AuthenticatedRequest, res: Response) {
    try {
      const workspaceId = req.workspaceId
      let postsToApprove: any[] = []

      if (isDbConnected()) {
        try {
          postsToApprove = await Post.find({ workspaceId, approvalStatus: 'pending' })
          for (const post of postsToApprove) {
            post.approvalStatus = 'approved'
            post.status = 'scheduled'
            post.approvedAt = new Date()
            await post.save()
          }
        } catch (e) {}
      }

      // Memory store sync
      Array.from(memoryStore.posts.values()).forEach((p) => {
        if (p.workspaceId === workspaceId && p.approvalStatus === 'pending') {
          p.approvalStatus = 'approved'
          p.status = 'scheduled'
          p.approvedAt = new Date()
          memoryStore.posts.set(p._id || p.id, p)
          postsToApprove.push(p)
        }
      })

      res.json({
        success: true,
        message: `Successfully approved all weekly posts. They are now queued for publishing!`,
        approvedCount: postsToApprove.length,
      })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Approves a single post
   */
  async approvePost(req: AuthenticatedRequest, res: Response) {
    try {
      const id = String(req.params.id)
      let post: any = null

      if (isDbConnected()) {
        try {
          post = await Post.findOne({ _id: id, workspaceId: req.workspaceId })
          if (post) {
            post.approvalStatus = 'approved'
            post.status = 'scheduled'
            post.approvedAt = new Date()
            await post.save()
            return res.json({ success: true, post })
          }
        } catch (e) {}
      }

      if (memoryStore.posts.has(id)) {
        post = memoryStore.posts.get(id)
        post.approvalStatus = 'approved'
        post.status = 'scheduled'
        post.approvedAt = new Date()
        memoryStore.posts.set(id, post)
        return res.json({ success: true, post })
      }

      res.status(404).json({ error: 'Post not found' })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Rejects a post with a reason
   */
  async rejectPost(req: AuthenticatedRequest, res: Response) {
    try {
      const id = String(req.params.id)
      const { reason } = req.body
      let post: any = null

      if (isDbConnected()) {
        try {
          post = await Post.findOne({ _id: id, workspaceId: req.workspaceId })
          if (post) {
            post.approvalStatus = 'rejected'
            post.status = 'rejected'
            post.rejectionReason = reason || 'Declined during weekly review'
            await post.save()
            return res.json({ success: true, post })
          }
        } catch (e) {}
      }

      if (memoryStore.posts.has(id)) {
        post = memoryStore.posts.get(id)
        post.approvalStatus = 'rejected'
        post.status = 'rejected'
        post.rejectionReason = reason || 'Declined during weekly review'
        memoryStore.posts.set(id, post)
        return res.json({ success: true, post })
      }

      res.status(404).json({ error: 'Post not found' })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },
}
