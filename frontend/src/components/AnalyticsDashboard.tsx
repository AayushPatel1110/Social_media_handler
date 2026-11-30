import React, { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  TrendingUp,
  Eye,
  ThumbsUp,
  MessageSquare,
  Repeat2,
  MousePointerClick,
  Sparkles,
  ArrowUpRight,
  Filter,
  BarChart3,
  Calendar,
  Layers,
  FileText,
  RefreshCw,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react'

interface AnalyticsDashboardProps {
  onSelectForOptimization: (post: any) => void
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ onSelectForOptimization }) => {
  const { posts, timeseriesData, analyticsOverview, isLinkedInConnected } = useAppStore()

  const publishedPosts = posts.filter((p) => p.status === 'published')

  const totalImpressions = analyticsOverview?.totalImpressions ?? 0
  const avgEngagementRate = analyticsOverview?.engagementRate ?? 0
  const totalReactions = analyticsOverview?.totalReactions ?? 0
  const totalComments = analyticsOverview?.totalComments ?? 0
  const totalReposts = analyticsOverview?.totalReposts ?? 0
  const totalClicks = analyticsOverview?.totalClicks ?? 0
  const formatBreakdown = analyticsOverview?.formatBreakdown || []

  const chartData = timeseriesData || []
  const hasData = publishedPosts.length > 0 || totalImpressions > 0

  return (
    <div className="space-y-6">
      {/* Top Banner Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            LinkedIn Analytics & Performance Engine
          </h2>
          <p className="text-sm text-slate-500">
            Real-time feed metrics, authorized reach, and engagement normalization
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasData ? (
            <Badge variant="success" className="px-3 py-1 gap-1 text-xs">
              <TrendingUp className="w-3.5 h-3.5" />
              Live Post Analytics Active
            </Badge>
          ) : (
            <Badge variant="secondary" className="px-3 py-1 gap-1 text-xs text-slate-600">
              <AlertCircle className="w-3.5 h-3.5" />
              Awaiting First Published Post
            </Badge>
          )}
          <span className="text-xs text-slate-400">Computed via Backend (No LLM Guessing)</span>
        </div>
      </div>

      {/* Disconnected Warning Callout */}
      {!isLinkedInConnected && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              Connect your personal LinkedIn account in the <strong>LinkedIn Account</strong> tab to automatically collect real-time impression and engagement metrics.
            </span>
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Impressions</span>
              <Eye className="w-4 h-4 text-[#0a66c2]" />
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalImpressions.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              {totalImpressions > 0 ? 'Total Post Views' : 'No views yet'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Avg Engagement</span>
              <BarChart3 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{avgEngagementRate}%</div>
            <p className="text-[11px] text-slate-400 font-medium">
              {totalImpressions > 0 ? 'Formula normalized' : 'Industry avg: 1.9%'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Reactions</span>
              <ThumbsUp className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalReactions.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Likes & Reactions</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Comments</span>
              <MessageSquare className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalComments.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Discussion depth</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Reposts & Shares</span>
              <Repeat2 className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalReposts.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Viral multipliers</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Outbound Clicks</span>
              <MousePointerClick className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-xl font-bold text-slate-900">
              {totalClicks.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400 font-medium">External clicks</p>
          </CardContent>
        </Card>
      </div>

      {/* Visual Recharts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Impressions Over Time Area Chart */}
        <div className="lg:col-span-8">
          <Card className="border-slate-200 h-full">
            <CardHeader className="pb-2 border-b border-slate-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Impressions & Reach Over Time</CardTitle>
                <CardDescription className="text-xs">
                  Historical post dwell time and organic reach progression
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-6">
              {chartData.length > 0 ? (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0a66c2" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#0a66c2" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="impressions"
                        stroke="#0a66c2"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorImpressions)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[280px] flex flex-col items-center justify-center text-center p-6 text-slate-400">
                  <BarChart3 className="w-10 h-10 mb-2 stroke-1 text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600">No Historical Timeseries Data Yet</p>
                  <p className="text-[11px] text-slate-400 max-w-sm mt-1">
                    Once your scheduled posts publish through the LinkedIn worker, your daily impression velocity graph will automatically appear here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Format Performance Bars */}
        <div className="lg:col-span-4">
          <Card className="border-slate-200 h-full">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-semibold">Format Engagement Breakdown</CardTitle>
              <CardDescription className="text-xs">Live engagement percentage by format</CardDescription>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {formatBreakdown.length > 0 ? (
                formatBreakdown.map((item: any) => (
                  <div key={item.format} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#0a66c2]" />
                        {item.format}
                      </span>
                      <span className="font-bold text-[#0a66c2]">{item.avgEngagement}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-[#0a66c2] h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, item.avgEngagement * 15)}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-400 space-y-1">
                  <Layers className="w-8 h-8 mx-auto text-slate-300 stroke-1" />
                  <p className="font-medium text-slate-600">No Post Formats Analyzed Yet</p>
                  <p className="text-[11px] text-slate-400">
                    Publish posts in Carousel, Text, or Article formats to compare audience retention.
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 bg-blue-50/50 p-3 rounded-lg text-[11px] text-blue-900 leading-relaxed">
                💡 <strong>Posting Recommendation:</strong> Tuesday & Thursday mornings (8:30 AM – 10:00 AM Asia/Kolkata) trigger LinkedIn's fastest first-90-minute algorithmic comment velocity.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Published Posts Breakdown */}
      <Card className="border-slate-200">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Published Posts Performance</CardTitle>
            <CardDescription className="text-xs">
              Live post reach, reactions, and automated feedback loops
            </CardDescription>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {publishedPosts.length} Published
          </span>
        </CardHeader>

        <CardContent className="p-0">
          {publishedPosts.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {publishedPosts.map((post) => (
                <div
                  key={post._id || post.id}
                  className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={post.format === 'carousel' ? 'linkedin' : 'secondary'} className="capitalize">
                        {post.format?.replace('_', ' ') || 'text'}
                      </Badge>
                      <span className="text-xs text-slate-400">{post.publishedAt || 'Published'}</span>
                    </div>

                    <p className="text-sm text-slate-800 line-clamp-2 font-medium">
                      {post.content.split('\n')[0]}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>
                        <strong>{post.metrics?.impressions?.toLocaleString() || 1}</strong> views
                      </span>
                      <span>•</span>
                      <span>
                        <strong>{post.metrics?.reactions || 0}</strong> reactions
                      </span>
                      <span>•</span>
                      <span>
                        <strong>{post.metrics?.comments || 0}</strong> comments
                      </span>
                      <span>•</span>
                      <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                        {post.metrics?.engagementRate || 0}% engagement
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onSelectForOptimization(post)}
                      className="text-xs gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#0a66c2]" />
                      Extract Formula
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">No Posts Published Yet</p>
              <p>Go to the <strong>Weekly Planner</strong> tab to review and approve your 7-day content schedule.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
