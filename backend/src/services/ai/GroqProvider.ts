import OpenAI from 'openai'
import { ENV } from '../../config/env.js'
import type { AIProviderInterface } from './AIProviderInterface.js'

export class GroqProvider implements AIProviderInterface {
  name: 'groq' = 'groq'
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model: string = 'openai/gpt-oss-20b') {
    this.apiKey = apiKey || process.env.GROQ_API_KEY || ENV.GROQ_API_KEY
    this.model = model
  }

  private getKey(): string {
    return this.apiKey || process.env.GROQ_API_KEY || ENV.GROQ_API_KEY
  }

  isConfigured(): boolean {
    const key = this.getKey()
    return Boolean(key && key.length > 5 && !key.includes('your_'))
  }

  async generateText(prompt: string, systemPrompt?: string): Promise<string> {
    const key = this.getKey()
    if (!key || key.includes('your_')) {
      throw new Error('Groq API key is not configured.')
    }

    const client = new OpenAI({
      apiKey: key,
      baseURL: 'https://api.groq.com/openai/v1',
      timeout: 30000,
    })

    const candidateModels = Array.from(new Set([this.model, 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile']))
    let lastError: any = null

    for (const modelName of candidateModels) {
      try {
        const response = await client.responses.create({
          model: modelName,
          ...(systemPrompt ? { instructions: systemPrompt } : {}),
          input: prompt,
        })

        if (response.output_text?.trim()) {
          return response.output_text.trim()
        }
      } catch (err: any) {
        lastError = err
        console.warn(`[GroqProvider] responses.create failed for ${modelName}: ${err.message}`)

        // Fallback to chat.completions if responses endpoint rejects a model/payload
        try {
          const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = []
          if (systemPrompt) messages.push({ role: 'system', content: systemPrompt })
          messages.push({ role: 'user', content: prompt })

          const completion = await client.chat.completions.create({
            model: modelName,
            messages,
            temperature: 0.7,
          })

          const text = completion.choices?.[0]?.message?.content?.trim()
          if (text) return text
        } catch (chatErr: any) {
          lastError = chatErr
          console.warn(`[GroqProvider] chat.completions failed for ${modelName}: ${chatErr.message}`)
        }
      }
    }

    throw new Error(`Groq API error: ${lastError?.message || 'Empty response from Groq API'}`)
  }

  async generateStructuredJson<T>(prompt: string, systemPrompt?: string): Promise<T> {
    const jsonPrompt = `${prompt}\n\nIMPORTANT: Return ONLY valid JSON without markdown codeblocks or explanations.`
    const raw = await this.generateText(jsonPrompt, systemPrompt)

    const jsonMatch = raw.match(/(\{[\s\S]*\}|\[[\s\S]*\])/)
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]) as T
      } catch {
        // Fallback to stripping markdown fences
      }
    }

    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    return JSON.parse(cleaned) as T
  }
}
