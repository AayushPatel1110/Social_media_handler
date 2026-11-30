import axios from 'axios'
import { ENV } from '../../config/env.js'
import type { AIProviderInterface } from './AIProviderInterface.js'

export class GeminiProvider implements AIProviderInterface {
  name: 'gemini' = 'gemini'
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model: string = 'gemini-2.5-flash-lite') {
    this.apiKey = apiKey || process.env.GEMINI_API_KEY || ENV.GEMINI_API_KEY
    this.model = model
  }

  private getKey(): string {
    return this.apiKey || process.env.GEMINI_API_KEY || ENV.GEMINI_API_KEY
  }

  isConfigured(): boolean {
    const key = this.getKey()
    return Boolean(key && key.length > 5 && !key.includes('your_'))
  }

  async generateText(prompt: string, systemPrompt?: string): Promise<string> {
    const key = this.getKey()
    if (!key || key.includes('your_')) {
      throw new Error('Gemini API key is not configured.')
    }

    const candidateModels = [this.model, 'gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-flash-latest']
    const uniqueModels = Array.from(new Set(candidateModels))

    let lastError: any = null

    for (const modelName of uniqueModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${key}`

        const payload: any = {
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
        }

        if (systemPrompt) {
          payload.systemInstruction = {
            parts: [{ text: systemPrompt }],
          }
        }

        const response = await axios.post(url, payload, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000,
        })

        const candidate = response.data?.candidates?.[0]?.content?.parts?.[0]?.text
        if (candidate) {
          return candidate
        }
      } catch (err: any) {
        lastError = err
        const status = err.response?.status
        const msg = err.response?.data?.error?.message || err.message
        console.warn(`[GeminiProvider] Model ${modelName} returned status ${status}: ${msg}. Trying next candidate model...`)
      }
    }

    const detail = lastError?.response?.data?.error?.message || lastError?.message || 'Gemini generateContent failed'
    throw new Error(`Gemini API error: ${detail}`)
  }

  async generateStructuredJson<T>(prompt: string, systemPrompt?: string): Promise<T> {
    const jsonPrompt = `${prompt}\n\nIMPORTANT: Return ONLY a valid JSON object matching the requested schema. Do not enclose in markdown codeblocks (\`\`\`json). Just the raw JSON.`
    const raw = await this.generateText(jsonPrompt, systemPrompt)
    
    // Robustly extract JSON object or array from the response text
    const jsonMatch = raw.match(/(\{[\s\S]*\}|\[[\s\S]*\])/)
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]) as T
      } catch (e) {
        // Fallback to strip markdown code blocks
        const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
        return JSON.parse(cleaned) as T
      }
    }

    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    return JSON.parse(cleaned) as T
  }
}
