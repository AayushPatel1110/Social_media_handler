import mongoose, { Schema, Document } from 'mongoose'

export interface IAutomationSetting extends Document {
  workspaceId: mongoose.Types.ObjectId
  autopilotEnabled: boolean
  frequencyPerWeek: number // 7
  preferredTimezone: string // Asia/Kolkata
  defaultPostingTime: string // e.g. "09:30"
  strictApprovalRequired: boolean // Only approved posts enter queue
  aiProvider: 'gemini' | 'groq' | 'openrouter'
  activeNiches: Array<{
    name: 'AI and LLMs' | 'Full Stack Development' | 'Cybersecurity' | 'General Tech'
    weeklyQuota: number
    enabled: boolean
  }>
  autoGenerateWeeklyDay: number // 0 = Sunday, 1 = Monday
  updatedAt: Date
  createdAt: Date
}

const AutomationSettingSchema = new Schema<IAutomationSetting>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, unique: true, index: true },
    autopilotEnabled: { type: Boolean, default: true },
    frequencyPerWeek: { type: Number, default: 7 },
    preferredTimezone: { type: String, default: 'Asia/Kolkata' },
    defaultPostingTime: { type: String, default: '09:30' },
    strictApprovalRequired: { type: Boolean, default: true },
    aiProvider: { type: String, enum: ['gemini', 'groq', 'openrouter'], default: 'gemini' },
    activeNiches: [
      {
        name: {
          type: String,
          enum: ['AI and LLMs', 'Full Stack Development', 'Cybersecurity', 'General Tech'],
          required: true,
        },
        weeklyQuota: { type: Number, required: true },
        enabled: { type: Boolean, default: true },
      },
    ],
    autoGenerateWeeklyDay: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export const AutomationSetting = mongoose.model<IAutomationSetting>('AutomationSetting', AutomationSettingSchema)
