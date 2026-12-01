import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.js'
import { AutomationSetting } from '../models/AutomationSetting.js'
import { isDbConnected } from '../config/database.js'
import { memoryStore } from '../config/memoryStore.js'
import { aiService } from '../services/ai/AIService.js'

const DEFAULT_SETTINGS = {
  autopilotEnabled: true,
  frequencyPerWeek: 7,
  preferredTimezone: 'Asia/Kolkata',
  defaultPostingTime: '09:30',
  strictApprovalRequired: true,
  aiProvider: 'gemini',
  activeNiches: [
    { name: 'AI and LLMs', weeklyQuota: 3, enabled: true },
    { name: 'Full Stack Development', weeklyQuota: 2, enabled: true },
    { name: 'Cybersecurity', weeklyQuota: 2, enabled: true },
  ],
}

export const automationController = {
  async getSettings(req: AuthenticatedRequest, res: Response) {
    try {
      if (isDbConnected()) {
        try {
          let settings = await AutomationSetting.findOne({ workspaceId: req.workspaceId })
          if (!settings) {
            settings = await AutomationSetting.create({
              workspaceId: req.workspaceId,
              ...DEFAULT_SETTINGS,
            })
          }
          return res.json(settings)
        } catch (e) {}
      }

      // Memory Store fallback
      if (!memoryStore.settings.has(req.workspaceId!)) {
        memoryStore.settings.set(req.workspaceId!, {
          _id: 'set-' + Date.now(),
          workspaceId: req.workspaceId,
          ...DEFAULT_SETTINGS,
        })
      }

      res.json(memoryStore.settings.get(req.workspaceId!))
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  async updateSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const {
        autopilotEnabled,
        frequencyPerWeek,
        preferredTimezone,
        defaultPostingTime,
        strictApprovalRequired,
        aiProvider,
        activeNiches,
      } = req.body

      const updates: any = {
        ...(autopilotEnabled !== undefined && { autopilotEnabled }),
        ...(frequencyPerWeek !== undefined && { frequencyPerWeek }),
        ...(preferredTimezone !== undefined && { preferredTimezone }),
        ...(defaultPostingTime !== undefined && { defaultPostingTime }),
        ...(strictApprovalRequired !== undefined && { strictApprovalRequired }),
        ...(aiProvider !== undefined && { aiProvider }),
        ...(activeNiches !== undefined && { activeNiches }),
      }

      if (aiProvider === 'gemini' || aiProvider === 'groq' || aiProvider === 'openrouter') {
        aiService.setProvider(aiProvider)
      }

      if (isDbConnected()) {
        try {
          const settings = await AutomationSetting.findOneAndUpdate(
            { workspaceId: req.workspaceId },
            updates,
            { new: true, upsert: true }
          )
          return res.json({ success: true, settings })
        } catch (e) {}
      }

      // Memory Store fallback
      const current = memoryStore.settings.get(req.workspaceId!) || {
        _id: 'set-' + Date.now(),
        workspaceId: req.workspaceId,
        ...DEFAULT_SETTINGS,
      }
      const updated = { ...current, ...updates }
      memoryStore.settings.set(req.workspaceId!, updated)

      res.json({ success: true, settings: updated })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },
}
