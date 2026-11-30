import mongoose, { Schema, Document } from 'mongoose'

export interface IAnalyticsSnapshot extends Document {
  workspaceId: mongoose.Types.ObjectId
  socialAccountId: mongoose.Types.ObjectId
  postId?: mongoose.Types.ObjectId
  linkedinPostUrn?: string
  snapshotDate: Date
  
  // Normalized metrics (only filled if authorized scope returns them)
  impressions?: number
  uniqueImpressions?: number
  reactions?: number
  comments?: number
  reposts?: number
  clicks?: number
  engagementRate?: number // e.g. 4.2 (%)
  
  // Metric presence tracking
  metricsAvailable: {
    impressions: boolean
    reactions: boolean
    comments: boolean
    reposts: boolean
    clicks: boolean
  }

  isSimulatedDemoData: boolean // Explicit flag to guarantee no mock analytics is ever confused with live LinkedIn API data
  rawApiResponse?: any
  createdAt: Date
  updatedAt: Date
}

const AnalyticsSnapshotSchema = new Schema<IAnalyticsSnapshot>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    socialAccountId: { type: Schema.Types.ObjectId, ref: 'SocialAccount', required: true, index: true },
    postId: { type: Schema.Types.ObjectId, ref: 'Post', index: true },
    linkedinPostUrn: { type: String, index: true },
    snapshotDate: { type: Date, required: true, index: true },
    impressions: { type: Number },
    uniqueImpressions: { type: Number },
    reactions: { type: Number },
    comments: { type: Number },
    reposts: { type: Number },
    clicks: { type: Number },
    engagementRate: { type: Number },
    metricsAvailable: {
      impressions: { type: Boolean, default: false },
      reactions: { type: Boolean, default: false },
      comments: { type: Boolean, default: false },
      reposts: { type: Boolean, default: false },
      clicks: { type: Boolean, default: false },
    },
    isSimulatedDemoData: { type: Boolean, default: false },
    rawApiResponse: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
)

AnalyticsSnapshotSchema.index({ workspaceId: 1, snapshotDate: -1 })

export const AnalyticsSnapshot = mongoose.model<IAnalyticsSnapshot>('AnalyticsSnapshot', AnalyticsSnapshotSchema)
