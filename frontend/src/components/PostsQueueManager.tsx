import React, { useState } from 'react'
import type { LinkedInPost, PostStatus } from '@/types/linkedin'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  Calendar,
  Clock,
  CheckCircle2,
  Send,
  Trash2,
  Edit3,
  Copy,
  ExternalLink,
  Layers,
  FileText,
  Image as ImageIcon,
  Eye,
  ThumbsUp,
  MessageSquare,
  Sparkles,
  Search,
} from 'lucide-react'

interface PostsQueueManagerProps {
  posts: LinkedInPost[]
  onPublishNow: (postId: string) => void
  onDeletePost: (postId: string) => void
  onEditInComposer: (post: LinkedInPost) => void
}

export const PostsQueueManager: React.FC<PostsQueueManagerProps> = ({
  posts,
  onPublishNow,
  onDeletePost,
  onEditInComposer,
}) => {
  const [activeTab, setActiveTab] = useState<PostStatus | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredPosts = posts.filter(post => {
    const matchesTab = activeTab === 'all' || post.status === activeTab
    const matchesSearch = post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesTab && matchesSearch
  })

  const counts = {
    all: posts.length,
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    published: posts.filter(p => p.status === 'published').length,
    draft: posts.filter(p => p.status === 'draft').length,
  }

  return (
    <div className="space-y-6">
      {/* Top Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Posts Queue & Content Library
          </h2>
          <p className="text-sm text-slate-500">
            Manage scheduled drops, published history, and drafts
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by keywords or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs sm:text-sm font-medium w-fit">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
            activeTab === 'all' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Posts <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">{counts.all}</Badge>
        </button>
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
            activeTab === 'scheduled' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Scheduled <Badge variant="linkedin" className="px-1.5 py-0 text-[10px]">{counts.scheduled}</Badge>
        </button>
        <button
          onClick={() => setActiveTab('published')}
          className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
            activeTab === 'published' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Published <Badge variant="success" className="px-1.5 py-0 text-[10px]">{counts.published}</Badge>
        </button>
        <button
          onClick={() => setActiveTab('draft')}
          className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
            activeTab === 'draft' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Drafts <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{counts.draft}</Badge>
        </button>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
            <p className="text-sm text-slate-500">No posts match your current search or tab selection.</p>
          </div>
        ) : (
          filteredPosts.map(post => (
            <Card key={post.id} className="border-slate-200 hover:border-slate-300 transition-all">
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {post.status === 'published' && (
                      <Badge variant="success" className="text-[11px] gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Published
                      </Badge>
                    )}
                    {post.status === 'scheduled' && (
                      <Badge variant="linkedin" className="text-[11px] gap-1">
                        <Clock className="w-3 h-3" /> Scheduled for {post.scheduledFor}
                      </Badge>
                    )}
                    {post.status === 'draft' && (
                      <Badge variant="outline" className="text-[11px] text-slate-600">
                        Draft
                      </Badge>
                    )}

                    <span className="text-xs text-slate-400 capitalize">
                      Format: {post.format.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {post.status === 'scheduled' && (
                      <Button
                        size="sm"
                        variant="linkedin"
                        onClick={() => onPublishNow(post.id)}
                        className="text-xs h-8"
                      >
                        <Send className="w-3 h-3" />
                        Post to LinkedIn Now
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEditInComposer(post)}
                      className="text-xs h-8 gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-[#0a66c2]" />
                      Polish in Composer
                    </Button>

                    <button
                      onClick={() => onDeletePost(post.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title="Delete post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Content preview */}
                <p className="text-sm text-slate-800 whitespace-pre-line line-clamp-3 leading-relaxed font-sans">
                  {post.content}
                </p>

                {/* Tags */}
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {post.tags.map(t => (
                      <span key={t} className="text-xs font-semibold text-[#0a66c2] hover:underline cursor-pointer">
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Metrics footer if published */}
                {post.metrics && (
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        <strong>{post.metrics.impressions.toLocaleString()}</strong> views
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                        <strong>{post.metrics.reactions}</strong> reactions
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                        <strong>{post.metrics.comments}</strong> comments
                      </span>
                    </div>

                    <div className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {post.metrics.engagementRate}% engagement rate
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
