import React, { useState, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'
import { WeeklyPlannerView } from '@/components/WeeklyPlannerView'
import { PostComposer } from '@/components/PostComposer'
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard'
import { InsightsReviewEngine } from '@/components/InsightsReviewEngine'
import { PostsQueueManager } from '@/components/PostsQueueManager'
import { LinkedInSettingsView } from '@/components/LinkedInSettingsView'
import { AutomationSettingsView } from '@/components/AutomationSettingsView'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Calendar,
  PenTool,
  BarChart3,
  Lightbulb,
  Layers,
  Settings,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  Server,
} from 'lucide-react'

// Official LinkedIn SVG Icon
const LinkedInIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
  </svg>
)

export function App() {
  const [activeTab, setActiveTab] = useState<
    'planner' | 'composer' | 'analytics' | 'insights' | 'queue' | 'linkedin' | 'settings'
  >('planner')

  const [composerSeedContent, setComposerSeedContent] = useState<string>('')

  const {
    backendOnline,
    linkedInAccount,
    isLinkedInConnected,
    isApiConfigured,
    weeklyStats,
    posts,
    insights,
    notification,
    fetchInitialData,
    createPost,
    publishPostNow,
    deletePost,
    setNotification,
  } = useAppStore()

  const handleDirectLinkedInLogin = async () => {
    try {
      const data = await api.getLinkedInAuthUrl()
      if (data.authUrl) {
        window.location.href = data.authUrl
        return
      }
    } catch (err: any) {
      setNotification(`OAuth initiation failed: ${err.message}`)
    }
    setActiveTab('linkedin')
  }

  useEffect(() => {
    fetchInitialData()

    // Handle LinkedIn OAuth return parameters
    const params = new URLSearchParams(window.location.search)
    const liStatus = params.get('linkedin')
    const liMsg = params.get('message')
    const liName = params.get('name')

    if (liStatus === 'connected') {
      useAppStore.getState().setNotification(`🎉 Successfully connected LinkedIn account: ${liName || 'Your Profile'}!`)
      setActiveTab('linkedin')
      window.history.replaceState({}, document.title, window.location.pathname)
    } else if (liStatus === 'error') {
      useAppStore.getState().setNotification(`❌ LinkedIn OAuth: ${liMsg || 'Authentication failed. Please check your credentials or connect directly below.'}`)
      setActiveTab('linkedin')
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  const handleOpenInComposer = (post: any) => {
    setComposerSeedContent(post.content)
    setActiveTab('composer')
  }

  const handleExtractFromTopPost = (post: any) => {
    const lines = post.content.split('\n')
    const hook = lines[0] || ''
    const newDraft = `${hook.replace(/\d+%/g, '85%')}\n\nHere is the updated blueprint we learned from deploying this in production:\n\n1. Focus on signal over noise\n2. Iterate with immediate customer feedback\n3. Automate repetitive maintenance steps\n\nWhat is your perspective on this? Let's discuss in the comments 👇\n\n#leadership #engineering #productivity #strategy`

    setComposerSeedContent(newDraft)
    setActiveTab('composer')
  }

  const handleGenerateFromInsight = (insight: any, newBlueprint: string) => {
    setComposerSeedContent(newBlueprint)
    setActiveTab('composer')
  }

  const handlePublishFromComposer = (newPostData: any) => {
    createPost({
      ...newPostData,
      status: 'published',
      approvalStatus: 'approved',
    })
  }

  const handleScheduleFromComposer = (newPostData: any, scheduleDate: string) => {
    createPost({
      ...newPostData,
      status: 'scheduled',
      approvalStatus: 'approved',
      scheduledAt: scheduleDate,
    })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Toast Alert */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Disconnected Account Global Top Warning Banner */}
      {!isLinkedInConnected && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-semibold flex items-center justify-between border-b border-amber-600">
          <div className="flex items-center gap-2 max-w-4xl mx-auto w-full">
            <AlertTriangle className="w-4 h-4 shrink-0 text-slate-950" />
            <span>
              No LinkedIn account connected yet. Connect your personal profile to enable live publishing and scheduling.
            </span>
            <div className="ml-auto flex items-center gap-2 shrink-0">
              {isApiConfigured ? (
                <button
                  onClick={handleDirectLinkedInLogin}
                  className="hover:opacity-90 cursor-pointer bg-[#0a66c2] text-white px-3.5 py-1 rounded-full text-[11px] font-bold"
                >
                  Login with LinkedIn
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('linkedin')}
                  className="underline hover:text-white cursor-pointer bg-slate-950 text-white px-3 py-0.5 rounded-full text-[11px] font-bold"
                >
                  Connect My Account
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0a66c2] text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <LinkedInIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">
                  PostPulse AI
                </span>
                <span className="text-[10px] font-bold text-[#0a66c2] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  SaaS Ready
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                AI Social Media Manager • 7 Posts/Wk • Asia/Kolkata
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="hidden xl:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('planner')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'planner'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-[#0a66c2]" />
              Weekly Planner & Approvals
              {weeklyStats.pendingCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold">
                  {weeklyStats.pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('composer')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'composer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenTool className="w-3.5 h-3.5 text-blue-600" />
              AI Studio & Post
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'analytics'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
              Analytics
            </button>

            <button
              onClick={() => setActiveTab('insights')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'insights'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              AI Insights
            </button>

            <button
              onClick={() => setActiveTab('queue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'queue'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-purple-600" />
              Queue ({posts.length})
            </button>
          </nav>

          {/* Right Header Status & Settings Pills */}
          <div className="flex items-center gap-2">
            {/* Backend API Health Indicator */}
            <div
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-medium bg-slate-50 text-slate-600"
              title={backendOnline ? 'Express Backend is Online' : 'Connecting to Backend on Port 5000'}
            >
              <Server className="w-3 h-3 text-slate-400" />
              <span>API:</span>
              <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
              <span className="font-semibold">{backendOnline ? 'Online' : 'Local'}</span>
            </div>

            {/* LinkedIn Account Connection Pill */}
            <button
              onClick={() => setActiveTab('linkedin')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all text-xs font-semibold ${
                isLinkedInConnected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
              title="LinkedIn OAuth & Scopes Status"
            >
              <span className={`w-2 h-2 rounded-full ${isLinkedInConnected ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              <span>{isLinkedInConnected ? linkedInAccount?.name || 'LinkedIn Active' : 'Connect Account'}</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`p-2 rounded-xl border transition-all ${
                activeTab === 'settings'
                  ? 'border-blue-500 bg-blue-50 text-[#0a66c2]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="Automation & AI Provider Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* User Avatar if connected */}
            {isLinkedInConnected && linkedInAccount?.avatarUrl && (
              <img
                src={linkedInAccount.avatarUrl}
                alt={linkedInAccount.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
            )}
          </div>
        </div>

        {/* Secondary Sub-Nav Bar for Medium/Small screens */}
        <div className="xl:hidden flex items-center justify-start gap-1 overflow-x-auto border-t border-slate-100 bg-white py-2 px-3 text-xs">
          <button
            onClick={() => setActiveTab('planner')}
            className={`px-2.5 py-1 rounded-md font-semibold shrink-0 flex items-center gap-1 ${
              activeTab === 'planner' ? 'bg-[#0a66c2] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Weekly Planner
            {weeklyStats.pendingCount > 0 && (
              <span className="ml-1 px-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-bold">
                {weeklyStats.pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('composer')}
            className={`px-2.5 py-1 rounded-md font-semibold shrink-0 flex items-center gap-1 ${
              activeTab === 'composer' ? 'bg-[#0a66c2] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            AI Studio
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-2.5 py-1 rounded-md font-semibold shrink-0 flex items-center gap-1 ${
              activeTab === 'analytics' ? 'bg-[#0a66c2] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Analytics
          </button>

          <button
            onClick={() => setActiveTab('insights')}
            className={`px-2.5 py-1 rounded-md font-semibold shrink-0 flex items-center gap-1 ${
              activeTab === 'insights' ? 'bg-[#0a66c2] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Insights
          </button>

          <button
            onClick={() => setActiveTab('queue')}
            className={`px-2.5 py-1 rounded-md font-semibold shrink-0 flex items-center gap-1 ${
              activeTab === 'queue' ? 'bg-[#0a66c2] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Queue
          </button>

          <button
            onClick={() => setActiveTab('linkedin')}
            className={`px-2.5 py-1 rounded-md font-semibold shrink-0 flex items-center gap-1 ${
              activeTab === 'linkedin' ? 'bg-[#0a66c2] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            LinkedIn Account
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-2.5 py-1 rounded-md font-semibold shrink-0 flex items-center gap-1 ${
              activeTab === 'settings' ? 'bg-[#0a66c2] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Settings
          </button>
        </div>
      </header>

      {/* Main Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'planner' && (
          <WeeklyPlannerView onOpenInComposer={handleOpenInComposer} />
        )}

        {activeTab === 'composer' && (
          <PostComposer
            key={composerSeedContent}
            author={{
              name: linkedInAccount?.name || 'Your Name',
              headline: linkedInAccount?.headline || 'Your Headline | LinkedIn Creator',
              avatar:
                linkedInAccount?.avatarUrl ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(linkedInAccount?.name || 'LinkedIn User')}`,
              connections: linkedInAccount ? '500+ connections' : '0 connections',
            }}
            insights={insights}
            initialContent={composerSeedContent}
            onPublish={handlePublishFromComposer}
            onSchedule={handleScheduleFromComposer}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard onSelectForOptimization={handleExtractFromTopPost} />
        )}

        {activeTab === 'insights' && (
          <InsightsReviewEngine
            posts={posts as any}
            insights={insights}
            onGenerateFromInsight={handleGenerateFromInsight}
          />
        )}

        {activeTab === 'queue' && (
          <PostsQueueManager
            posts={posts as any}
            onPublishNow={publishPostNow}
            onDeletePost={deletePost}
            onEditInComposer={handleOpenInComposer}
          />
        )}

        {activeTab === 'linkedin' && <LinkedInSettingsView />}

        {activeTab === 'settings' && <AutomationSettingsView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            PostPulse AI • Production-Grade LinkedIn Social Media Automation Platform
          </span>
          <div className="flex items-center gap-3 text-slate-400">
            <span>Official LinkedIn Posts API (202401)</span>
            <span>•</span>
            <span>BullMQ Smart Scheduler</span>
            <span>•</span>
            <span>Strict Approval Gate Active</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
