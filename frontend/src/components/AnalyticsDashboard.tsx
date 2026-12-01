import React from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Eye, ThumbsUp, MessageSquare, BarChart2, PenLine } from 'lucide-react'

interface AnalyticsDashboardProps {
  onSelectForOptimization: (post: any) => void
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ onSelectForOptimization }) => {
  const { posts, timeseriesData, analyticsOverview } = useAppStore()

  const publishedPosts = posts.filter((p) => p.status === 'published')
  const totalImpressions = analyticsOverview?.totalImpressions ?? 0
  const avgEngagementRate = analyticsOverview?.engagementRate ?? 0
  const totalReactions = analyticsOverview?.totalReactions ?? 0
  const totalComments = analyticsOverview?.totalComments ?? 0
  const chartData = timeseriesData || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">Stats</h1>
        <p className="text-xs text-muted-foreground">
          Overview of your published LinkedIn posts.
        </p>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span>Views</span>
              <Eye className="w-4 h-4 text-[#0a66c2]" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {totalImpressions.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span>Likes</span>
              <ThumbsUp className="w-4 h-4 text-[#0a66c2]" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {totalReactions.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span>Comments</span>
              <MessageSquare className="w-4 h-4 text-[#0a66c2]" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {totalComments.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span>Engagement</span>
              <BarChart2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-foreground">{avgEngagementRate}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Simple Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Views Over Time</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {chartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="impressions"
                    stroke="#0a66c2"
                    fill="#0a66c2"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-44 flex items-center justify-center text-xs text-muted-foreground">
              Publish a post to start tracking your stats here.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Published Posts */}
      {publishedPosts.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Published Posts</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 divide-y divide-border">
            {publishedPosts.slice(0, 5).map((post) => (
              <div key={post.id || post._id} className="py-3 flex items-start justify-between gap-4">
                <p className="text-xs text-foreground line-clamp-2 flex-1">{post.content}</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onSelectForOptimization(post)}
                  className="h-7 px-2.5 text-xs shrink-0"
                >
                  <PenLine className="w-3 h-3" />
                  Reuse
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
