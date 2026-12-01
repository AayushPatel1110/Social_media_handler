import React from 'react'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Trash2,
  Lock,
} from 'lucide-react'

export const LinkedInSettingsView: React.FC = () => {
  const {
    linkedInAccount,
    isLinkedInConnected,
    isApiConfigured,
    linkedInConfig,
    disconnectLinkedIn,
    setNotification,
    loading,
  } = useAppStore()

  const envConfigured = isApiConfigured || linkedInConfig.isConfigured

  const handleConnectOAuth = async () => {
    try {
      const data = await api.getLinkedInAuthUrl()
      if (data.authUrl) {
        window.location.href = data.authUrl
      }
    } catch (err: any) {
      setNotification(`LinkedIn login failed: ${err.message}`)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          LinkedIn Account Connection
        </h2>
        <p className="text-sm text-slate-500">
          Sign in with your LinkedIn account to enable automated publishing and scheduling.
        </p>
      </div>

      {/* Main Connection Status Card */}
      <Card className="border-slate-200">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#0a66c2] text-white flex items-center justify-center font-bold text-xl shadow-xs">
                in
              </div>
              <div>
                <CardTitle className="text-base font-semibold">LinkedIn Live Connection Status</CardTitle>
                <CardDescription className="text-xs">
                  {isLinkedInConnected
                    ? 'Authenticated and authorized for automated publishing'
                    : 'Sign in with LinkedIn below to connect your profile.'}
                </CardDescription>
              </div>
            </div>

            <Badge
              variant={isLinkedInConnected ? 'success' : 'destructive'}
              className="gap-1 text-xs px-3 py-1 font-semibold"
            >
              {isLinkedInConnected ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Connected & Active
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" /> Disconnected
                </>
              )}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* STATE 1: ACCOUNT IS CONNECTED */}
          {isLinkedInConnected && linkedInAccount ? (
            <div className="space-y-6">
              {/* Profile Card */}
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <img
                  src={linkedInAccount.avatarUrl}
                  alt={linkedInAccount.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-xs"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-base">{linkedInAccount.name}</span>
                    <Badge variant="linkedin" className="text-[10px]">Active Personal Account</Badge>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">{linkedInAccount.headline}</p>
                  <p className="text-[11px] font-mono text-slate-400">
                    URN: {linkedInAccount.accountUrn || 'urn:li:person:connected'}
                  </p>
                </div>
              </div>

              {/* Scopes & Permissions Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Authorized OAuth 2.0 Scopes & API Capabilities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/30 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block font-mono text-[11px]">w_member_social</span>
                      <span className="text-slate-600 text-[11px]">
                        Allows PostPulse AI to publish approved posts directly to your feed.
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/30 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block font-mono text-[11px]">openid & profile</span>
                      <span className="text-slate-600 text-[11px]">
                        Author identity and member URN attribution.
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-blue-200 bg-blue-50/30 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0a66c2] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block font-mono text-[11px]">Idempotency Protection</span>
                      <span className="text-slate-600 text-[11px]">
                        RestLi idempotency key guarantees zero duplicate post submissions.
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-amber-200 bg-amber-50/30 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block font-mono text-[11px]">Member Analytics</span>
                      <span className="text-slate-600 text-[11px]">
                        Requires LinkedIn partner tier; handled without injecting fake data.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleConnectOAuth}
                  className="text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1" />
                  Re-authenticate Token
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => disconnectLinkedIn()}
                  className="text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  Disconnect Account
                </Button>
              </div>
            </div>
          ) : (
            /* STATE 2: NO ACCOUNT CONNECTED - DIRECT LINKEDIN LOGIN */
            <div className="space-y-5">
              {envConfigured ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <h4 className="text-base font-bold text-slate-900">
                      Sign in with LinkedIn
                    </h4>
                    <p className="text-xs text-slate-600 max-w-lg">
                      Authorize your personal LinkedIn profile once to publish approved posts directly to your feed. Your session stays connected across restarts.
                    </p>
                  </div>
                  <Button
                    variant="linkedin"
                    onClick={handleConnectOAuth}
                    disabled={loading}
                    className="text-xs font-semibold px-6 py-2.5 shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                    Login with LinkedIn
                  </Button>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <span className="font-bold text-amber-900 text-sm block">
                      LinkedIn Environment Keys Missing
                    </span>
                    <p className="text-amber-800">
                      Add <code>LINKEDIN_CLIENT_ID</code> and <code>LINKEDIN_CLIENT_SECRET</code> to <code>backend/.env</code> and restart the backend server to enable direct LinkedIn login.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* API Compliance Guidelines Card */}
      <Card className="border-slate-200 bg-slate-50/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-800">
            <Lock className="w-4 h-4 text-[#0a66c2]" />
            Official REST API Compliance Notice
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-slate-600">
          <p>
            🔒 PostPulse AI uses strictly authorized LinkedIn REST endpoints. We never scrape LinkedIn, automate user browser cookies, or bypass security checks, protecting your personal profile from algorithmic throttling or account restrictions.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
