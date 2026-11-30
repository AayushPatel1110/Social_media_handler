import React, { useState } from 'react'
import type { AuthorProfile, PostFormat } from '@/types/linkedin'
import { ThumbsUp, MessageSquare, Repeat2, Send, Globe, MoreHorizontal, Sparkles } from 'lucide-react'

interface LinkedInFeedPreviewProps {
  author: AuthorProfile
  content: string
  format?: PostFormat
  mediaUrl?: string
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
  format = 'text_only',
  mediaUrl,
  mediaTitle,
  publishedAt = 'Draft Preview',
  metrics,
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const hookCutoff = 210
  const isLong = content.length > hookCutoff

  // Format content for display
  const displayContent = !isExpanded && isLong 
    ? content.slice(0, hookCutoff) 
    : content

  const hasMetrics = metrics && ((metrics.reactions || 0) > 0 || (metrics.comments || 0) > 0 || (metrics.reposts || 0) > 0)

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden text-slate-900 transition-all">
      {/* Header Bar Indicator */}
      <div className="bg-slate-50/80 px-4 py-2 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
        <span className="flex items-center gap-1.5 text-[#0a66c2]">
          <span className="w-2 h-2 rounded-full bg-[#0a66c2] animate-pulse"></span>
          Live LinkedIn Feed Preview
        </span>
        <span className="text-slate-400">Desktop / Mobile View</span>
      </div>

      <div className="p-4 sm:p-5">
        {/* Author Info */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <img
              src={author.avatar}
              alt={author.name}
              className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
            />
            <div>
              <div className="flex items-center gap-1">
                <span className="font-semibold text-slate-900 text-sm hover:underline hover:text-[#0a66c2] cursor-pointer">
                  {author.name}
                </span>
                <span className="text-xs text-slate-400">• 1st</span>
              </div>
              <p className="text-xs text-slate-600 line-clamp-1 max-w-[260px] sm:max-w-[340px]">
                {author.headline}
              </p>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                <span>{publishedAt}</span>
                <span>•</span>
                <Globe className="w-3 h-3 text-slate-400" />
              </div>
            </div>
          </div>
          <button className="text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-100">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Post Content */}
        <div className="text-sm text-slate-800 whitespace-pre-line leading-relaxed font-normal">
          {displayContent}
          {!isExpanded && isLong && (
            <button
              onClick={() => setIsExpanded(true)}
              className="text-slate-500 hover:text-[#0a66c2] font-semibold ml-1 cursor-pointer transition-colors"
            >
              ...see more
            </button>
          )}
        </div>

        {/* Media Preview if attached */}
        {format === 'carousel' && (
          <div className="mt-3.5 rounded-lg border border-slate-200 overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-inner">
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
              <span className="font-semibold text-blue-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Carousel Document
              </span>
              <span>1 / 6 Pages</span>
            </div>
            <div className="h-32 flex flex-col justify-center items-center text-center px-4">
              <p className="font-bold text-base sm:text-lg mb-1">{mediaTitle || "Visual Framework & Architecture Blueprint"}</p>
              <p className="text-xs text-slate-300">Swipe to view all 6 actionable slides</p>
            </div>
          </div>
        )}

        {format === 'image' && (
          <div className="mt-3.5 rounded-lg border border-slate-200 overflow-hidden bg-slate-100">
            <img
              src={mediaUrl || "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80"}
              alt="Post attachment"
              className="w-full max-h-72 object-cover"
            />
          </div>
        )}

        {/* Reaction Counters - Only render if real metrics exist */}
        {hasMetrics ? (
          <div className="flex items-center justify-between pt-3 mt-3 border-b border-slate-100 text-xs text-slate-500 pb-2">
            <div className="flex items-center gap-1">
              <div className="flex -space-x-1">
                <span className="w-4 h-4 rounded-full bg-[#0a66c2] flex items-center justify-center text-[9px] text-white">👍</span>
                <span className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-[9px] text-white">❤️</span>
                <span className="w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center text-[9px] text-white">💡</span>
              </div>
              <span className="hover:underline hover:text-[#0a66c2] cursor-pointer ml-1">
                {(metrics?.reactions || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hover:underline hover:text-[#0a66c2] cursor-pointer">
                {metrics?.comments || 0} comments
              </span>
              <span>•</span>
              <span className="hover:underline hover:text-[#0a66c2] cursor-pointer">
                {metrics?.reposts || 0} reposts
              </span>
            </div>
          </div>
        ) : (
          <div className="pt-2.5 mt-2.5 border-b border-slate-100 text-[11px] text-slate-400 italic pb-1.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
            Feed preview • Live engagement counters update once published
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-4 gap-1 pt-1 text-slate-600 font-semibold text-xs sm:text-sm">
          <button className="flex items-center justify-center gap-1.5 py-2 hover:bg-slate-100 rounded-md transition-colors text-slate-600 hover:text-[#0a66c2]">
            <ThumbsUp className="w-4 h-4" />
            <span className="hidden sm:inline">Like</span>
          </button>
          <button className="flex items-center justify-center gap-1.5 py-2 hover:bg-slate-100 rounded-md transition-colors text-slate-600 hover:text-[#0a66c2]">
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Comment</span>
          </button>
          <button className="flex items-center justify-center gap-1.5 py-2 hover:bg-slate-100 rounded-md transition-colors text-slate-600 hover:text-[#0a66c2]">
            <Repeat2 className="w-4 h-4" />
            <span className="hidden sm:inline">Repost</span>
          </button>
          <button className="flex items-center justify-center gap-1.5 py-2 hover:bg-slate-100 rounded-md transition-colors text-slate-600 hover:text-[#0a66c2]">
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </div>
    </div>
  )
}
