import React, { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  Settings,
  Cpu,
  Clock,
  CheckCircle2,
  Sliders,
  Sparkles,
  Shield,
  Layers,
} from 'lucide-react'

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
    setNotification('✅ Automation and AI preferences saved!')
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Automation & AI Strategy Settings
        </h2>
        <p className="text-sm text-slate-500">
          Configure autopilot scheduling, multi-provider AI engine, and technical niche quotas
        </p>
      </div>

      {/* Main Settings Form */}
      <div className="space-y-4">
        {/* AI Provider Card */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#0a66c2]" />
                <CardTitle className="text-base font-semibold">AI Intelligence Provider</CardTitle>
              </div>
              <Badge variant="linkedin">Multi-Provider Abstraction</Badge>
            </div>
            <CardDescription className="text-xs">
              Select which LLM model powers weekly strategy generation and hook optimization
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Gemini */}
              <div
                onClick={() => setProvider('gemini')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  provider === 'gemini'
                    ? 'border-[#0a66c2] bg-blue-50/40 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-sm text-slate-900">Google Gemini</span>
                  <Badge variant="success" className="text-[10px]">Recommended</Badge>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Gemini 1.5/2.5 Flash with deep context window and fast structured JSON formatting.
                </p>
              </div>

              {/* Groq */}
              <div
                onClick={() => setProvider('groq')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  provider === 'groq'
                    ? 'border-[#0a66c2] bg-blue-50/40 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-sm text-slate-900">Groq (Llama 3.3)</span>
                  <Badge variant="secondary" className="text-[10px]">Ultra Fast</Badge>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  LPU inference engine delivering 500+ tokens/sec for instantaneous hook rewriting.
                </p>
              </div>

              {/* OpenRouter */}
              <div
                onClick={() => setProvider('openrouter')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  provider === 'openrouter'
                    ? 'border-[#0a66c2] bg-blue-50/40 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-sm text-slate-900">OpenRouter</span>
                  <Badge variant="secondary" className="text-[10px]">Multi-Model</Badge>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Access to Claude 3.5 Sonnet and diverse open-source foundational models.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Autopilot & Strict Approval Rules */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-600" />
                <CardTitle className="text-base font-semibold">Publishing Workflow & Strict Approval</CardTitle>
              </div>
              <Badge variant="success">Safe Autonomy</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="space-y-0.5">
                <span className="font-semibold text-sm text-slate-900 block">
                  Autopilot Content Planning
                </span>
                <p className="text-xs text-slate-500">
                  Automatically generates a new 7-day content batch at the start of each week.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autopilot}
                onChange={(e) => setAutopilot(e.target.checked)}
                className="w-5 h-5 accent-[#0a66c2] rounded cursor-pointer mt-1"
              />
            </div>

            <div className="flex items-start justify-between gap-4 p-3 bg-blue-50/50 rounded-xl border border-blue-200">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#0a66c2]" />
                  <span className="font-semibold text-sm text-slate-900">
                    Mandatory Approval Gate (Strict Mode)
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Enforces that NO generated post will ever be queued or published until you explicitly approve it during the weekly review.
                </p>
              </div>
              <input
                type="checkbox"
                checked={strictApproval}
                onChange={(e) => setStrictApproval(e.target.checked)}
                className="w-5 h-5 accent-[#0a66c2] rounded cursor-pointer mt-1"
              />
            </div>

            {/* Timezone and Time Window */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Target Timezone
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST - UTC+5:30)</option>
                  <option value="America/New_York">America/New_York (EST)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Recommended Daily Drop Time
                </label>
                <input
                  type="text"
                  value={postingTime}
                  onChange={(e) => setPostingTime(e.target.value)}
                  placeholder="09:30"
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Niche Allocation Quotas */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-semibold">Weekly Niche Distribution</CardTitle>
            <CardDescription className="text-xs">
              Configured target ratio: 3 AI and LLMs, 2 Full Stack, 2 Cybersecurity (Total: 7 posts/week)
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 text-xs">
              <span className="font-semibold text-slate-800">1. AI and LLMs</span>
              <span className="font-bold text-[#0a66c2] bg-blue-50 px-2.5 py-1 rounded">3 Posts / Week</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 text-xs">
              <span className="font-semibold text-slate-800">2. Full Stack Development</span>
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded">2 Posts / Week</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 text-xs">
              <span className="font-semibold text-slate-800">3. Cybersecurity</span>
              <span className="font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded">2 Posts / Week</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pt-2">
          <Button variant="linkedin" onClick={handleSave} className="text-xs font-semibold px-6 py-2">
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  )
}
