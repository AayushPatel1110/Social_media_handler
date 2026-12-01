import React, { useState, useMemo } from 'react'
import type { LinkedInPost, PostStatus } from '@/types/linkedin'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Tabs, TabsList, TabsTrigger } from './ui/tabs'
import {
  Clock,
  CheckCircle2,
  Send,
  Trash2,
  PenLine,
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

  const filteredPosts = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return posts.filter((post) => {
      const matchesTab = activeTab === 'all' || post.status === activeTab
      const matchesSearch =
        !q ||
        post.content.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      return matchesTab && matchesSearch
    })
  }, [posts, activeTab, searchQuery])

  const counts = useMemo(
    () => ({
      all: posts.length,
      scheduled: posts.filter((p) => p.status === 'scheduled').length,
      published: posts.filter((p) => p.status === 'published').length,
      draft: posts.filter((p) => p.status === 'draft').length,
    }),
    [posts]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Posts</h1>
          <p className="text-xs text-muted-foreground">
            Your scheduled, published, and saved drafts.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input
            type="text"
            placeholder="Search posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as PostStatus | 'all')} className="w-fit">
        <TabsList>
          <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled ({counts.scheduled})</TabsTrigger>
          <TabsTrigger value="published">Published ({counts.published})</TabsTrigger>
          <TabsTrigger value="draft">Drafts ({counts.draft})</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-3">
        {filteredPosts.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-muted-foreground">
              No posts found.
            </CardContent>
          </Card>
        ) : (
          filteredPosts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {post.status === 'published' && (
                      <Badge variant="success" className="text-[11px]">
                        <CheckCircle2 className="w-3 h-3" /> Published
                      </Badge>
                    )}
                    {post.status === 'scheduled' && (
                      <Badge variant="linkedin" className="text-[11px]">
                        <Clock className="w-3 h-3" /> {post.scheduledFor || 'Scheduled'}
                      </Badge>
                    )}
                    {post.status === 'draft' && (
                      <Badge variant="outline" className="text-[11px]">
                        Draft
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {post.status !== 'published' && (
                      <Button
                        size="sm"
                        variant="linkedin"
                        onClick={() => onPublishNow(post.id)}
                        className="h-7 px-2.5 text-xs"
                      >
                        <Send className="w-3 h-3" />
                        Publish
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEditInComposer(post)}
                      className="h-7 px-2.5 text-xs"
                    >
                      <PenLine className="w-3 h-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDeletePost(post.id)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                      aria-label="Delete post"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="text-sm text-foreground/90 whitespace-pre-line line-clamp-4 leading-relaxed">
                  {post.content}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
