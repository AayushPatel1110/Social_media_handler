import React, { useState } from 'react'
import type { AuthorProfile, PostFormat } from '@/types/linkedin'
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar'
import { Card } from './ui/card'
import {
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Send,
  Globe,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface LinkedInFeedPreviewProps {
  author: AuthorProfile
  content: string
  format?: PostFormat
  mediaUrl?: string
  mediaUrls?: string[]
  mediaTitle?: string
  tags?: string[]
  publishedAt?: string
  metrics?: {
    reactions: number
    comments: number
    reposts: number
  }
}

export const LinkedInFeedPreview: React.FC<LinkedInFeedPreviewProps> = ({
  author,
  content,
  mediaUrl,
  mediaUrls,
  publishedAt = 'Just now',
  metrics,
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)
  const hookCutoff = 210
  const isLong = content.length > hookCutoff

  const images =
    mediaUrls && mediaUrls.length > 0 ? mediaUrls : mediaUrl ? [mediaUrl] : []
  const safeSlide = Math.min(activeSlide, Math.max(0, images.length - 1))

  const displayContent = !isExpanded && isLong ? content.slice(0, hookCutoff) : content
  const initials = (author.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <Card className="overflow-hidden">
      <div className="px-4 py-2.5 border-b border-border bg-muted/30 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
        <span>LinkedIn Preview</span>
        {images.length > 1 && <span>{images.length} images • Multi-image post</span>}
      </div>

      <div className="p-4 space-y-3">
        {/* Author Row */}
        <div className="flex items-center gap-3">
          <Avatar className="w-11 h-11">
            <AvatarImage src={author.avatar} alt={author.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="font-semibold text-sm text-foreground truncate">{author.name}</div>
            <p className="text-xs text-muted-foreground truncate">{author.headline}</p>
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <span>{publishedAt}</span>
              <span>•</span>
              <Globe className="w-3 h-3" />
            </div>
          </div>
        </div>

        {/* Post Text */}
        <div className="text-sm text-foreground whitespace-pre-line leading-relaxed min-h-[60px]">
          {content ? (
            <>
              {displayContent}
              {!isExpanded && isLong && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(true)}
                  className="text-muted-foreground hover:text-[#0a66c2] font-medium ml-1 cursor-pointer"
                >
                  ...see more
                </button>
              )}
            </>
          ) : (
            <span className="text-muted-foreground">Your post preview will appear here as you type...</span>
          )}
        </div>

        {/* Single Image or Multi-Image Carousel Preview */}
        {images.length === 1 && (
          <div className="rounded-lg border border-border overflow-hidden bg-muted/30">
            <img src={images[0]} alt="Post attachment" className="w-full max-h-72 object-cover" />
          </div>
        )}

        {images.length > 1 && (
          <div className="relative rounded-lg border border-border overflow-hidden bg-slate-950/5">
            <img
              src={images[safeSlide] || images[0]}
              alt={`Slide ${safeSlide + 1}`}
              className="w-full h-64 object-cover"
            />

            {/* Slide counter */}
            <div className="absolute top-2.5 right-2.5 bg-slate-900/75 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
              {safeSlide + 1} / {images.length}
            </div>

            {/* Prev / Next arrows */}
            <button
              type="button"
              onClick={() => setActiveSlide(safeSlide === 0 ? images.length - 1 : safeSlide - 1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow flex items-center justify-center cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide(safeSlide === images.length - 1 ? 0 : safeSlide + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow flex items-center justify-center cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-slate-900/55 px-2.5 py-1 rounded-full">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeSlide ? 'bg-white w-3' : 'bg-white/50'
                  }`}
                  aria-label={`View image ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Reaction Row */}
        <div className="pt-2 border-t border-border grid grid-cols-4 gap-1 text-xs font-medium text-muted-foreground">
          <div className="flex items-center justify-center gap-1.5 py-1.5">
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Like{metrics?.reactions ? ` (${metrics.reactions})` : ''}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 py-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Comment</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 py-1.5">
            <Repeat2 className="w-3.5 h-3.5" />
            <span>Repost</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 py-1.5">
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
