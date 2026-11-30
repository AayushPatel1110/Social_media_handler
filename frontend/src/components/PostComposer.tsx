import React, { useState, useId } from 'react'
import type { AuthorProfile, LinkedInPost, PostFormat, PostInsight } from '@/types/linkedin'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { LinkedInFeedPreview } from './LinkedInFeedPreview'
import {
  Sparkles,
  Send,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  FileText,
  Image as ImageIcon,
  Layers,
  Wand2,
  Copy,
  Hash,
  Share2,
} from 'lucide-react'

interface PostComposerProps {
  author: AuthorProfile
  insights: PostInsight[]
  onPublish: (post: Omit<LinkedInPost, 'id'>) => void
  onSchedule: (post: Omit<LinkedInPost, 'id'>, scheduleDate: string) => void
  initialContent?: string
}

export const PostComposer: React.FC<PostComposerProps> = ({
  author,
  insights,
  onPublish,
  onSchedule,
  initialContent = '',
}) => {
  const [content, setContent] = useState(initialContent || '')

  const [format, setFormat] = useState<PostFormat>('text_only')
  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    d.setHours(9, 30, 0, 0)
    return d.toISOString().slice(0, 16)
  })
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [notification, setNotification] = useState<string | null>(null)
  const scheduleInputId = useId()

  // Character calculation
  const charCount = content.length
  const hookThreshold = 210
  const firstLine = content.split('\n')[0] || ''

  // Evaluation Metrics based on historical winning patterns
  const hasHook = firstLine.length > 15 && firstLine.length <= 160
  const hasSpacing = content.includes('\n\n')
  const hasBullets = content.includes('•') || content.includes('1.') || content.includes('-')
  const hasCTA = content.toLowerCase().includes('comment') || content.toLowerCase().includes('what') || content.includes('?') || content.includes('👇')
  const hasTags = (content.match(/#\w+/g) || []).length >= 2

  let score = 40
  if (hasHook) score += 20
  if (hasSpacing) score += 15
  if (hasBullets) score += 15
  if (hasCTA) score += 10

  const handleApplyInsight = (insightId: string) => {
    if (insightId === 'insight-1') {
      // Contrarian hook
      setContent(prev => {
        const lines = prev.split('\n')
        lines[0] = "Most teams do this completely backwards."
        lines.splice(1, 0, "", "Here's what top performers do instead:")
        return lines.join('\n')
      })
      notify("Applied: Contrarian & Curiosity Hook pattern")
    } else if (insightId === 'insight-2') {
      // Bullet formatting
      setContent(prev => {
        return `${prev}\n\nHere is the exact step-by-step breakdown:\n\n1. Identify the primary constraint\n2. Automate the low-variance steps\n3. Protect focused uninterrupted time\n\nWhat would you add to this list? 👇`
      })
      notify("Applied: High-retention numbered framework")
    }
  }

  const handleSmartPolish = () => {
    // Automatically optimize formatting, line breaks, and hook based on insights
    const lines = content.split('\n').filter(l => l.trim().length > 0)
    if (lines.length > 0) {
      const polished = [
        lines[0],
        "",
        lines[1] ? lines[1] : "Here's the breakdown of what really works:",
        "",
        ...lines.slice(2).map(l => l.startsWith('1.') || l.startsWith('•') || l.startsWith('-') ? l : `• ${l}`),
        "",
        "Agree or disagree? Share your perspective below 👇",
        "",
        "#leadership #engineering #productivity #strategy"
      ].join('\n')
      setContent(polished)
      notify("✨ Draft polished using previous top-performing post patterns!")
    }
  }

  const handleGenerateTemplate = (type: 'contrarian' | 'framework' | 'lessons') => {
    if (type === 'contrarian') {
      setContent(
`Stop optimizing for output volume. Optimize for output leverage.

Most founders and tech leads brag about shipping 20 features a month.
None of them matter if customers only love one of them.

Here's the framework that 10x'd our team's impact:

1. Ruthless elimination of 'nice to have' roadmaps.
2. Obsessive focus on the single bottleneck metric.
3. Rapid prototype feedback within 48 hours.

Less noise, higher signal.

What's one metric you stopped tracking this year? 👇

#leadership #startups #productmanagement #tech`
      )
    } else if (type === 'framework') {
      setContent(
`The 3-layer architecture for scaling reliable software in 2026:

Too many engineering teams overcomplicate before finding product-market fit.
Here is the blueprint we used to handle 10M requests/day without headaches:

• Layer 1: Edge caching for all static & read-heavy assets
• Layer 2: Lean transactional backend with strict idempotency keys
• Layer 3: Asynchronous job queues for anything exceeding 200ms latency

Simple systems survive high stress.
Complex systems fail in unpredictable ways.

Save this for your next architecture review 📌

#softwareengineering #architecture #cloud #techleadership`
      )
    } else {
      setContent(
`4 painful mistakes I made scaling our first B2B product (so you don't have to):

1. Building custom billing from scratch instead of using standard APIs. (Cost: 3 months of dev time).
2. Delaying customer feedback until features looked 'perfect'.
3. Ignoring database indexing until query timeouts took down our staging environment.
4. Hiring for resume pedigree over hands-on problem-solving agility.

Every mistake was an expensive lesson, but every lesson made our engineering culture 10x stronger.

Which lesson resonates most with your journey?

#buildinpublic #startups #softwareengineering #growth`
      )
    }
    notify(`Generated blueprint: ${type.toUpperCase()}`)
  }

  const notify = (msg: string) => {
    setNotification(msg)
    setTimeout(() => setNotification(null), 3500)
  }

  const handlePublishNow = () => {
    if (!content.trim()) {
      notify("Please enter content before publishing.")
      return
    }
    const extractedTags = (content.match(/#\w+/g) || []).map(t => t.toLowerCase())
    onPublish({
      content,
      format,
      tags: extractedTags,
      status: 'published',
      hookScore: Number((score / 10).toFixed(1)),
      sentiment: 'educational',
    })
  }

  const handleConfirmSchedule = () => {
    if (!content.trim()) {
      notify("Please enter content before scheduling.")
      return
    }
    const extractedTags = (content.match(/#\w+/g) || []).map(t => t.toLowerCase())
    const formattedDate = scheduledDate.replace('T', ' ')
    onSchedule({
      content,
      format,
      tags: extractedTags,
      status: 'scheduled',
      scheduledFor: formattedDate,
      hookScore: Number((score / 10).toFixed(1)),
      sentiment: 'thought_provoking',
    }, formattedDate)
    setShowScheduleModal(false)
  }

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Top Banner / Template Generator Bar */}
      <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-sky-50 border border-blue-200/70 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#0a66c2]" />
            <h3 className="font-semibold text-slate-900 text-base">
              AI Optimization Engine & Pattern Generator
            </h3>
            <Badge variant="linkedin">Analytics-Driven</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Generate new posts modeled after your top-performing posts (3.8x higher reach pattern).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleGenerateTemplate('contrarian')}
            className="text-xs bg-white/90"
          >
            ⚡ Contrarian Hook
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleGenerateTemplate('framework')}
            className="text-xs bg-white/90"
          >
            📋 3-Layer Blueprint
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleGenerateTemplate('lessons')}
            className="text-xs bg-white/90"
          >
            💡 Lessons Learned
          </Button>
          <Button
            size="sm"
            variant="linkedin"
            onClick={handleSmartPolish}
            className="text-xs"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Auto-Polish Draft
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Col: Composer Editor */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Post Composer</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">Craft, format, and optimize for LinkedIn's algorithm</p>
              </div>

              {/* Format selection */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setFormat('text_only')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                    format === 'text_only' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Text Only
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('carousel')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 ${
                    format === 'carousel' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-3 h-3 text-[#0a66c2]" />
                  Carousel
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('image')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 ${
                    format === 'image' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <ImageIcon className="w-3 h-3" />
                  Image
                </button>
              </div>
            </CardHeader>

            <CardContent className="pt-4 space-y-4">
              {/* Textarea */}
              <div className="relative">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What do you want to share with your professional network?"
                  className="w-full min-h-[300px] p-4 text-sm text-slate-900 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-sans leading-relaxed resize-y bg-slate-50/30"
                />

                {/* Hook cutoff visualization indicator */}
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500 px-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">First 210 chars (Feed Hook):</span>
                    {content.length >= hookThreshold ? (
                      <span className="text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> "...see more" boundary active
                      </span>
                    ) : (
                      <span className="text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Full post visible without cutoff
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-slate-500">
                    {charCount} characters • {content.split(/\s+/).filter(Boolean).length} words
                  </div>
                </div>
              </div>

              {/* Quick Hook and Structure Boosters */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-700 block mb-2">
                  Recommended High-Performance Insights:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyInsight('insight-1')}
                    className="p-2.5 text-left rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <span>⚡ Insert Contrarian Hook</span>
                      <span className="text-emerald-600 text-[11px] font-bold">+280% Reach</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      "90% of people do X wrong..." structure
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyInsight('insight-2')}
                    className="p-2.5 text-left rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <span>📋 Add 1-2-3 Framework</span>
                      <span className="text-emerald-600 text-[11px] font-bold">+65% Comments</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Adds clean spacing & scannable items
                    </p>
                  </button>
                </div>
              </div>

              {/* Real-time Post Health & Algorithm Score */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">Post Virality & Optimization Score</span>
                    <Badge variant={score >= 80 ? 'success' : score >= 60 ? 'warning' : 'destructive'}>
                      {score}/100
                    </Badge>
                  </div>
                  <span className="text-xs text-slate-500">
                    {score >= 80 ? 'High probability of organic reach' : 'Needs hook or spacing tuning'}
                  </span>
                </div>

                {/* Score Progress Bar */}
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mb-3">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${score}%` }}
                  ></div>
                </div>

                {/* Checklist */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className={`flex items-center gap-1.5 ${hasHook ? 'text-emerald-700' : 'text-slate-500'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasHook ? 'text-emerald-600' : 'text-slate-300'}`} />
                    Punchy Hook
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasSpacing ? 'text-emerald-700' : 'text-slate-500'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasSpacing ? 'text-emerald-600' : 'text-slate-300'}`} />
                    White Spacing
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasBullets ? 'text-emerald-700' : 'text-slate-500'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasBullets ? 'text-emerald-600' : 'text-slate-300'}`} />
                    Scannable List
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasCTA ? 'text-emerald-700' : 'text-slate-500'}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${hasCTA ? 'text-emerald-600' : 'text-slate-300'}`} />
                    Ending Question / CTA
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(content)
                      notify("📋 Post text copied to clipboard!")
                    }}
                    className="text-xs"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </Button>
                </div>

                <div className="flex items-center gap-2.5">
                  <Button
                    variant="outline"
                    onClick={() => setShowScheduleModal(true)}
                    className="text-xs font-semibold"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#0a66c2]" />
                    Schedule Post
                  </Button>
                  <Button
                    variant="linkedin"
                    onClick={handlePublishNow}
                    className="text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Publish to LinkedIn Now
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Live LinkedIn Preview */}
        <div className="lg:col-span-5 space-y-4">
          <LinkedInFeedPreview
            author={author}
            content={content}
            format={format}
            mediaTitle="High-Velocity Architecture Blueprint"
          />

          {/* Quick Posting Advice Widget */}
          <Card className="border-slate-200/90 bg-white">
            <CardHeader className="py-3 px-4 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#0a66c2]" />
                  Best Recommended Posting Slot
                </span>
                <Badge variant="linkedin">Peak Window</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4 text-xs space-y-2 text-slate-600">
              <p className="font-semibold text-slate-900">
                Tuesday & Thursday between 8:30 AM – 10:00 AM (Your local time)
              </p>
              <p>
                Industry performance benchmarks show that professional audiences engage most heavily during morning focus windows (8:30 AM – 10:00 AM), with 60% of lifetime post engagement recorded within the first 90 minutes.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#0a66c2]" />
                Schedule LinkedIn Post
              </h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Pick the date and time to automatically post to LinkedIn. The suggested time matches your audience's peak engagement window.
            </p>

            <div className="space-y-2">
              <label htmlFor={scheduleInputId} className="text-xs font-semibold text-slate-700 block">
                Target Publish Date & Time
              </label>
              <input
                id={scheduleInputId}
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 text-xs text-blue-900 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#0a66c2] shrink-0 mt-0.5" />
              <span>
                Tip: Your historical data shows posts scheduled on weekday mornings outperform afternoon posts by <strong>+180%</strong>.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowScheduleModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="linkedin"
                size="sm"
                onClick={handleConfirmSchedule}
              >
                Confirm & Schedule
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
