export type PostStatus = 'published' | 'scheduled' | 'draft'

export type PostFormat = 'text_only' | 'image' | 'carousel' | 'document'

export interface PostMetrics {
  impressions: number
  reactions: number
  comments: number
  reposts: number
  clicks: number
  engagementRate: number // percentage e.g. 4.2
}

export interface LinkedInPost {
  id: string
  content: string
  format: PostFormat
  mediaUrl?: string
  mediaUrls?: string[]
  mediaTitle?: string
  tags: string[]
  status: PostStatus
  publishedAt?: string
  scheduledFor?: string
  metrics?: PostMetrics
  hookScore: number // 1 to 10
  sentiment: 'positive' | 'thought_provoking' | 'educational' | 'analytical'
  aiSummary?: string
}

export interface PostInsight {
  id?: string
  _id?: string
  category: 'hook' | 'format' | 'timing' | 'readability' | 'topic'
  title: string
  impact?: string // e.g. "+310% impressions"
  impactMetric?: string
  confidence?: number // percentage e.g. 94%
  confidenceScore?: number
  finding: string
  recommendation: string
  topPostReferenceId?: string
  isActive?: boolean
}

export interface AuthorProfile {
  name: string
  headline: string
  avatar: string
  connections: string
}
