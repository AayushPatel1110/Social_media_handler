import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  clerkId: string
  email: string
  name: string
  avatarUrl?: string
  role: 'owner' | 'admin' | 'member'
  currentWorkspaceId?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, index: true },
    name: { type: String, required: true },
    avatarUrl: { type: String },
    role: { type: String, enum: ['owner', 'admin', 'member'], default: 'owner' },
    currentWorkspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace' },
  },
  { timestamps: true }
)

export const User = mongoose.model<IUser>('User', UserSchema)
