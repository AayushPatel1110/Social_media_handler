import mongoose, { Schema, Document } from 'mongoose'

export interface ISocialAccountCapabilities {
  canPost: boolean
  canReadProfile: boolean
  canReadAnalytics: boolean
  isOrganization: boolean
  rateLimitTier: string
}

export interface ISocialAccount extends Document {
  workspaceId: mongoose.Types.ObjectId
  platform: 'linkedin'
  accountType: 'personal' | 'organization'
  accountUrn: string // e.g. urn:li:person:abcdef or urn:li:organization:1234
  name: string
  headline?: string
  avatarUrl?: string
  email?: string
  vanityName?: string
  accessToken: string
  refreshToken?: string
  tokenExpiresAt?: Date
  refreshTokenExpiresAt?: Date
  scopes: string[]
  capabilities: ISocialAccountCapabilities
  status: 'connected' | 'expired' | 'disconnected'
  lastSyncedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const SocialAccountSchema = new Schema<ISocialAccount>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    platform: { type: String, enum: ['linkedin'], default: 'linkedin' },
    accountType: { type: String, enum: ['personal', 'organization'], default: 'personal' },
    accountUrn: { type: String, required: true },
    name: { type: String, required: true },
    headline: { type: String },
    avatarUrl: { type: String },
    email: { type: String },
    vanityName: { type: String },
    accessToken: { type: String, required: true },
    refreshToken: { type: String },
    tokenExpiresAt: { type: Date },
    refreshTokenExpiresAt: { type: Date },
    scopes: [{ type: String }],
    capabilities: {
      canPost: { type: Boolean, default: true },
      canReadProfile: { type: Boolean, default: true },
      canReadAnalytics: { type: Boolean, default: false },
      isOrganization: { type: Boolean, default: false },
      rateLimitTier: { type: String, default: 'standard' },
    },
    status: { type: String, enum: ['connected', 'expired', 'disconnected'], default: 'connected' },
    lastSyncedAt: { type: Date },
  },
  { timestamps: true }
)

SocialAccountSchema.index({ workspaceId: 1, accountUrn: 1 }, { unique: true })

export const SocialAccount = mongoose.model<ISocialAccount>('SocialAccount', SocialAccountSchema)
