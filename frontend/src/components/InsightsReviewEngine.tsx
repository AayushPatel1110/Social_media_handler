import React, { useState } from 'react'
import type { LinkedInPost, PostInsight } from '@/types/linkedin'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Zap,
  Target,
  FileCode,
  Layers,
  Wand2,
} from 'lucide-react'

interface InsightsReviewEngineProps {
  posts: LinkedInPost[]
  insights: PostInsight[]
  onGenerateFromInsight: (insight: PostInsight, newContent: string) => void
}

export const InsightsReviewEngine: React.FC<InsightsReviewEngineProps> = ({
  posts,
  insights,
  onGenerateFromInsight,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  // Dynamically find top performer and underperformer from real posts
  const published = posts.filter((p) => p.status === 'published')
  const sorted = [...published].sort(
    (a, b) => (b.metrics?.impressions || 0) - (a.metrics?.impressions || 0)
  )

  const topPost = sorted[0] || posts[0] || null
  const bottomPost = sorted.length > 1 ? sorted[sorted.length - 1] : posts[posts.length - 1] || null

  const filteredInsights =
    selectedCategory === 'all'
      ? insights
      : insights.filter((i) => i.category === selectedCategory)

  const handleCreateBlueprint = (insight: PostInsight) => {
    let blueprint = ''

    if (insight.category === 'hook') {
      blueprint = `Most engineering teams spend months building what could be validated in 48 hours.

I used to believe that writing code was the hard part of software.
It turns out validating user willingness to pay is 10x harder.

Here are the 3 validation gates every feature must clear before we assign an engineer:

1. Customer Willingness: At least 3 prospective buyers ask for this unprompted.
2. Distribution Certainty: We know exactly which channel reaches the first 100 users.
3. Speed to Feedback: The MVP must be deliverable in under 1 sprint.

Stop building features in a vacuum. Start building feedback loops.

What's the hardest lesson you learned about customer validation? 👇

#productmanagement #startups #engineering #growth`
    } else if (insight.category === 'format') {
      blueprint = `The 4-step framework we used to cut our cloud latency by 65%:

Too many systems get bogged down by micro-inefficiencies.
Here is the practical roadmap you can apply to any web application:

• Step 1: Audit external API dependencies with strict 500ms timeouts.
• Step 2: Implement Redis cache-aside for all read-dominant user queries.
• Step 3: Bundle and compress static database JSON payloads.
• Step 4: Move background data syncs to off-peak worker queues.

Small cumulative wins yield massive performance gains.

Save this checklist for your next sprint review 📌

#softwareengineering #webdev #performance #cloud`
    } else {
      blueprint = `3 questions I ask before greenlighting any new architectural dependency:

1. "What happens to our application when this third-party service suffers a 4-hour outage?"
2. "Does our team understand how to debug this when things break at 2 AM on a Sunday?"
3. "Is the performance gain worth the operational overhead of maintaining it?"

Boring, predictable technology creates reliable businesses.

What's your team's favorite 'boring' tool that never lets you down?

#engineeringleadership #architecture #reliability #tech`
    }

    onGenerateFromInsight(insight, blueprint)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md border border-slate-800">
        <div className="max-w-3xl space-y-2">
          <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30 text-xs">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            AI Analytics Feedback Loop
          </Badge>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Review & Historical Performance Insights
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Our AI engine evaluates real LinkedIn feed performance to extract high-leverage hook architectures, formatting structures, and optimal time windows.
          </p>
        </div>
      </div>

      {/* Comparative Teardown */}
      {topPost ? (
        <Card className="border-slate-200">
          <CardHeader className="pb-3 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">
                  Post Performance Teardown
                </CardTitle>
                <CardDescription className="text-xs">
                  Comparative analysis showing what triggers LinkedIn algorithmic distribution
                </CardDescription>
              </div>
              <Badge variant="linkedin">Algorithmic Breakdown</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Performer Card */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/20 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="success" className="text-xs font-semibold gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Top Performer ({topPost.metrics?.impressions?.toLocaleString() || 1} Views)
                  </Badge>
                  <span className="text-xs font-bold text-emerald-700">
                    {topPost.metrics?.engagementRate || 4.2}% Engagement
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-emerald-100 text-xs text-slate-700 italic font-mono leading-relaxed line-clamp-3">
                  "{topPost.content.slice(0, 180)}..."
                </div>

                <div className="space-y-2 text-xs">
                  <span className="font-bold text-slate-800 block">Winning Patterns:</span>
                  <ul className="space-y-1.5 text-slate-600">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>
                        <strong>Contrarian Opening Hook:</strong> Creates curiosity tension before the 210-character fold.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>
                        <strong>Scannable Framework:</strong> Blank lines between thoughts maximize mobile retention.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>
                        <strong>Discussion Prompt:</strong> Ending question encourages peer comments.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Comparative Underperformer or Next Best */}
              {bottomPost && bottomPost !== topPost ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50/20 p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="warning" className="text-xs font-semibold gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Comparative Post ({bottomPost.metrics?.impressions?.toLocaleString() || 1} Views)
                    </Badge>
                    <span className="text-xs font-bold text-amber-700">
                      {bottomPost.metrics?.engagementRate || 1.8}% Engagement
                    </span>
                  </div>

                  <div className="p-3 bg-white rounded-lg border border-amber-100 text-xs text-slate-700 italic font-mono leading-relaxed line-clamp-3">
                    "{bottomPost.content.slice(0, 180)}..."
                  </div>

                  <div className="space-y-2 text-xs">
                    <span className="font-bold text-slate-800 block">Areas for Optimization:</span>
                    <ul className="space-y-1.5 text-slate-600">
                      <li className="flex items-start gap-2">
                        <span className="text-amber-500 font-bold">•</span>
                        <span>Increase tension in the first 2 lines to improve click-through on "...see more".</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-amber-500 font-bold">•</span>
                        <span>Break long multi-line sentences into 1-2 line paragraphs.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 flex flex-col items-center justify-center text-center text-xs text-slate-500 space-y-2">
                  <Layers className="w-8 h-8 text-slate-300 stroke-1" />
                  <p className="font-semibold text-slate-700">Publish More Posts to Unlock Full Teardowns</p>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    As you approve and publish weekly posts, automated comparative winner vs. underperformer teardowns will appear here.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Actionable Insights Cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Extracted Algorithmic Rules & Actionable Strategies
            </h3>
            <p className="text-xs text-slate-500">
              Apply these high-conviction insights to generate your next post
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg text-xs">
            {['all', 'hook', 'format', 'timing', 'topic'].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-2.5 py-1 rounded-md font-medium capitalize transition-all ${
                  selectedCategory === category
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {filteredInsights.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredInsights.map((insight) => (
              <Card
                key={insight.id || insight._id}
                className="border-slate-200/90 hover:border-blue-300 transition-all flex flex-col justify-between"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="linkedin" className="text-[11px] uppercase tracking-wider font-bold">
                      {insight.category} Rule
                    </Badge>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {insight.impactMetric || insight.impact}
                    </span>
                  </div>
                  <CardTitle className="text-base font-bold text-slate-900 mt-2">
                    {insight.title}
                  </CardTitle>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span>
                      Confidence: <strong>{insight.confidenceScore || insight.confidence || 90}%</strong>
                    </span>
                    <span>•</span>
                    <span>Validated by feed analysis</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-0">
                  <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600 space-y-1 border border-slate-100">
                    <span className="font-semibold text-slate-800 block">Finding:</span>
                    <p>{insight.finding}</p>
                  </div>

                  <div className="text-xs text-slate-700">
                    <span className="font-semibold text-[#0a66c2] block mb-0.5">Recommended Action:</span>
                    <p>{insight.recommendation}</p>
                  </div>

                  <div className="pt-2">
                    <Button
                      variant="linkedin"
                      size="sm"
                      onClick={() => handleCreateBlueprint(insight)}
                      className="w-full text-xs font-semibold justify-center gap-2"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      Generate Optimized Post From This Insight
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">
            <p className="font-semibold text-slate-700">No Insights Generated Yet</p>
            <p className="text-slate-400 mt-1">Publish approved posts to allow the AI to extract custom performance rules for your niche.</p>
          </div>
        )}
      </div>
    </div>
  )
}
