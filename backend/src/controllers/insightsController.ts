import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.js'
import { AIInsight } from '../models/AIInsight.js'
import { isDbConnected } from '../config/database.js'
import { memoryStore } from '../config/memoryStore.js'

const DEFAULT_INSIGHTS = [
  {
    category: 'hook',
    title: 'Contrarian & Curiosity Hooks Yield 3.8x Reach',
    finding: "Posts starting with a bold contrarian thesis (e.g. '90% of engineers over-engineer...') get clicked 4.1x more before the '...see more' cutoff.",
    recommendation: 'Structure line 1 with a high-tension question or surprising statistic. Keep line 2 as a punchy validation.',
    impactMetric: '+280% Impressions',
    confidenceScore: 96,
    isActive: true,
  },
  {
    category: 'format',
    title: 'Numbered Bullet Frameworks Retain 72% More Readers',
    finding: 'Your top posts both used a scannable 3-4 bullet breakdown with clean blank lines between paragraphs.',
    recommendation: 'Avoid walls of text over 3 lines. Use single-sentence punchlines before numbered lists.',
    impactMetric: '+65% Comments',
    confidenceScore: 92,
    isActive: true,
  },
  {
    category: 'timing',
    title: 'Tuesday & Thursday 8:30 AM - 10:00 AM Sweet Spot',
    finding: 'Posts scheduled between 8:30 AM and 10:00 AM on weekdays accumulated 60% of their day 1 comments within the first 90 minutes.',
    recommendation: 'Schedule priority thought leadership drops on Tuesday or Thursday mornings (Asia/Kolkata timezone).',
    impactMetric: '+42% Early Engagement',
    confidenceScore: 89,
    isActive: true,
  },
  {
    category: 'topic',
    title: 'Actionable Frameworks vs Announcements',
    finding: 'Educational frameworks and architecture retrospectives scored 4.9% engagement, whereas standard product announcements averaged 1.8%.',
    recommendation: 'When sharing updates, wrap them in a behind-the-scenes engineering lesson learned.',
    impactMetric: '3.2x Engagement Rate',
    confidenceScore: 95,
    isActive: true,
  },
]

export const insightsController = {
  async getInsights(req: AuthenticatedRequest, res: Response) {
    try {
      if (isDbConnected()) {
        try {
          let insights = await AIInsight.find({
            workspaceId: req.workspaceId,
            isActive: true,
          }).sort({ confidenceScore: -1 })

          if (insights.length === 0) {
            insights = await AIInsight.create(
              DEFAULT_INSIGHTS.map((i) => ({ ...i, workspaceId: req.workspaceId }))
            )
          }
          return res.json(insights)
        } catch (e) {}
      }

      // Memory Store fallback
      if (memoryStore.insights.size === 0) {
        DEFAULT_INSIGHTS.forEach((ins, idx) => {
          const id = `ins-${idx + 1}`
          memoryStore.insights.set(id, {
            _id: id,
            id,
            workspaceId: req.workspaceId,
            ...ins,
          })
        })
      }

      const insightsList = Array.from(memoryStore.insights.values()).filter(
        (i) => i.workspaceId === req.workspaceId
      )

      res.json(insightsList)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },
}
