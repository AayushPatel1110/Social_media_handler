import React, { useState, useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'
import type { PostItem } from '@/store/useAppStore'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Alert, AlertDescription } from './ui/alert'
import { Progress } from './ui/progress'
import { Skeleton } from './ui/skeleton'
import {
  CheckCircle2,
  Send,
  PenLine,
  RefreshCw,
  AlertCircle,
  X,
} from 'lucide-react'

interface WeeklyPlannerViewProps {
  onOpenInComposer: (post: PostItem) => void
}

export const WeeklyPlannerView: React.FC<WeeklyPlannerViewProps> = ({ onOpenInComposer }) => {
  const {
    weeklyPosts,
    weeklyStats,
    isLinkedInConnected,
    generateNewWeeklyPlan,
    approveAllWeekly,
    approveSinglePost,
    rejectSinglePost,
    publishPostNow,
    loading,
  } = useAppStore()

  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  const approvalProgress = useMemo(() => {
    if (weeklyPosts.length === 0) return 0
    return Math.round((weeklyStats.approvedCount / weeklyPosts.length) * 100)
  }, [weeklyPosts.length, weeklyStats.approvedCount])

  const handleConfirmReject = (id: string) => {
    rejectSinglePost(id, rejectReason || 'Skipped')
    setRejectingId(null)
    setRejectReason('')
  }

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Weekly Plan</h1>
          <p className="text-xs text-muted-foreground">
            Review AI-drafted posts for this week. Nothing is posted until you approve it.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => generateNewWeeklyPlan()}
            disabled={loading}
            className="text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Generate New Week
          </Button>

          {weeklyStats.pendingCount > 0 && (
            <Button
              variant="linkedin"
              size="sm"
              onClick={() => approveAllWeekly()}
              disabled={loading}
              className="text-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve All ({weeklyStats.pendingCount})
            </Button>
          )}
        </div>
      </div>

      {!isLinkedInConnected && (
        <Alert variant="warning">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>
            Sign in with LinkedIn in the top right to publish approved posts.
          </AlertDescription>
        </Alert>
      )}

      {/* Simple Progress Card */}
      {weeklyPosts.length > 0 && (
        <Card>
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">
                {weeklyStats.approvedCount} of {weeklyPosts.length} posts approved
              </span>
              <span className="text-muted-foreground">
                {weeklyStats.pendingCount > 0 ? `${weeklyStats.pendingCount} waiting for review` : 'All set for the week'}
              </span>
            </div>
            <Progress
              value={approvalProgress}
              indicatorClassName={weeklyStats.allApproved ? 'bg-emerald-500' : 'bg-[#0a66c2]'}
            />
          </CardContent>
        </Card>
      )}

      {loading && weeklyPosts.length === 0 && (
        <div className="space-y-3">
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
        </div>
      )}

      {!loading && weeklyPosts.length === 0 && (
        <Card>
          <CardContent className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-foreground">No posts planned for this week yet.</p>
            <p className="text-xs text-muted-foreground">Click Generate New Week to create 7 ready-to-review LinkedIn drafts.</p>
            <Button variant="linkedin" size="sm" onClick={() => generateNewWeeklyPlan()}>
              Generate Weekly Plan
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Clean Post Cards */}
      <div className="space-y-3">
        {weeklyPosts.map((post, index) => {
          const postId = post._id || post.id || `post-${index}`
          const isPending = post.approvalStatus === 'pending'
          const isApproved = post.approvalStatus === 'approved'
          const isRejected = post.approvalStatus === 'rejected'
          const dayName = daysOfWeek[index % 7]

          return (
            <Card key={postId} className={isRejected ? 'opacity-60' : ''}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-foreground">{dayName}</span>
                    <Badge variant="secondary" className="text-[11px] font-medium">
                      {post.topic}
                    </Badge>
                    {isPending && (
                      <Badge variant="warning" className="text-[10px]">
                        Needs Review
                      </Badge>
                    )}
                    {isApproved && (
                      <Badge variant="success" className="text-[10px]">
                        Approved
                      </Badge>
                    )}
                    {isRejected && (
                      <Badge variant="destructive" className="text-[10px]">
                        Skipped
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isPending && (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => approveSinglePost(postId)}
                          className="h-7 px-2.5 text-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setRejectingId(postId)}
                          className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                        >
                          <X className="w-3.5 h-3.5" />
                          Skip
                        </Button>
                      </>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onOpenInComposer(post)}
                      className="h-7 px-2.5 text-xs"
                    >
                      <PenLine className="w-3 h-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => publishPostNow(postId)}
                      className="h-7 px-2.5 text-xs text-[#0a66c2]"
                      title="Publish now"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="text-sm text-foreground/90 whitespace-pre-line leading-relaxed">
                  {post.content}
                </p>

                {rejectingId === postId && (
                  <div className="pt-2 border-t border-border flex items-center gap-2">
                    <Input
                      type="text"
                      placeholder="Optional note..."
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="h-8 text-xs flex-1"
                    />
                    <Button size="sm" variant="destructive" onClick={() => handleConfirmReject(postId)} className="h-8 text-xs">
                      Skip Post
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setRejectingId(null)} className="h-8 text-xs">
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
