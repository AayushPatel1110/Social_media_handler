import mongoose, { Schema, Document } from 'mongoose'

export interface INicheDistribution {
  niche: 'AI and LLMs' | 'Full Stack Development' | 'Cybersecurity' | 'General Tech'
  targetCount: number
  generatedCount: number
  approvedCount: number
}

export interface IContentStrategy extends Document {
  workspaceId: mongoose.Types.ObjectId
  weekStartDate: Date
  weeklyNiches: INicheDistribution[]
  toneOfVoice: string
  preferredTimezone: string
  postingWindow: {
    startHour: number
    endHour: number
  }
  rationale: string
  status: 'active' | 'completed' | 'archived'
  createdAt: Date
  updatedAt: Date
}

const ContentStrategySchema = new Schema<IContentStrategy>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    weekStartDate: { type: Date, required: true, index: true },
    weeklyNiches: [
      {
        niche: {
          type: String,
          enum: ['AI and LLMs', 'Full Stack Development', 'Cybersecurity', 'General Tech'],
          required: true,
        },
        targetCount: { type: Number, required: true },
        generatedCount: { type: Number, default: 0 },
        approvedCount: { type: Number, default: 0 },
      },
    ],
    toneOfVoice: { type: String, default: 'Engineering practitioner, analytical and practical' },
    preferredTimezone: { type: String, default: 'Asia/Kolkata' },
    postingWindow: {
      startHour: { type: Number, default: 9 },
      endHour: { type: Number, default: 11 },
    },
    rationale: { type: String },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
  },
  { timestamps: true }
)

export const ContentStrategy = mongoose.model<IContentStrategy>('ContentStrategy', ContentStrategySchema)
