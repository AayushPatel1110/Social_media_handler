import mongoose, { Schema, Document } from 'mongoose'

export interface ISchedule extends Document {
  workspaceId: mongoose.Types.ObjectId
  postId: mongoose.Types.ObjectId
  socialAccountId: mongoose.Types.ObjectId
  runAt: Date
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled'
  bullJobId?: string
  attempts: number
  maxAttempts: number
  errorLog?: string
  createdAt: Date
  updatedAt: Date
}

const ScheduleSchema = new Schema<ISchedule>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    socialAccountId: { type: Schema.Types.ObjectId, ref: 'SocialAccount', required: true },
    runAt: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['queued', 'processing', 'completed', 'failed', 'cancelled'],
      default: 'queued',
      index: true,
    },
    bullJobId: { type: String },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 3 },
    errorLog: { type: String },
  },
  { timestamps: true }
)

export const Schedule = mongoose.model<ISchedule>('Schedule', ScheduleSchema)
