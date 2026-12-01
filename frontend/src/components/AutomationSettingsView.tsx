import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { Switch } from './ui/switch'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Separator } from './ui/separator'

export const AutomationSettingsView: React.FC = () => {
  const { automationSettings, updateAutomationSettings, setNotification } = useAppStore()

  const [provider, setProvider] = useState<'gemini' | 'groq' | 'openrouter'>(
    automationSettings?.aiProvider || 'gemini'
  )
  const [autopilot, setAutopilot] = useState<boolean>(automationSettings?.autopilotEnabled ?? true)
  const [timezone, setTimezone] = useState<string>(automationSettings?.preferredTimezone || 'Asia/Kolkata')
  const [postingTime, setPostingTime] = useState<string>(automationSettings?.defaultPostingTime || '09:30')
  const [strictApproval, setStrictApproval] = useState<boolean>(
    automationSettings?.strictApprovalRequired ?? true
  )

  const handleSave = () => {
    updateAutomationSettings({
      ...automationSettings,
      aiProvider: provider,
      autopilotEnabled: autopilot,
      preferredTimezone: timezone,
      defaultPostingTime: postingTime,
      strictApprovalRequired: strictApproval,
    })
    setNotification('Settings saved')
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-xs text-muted-foreground">
          Choose your default posting schedule, approval rules, and AI writing engine.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          {/* Toggles */}
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label htmlFor="autopilot-switch" className="text-sm font-semibold cursor-pointer">
                Auto-draft weekly posts
              </Label>
              <p className="text-xs text-muted-foreground">
                Prepare 7 LinkedIn post drafts at the start of every week.
              </p>
            </div>
            <Switch id="autopilot-switch" checked={autopilot} onCheckedChange={setAutopilot} />
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label htmlFor="approval-switch" className="text-sm font-semibold cursor-pointer">
                Require approval before publishing
              </Label>
              <p className="text-xs text-muted-foreground">
                Never publish a scheduled post without your explicit approval.
              </p>
            </div>
            <Switch id="approval-switch" checked={strictApproval} onCheckedChange={setStrictApproval} />
          </div>

          <Separator />

          {/* Timezone & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="timezone-select">Timezone</Label>
              <select
                id="timezone-select"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="posting-time-input">Default Posting Time</Label>
              <Input
                id="posting-time-input"
                type="text"
                value={postingTime}
                onChange={(e) => setPostingTime(e.target.value)}
                placeholder="09:30"
                className="text-xs"
              />
            </div>
          </div>

          <Separator />

          {/* AI Engine */}
          <div className="space-y-2">
            <Label>AI Writing Engine (with automatic fallback)</Label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'gemini', label: 'Gemini' },
                { id: 'groq', label: 'Groq' },
                { id: 'openrouter', label: 'OpenRouter' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProvider(item.id as any)}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    provider === item.id
                      ? 'border-[#0a66c2] bg-blue-50 text-[#0a66c2]'
                      : 'border-border bg-background text-foreground hover:bg-muted/50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="linkedin" size="sm" onClick={handleSave} className="text-xs px-5">
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
