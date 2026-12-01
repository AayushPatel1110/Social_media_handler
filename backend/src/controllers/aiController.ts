import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.js'
import { aiService } from '../services/ai/AIService.js'

export const aiController = {
  async improveHook(req: AuthenticatedRequest, res: Response) {
    try {
      const { draft, style } = req.body
      if (!draft) return res.status(400).json({ error: 'Missing draft content' })

      const suggestions = await aiService.improveHook(draft, style || 'contrarian')
      res.json({ suggestions })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  async polishDraft(req: AuthenticatedRequest, res: Response) {
    try {
      const { draft } = req.body
      if (!draft) return res.status(400).json({ error: 'Missing draft content' })

      const lines = draft.split('\n').filter((l: string) => l.trim().length > 0)
      const polished = [
        lines[0],
        '',
        lines[1] ? lines[1] : "Here's the technical breakdown of what actually works in production:",
        '',
        ...lines.slice(2).map((l: string) => (l.startsWith('1.') || l.startsWith('•') || l.startsWith('-') ? l : `• ${l}`)),
        '',
        'Agree or disagree? Share your perspective below 👇',
        '',
        '#engineering #systemdesign #softwaredevelopment #techleadership',
      ].join('\n')

      res.json({ polished })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },
}
