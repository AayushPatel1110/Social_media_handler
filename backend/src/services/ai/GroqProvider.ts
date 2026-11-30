import axios from 'axios'
import { ENV } from '../../config/env.js'
import type { AIProviderInterface } from './AIProviderInterface.js'

export class GroqProvider implements AIProviderInterface {
  name: 'groq' = 'groq'
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model: string = 'llama-3.3-70b-versatile') {
    this.apiKey = apiKey || ENV.GROQ_API_KEY
    this.model = model
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.length > 5 && !this.apiKey.includes('your_'))
  }

  async generateText(prompt: string, systemPrompt?: string): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('Groq API key is not configured.')
    }

    const messages: any[] = []
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt })
    }
    messages.push({ role: 'user', content: prompt })

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: this.model,
        messages,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    )

    const text = response.data?.choices?.[0]?.message?.content
    if (!text) throw new Error('Empty response from Groq API')
    return text
  }

  async generateStructuredJson<T>(prompt: string, systemPrompt?: string): Promise<T> {
    const jsonPrompt = `${prompt}\n\nIMPORTANT: Return ONLY valid JSON without backticks or explanations.`
    const raw = await this.generateText(jsonPrompt, systemPrompt)
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    return JSON.parse(cleaned) as T
  }
}
