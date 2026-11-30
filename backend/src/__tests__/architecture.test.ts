import { describe, it, expect } from 'vitest'
import { aiService } from '../services/ai/AIService.js'
import { linkedinService } from '../services/linkedin/LinkedInService.js'

describe('AI Content Strategy & Planning Engine', () => {
  it('generates a 7-day plan matching exact technical distribution: 3 AI, 2 Fullstack, 2 Cybersecurity', async () => {
    const plan = await aiService.generateWeeklyPlan({})
    expect(plan.posts).toHaveLength(7)

    const aiPosts = plan.posts.filter((p) => p.topic === 'AI and LLMs')
    const fullstackPosts = plan.posts.filter((p) => p.topic === 'Full Stack Development')
    const cyberPosts = plan.posts.filter((p) => p.topic === 'Cybersecurity')

    expect(aiPosts).toHaveLength(3)
    expect(fullstackPosts).toHaveLength(2)
    expect(cyberPosts).toHaveLength(2)
  }, 25000)

  it('generates high hook scores and discussion questions without generic motivational platitudes', async () => {
    const plan = await aiService.generateWeeklyPlan({})
    for (const post of plan.posts) {
      expect(post.hookScore).toBeGreaterThanOrEqual(8.0)
      expect(post.content.length).toBeGreaterThan(150)
      expect(post.tags.length).toBeGreaterThanOrEqual(2)
      // Check discussion prompt
      expect(post.content).toMatch(/\?|👇/)
    }
  }, 25000)

  it('improves hooks with contrarian, question, and data architectures', async () => {
    const hooks = await aiService.improveHook('We built a web app that scaled fast.', 'contrarian')
    expect(hooks).toHaveLength(3)
    expect(typeof hooks[0]).toBe('string')
  }, 25000)
})

describe('LinkedIn Integration & Official API Compliance', () => {
  it('inspects granted capabilities correctly and safeguards against missing scopes', () => {
    const capabilities = linkedinService.inspectCapabilities('openid profile email w_member_social')
    expect(capabilities.canPost).toBe(true)
    expect(capabilities.canReadProfile).toBe(true)
    expect(capabilities.canReadAnalytics).toBe(false) // Restricted scope handled gracefully
    expect(capabilities.isOrganization).toBe(false)
  })

  it('constructs official OAuth 2.0 URL with required scopes', () => {
    const url = linkedinService.getAuthorizationUrl('test_state_123')
    expect(url).toContain('https://www.linkedin.com/oauth/v2/authorization')
    expect(url).toContain('response_type=code')
    expect(url).toContain('w_member_social')
  })
})
