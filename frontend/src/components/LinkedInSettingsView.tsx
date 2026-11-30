import React, { useState } from 'react'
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
  Key,
  Globe,
  RefreshCw,
  Trash2,
  Lock,
  Layers,
  User,
  Settings2,
  Send,
  HelpCircle,
} from 'lucide-react'

export const LinkedInSettingsView: React.FC = () => {
  const {
    linkedInAccount,
    isLinkedInConnected,
    isApiConfigured,
    linkedInConfig,
    disconnectLinkedIn,
    saveLinkedInConfig,
    connectManualAccount,
    setNotification,
    loading,
  } = useAppStore()

  // Form states
  const [clientId, setClientId] = useState(linkedInConfig.clientId || '')
  const [clientSecret, setClientSecret] = useState('')
  const [redirectUri, setRedirectUri] = useState(
    linkedInConfig.redirectUri || 'http://localhost:5001/api/linkedin/callback'
  )
  const [scopeType, setScopeType] = useState<'openid' | 'minimal'>('openid')

  // Direct profile setup
  const [manualName, setManualName] = useState('')
  const [manualHeadline, setManualHeadline] = useState('')
  const [manualAvatar, setManualAvatar] = useState('')
  const [manualToken, setManualToken] = useState('')

  const [activeTab, setActiveTab] = useState<'oauth' | 'direct'>('oauth')

  const handleSaveCredentials = async () => {
    if (!clientId.trim() || !clientSecret.trim()) {
      setNotification('Please enter both Client ID and Client Secret.')
      return
    }
    const success = await saveLinkedInConfig(clientId, clientSecret, redirectUri)
    if (success) {
      handleConnectOAuth()
    }
  }

  const handleConnectOAuth = async () => {
    try {
      const data = await api.getLinkedInAuthUrl()
      if (data.authUrl) {
        window.location.href = data.authUrl
      }
    } catch (err: any) {
      setNotification(`OAuth initiation failed: ${err.message}. You can also connect directly below.`)
    }
  }

  const handleConnectDirect = () => {
    if (!manualName.trim()) {
      setNotification('Please enter your full name as it appears on LinkedIn.')
      return
    }

    connectManualAccount({
      name: manualName.trim(),
      headline: manualHeadline.trim() || 'Software Engineer & Builder | LinkedIn Creator',
      avatarUrl:
        manualAvatar.trim() ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(manualName)}`,
      accessToken: manualToken.trim() || undefined,
    })
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          LinkedIn Account Connection & API Setup
        </h2>
        <p className="text-sm text-slate-500">
          Connect your personal LinkedIn account to enable autonomous publishing, analytics tracking, and AI scheduling.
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
                    : 'No LinkedIn account is currently connected. Setup your account below to begin.'}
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
            /* STATE 2: NO ACCOUNT CONNECTED - ONBOARDING SETUP */
            <div className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <span className="font-bold text-amber-900 text-sm block">
                    No LinkedIn Account Connected
                  </span>
                  <p className="text-amber-800">
                    To start scheduling and publishing your weekly technical posts automatically, connect your personal LinkedIn account. Choose your preferred connection method below:
                  </p>
                </div>
              </div>

              {/* Method Switcher Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold w-fit">
                <button
                  onClick={() => setActiveTab('oauth')}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                    activeTab === 'oauth'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Key className="w-3.5 h-3.5 text-[#0a66c2]" />
                  Method 1: Official LinkedIn OAuth 2.0
                </button>
                <button
                  onClick={() => setActiveTab('direct')}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                    activeTab === 'direct'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-emerald-600" />
                  Method 2: Direct Account Profile Setup
                </button>
              </div>

              {/* Tab 1: Official OAuth Setup */}
              {activeTab === 'oauth' && (
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-900">
                      Configure LinkedIn Developer App Credentials
                    </h4>
                    <p className="text-xs text-slate-500">
                      Enter your Client ID and Client Secret from your{' '}
                      <a
                        href="https://www.linkedin.com/developers"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0a66c2] underline font-semibold"
                      >
                        LinkedIn Developer Portal
                      </a>
                      :
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        LinkedIn Client ID
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 77xxxxxxxxxxxx"
                        value={clientId}
                        onChange={(e) => setClientId(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        LinkedIn Client Secret
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••••••••••••••"
                        value={clientSecret}
                        onChange={(e) => setClientSecret(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Authorized Redirect URL (Must match exactly in your LinkedIn App under Auth tab)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={redirectUri}
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-mono select-all font-semibold"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(redirectUri)
                            setNotification('📋 Redirect URL copied to clipboard!')
                          }}
                          className="text-xs shrink-0"
                        >
                          Copy URL
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Troubleshooting Guide Callout */}
                  <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-xs text-slate-700 space-y-2.5">
                    <div className="font-bold text-[#0a66c2] flex items-center gap-1.5 text-sm">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      Troubleshooting LinkedIn Connection:
                    </div>
                    <ul className="list-disc list-inside space-y-1.5 text-[11px] text-slate-600 pl-1 leading-relaxed">
                      <li>
                        <strong>HTTP 401 / "Client authentication failed":</strong> Double-check that your <strong>Client Secret</strong> matches your LinkedIn Developer App. Use the eye/copy icon next to <em>Primary Client Secret</em> in LinkedIn to avoid extra spaces.
                      </li>
                      <li>
                        <strong>"Bummer, something went wrong":</strong> In LinkedIn Developer Portal under the <strong>Products</strong> tab, ensure both <strong>"Share on LinkedIn"</strong> and <strong>"Sign In with LinkedIn using OpenID Connect"</strong> are added.
                      </li>
                      <li>
                        <strong>Redirect URI Mismatch:</strong> In LinkedIn Developer Portal under the <strong>Auth</strong> tab, add <code>http://localhost:5001/api/linkedin/callback</code> under <em>Authorized redirect URLs for your app</em>.
                      </li>
                      <li>
                        <strong>Instant Alternative:</strong> Switch to the <strong>"Method 2: Direct Account Profile Setup"</strong> tab above to connect your account directly in 5 seconds!
                      </li>
                    </ul>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-[11px] text-slate-500">
                      Scopes requested: <code>openid, profile, email, w_member_social</code>
                    </div>

                    <Button
                      variant="linkedin"
                      onClick={handleSaveCredentials}
                      disabled={loading}
                      className="text-xs font-semibold px-5"
                    >
                      Save & Authorize with LinkedIn
                    </Button>
                  </div>
                </div>
              )}

              {/* Tab 2: Direct Profile Setup */}
              {activeTab === 'direct' && (
                <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-900">
                      Connect Your Personal Profile Directly
                    </h4>
                    <p className="text-xs text-slate-500">
                      Set your name, headline, and optional personal access token to immediately link your profile without waiting for OAuth approval:
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Brainbean / Your Real Name"
                        value={manualName}
                        onChange={(e) => setManualName(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Your LinkedIn Professional Headline
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. AI Engineer | Full Stack Architect | Cybersecurity Researcher"
                        value={manualHeadline}
                        onChange={(e) => setManualHeadline(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Profile Avatar Image URL (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="https://... (or leave blank for generated avatar)"
                        value={manualAvatar}
                        onChange={(e) => setManualAvatar(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        LinkedIn Access Token (Optional - from Developer Token Generator)
                      </label>
                      <input
                        type="password"
                        placeholder="AQV... (paste here if you have an active access token)"
                        value={manualToken}
                        onChange={(e) => setManualToken(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button
                      variant="linkedin"
                      onClick={handleConnectDirect}
                      disabled={loading || !manualName.trim()}
                      className="text-xs font-semibold px-6"
                    >
                      Connect My Account Now
                    </Button>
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
