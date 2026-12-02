import React from 'react'
import { useAppStore } from '@/store/useAppStore'
import { api, getDirectLinkedInLoginUrl } from '@/lib/api'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar'
import { Alert, AlertTitle, AlertDescription } from './ui/alert'
import { Separator } from './ui/separator'
import { CheckCircle2, AlertTriangle, ExternalLink, RefreshCw, Trash2 } from 'lucide-react'

export const LinkedInSettingsView: React.FC = () => {
  const {
    linkedInAccount,
    isLinkedInConnected,
    isApiConfigured,
    linkedInConfig,
    configLoaded,
    disconnectLinkedIn,
    fetchInitialData,
    setNotification,
    loading,
  } = useAppStore()

  const envConfigured = isApiConfigured || linkedInConfig.isConfigured

  const handleConnectOAuth = async () => {
    try {
      const data = await api.getLinkedInAuthUrl()
      if (data.authUrl) {
        window.location.href = data.authUrl
        return
      }
    } catch {
      window.location.href = getDirectLinkedInLoginUrl()
      return
    }
    setNotification('Could not initiate LinkedIn login.')
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">LinkedIn Account</h1>
        <p className="text-xs text-muted-foreground">
          Connect your LinkedIn profile once to publish and schedule posts.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          {isLinkedInConnected && linkedInAccount ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={linkedInAccount.avatarUrl} alt={linkedInAccount.name} />
                    <AvatarFallback className="text-sm font-bold">
                      {linkedInAccount.name?.slice(0, 2).toUpperCase() || 'LI'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="font-bold text-foreground text-base truncate">
                      {linkedInAccount.name}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {linkedInAccount.headline}
                    </p>
                  </div>
                </div>
                <Badge variant="success" className="text-xs shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Connected
                </Badge>
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-3">
                <Button variant="outline" size="sm" onClick={handleConnectOAuth} className="text-xs">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reconnect
                </Button>
                <Button variant="destructive" size="sm" onClick={() => disconnectLinkedIn()} className="text-xs">
                  <Trash2 className="w-3.5 h-3.5" />
                  Disconnect
                </Button>
              </div>
            </>
          ) : !configLoaded ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-foreground">Connecting to server...</h2>
                <p className="text-xs text-muted-foreground">
                  The backend may be waking up (takes ~20–40s on Render free tier). You can retry or sign in directly.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchInitialData()}
                  disabled={loading}
                  className="text-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Retry
                </Button>
                <Button
                  variant="linkedin"
                  size="sm"
                  onClick={handleConnectOAuth}
                  className="text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Login with LinkedIn
                </Button>
              </div>
            </div>
          ) : envConfigured ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-foreground">Sign in with LinkedIn</h2>
                <p className="text-xs text-muted-foreground">
                  Authorize your profile once. Your session stays connected across restarts.
                </p>
              </div>
              <Button
                variant="linkedin"
                onClick={handleConnectOAuth}
                disabled={loading}
                className="text-xs shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Login with LinkedIn
              </Button>
            </div>
          ) : (
            <Alert variant="warning">
              <AlertTriangle className="w-4 h-4" />
              <AlertTitle>LinkedIn Login Not Configured</AlertTitle>
              <AlertDescription>
                Add <code>LINKEDIN_CLIENT_ID</code> and <code>LINKEDIN_CLIENT_SECRET</code> in your backend environment variables and redeploy/restart the backend server.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
