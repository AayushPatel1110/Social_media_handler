import React, { useState, useEffect, Suspense, lazy } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { api, saveLinkedInSession, getDirectLinkedInLoginUrl } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  PenLine,
  CalendarDays,
  ListChecks,
  BarChart2,
  Settings,
  CheckCircle2,
  X,
} from 'lucide-react'

const LandingPage = lazy(() =>
  import('@/components/LandingPage').then((m) => ({ default: m.LandingPage }))
)
const PostComposer = lazy(() =>
  import('@/components/PostComposer').then((m) => ({ default: m.PostComposer }))
)
const WeeklyPlannerView = lazy(() =>
  import('@/components/WeeklyPlannerView').then((m) => ({ default: m.WeeklyPlannerView }))
)
const PostsQueueManager = lazy(() =>
  import('@/components/PostsQueueManager').then((m) => ({ default: m.PostsQueueManager }))
)
const AnalyticsDashboard = lazy(() =>
  import('@/components/AnalyticsDashboard').then((m) => ({ default: m.AnalyticsDashboard }))
)
const LinkedInSettingsView = lazy(() =>
  import('@/components/LinkedInSettingsView').then((m) => ({ default: m.LinkedInSettingsView }))
)
const AutomationSettingsView = lazy(() =>
  import('@/components/AutomationSettingsView').then((m) => ({ default: m.AutomationSettingsView }))
)

const CURRENT_YEAR = new Date().getFullYear()

const LinkedInIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
)

function ViewFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 w-64 rounded-xl" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  )
}

export function App() {
  const [showLanding, setShowLanding] = useState<boolean>(() => {
    const liStatus = new URLSearchParams(window.location.search).get('linkedin')
    if (liStatus === 'connected' || liStatus === 'error') return false
    return window.location.hash !== '#app'
  })

  const [activeTab, setActiveTab] = useState<
    'composer' | 'planner' | 'queue' | 'analytics' | 'linkedin' | 'settings'
  >(() => {
    const liStatus = new URLSearchParams(window.location.search).get('linkedin')
    return liStatus === 'connected' || liStatus === 'error' ? 'linkedin' : 'composer'
  })

  const enterStudio = (tab: 'composer' | 'planner' | 'queue' | 'analytics' | 'linkedin' | 'settings' = 'composer') => {
    setActiveTab(tab)
    setShowLanding(false)
    window.location.hash = 'app'
  }

  const returnToLanding = () => {
    setShowLanding(true)
    window.history.replaceState({}, document.title, window.location.pathname)
  }

  const [composerSeedContent, setComposerSeedContent] = useState<string>('')

  const {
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
    } catch {
      // Fallback directly to backend OAuth redirect endpoint
      window.location.href = getDirectLinkedInLoginUrl()
      return
    }
    setActiveTab('linkedin')
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const liStatus = params.get('linkedin')
    const liMsg = params.get('message')
    const liName = params.get('name')
    const liSession = params.get('session')

    if (liSession) {
      saveLinkedInSession(liSession)
    }

    fetchInitialData()

    if (liStatus === 'connected') {
      useAppStore.getState().setNotification(`Connected as ${liName || 'LinkedIn User'}`)
      window.history.replaceState({}, document.title, `${window.location.pathname}#app`)
    } else if (liStatus === 'error') {
      useAppStore.getState().setNotification(`LinkedIn login error: ${liMsg || 'Please try again'}`)
      window.history.replaceState({}, document.title, `${window.location.pathname}#app`)
    }
  }, [fetchInitialData])

  const handleOpenInComposer = (post: any) => {
    setComposerSeedContent(post.content)
    setActiveTab('composer')
  }

  const handleExtractFromTopPost = (post: any) => {
    setComposerSeedContent(post.content)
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

  const initials = (linkedInAccount?.name || 'LI')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (showLanding) {
    return (
      <Suspense fallback={<ViewFallback />}>
        <LandingPage
          isLinkedInConnected={isLinkedInConnected}
          isApiConfigured={isApiConfigured}
          accountName={linkedInAccount?.name}
          accountAvatar={linkedInAccount?.avatarUrl}
          onEnterApp={(tab) => enterStudio(tab || 'composer')}
          onLoginLinkedIn={handleDirectLinkedInLogin}
        />
      </Suspense>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Minimal Toast */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="ml-auto text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Clean Minimal Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={returnToLanding}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
            title="Back to Landing Page"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0a66c2] text-white flex items-center justify-center">
              <LinkedInIcon className="w-4 h-4" />
            </div>
            <span className="font-bold text-foreground tracking-tight text-base">
              PostPulse
            </span>
          </button>

          {/* Simple 4-tab Navigation */}
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as any)}
            className="hidden md:flex w-auto"
          >
            <TabsList className="h-9 bg-muted/70">
              <TabsTrigger value="composer" className="text-xs">
                <PenLine className="w-3.5 h-3.5" />
                Write
              </TabsTrigger>
              <TabsTrigger value="planner" className="text-xs">
                <CalendarDays className="w-3.5 h-3.5" />
                Weekly Plan
                {weeklyStats.pendingCount > 0 && (
                  <Badge variant="warning" className="px-1.5 py-0 text-[10px] h-4">
                    {weeklyStats.pendingCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="queue" className="text-xs">
                <ListChecks className="w-3.5 h-3.5" />
                Posts
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs">
                <BarChart2 className="w-3.5 h-3.5" />
                Stats
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Account & Settings */}
          <div className="flex items-center gap-2 shrink-0">
            {isLinkedInConnected && linkedInAccount ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab('linkedin')}
                className="h-8 px-2.5 gap-2 text-xs rounded-full"
              >
                <Avatar className="h-5 w-5 border-0">
                  <AvatarImage src={linkedInAccount.avatarUrl} alt={linkedInAccount.name} />
                  <AvatarFallback className="text-[10px]">{initials}</AvatarFallback>
                </Avatar>
                <span className="max-w-[110px] truncate hidden sm:inline">
                  {linkedInAccount.name}
                </span>
              </Button>
            ) : (
              <Button
                variant="linkedin"
                size="sm"
                onClick={isApiConfigured ? handleDirectLinkedInLogin : () => setActiveTab('linkedin')}
                className="h-8 px-3 text-xs rounded-full"
              >
                Login with LinkedIn
              </Button>
            )}

            <Button
              variant={activeTab === 'settings' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setActiveTab('settings')}
              className="h-8 w-8"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-border bg-background px-3 py-1.5 overflow-x-auto">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-max">
            <TabsList className="h-8 bg-transparent p-0 gap-1">
              <TabsTrigger value="composer" className="text-xs px-2.5 py-1">
                Write
              </TabsTrigger>
              <TabsTrigger value="planner" className="text-xs px-2.5 py-1">
                Weekly Plan
              </TabsTrigger>
              <TabsTrigger value="queue" className="text-xs px-2.5 py-1">
                Posts
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs px-2.5 py-1">
                Stats
              </TabsTrigger>
              <TabsTrigger value="linkedin" className="text-xs px-2.5 py-1">
                Account
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        <Suspense fallback={<ViewFallback />}>
          {activeTab === 'composer' && (
            <PostComposer
              key={composerSeedContent}
              author={{
                name: linkedInAccount?.name || 'Your Name',
                headline: linkedInAccount?.headline || 'LinkedIn Member',
                avatar:
                  linkedInAccount?.avatarUrl ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(linkedInAccount?.name || 'User')}`,
                connections: linkedInAccount ? '500+ connections' : '',
              }}
              insights={insights}
              initialContent={composerSeedContent}
              onPublish={handlePublishFromComposer}
              onSchedule={handleScheduleFromComposer}
            />
          )}

          {activeTab === 'planner' && (
            <WeeklyPlannerView onOpenInComposer={handleOpenInComposer} />
          )}

          {activeTab === 'queue' && (
            <PostsQueueManager
              posts={posts as any}
              onPublishNow={publishPostNow}
              onDeletePost={deletePost}
              onEditInComposer={handleOpenInComposer}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard onSelectForOptimization={handleExtractFromTopPost} />
          )}

          {activeTab === 'linkedin' && <LinkedInSettingsView />}

          {activeTab === 'settings' && <AutomationSettingsView />}
        </Suspense>
      </main>

      <footer className="border-t border-border bg-background py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>© {CURRENT_YEAR} Aayush Patel. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={returnToLanding}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('linkedin')}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              Account
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              Settings
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
export default App
