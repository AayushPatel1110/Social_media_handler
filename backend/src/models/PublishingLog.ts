import mongoose, { Schema, Document } from 'mongoose'

export interface IPublishingLog extends Document {
  workspaceId: mongoose.Types.ObjectId
  postId: mongoose.Types.ObjectId
  socialAccountId: mongoose.Types.ObjectId
  status: 'success' | 'failed' | 'retry'
  attemptNumber: number
  requestPayload?: any
  responsePayload?: any
  linkedinPostUrn?: string
  errorMessage?: string
  durationMs: number
  idempotencyKey: string
  createdAt: Date
}

const PublishingLogSchema = new Schema<IPublishingLog>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    socialAccountId: { type: Schema.Types.ObjectId, ref: 'SocialAccount', required: true },
    status: { type: String, enum: ['success', 'failed', 'retry'], required: true, index: true },
    attemptNumber: { type: Number, required: true },
    requestPayload: { type: Schema.Types.Mixed },
    responsePayload: { type: Schema.Types.Mixed },
    linkedinPostUrn: { type: String },
    errorMessage: { type: String },
    durationMs: { type: Number, default: 0 },
    idempotencyKey: { type: String, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

export const PublishingLog = mongoose.model<IPublishingLog>('PublishingLog', PublishingLogSchema)
