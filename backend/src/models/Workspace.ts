import mongoose, { Schema, Document } from 'mongoose'

export interface IWorkspaceMember {
  userId: mongoose.Types.ObjectId
  role: 'owner' | 'admin' | 'editor' | 'viewer'
}

export interface IWorkspace extends Document {
  name: string
  slug: string
  ownerId: mongoose.Types.ObjectId
  members: IWorkspaceMember[]
  plan: 'free' | 'pro' | 'agency'
  createdAt: Date
  updatedAt: Date
}

const WorkspaceSchema = new Schema<IWorkspace>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    members: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['owner', 'admin', 'editor', 'viewer'], default: 'admin' },
      },
    ],
    plan: { type: String, enum: ['free', 'pro', 'agency'], default: 'pro' },
  },
  { timestamps: true }
)

export const Workspace = mongoose.model<IWorkspace>('Workspace', WorkspaceSchema)
