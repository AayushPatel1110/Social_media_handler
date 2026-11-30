import axios from 'axios'
import { ENV } from '../../config/env.js'
import type { AIProviderInterface } from './AIProviderInterface.js'

export class OpenRouterProvider implements AIProviderInterface {
  name: 'openrouter' = 'openrouter'
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model: string = 'anthropic/claude-3.5-sonnet') {
    this.apiKey = apiKey || ENV.OPENROUTER_API_KEY
    this.model = model
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.length > 5 && !this.apiKey.includes('your_'))
  }

  async generateText(prompt: string, systemPrompt?: string): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('OpenRouter API key is not configured.')
    }

    const messages: any[] = []
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt })
    }
    messages.push({ role: 'user', content: prompt })

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: this.model,
        messages,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://postpulse.ai',
          'X-Title': 'PostPulse AI',
        },
        timeout: 30000,
      }
    )

    const text = response.data?.choices?.[0]?.message?.content
    if (!text) throw new Error('Empty response from OpenRouter API')
    return text
  }

  async generateStructuredJson<T>(prompt: string, systemPrompt?: string): Promise<T> {
    const jsonPrompt = `${prompt}\n\nIMPORTANT: Return ONLY valid JSON without markdown wrapping.`
    const raw = await this.generateText(jsonPrompt, systemPrompt)
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    return JSON.parse(cleaned) as T
  }
}
