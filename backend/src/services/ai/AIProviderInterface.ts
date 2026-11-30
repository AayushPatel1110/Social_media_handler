export interface AIProviderInterface {
  name: 'gemini' | 'groq' | 'openrouter'
  isConfigured(): boolean
  generateText(prompt: string, systemPrompt?: string): Promise<string>
  generateStructuredJson<T>(prompt: string, systemPrompt?: string): Promise<T>
}

export interface GeneratedPostProposal {
  dayOfWeek: string // e.g. 'Monday', 'Tuesday'
  dateStr: string // YYYY-MM-DD
  topic: 'AI and LLMs' | 'Full Stack Development' | 'Cybersecurity' | 'General Tech'
  format: 'text_only' | 'image' | 'carousel' | 'article'
  hook: string
  content: string
  tags: string[]
  recommendedTime: string // e.g. "09:30"
  rationale: string
  hookScore: number
}

export interface GeneratedWeeklyPlan {
  weekStarting: string
  theme: string
  posts: GeneratedPostProposal[]
  strategySummary: string
}
