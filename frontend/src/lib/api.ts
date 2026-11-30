const API_BASE = import.meta.env.VITE_API_BASE || '/api'

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`
  const headers = {
    'Content-Type': 'application/json',
    ...(options?.headers || {}),
  }

  try {
    const res = await fetch(url, { ...options, headers })
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      throw new Error(errData.error || `HTTP error ${res.status}: ${res.statusText}`)
    }
    return (await res.json()) as T
  } catch (err: any) {
    // If relative /api proxy failed, fallback directly to port 5001
    if (API_BASE === '/api') {
      try {
        const directUrl = `http://localhost:5001/api${endpoint}`
        const res2 = await fetch(directUrl, { ...options, headers })
        if (res2.ok) return (await res2.json()) as T
      } catch (e) {}
    }
    console.warn(`[API] Request failed for ${endpoint}:`, err.message)
    throw err
  }
}

export const api = {
  // Healthcheck
  checkHealth: async () => {
    try {
      const res = await fetch('http://localhost:5001/health')
      return await res.json()
    } catch (e) {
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
