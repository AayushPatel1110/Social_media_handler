import React from 'react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar'
import { Separator } from './ui/separator'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Images,
  Sparkles,
  BarChart2,
  Send,
} from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

interface LandingPageProps {
  isLinkedInConnected: boolean
  isApiConfigured: boolean
  accountName?: string
  accountAvatar?: string
  onEnterApp: (tab?: 'composer' | 'planner' | 'queue' | 'analytics' | 'linkedin') => void
  onLoginLinkedIn: () => void
}

const LinkedInIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
)

export const LandingPage: React.FC<LandingPageProps> = ({
  isLinkedInConnected,
  isApiConfigured,
  accountName,
  accountAvatar,
  onEnterApp,
  onLoginLinkedIn,
}) => {
  const initials = (accountName || 'AP')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Minimal Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0a66c2] text-white flex items-center justify-center">
              <LinkedInIcon className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight text-base">PostPulse</span>
          </div>

          <nav className="hidden sm:flex items-center gap-6 text-xs font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {isLinkedInConnected ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEnterApp('linkedin')}
                  className="h-8 px-2.5 gap-2 text-xs rounded-full"
                >
                  <Avatar className="h-5 w-5 border-0">
                    <AvatarImage src={accountAvatar} alt={accountName || 'User'} />
                    <AvatarFallback className="text-[10px]">{initials}</AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline max-w-[110px] truncate">{accountName}</span>
                </Button>

                <Button
                  variant="linkedin"
                  size="sm"
                  onClick={() => onEnterApp('composer')}
                  className="h-8 px-3.5 text-xs rounded-full"
                >
                  Open Studio
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </>
            ) : (
              <Button
                variant="linkedin"
                size="sm"
                onClick={isApiConfigured ? onLoginLinkedIn : () => onEnterApp('linkedin')}
                className="h-8 px-3.5 text-xs rounded-full"
              >
                <LinkedInIcon className="w-3.5 h-3.5" />
                Login with LinkedIn
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-14 text-center space-y-6">
          <Badge variant="linkedin" className="px-3 py-1 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            Simple LinkedIn Publishing &amp; Weekly AI Planner
          </Badge>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground max-w-2xl mx-auto leading-[1.12]">
            Write, preview, and publish LinkedIn posts without the clutter.
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Draft posts with drag-and-drop photos, review a full week of AI-generated drafts, and publish directly to your LinkedIn profile in one click.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {isLinkedInConnected ? (
              <>
                <Button
                  variant="linkedin"
                  size="lg"
                  onClick={() => onEnterApp('composer')}
                  className="rounded-full px-7 text-sm"
                >
                  Open Studio
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => onEnterApp('planner')}
                  className="rounded-full px-6 text-sm"
                >
                  <CalendarDays className="w-4 h-4 text-[#0a66c2]" />
                  View Weekly Plan
                </Button>
              </>
            ) : (
              <Button
                variant="linkedin"
                size="lg"
                onClick={isApiConfigured ? onLoginLinkedIn : () => onEnterApp('linkedin')}
                className="rounded-full px-7 text-sm"
              >
                <LinkedInIcon className="w-4 h-4" />
                Login with LinkedIn
              </Button>
            )}
          </div>

          {/* Minimal Product Showcase Card */}
          <div className="pt-8">
            <Card className="overflow-hidden border-border shadow-md text-left bg-card">
              <div className="px-4 py-2.5 border-b border-border bg-muted/40 flex items-center justify-between text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>
                <span className="font-medium">PostPulse Studio</span>
                <span className="w-10" />
              </div>

              <CardContent className="p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-muted/15">
                <div className="md:col-span-7 space-y-4">
                  <div className="bg-background rounded-xl border border-border p-4 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Draft Composer</span>
                      <span>Ready to publish</span>
                    </div>
                    <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                      Shipping faster isn&apos;t about working longer hours. It&apos;s about removing the tiny daily friction between an idea and getting it live.
                      <br />
                      <br />
                      Here is our 3-step workflow every Monday morning 👇
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <Badge variant="secondary" className="text-[11px]">
                        <Images className="w-3 h-3" />
                        3 photos attached
                      </Badge>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#0a66c2] px-3 py-1 rounded-md">
                        <Send className="w-3 h-3" />
                        Publish Now
                      </span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-5 space-y-2.5">
                  {[
                    { day: 'Monday', status: 'Published', variant: 'success' as const },
                    { day: 'Tuesday', status: 'Approved', variant: 'linkedin' as const },
                    { day: 'Wednesday', status: 'Needs Review', variant: 'warning' as const },
                  ].map((item) => (
                    <div
                      key={item.day}
                      className="bg-background rounded-xl border border-border px-4 py-3 flex items-center justify-between text-xs shadow-2xs"
                    >
                      <span className="font-semibold text-foreground">{item.day}</span>
                      <Badge variant={item.variant} className="text-[10px]">
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Everything you need, nothing you don&apos;t
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Designed to get your LinkedIn posts written and published in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6 space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#0a66c2] flex items-center justify-center">
                  <Images className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-sm text-foreground">
                  Write &amp; Drop Multi-Image Posts
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Drop 1 to 20 photos directly into the editor, preview your post live, and publish straight to LinkedIn.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-sm text-foreground">
                  Weekly AI Drafts &amp; Approval
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Generate 7 days of drafts in one click. Nothing gets scheduled or posted without your approval.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                  <BarChart2 className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-sm text-foreground">
                  Clean Queue &amp; Post Stats
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Manage scheduled, published, and draft posts in one place and check views, likes, and comments.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <Card className="bg-muted/30">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight">How it works</h2>
                  <p className="text-xs text-muted-foreground">
                    Go from blank page to published post in three simple steps.
                  </p>
                </div>
                {isLinkedInConnected ? (
                  <Button
                    variant="linkedin"
                    size="sm"
                    onClick={() => onEnterApp('composer')}
                    className="rounded-full text-xs w-fit"
                  >
                    Open Studio
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                ) : (
                  <Button
                    variant="linkedin"
                    size="sm"
                    onClick={isApiConfigured ? onLoginLinkedIn : () => onEnterApp('linkedin')}
                    className="rounded-full text-xs w-fit"
                  >
                    <LinkedInIcon className="w-3.5 h-3.5" />
                    Login with LinkedIn
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    step: '01',
                    title: 'Connect LinkedIn',
                    desc: 'Sign in once with your LinkedIn account. Your session stays connected across restarts.',
                  },
                  {
                    step: '02',
                    title: 'Write or Review',
                    desc: 'Write your own post with photos, or review 7 AI-drafted posts in Weekly Plan.',
                  },
                  {
                    step: '03',
                    title: 'Publish or Schedule',
                    desc: 'Click Publish Now to post immediately, or pick a date and time to schedule.',
                  },
                ].map((s) => (
                  <div key={s.step} className="bg-background rounded-xl border border-border p-4 space-y-1.5">
                    <span className="text-[11px] font-bold text-[#0a66c2]">{s.step}</span>
                    <h3 className="text-sm font-semibold text-foreground">{s.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Proper Footer */}
      <footer className="border-t border-border bg-card/60 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-8">
            <div className="sm:col-span-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#0a66c2] text-white flex items-center justify-center">
                  <LinkedInIcon className="w-3.5 h-3.5" />
                </div>
                <span className="font-bold text-sm text-foreground">PostPulse</span>
              </div>
              <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                Minimal LinkedIn studio for writing, previewing, scheduling, and publishing posts directly with one click.
              </p>
            </div>

            {isLinkedInConnected && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">Product</h4>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li>
                    <button type="button" onClick={() => onEnterApp('composer')} className="hover:text-foreground cursor-pointer">
                      Write a Post
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onEnterApp('planner')} className="hover:text-foreground cursor-pointer">
                      Weekly Plan
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onEnterApp('queue')} className="hover:text-foreground cursor-pointer">
                      Posts Queue
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onEnterApp('analytics')} className="hover:text-foreground cursor-pointer">
                      Stats
                    </button>
                  </li>
                </ul>
              </div>
            )}

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">Resources</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <a href="#features" className="hover:text-foreground transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-foreground transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => onEnterApp('linkedin')} className="hover:text-foreground cursor-pointer">
                    LinkedIn Account
                  </button>
                </li>
                <li>
                  <a
                    href="https://github.com/AayushPatel1110/Social_media_handler"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>© {CURRENT_YEAR} Aayush Patel. All rights reserved.</p>
            <p>Built by Aayush Patel • Powered by Official LinkedIn REST API</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
