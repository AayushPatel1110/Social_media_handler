import mongoose, { Schema, Document } from 'mongoose'

export type PostFormat = 'text_only' | 'image' | 'carousel' | 'article'
export type PostStatus = 'draft' | 'review_pending' | 'approved' | 'scheduled' | 'published' | 'rejected' | 'failed'
export type ApprovalStatus = 'pending' | 'approved' | 'rejected'

export interface IPost extends Document {
  workspaceId: mongoose.Types.ObjectId
  socialAccountId?: mongoose.Types.ObjectId
  content: string
  format: PostFormat
  mediaUrls?: string[]
  mediaTitle?: string
  tags: string[]
  topic: 'AI and LLMs' | 'Full Stack Development' | 'Cybersecurity' | 'General Tech'
  hookScore: number // 1 to 10
  readabilityScore: number
  sentiment?: string
  aiGenerated: boolean
  aiPromptContext?: string
  status: PostStatus
  approvalStatus: ApprovalStatus
  approvedBy?: mongoose.Types.ObjectId
  approvedAt?: Date
  rejectionReason?: string
  scheduledAt?: Date
  publishedAt?: Date
  linkedinPostUrn?: string // urn:li:share:123 or urn:li:ugcPost:123
  idempotencyKey: string
  retryCount: number
  lastError?: string
  createdAt: Date
  updatedAt: Date
}

const PostSchema = new Schema<IPost>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    socialAccountId: { type: Schema.Types.ObjectId, ref: 'SocialAccount', index: true },
    content: { type: String, required: true },
    format: { type: String, enum: ['text_only', 'image', 'carousel', 'article'], default: 'text_only' },
    mediaUrls: [{ type: String }],
    mediaTitle: { type: String },
    tags: [{ type: String }],
    topic: {
      type: String,
      enum: ['AI and LLMs', 'Full Stack Development', 'Cybersecurity', 'General Tech'],
      default: 'AI and LLMs',
    },
    hookScore: { type: Number, default: 8.0, min: 0, max: 10 },
    readabilityScore: { type: Number, default: 85 },
    sentiment: { type: String, default: 'educational' },
    aiGenerated: { type: Boolean, default: true },
    aiPromptContext: { type: String },
    status: {
      type: String,
      enum: ['draft', 'review_pending', 'approved', 'scheduled', 'published', 'rejected', 'failed'],
      default: 'review_pending',
      index: true,
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    rejectionReason: { type: String },
    scheduledAt: { type: Date, index: true },
    publishedAt: { type: Date },
    linkedinPostUrn: { type: String },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    retryCount: { type: Number, default: 0 },
    lastError: { type: String },
  },
  { timestamps: true }
)

PostSchema.index({ workspaceId: 1, status: 1, scheduledAt: 1 })
PostSchema.index({ workspaceId: 1, approvalStatus: 1 })

export const Post = mongoose.model<IPost>('Post', PostSchema)
