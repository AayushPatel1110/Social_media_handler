import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import type { PostItem } from '@/store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  XCircle,
  Send,
  PenTool,
  RefreshCw,
  ShieldAlert,
  Layers,
  FileText,
  ChevronRight,
  ExternalLink,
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

  const handleConfirmReject = (id: string) => {
    rejectSinglePost(id, rejectReason || 'Declined during weekly review')
    setRejectingId(null)
    setRejectReason('')
  }

  // Count niches
  const aiCount = weeklyPosts.filter((p) => p.topic === 'AI and LLMs').length
  const fullstackCount = weeklyPosts.filter((p) => p.topic === 'Full Stack Development').length
  const cyberCount = weeklyPosts.filter((p) => p.topic === 'Cybersecurity').length

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  return (
    <div className="space-y-6">
      {/* Top Banner & Strategy Summary */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30 text-xs">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                Weekly Autonomous Content Planner
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30 text-xs">
                Asia/Kolkata (09:30 AM)
              </Badge>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Weekly Content Calendar & Strict Approval Gate
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Your AI social media manager generated 7 high-impact posts for this week following the approved technical distribution (3 AI, 2 Full Stack, 2 Cybersecurity).
              <strong className="text-white block mt-1">
                🔒 Strict Approval Rule: Only posts you explicitly approve will enter the BullMQ publishing queue.
              </strong>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => generateNewWeeklyPlan()}
              disabled={loading}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Regenerate Plan with AI
            </Button>

            <Button
              variant="linkedin"
              onClick={() => approveAllWeekly()}
              disabled={weeklyStats.pendingCount === 0 || loading}
              className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg text-xs font-bold px-4 py-2"
            >
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              Approve Entire Weekly Batch ({weeklyStats.pendingCount} Pending)
            </Button>
          </div>
        </div>

        {/* Niche Distribution Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span>
              <span className="text-slate-200 font-semibold">AI and LLMs</span>
            </div>
            <span className="font-bold text-white bg-blue-500/20 px-2 py-0.5 rounded text-[11px]">
              {aiCount} / 3 Posts Target
            </span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span className="text-slate-200 font-semibold">Full Stack Development</span>
            </div>
            <span className="font-bold text-white bg-emerald-500/20 px-2 py-0.5 rounded text-[11px]">
              {fullstackCount} / 2 Posts Target
            </span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span>
              <span className="text-slate-200 font-semibold">Cybersecurity</span>
            </div>
            <span className="font-bold text-white bg-purple-500/20 px-2 py-0.5 rounded text-[11px]">
              {cyberCount} / 2 Posts Target
            </span>
          </div>
        </div>
      </div>

      {/* Disconnected Warning Callout */}
      {!isLinkedInConnected && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              <strong>LinkedIn Account Not Connected:</strong> You can review and approve your weekly content plan, but posts will only publish once your personal profile is connected in the <strong>LinkedIn Account</strong> tab.
            </span>
          </div>
        </div>
      )}

      {/* Review Status Tracker Alert */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            weeklyStats.allApproved ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
          }`}>
            {weeklyStats.allApproved ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm">Weekly Approval Progress</span>
              <Badge variant={weeklyStats.allApproved ? 'success' : 'warning'} className="text-[10px]">
                {weeklyStats.approvedCount} / {weeklyPosts.length} Approved
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {weeklyStats.pendingCount > 0
                ? `${weeklyStats.pendingCount} posts need your review before they can be scheduled into the automated publisher.`
                : 'All posts for this week are approved and active in the publishing queue.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {weeklyStats.pendingCount > 0 && (
            <Button
              size="sm"
              variant="linkedin"
              onClick={() => approveAllWeekly()}
              className="text-xs font-semibold"
            >
              Approve All {weeklyStats.pendingCount}
            </Button>
          )}
        </div>
      </div>

      {/* 7-Day Posts Grid */}
      <div className="grid grid-cols-1 gap-4">
        {weeklyPosts.map((post, index) => {
          const postId = post._id || post.id || `post-${index}`
          const isPending = post.approvalStatus === 'pending'
          const isApproved = post.approvalStatus === 'approved'
          const isRejected = post.approvalStatus === 'rejected'
          const dayName = daysOfWeek[index % 7]

          return (
            <Card
              key={postId}
              className={`border transition-all ${
                isApproved
                  ? 'border-emerald-200/80 bg-emerald-50/10'
                  : isRejected
                  ? 'border-red-200/80 bg-red-50/10 opacity-70'
                  : 'border-slate-200 hover:border-blue-300 bg-white'
              }`}
            >
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left Column: Details */}
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-[#0a66c2]" />
                        {dayName}
                      </span>

                      <Badge
                        variant={
                          post.topic === 'AI and LLMs'
                            ? 'linkedin'
                            : post.topic === 'Full Stack Development'
                            ? 'success'
                            : 'secondary'
                        }
                        className="text-[11px]"
                      >
                        {post.topic}
                      </Badge>

                      <span className="text-xs text-slate-400 capitalize">
                        Format: {post.format.replace('_', ' ')}
                      </span>

                      <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {post.scheduledAt || '09:30 AM IST'}
                      </span>

                      {/* Status Badges */}
                      {isPending && (
                        <Badge variant="warning" className="text-[10px] gap-1">
                          <AlertCircle className="w-3 h-3" /> Awaiting Approval
                        </Badge>
                      )}
                      {isApproved && (
                        <Badge variant="success" className="text-[10px] gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Approved & Queued
                        </Badge>
                      )}
                      {isRejected && (
                        <Badge variant="destructive" className="text-[10px] gap-1">
                          <XCircle className="w-3 h-3" /> Rejected
                        </Badge>
                      )}
                    </div>

                    {/* Hook & Snippet */}
                    <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">Opening Hook (Fold Cutoff Test):</span>
                        <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                          Hook Score: {post.hookScore}/10
                        </span>
                      </div>
                      <p className="text-xs text-slate-900 font-medium font-sans italic">
                        "{post.content.split('\n')[0]}"
                      </p>
                    </div>

                    {/* Full content expandable / readable */}
                    <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed font-sans line-clamp-4">
                      {post.content}
                    </p>

                    {/* Tags */}
                    {post.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.map((t) => (
                          <span key={t} className="text-xs font-semibold text-[#0a66c2]">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {post.aiPromptContext && (
                      <p className="text-[11px] text-slate-400">
                        AI Rationale: {post.aiPromptContext}
                      </p>
                    )}

                    {isRejected && post.rejectionReason && (
                      <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg font-medium">
                        Rejection Note: {post.rejectionReason}
                      </p>
                    )}
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    {isPending && (
                      <div className="flex items-center gap-1.5 w-full">
                        <Button
                          size="sm"
                          variant="linkedin"
                          onClick={() => approveSinglePost(postId)}
                          className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 w-full"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Approve
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRejectingId(postId)}
                          className="text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          Reject
                        </Button>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 w-full">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenInComposer(post)}
                        className="text-xs h-8 w-full gap-1"
                      >
                        <PenTool className="w-3 h-3 text-[#0a66c2]" />
                        Edit / Polish
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => publishPostNow(postId)}
                        className="text-xs h-8 text-[#0a66c2] hover:bg-blue-50 font-semibold"
                        title="Publish to LinkedIn right now"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Reject Input Modal / Row */}
                {rejectingId === postId && (
                  <div className="mt-3 pt-3 border-t border-slate-200 flex items-center gap-2 animate-in fade-in">
                    <input
                      type="text"
                      placeholder="Optional feedback: Why was this rejected? (e.g. topic too broad, change hook)"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="flex-1 text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400"
                    />
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleConfirmReject(postId)}
                      className="text-xs h-8"
                    >
                      Confirm Rejection
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRejectingId(null)}
                      className="text-xs h-8"
                    >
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
