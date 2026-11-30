import type { Request, Response, NextFunction } from 'express'
import mongoose from 'mongoose'
import { User, Workspace, AutomationSetting, SocialAccount } from '../models/index.js'
import { isDbConnected } from '../config/database.js'
import { memoryStore } from '../config/memoryStore.js'

export interface AuthenticatedRequest extends Request {
  userId?: string
  workspaceId?: string
  user?: any
}

// Fixed deterministic ObjectIds for offline development so user sessions & data persist across restarts
const fallbackWorkspaceId = new mongoose.Types.ObjectId('674b00000000000000000001')
const fallbackUserId = new mongoose.Types.ObjectId('674b00000000000000000002')

export async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (isDbConnected()) {
      let user = await User.findOne({ clerkId: 'default-personal-user' })
      if (!user) {
        user = await User.create({
          clerkId: 'default-personal-user',
          name: 'My Workspace',
          email: 'creator@linkedin.handler',
          role: 'owner',
        })
      }

      let workspace = await Workspace.findOne({ ownerId: user._id })
      if (!workspace) {
        workspace = await Workspace.create({
          name: 'My LinkedIn Growth Workspace',
          slug: 'linkedin-growth',
          ownerId: user._id,
          members: [{ userId: user._id, role: 'owner' }],
          plan: 'pro',
        })
        user.currentWorkspaceId = workspace._id
        await user.save()

        await AutomationSetting.create({
          workspaceId: workspace._id,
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
        })
      }

      req.userId = user._id.toString()
      req.workspaceId = workspace._id.toString()
      req.user = user
    } else {
      req.userId = fallbackUserId.toString()
      req.workspaceId = fallbackWorkspaceId.toString()
      req.user = {
        _id: fallbackUserId,
        name: 'LinkedIn Creator',
        email: 'creator@linkedin.handler',
        role: 'owner',
      }
    }

    next()
  } catch (error) {
    console.error('[Auth Middleware Error]:', error)
    next(error)
  }
}
