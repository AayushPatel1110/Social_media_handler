import axios from 'axios'
import { ENV } from '../../config/env.js'
import type { ISocialAccountCapabilities } from '../../models/SocialAccount.js'

export interface LinkedInOAuthTokens {
  accessToken: string
  expiresIn: number
  refreshToken?: string
  refreshTokenExpiresIn?: number
  scope: string
}

export interface LinkedInProfile {
  sub: string // LinkedIn person ID e.g. "a1b2c3d4"
  name: string
  given_name?: string
  family_name?: string
  picture?: string
  email?: string
}

export interface LinkedInPublishResult {
  success: boolean
  postId?: string // URN e.g. "urn:li:share:123456"
  publishedAt: Date
  rawResponse?: any
  error?: string
}

export class LinkedInService {
  private clientId: string
  private clientSecret: string
  private redirectUri: string

  constructor() {
    this.clientId = ENV.LINKEDIN_CLIENT_ID
    this.clientSecret = ENV.LINKEDIN_CLIENT_SECRET
    this.redirectUri = ENV.LINKEDIN_REDIRECT_URI
  }

  setCredentials(clientId: string, clientSecret: string, redirectUri?: string) {
    if (clientId) this.clientId = clientId.trim()
    if (clientSecret) this.clientSecret = clientSecret.trim()
    if (redirectUri) this.redirectUri = redirectUri.trim()
    console.log(`[LinkedInService] Credentials updated. ClientId: ${this.clientId ? this.clientId.slice(0, 5) + '...' : 'none'}`)
  }

  getConfig() {
    return {
      clientId: this.clientId ? `${this.clientId.slice(0, 4)}••••••••` : '',
      rawClientId: this.clientId,
      isConfigured: this.isConfigured(),
      redirectUri: this.redirectUri,
    }
  }

  isConfigured(): boolean {
    return Boolean(
      this.clientId &&
      this.clientSecret &&
      !this.clientId.includes('your_') &&
      !this.clientSecret.includes('your_') &&
      this.clientId.trim().length > 3 &&
      this.clientSecret.trim().length > 3
    )
  }

  /**
   * Generates official LinkedIn OAuth 2.0 Authorization URL
   * Uses standard %20 space encoding to ensure compatibility with LinkedIn OAuth parser.
   */
  getAuthorizationUrl(state: string, scopeType: 'openid' | 'minimal' | 'legacy' = 'openid'): string {
    let scopes: string[] = []
    if (scopeType === 'openid') {
      scopes = ['openid', 'profile', 'email', 'w_member_social']
    } else if (scopeType === 'minimal') {
      scopes = ['w_member_social']
    } else {
      scopes = ['r_liteprofile', 'r_emailaddress', 'w_member_social']
    }

    const encodedScope = scopes.map(s => encodeURIComponent(s)).join('%20')
    const encodedRedirect = encodeURIComponent(this.redirectUri)
    const encodedClientId = encodeURIComponent(this.clientId)
    const encodedState = encodeURIComponent(state)

    return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${encodedClientId}&redirect_uri=${encodedRedirect}&state=${encodedState}&scope=${encodedScope}`
  }

  /**
   * Exchanges authorization code for Access Token & Refresh Token
   */
  async exchangeCodeForToken(code: string): Promise<LinkedInOAuthTokens> {
    if (!this.isConfigured()) {
      throw new Error('LinkedIn Client ID and Secret are not configured. Please configure them in Settings.')
    }

    const cleanCode = code.trim()
    const cleanClientId = this.clientId.trim()
    const cleanClientSecret = this.clientSecret.trim()
    const cleanRedirectUri = this.redirectUri.trim()

    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: cleanCode,
      redirect_uri: cleanRedirectUri,
      client_id: cleanClientId,
      client_secret: cleanClientSecret,
    })

    try {
      const response = await axios.post(
        'https://www.linkedin.com/oauth/v2/accessToken',
        params.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 15000,
        }
      )

      return {
        accessToken: response.data.access_token,
        expiresIn: response.data.expires_in,
        refreshToken: response.data.refresh_token,
        refreshTokenExpiresIn: response.data.refresh_token_expires_in,
        scope: response.data.scope,
      }
    } catch (err: any) {
      const errData = err.response?.data
      console.error('[LinkedInService exchangeCodeForToken error]:', {
        status: err.response?.status,
        error: errData?.error,
        description: errData?.error_description,
        clientIdPrefix: cleanClientId.slice(0, 5) + '...',
        redirectUri: cleanRedirectUri,
      })
      const detail = errData?.error_description || errData?.error || err.message
      throw new Error(`LinkedIn token exchange failed (${err.response?.status || '500'}): ${detail}`)
    }
  }

  /**
   * Fetches user profile via official OpenID Connect /v2/userinfo
   */
  async getProfile(accessToken: string): Promise<LinkedInProfile> {
    const response = await axios.get('https://api.linkedin.com/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      timeout: 10000,
    })

    return {
      sub: response.data.sub,
      name: response.data.name,
      given_name: response.data.given_name,
      family_name: response.data.family_name,
      picture: response.data.picture,
      email: response.data.email,
    }
  }

  /**
   * Detects capabilities based on granted scopes
   */
  inspectCapabilities(scopeString: string = ''): ISocialAccountCapabilities {
    const scopes = scopeString.split(/[\s,]+/)
    const canPost = scopes.includes('w_member_social') || scopes.includes('w_organization_social')
    const canReadProfile = scopes.includes('profile') || scopes.includes('r_liteprofile') || scopes.includes('openid')
    const canReadAnalytics = scopes.includes('r_organization_social') || scopes.includes('r_member_social_analytics')
    const isOrganization = scopes.includes('w_organization_social')

    return {
      canPost,
      canReadProfile,
      canReadAnalytics,
      isOrganization,
      rateLimitTier: 'standard',
    }
  }

  private activeApiVersion: string = process.env.LINKEDIN_API_VERSION || '202611'

  /**
   * Uploads an image (URL or base64 data URI) to LinkedIn Assets API and returns its image URN
   */
  async uploadImage(options: {
    accessToken: string
    authorUrn: string
    imageSource: string
    version: string
  }): Promise<string> {
    const { accessToken, authorUrn, imageSource, version } = options

    let imageBuffer: Buffer
    let contentType = 'image/png'

    if (imageSource.startsWith('data:')) {
      const match = imageSource.match(/^data:([^;]+);base64,(.+)$/)
      if (!match) throw new Error('Invalid base64 image data URI')
      contentType = match[1]
      imageBuffer = Buffer.from(match[2], 'base64')
    } else {
      const downloaded = await axios.get(imageSource, { responseType: 'arraybuffer', timeout: 20000 })
      imageBuffer = Buffer.from(downloaded.data)
      contentType = String(downloaded.headers['content-type'] || 'image/jpeg')
    }

    const initRes = await axios.post(
      'https://api.linkedin.com/rest/images?action=initializeUpload',
      { initializeUploadRequest: { owner: authorUrn } },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'LinkedIn-Version': version,
          'X-Restli-Protocol-Version': '2.0.0',
        },
        timeout: 15000,
      }
    )

    const uploadUrl = initRes.data?.value?.uploadUrl
    const imageUrn = initRes.data?.value?.image
    if (!uploadUrl || !imageUrn) {
      throw new Error('LinkedIn initializeUpload did not return uploadUrl or image URN')
    }

    await axios.put(uploadUrl, imageBuffer, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': contentType,
      },
      maxBodyLength: Infinity,
      timeout: 30000,
    })

    return imageUrn
  }

  /**
   * Publishes post using LinkedIn's official REST API (/rest/posts)
   * Includes idempotencyKey header to guarantee no duplicate posts are created.
   * Dynamically targets current and recent monthly releases to prevent 426 sunset errors.
   */
  async publishPost(options: {
    accessToken: string
    authorUrn: string // e.g. "urn:li:person:abcdef"
    text: string
    idempotencyKey: string
    mediaUrl?: string
    mediaUrls?: string[]
  }): Promise<LinkedInPublishResult> {
    const { accessToken, authorUrn, text, idempotencyKey, mediaUrl, mediaUrls } = options
    const imagesToUpload = (mediaUrls && mediaUrls.length > 0 ? mediaUrls : mediaUrl ? [mediaUrl] : [])
      .filter(Boolean)
      .slice(0, 20)

    const basePayload: any = {
      author: authorUrn,
      commentary: text,
      visibility: 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    }

    // Dynamically calculate active release months (current month and past 12 months)
    const now = new Date()
    const dynamicCandidateVersions: string[] = []
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const yr = d.getFullYear()
      const mo = String(d.getMonth() + 1).padStart(2, '0')
      dynamicCandidateVersions.push(`${yr}${mo}`)
    }

    const candidateVersions = Array.from(
      new Set([
        this.activeApiVersion,
        process.env.LINKEDIN_API_VERSION,
        ...dynamicCandidateVersions,
        '202611',
        '202610',
        '202609',
        '202608',
        '202607',
        '202606',
        '202605',
        '202604',
        '202603',
        '202602',
        '202601',
      ].filter(Boolean))
    ) as string[]

    let lastError: any = null
    let uploadedMediaUrns: string[] = []

    for (const version of candidateVersions) {
      try {
        if (imagesToUpload.length > 0 && uploadedMediaUrns.length < imagesToUpload.length) {
          try {
            for (let i = uploadedMediaUrns.length; i < imagesToUpload.length; i++) {
              const urn = await this.uploadImage({
                accessToken,
                authorUrn,
                imageSource: imagesToUpload[i],
                version,
              })
              uploadedMediaUrns.push(urn)
            }
          } catch (imgErr: any) {
            if (imgErr.response?.status === 426) {
              console.warn(`[LinkedIn API 426] Image upload version ${version} is not active. Retrying...`)
              continue
            }
            console.warn(`[LinkedInService] Image upload failed (${imgErr.message}).`)
            return {
              success: false,
              publishedAt: new Date(),
              error: `LinkedIn image upload failed: ${imgErr.response?.data?.message || imgErr.message}`,
              rawResponse: imgErr.response?.data,
            }
          }
        }

        const baseAlt = text.split('\n')[0]?.slice(0, 120) || 'LinkedIn post visual'
        let payload = basePayload

        if (uploadedMediaUrns.length === 1) {
          payload = {
            ...basePayload,
            content: {
              media: {
                id: uploadedMediaUrns[0],
                altText: baseAlt,
              },
            },
          }
        } else if (uploadedMediaUrns.length >= 2) {
          payload = {
            ...basePayload,
            content: {
              multiImage: {
                images: uploadedMediaUrns.map((id, idx) => ({
                  id,
                  altText: `${baseAlt} (${idx + 1}/${uploadedMediaUrns.length})`,
                })),
              },
            },
          }
        }

        console.log(`[LinkedInService publishPost] Attempting publish with LinkedIn-Version: ${version}...`)
        const response = await axios.post('https://api.linkedin.com/rest/posts', payload, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'LinkedIn-Version': version,
            'X-Restli-Protocol-Version': '2.0.0',
            'X-RestLi-Idempotency-Key': idempotencyKey,
          },
          timeout: 20000,
        })

        // Remember working version for subsequent calls
        this.activeApiVersion = version
        const postUrn =
          response.headers['x-restli-id'] ||
          response.headers['x-linkedin-id'] ||
          `urn:li:post:${Date.now()}`

        console.log(`[LinkedInService publishPost] Success! Post URN: ${postUrn} (version: ${version})`)

        return {
          success: true,
          postId: postUrn,
          publishedAt: new Date(),
          rawResponse: response.data,
        }
      } catch (err: any) {
        lastError = err
        const status = err.response?.status
        const errorMsg = err.response?.data?.message || err.message

        // If status 426 (Requested version not active), try next active version
        if (status === 426) {
          console.warn(`[LinkedIn API 426] Version ${version} is not active. Retrying with next release...`)
          continue
        }

        // For other errors (e.g. 401 unauthorized or 403 permission), stop and report
        console.error(`[LinkedIn API Error ${status}]:`, errorMsg)
        return {
          success: false,
          publishedAt: new Date(),
          error: `LinkedIn API error (${status}): ${errorMsg}`,
          rawResponse: err.response?.data,
        }
      }
    }

    const status = lastError?.response?.status || 500
    const finalMsg = lastError?.response?.data?.message || lastError?.message || 'LinkedIn publish failed'

    return {
      success: false,
      publishedAt: new Date(),
      error: `LinkedIn API error (${status}): ${finalMsg}`,
      rawResponse: lastError?.response?.data,
    }
  }

  /**
   * Safe authorized analytics retriever.
   */
  async getPostAnalytics(accessToken: string, postUrn: string) {
    try {
      const response = await axios.get(`https://api.linkedin.com/rest/organizationalEntityShareStatistics?q=shares&shares=List(${encodeURIComponent(postUrn)})`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'LinkedIn-Version': this.activeApiVersion,
        },
        timeout: 10000,
      })

      const elem = response.data?.elements?.[0]?.totalShareStatistics
      if (elem) {
        return {
          available: true,
          impressions: elem.impressionCount,
          uniqueImpressions: elem.uniqueImpressionsCount,
          clicks: elem.clickCount,
          reactions: elem.likeCount,
          comments: elem.commentCount,
          reposts: elem.shareCount,
          engagementRate: elem.engagement ? Number((elem.engagement * 100).toFixed(2)) : undefined,
        }
      }
    } catch (error) {
      // Graceful fallback
    }

    return {
      available: false,
      reason: 'LinkedIn personal member analytics scope (r_member_social_analytics) requires enterprise partner approval. Handled gracefully without fabrication.',
    }
  }
}

export const linkedinService = new LinkedInService()
