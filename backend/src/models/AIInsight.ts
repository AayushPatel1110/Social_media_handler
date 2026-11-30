import mongoose, { Schema, Document } from 'mongoose'

export interface IAIInsight extends Document {
  workspaceId: mongoose.Types.ObjectId
  category: 'hook' | 'format' | 'timing' | 'topic' | 'cadence'
  title: string
  finding: string
  recommendation: string
  impactMetric: string // e.g. "+280% Reach"
  confidenceScore: number // 0 to 100
  samplePostIds: mongoose.Types.ObjectId[]
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const AIInsightSchema = new Schema<IAIInsight>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    category: {
      type: String,
      enum: ['hook', 'format', 'timing', 'topic', 'cadence'],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    finding: { type: String, required: true },
    recommendation: { type: String, required: true },
    impactMetric: { type: String, required: true },
    confidenceScore: { type: Number, default: 85, min: 0, max: 100 },
    samplePostIds: [{ type: Schema.Types.ObjectId, ref: 'Post' }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const AIInsight = mongoose.model<IAIInsight>('AIInsight', AIInsightSchema)
