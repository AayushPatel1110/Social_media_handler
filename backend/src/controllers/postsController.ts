import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.js'
import { Post, SocialAccount, Schedule } from '../models/index.js'
import { isDbConnected } from '../config/database.js'
import { memoryStore } from '../config/memoryStore.js'
import { linkedinService } from '../services/linkedin/LinkedInService.js'
import { executePublishJob, cancelScheduledJob } from '../workers/publisherQueue.js'
import crypto from 'crypto'

export const postsController = {
  /**
   * List posts with filtering and search
   */
  async getPosts(req: AuthenticatedRequest, res: Response) {
    try {
      const { status, approvalStatus, topic, search } = req.query
      let posts: any[] = []

      if (isDbConnected()) {
        try {
          const filter: any = { workspaceId: req.workspaceId }
          if (status && status !== 'all') filter.status = status
          if (approvalStatus && approvalStatus !== 'all') filter.approvalStatus = approvalStatus
          if (topic && topic !== 'all') filter.topic = topic
          if (search) {
            filter.$or = [
              { content: { $regex: String(search), $options: 'i' } },
              { tags: { $in: [new RegExp(String(search), 'i')] } },
            ]
          }
          posts = await Post.find(filter).sort({ scheduledAt: -1, createdAt: -1 })
          return res.json(posts)
        } catch (e) {}
      }

      // Memory store fallback
      posts = Array.from(memoryStore.posts.values()).filter((p) => {
        if (p.workspaceId !== req.workspaceId) return false
        if (status && status !== 'all' && p.status !== status) return false
        if (approvalStatus && approvalStatus !== 'all' && p.approvalStatus !== approvalStatus) return false
        if (topic && topic !== 'all' && p.topic !== topic) return false
        if (search) {
          const matchContent = p.content.toLowerCase().includes(String(search).toLowerCase())
          const matchTags = p.tags?.some((t: string) => t.toLowerCase().includes(String(search).toLowerCase()))
          if (!matchContent && !matchTags) return false
        }
        return true
      })

      res.json(posts)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Create a new post
   */
  async createPost(req: AuthenticatedRequest, res: Response) {
    try {
      const { content, format, tags, topic, scheduledAt, status, approvalStatus, mediaUrl, mediaUrls } = req.body
      const resolvedMediaUrls: string[] = Array.isArray(mediaUrls)
        ? mediaUrls
        : mediaUrl
        ? [mediaUrl]
        : []

      const firstLine = content.split('\n')[0] || ''
      const hookScore = Math.min(10, Math.max(5, firstLine.length > 20 && firstLine.length < 150 ? 9.2 : 7.0))
      const postId = 'p-' + Date.now()
      const idempotencyKey = crypto.randomUUID()

      let linkedinPostUrn: string | undefined = undefined
      let publishedAt: Date | undefined = undefined

      // If user is publishing directly to LinkedIn
      if (status === 'published') {
        let socialAccount: any = null
        if (isDbConnected()) {
          try {
            socialAccount = await SocialAccount.findOne({
              workspaceId: req.workspaceId,
              status: 'connected',
            })
          } catch (e) {}
        }
        if (!socialAccount && memoryStore.accounts.has(req.workspaceId!)) {
          socialAccount = memoryStore.accounts.get(req.workspaceId!)
        }
        if (!socialAccount && memoryStore.accounts.size > 0) {
          socialAccount = memoryStore.accounts.values().next().value
        }

        if (!socialAccount) {
          return res.status(400).json({
            error: 'No active LinkedIn account connected. Please connect your LinkedIn account first in the LinkedIn Account tab.',
          })
        }

        if (!socialAccount.accessToken || socialAccount.accessToken.startsWith('manual_token_')) {
          return res.status(400).json({
            error:
              'Your connected profile does not have a live LinkedIn OAuth access token. Please authenticate via "Method 1: Official LinkedIn OAuth 2.0" (or provide a valid access token in Method 2) so the official API can publish to your feed.',
          })
        }

        console.log(`[createPost] Publishing post directly to LinkedIn for ${socialAccount.name} (${socialAccount.accountUrn})...`)
        const publishResult = await linkedinService.publishPost({
          accessToken: socialAccount.accessToken,
          authorUrn: socialAccount.accountUrn,
          text: content,
          idempotencyKey,
          mediaUrls: resolvedMediaUrls,
        })

        if (!publishResult.success) {
          console.error('[createPost] LinkedIn publish error:', publishResult.error)
          return res.status(400).json({
            error: `LinkedIn API error: ${publishResult.error}`,
          })
        }

        linkedinPostUrn = publishResult.postId
        publishedAt = publishResult.publishedAt || new Date()
      }

      const postData: any = {
        _id: postId,
        id: postId,
        workspaceId: req.workspaceId,
        content,
        format: format || 'text_only',
        mediaUrls: resolvedMediaUrls,
        tags: tags || [],
        topic: topic || 'AI and LLMs',
        hookScore,
        status: status || 'draft',
        approvalStatus: approvalStatus || (status === 'draft' ? 'pending' : 'approved'),
        scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
        publishedAt,
        linkedinPostUrn,
        idempotencyKey,
        aiGenerated: false,
        createdAt: new Date(),
        metrics: status === 'published' ? {
          impressions: 1,
          reactions: 0,
          comments: 0,
          reposts: 0,
          clicks: 0,
          engagementRate: 0,
        } : undefined,
      }

      if (isDbConnected()) {
        try {
          const created = await Post.create(postData)
          return res.status(201).json(created)
        } catch (e) {}
      }

      memoryStore.posts.set(postId, postData)
      res.status(201).json(postData)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Update an existing post
   */
  async updatePost(req: AuthenticatedRequest, res: Response) {
    try {
      const id = String(req.params.id)
      const { content, format, tags, topic, scheduledAt } = req.body

      if (isDbConnected()) {
        try {
          const post = await Post.findOne({ _id: id, workspaceId: req.workspaceId })
          if (post) {
            if (content !== undefined) post.content = content
            if (format !== undefined) post.format = format
            if (tags !== undefined) post.tags = tags
            if (topic !== undefined) post.topic = topic
            if (scheduledAt !== undefined) post.scheduledAt = new Date(scheduledAt)
            await post.save()
            return res.json(post)
          }
        } catch (e) {}
      }

      if (memoryStore.posts.has(id)) {
        const post = memoryStore.posts.get(id)
        if (content !== undefined) post.content = content
        if (format !== undefined) post.format = format
        if (tags !== undefined) post.tags = tags
        if (topic !== undefined) post.topic = topic
        if (scheduledAt !== undefined) post.scheduledAt = new Date(scheduledAt)
        memoryStore.posts.set(id, post)
        return res.json(post)
      }

      res.status(404).json({ error: 'Post not found' })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Immediate publishing to LinkedIn
   */
  async publishNow(req: AuthenticatedRequest, res: Response) {
    try {
      const id = String(req.params.id)

      let post: any = null
      if (isDbConnected()) {
        try {
          post = await Post.findOne({ _id: id, workspaceId: req.workspaceId })
        } catch (e) {}
      }
      if (!post && memoryStore.posts.has(id)) {
        post = memoryStore.posts.get(id)
      }

      if (!post) return res.status(404).json({ error: 'Post not found' })

      let socialAccount: any = null
      if (isDbConnected()) {
        try {
          socialAccount = await SocialAccount.findOne({
            workspaceId: req.workspaceId,
            status: 'connected',
          })
        } catch (e) {}
      }
      if (!socialAccount && memoryStore.accounts.has(req.workspaceId!)) {
        socialAccount = memoryStore.accounts.get(req.workspaceId!)
      }
      if (!socialAccount && memoryStore.accounts.size > 0) {
        socialAccount = memoryStore.accounts.values().next().value
      }

      if (!socialAccount) {
        return res.status(400).json({
          error: 'No active LinkedIn account connected. Please connect your LinkedIn account first in the LinkedIn Account tab.',
        })
      }

      // Check if access token is a live token
      if (!socialAccount.accessToken || socialAccount.accessToken.startsWith('manual_token_')) {
        return res.status(400).json({
          error:
            'Your connected profile does not have a live LinkedIn OAuth access token. Please authenticate via "Method 1: Official LinkedIn OAuth 2.0" (or provide a valid access token in Method 2) so the official API can publish to your live feed.',
        })
      }

      console.log(`[publishNow] Publishing post ${id} to live LinkedIn for ${socialAccount.name} (${socialAccount.accountUrn})...`)

      const publishResult = await linkedinService.publishPost({
        accessToken: socialAccount.accessToken,
        authorUrn: socialAccount.accountUrn,
        text: post.content,
        idempotencyKey: post.idempotencyKey || crypto.randomUUID(),
        mediaUrls: post.mediaUrls,
      })

      if (!publishResult.success) {
        console.error('[publishNow] LinkedIn publish rejected:', publishResult.error)
        return res.status(400).json({
          error: `LinkedIn API error: ${publishResult.error}. Make sure your app has the "w_member_social" scope.`,
        })
      }

      post.status = 'published'
      post.approvalStatus = 'approved'
      post.publishedAt = publishResult.publishedAt || new Date()
      post.linkedinPostUrn = publishResult.postId
      post.metrics = {
        impressions: 1,
        reactions: 0,
        comments: 0,
        reposts: 0,
        clicks: 0,
        engagementRate: 0,
      }

      if (isDbConnected() && typeof post.save === 'function') {
        try {
          await post.save()
        } catch (e) {}
      } else {
        memoryStore.posts.set(id, post)
      }

      res.json({
        success: true,
        message: 'Successfully published to your live LinkedIn feed!',
        post,
        postUrn: publishResult.postId,
      })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Delete post
   */
  async deletePost(req: AuthenticatedRequest, res: Response) {
    try {
      const id = String(req.params.id)
      if (isDbConnected()) {
        try {
          await Post.findOneAndDelete({ _id: id, workspaceId: req.workspaceId })
        } catch (e) {}
      }
      memoryStore.posts.delete(id)
      res.json({ success: true, message: 'Post deleted successfully' })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },
}
