const RENDER_PRODUCTION_API = 'https://social-media-handler-k1m2.onrender.com/api'
const SESSION_STORAGE_KEY = 'postpulse_li_session'

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

const rawApiBase = (import.meta.env.VITE_API_BASE || '').trim().replace(/\/+$/, '')

const API_BASE = rawApiBase
  ? rawApiBase.endsWith('/api')
    ? rawApiBase
    : `${rawApiBase}/api`
  : isLocalhost
    ? '/api'
    : RENDER_PRODUCTION_API

const HEALTH_URL = `${API_BASE.replace(/\/api$/, '')}/health`

export function getSavedLinkedInSession(): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(SESSION_STORAGE_KEY) : null
  } catch {
    return null
  }
}

export function saveLinkedInSession(token: string) {
  try {
    if (typeof window !== 'undefined' && token) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, token)
    }
  } catch {}
}

export function clearLinkedInSession() {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch {}
}

export function getDirectLinkedInLoginUrl(): string {
  return `${API_BASE}/linkedin/login`
}

async function fetchWithRetry(url: string, options: RequestInit, retries = 2): Promise<Response> {
  let lastErr: any = null
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options)
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
        await new Promise((r) => setTimeout(r, 2500))
        continue
      }
      return res
    } catch (err) {
      lastErr = err
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 2500))
      }
    }
  }
  throw lastErr || new Error('Network error reaching backend')
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`
  const savedSession = getSavedLinkedInSession()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(savedSession ? { 'X-LinkedIn-Session': savedSession } : {}),
    ...((options?.headers as Record<string, string>) || {}),
  }

  try {
    const res = await fetchWithRetry(url, { ...options, headers }, isLocalhost ? 0 : 2)
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      throw new Error(errData.error || `HTTP error ${res.status}: ${res.statusText}`)
    }
    return (await res.json()) as T
  } catch (err: any) {
    if (API_BASE === '/api' && isLocalhost) {
      try {
        const directUrl = `http://localhost:5001/api${endpoint}`
        const res2 = await fetch(directUrl, { ...options, headers })
        if (res2.ok) return (await res2.json()) as T
      } catch {}
    }
    console.warn(`[API] Request failed for ${endpoint}:`, err.message)
    throw err
  }
}

export const api = {
  // Healthcheck
  checkHealth: async () => {
    try {
      const target = isLocalhost ? 'http://localhost:5001/health' : HEALTH_URL
      const res = await fetchWithRetry(target, {}, isLocalhost ? 0 : 2)
      return await res.json()
    } catch {
      return { status: 'offline' }
    }
  },

  // Auth
  getMe: () => request<any>('/auth/me'),

  // LinkedIn Integration
  getLinkedInConfig: () => request<{ clientId: string; rawClientId: string; isConfigured: boolean; redirectUri: string }>('/linkedin/config'),
  saveLinkedInConfig: (config: { clientId: string; clientSecret: string; redirectUri?: string }) =>
    request<{ success: boolean; message: string; isConfigured: boolean }>('/linkedin/config', {
      method: 'POST',
      body: JSON.stringify(config),
    }),
  getLinkedInStatus: () => request<{ connected: boolean; account: any; isApiConfigured: boolean; message?: string }>('/linkedin/account'),
  getLinkedInAuthUrl: () => request<{ authUrl: string; isConfigured: boolean }>('/linkedin/auth-url'),
  connectLinkedInManual: (data: { accessToken?: string; name: string; headline?: string; avatarUrl?: string; accountUrn?: string }) =>
    request<{ success: boolean; message: string; account: any }>('/linkedin/connect-manual', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  disconnectLinkedIn: () => request<any>('/linkedin/disconnect', { method: 'POST' }),

  // Planner & Weekly Approval
  getCurrentWeek: () => request<any>('/planner/current-week'),
  generateWeeklyPlan: () => request<any>('/planner/generate-week', { method: 'POST' }),
  approveAllWeekly: () => request<any>('/planner/approve-all', { method: 'POST' }),
  approvePost: (id: string) => request<any>(`/planner/posts/${id}/approve`, { method: 'POST' }),
  rejectPost: (id: string, reason?: string) =>
    request<any>(`/planner/posts/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // Posts
  getPosts: (params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString()
    return request<any[]>(`/posts${query ? `?${query}` : ''}`)
  },
  createPost: (postData: any) =>
    request<any>('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    }),
  updatePost: (id: string, postData: any) =>
    request<any>(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(postData),
    }),
  publishNow: (id: string) => request<any>(`/posts/${id}/publish-now`, { method: 'POST' }),
  deletePost: (id: string) => request<any>(`/posts/${id}`, { method: 'DELETE' }),

  // Analytics
  getAnalyticsOverview: () => request<any>('/analytics/overview'),
  getAnalyticsTimeseries: () => request<any[]>('/analytics/timeseries'),
  syncAnalytics: () => request<any>('/analytics/sync', { method: 'POST' }),

  // Insights
  getInsights: () => request<any[]>('/insights'),

  // Automation Settings
  getAutomationSettings: () => request<any>('/automation/settings'),
  updateAutomationSettings: (settings: any) =>
    request<any>('/automation/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  // AI Studio
  improveHook: (draft: string, style?: string) =>
    request<{ suggestions: string[] }>('/ai/improve-hook', {
      method: 'POST',
      body: JSON.stringify({ draft, style }),
    }),
  polishDraft: (draft: string) =>
    request<{ polished: string }>('/ai/polish-draft', {
      method: 'POST',
      body: JSON.stringify({ draft }),
    }),
}
