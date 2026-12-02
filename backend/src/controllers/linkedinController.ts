import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.js'
import { linkedinService } from '../services/linkedin/LinkedInService.js'
import { SocialAccount } from '../models/SocialAccount.js'
import { isDbConnected } from '../config/database.js'
import { memoryStore } from '../config/memoryStore.js'
import { ENV } from '../config/env.js'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import axios from 'axios'
import jwt from 'jsonwebtoken'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ENV_FILE_PATH = path.resolve(__dirname, '../../.env')

async function cacheAvatarAsDataUrl(url?: string): Promise<string | undefined> {
  if (!url || url.startsWith('data:')) return url
  try {
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000 })
    const contentType = String(res.headers['content-type'] || 'image/jpeg').split(';')[0]
    if (contentType.startsWith('image/') && res.data) {
      return `data:${contentType};base64,${Buffer.from(res.data).toString('base64')}`
    }
  } catch {
    // Fall back to remote URL cleanly
  }
  return undefined
}

export const linkedinController = {
  /**
   * Retrieves OAuth configuration status
   */
  async getConfig(req: AuthenticatedRequest, res: Response) {
    const config = linkedinService.getConfig()
    res.json(config)
  },

  /**
   * Updates LinkedIn OAuth credentials in runtime and persists to .env
   */
  async saveConfig(req: AuthenticatedRequest, res: Response) {
    try {
      const { clientId, clientSecret, redirectUri } = req.body
      if (!clientId || !clientSecret) {
        return res.status(400).json({ error: 'Client ID and Client Secret are required.' })
      }

      linkedinService.setCredentials(clientId, clientSecret, redirectUri)

      // Persist to .env file so restarts never wipe credentials
      try {
        if (fs.existsSync(ENV_FILE_PATH)) {
          let envContent = fs.readFileSync(ENV_FILE_PATH, 'utf8')
          const upsertEnv = (key: string, val: string) => {
            const regex = new RegExp(`^${key}=.*$`, 'm')
            if (regex.test(envContent)) {
              envContent = envContent.replace(regex, `${key}=${val}`)
            } else {
              envContent = `${envContent.trimEnd()}\n${key}=${val}\n`
            }
          }
          upsertEnv('LINKEDIN_CLIENT_ID', clientId.trim())
          upsertEnv('LINKEDIN_CLIENT_SECRET', clientSecret.trim())
          if (redirectUri) {
            upsertEnv('LINKEDIN_REDIRECT_URI', redirectUri.trim())
          }
          fs.writeFileSync(ENV_FILE_PATH, envContent, 'utf8')
          console.log('[linkedinController] Persisted LinkedIn credentials to .env')
        }
      } catch (fileErr: any) {
        console.warn('[linkedinController] Notice: could not persist to .env:', fileErr.message)
      }

      res.json({
        success: true,
        message: 'LinkedIn credentials configured and saved successfully.',
        isConfigured: linkedinService.isConfigured(),
      })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Generates LinkedIn OAuth 2.0 authorization URL
   */
  async getAuthUrl(req: AuthenticatedRequest, res: Response) {
    if (!linkedinService.isConfigured()) {
      return res.status(400).json({
        error: 'LinkedIn Client ID and Secret are not configured yet. Please enter them in the setup panel below.',
        isConfigured: false,
      })
    }

    const scopeType = (req.query.scopeType as any) || 'openid'
    const state = crypto.randomBytes(16).toString('hex') + `_${req.workspaceId}`
    const authUrl = linkedinService.getAuthorizationUrl(state, scopeType)

    res.json({
      authUrl,
      isConfigured: true,
      scopeType,
    })
  },

  /**
   * Direct browser redirect to LinkedIn OAuth 2.0 login page using .env credentials
   */
  async directLogin(req: AuthenticatedRequest, res: Response) {
    if (!linkedinService.isConfigured()) {
      return res.redirect(`${ENV.CLIENT_URL}/?linkedin=error&message=${encodeURIComponent('LinkedIn Client ID and Secret are not configured in backend .env')}`)
    }

    const scopeType = (req.query.scopeType as any) || 'openid'
    const state = crypto.randomBytes(16).toString('hex') + `_${req.workspaceId}`
    const authUrl = linkedinService.getAuthorizationUrl(state, scopeType)
    return res.redirect(authUrl)
  },

  /**
   * Connect with an access token or custom account details directly
   */
  async connectManual(req: AuthenticatedRequest, res: Response) {
    try {
      const { accessToken, name, headline, avatarUrl, accountUrn } = req.body

      let profile = {
        name: name || 'LinkedIn User',
        headline: headline || 'Professional Creator',
        avatar: avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        sub: accountUrn ? accountUrn.replace('urn:li:person:', '') : crypto.randomBytes(6).toString('hex'),
      }

      if (accessToken && accessToken.length > 20) {
        try {
          const liveProfile = await linkedinService.getProfile(accessToken)
          profile.name = liveProfile.name
          if (liveProfile.picture) profile.avatar = liveProfile.picture
          profile.sub = liveProfile.sub
        } catch (e: any) {
          console.warn('[connectManual] Live token lookup failed, saving provided credentials:', e.message)
        }
      }

      const personUrn = accountUrn || `urn:li:person:${profile.sub}`
      const accountData = {
        _id: 'li-' + Date.now(),
        workspaceId: req.workspaceId,
        platform: 'linkedin',
        accountType: 'personal',
        accountUrn: personUrn,
        name: profile.name,
        headline: profile.headline,
        avatarUrl: profile.avatar,
        accessToken: accessToken || 'manual_token_' + Date.now(),
        scopes: ['openid', 'profile', 'email', 'w_member_social'],
        capabilities: {
          canPost: true,
          canReadProfile: true,
          canReadAnalytics: false,
          isOrganization: false,
          rateLimitTier: 'standard',
        },
        status: 'connected',
        tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        lastSyncedAt: new Date(),
      }

      if (isDbConnected()) {
        try {
          const account = await SocialAccount.findOneAndUpdate(
            { workspaceId: req.workspaceId, platform: 'linkedin' },
            accountData,
            { upsert: true, new: true }
          )
          return res.json({ success: true, message: `Connected: ${profile.name}`, account })
        } catch (e) {}
      }

      // Memory Store fallback
      memoryStore.accounts.set(req.workspaceId!, accountData)

      res.json({
        success: true,
        message: `Successfully connected account: ${profile.name}`,
        account: accountData,
      })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Handles OAuth 2.0 redirect callback from LinkedIn
   */
  async handleCallback(req: AuthenticatedRequest, res: Response) {
    const { code, state, error, error_description } = req.query

    if (error) {
      console.error('[LinkedIn OAuth Error]:', error, error_description)
      return res.redirect(`${ENV.CLIENT_URL}/?linkedin=error&message=${encodeURIComponent(String(error_description || error))}`)
    }

    if (!code) {
      return res.status(400).json({ error: 'Missing authorization code' })
    }

    try {
      const tokenData = await linkedinService.exchangeCodeForToken(String(code))
      const profile = await linkedinService.getProfile(tokenData.accessToken)
      const capabilities = linkedinService.inspectCapabilities(tokenData.scope)

      const personUrn = `urn:li:person:${profile.sub}`
      const expiresAt = new Date(Date.now() + tokenData.expiresIn * 1000)

      const stateParts = String(state || '').split('_')
      const targetWorkspaceId = stateParts[1] || req.workspaceId
      const cachedAvatarUrl = await cacheAvatarAsDataUrl(profile.picture)

      const accountData = {
        workspaceId: targetWorkspaceId,
        platform: 'linkedin',
        accountType: 'personal',
        accountUrn: personUrn,
        name: profile.name,
        avatarUrl: profile.picture,
        cachedAvatarUrl,
        email: profile.email,
        accessToken: tokenData.accessToken,
        refreshToken: tokenData.refreshToken,
        tokenExpiresAt: expiresAt,
        scopes: tokenData.scope.split(/[\s,]+/),
        capabilities,
        status: 'connected',
        lastSyncedAt: new Date(),
      }

      if (isDbConnected()) {
        try {
          await SocialAccount.findOneAndUpdate(
            { workspaceId: targetWorkspaceId, platform: 'linkedin' },
            accountData,
            { upsert: true, new: true }
          )
        } catch (e) {}
      }

      memoryStore.accounts.set(targetWorkspaceId!, accountData)

      const sessionToken = jwt.sign(
        {
          accountUrn: personUrn,
          name: profile.name,
          avatarUrl: profile.picture,
          email: profile.email,
          accessToken: tokenData.accessToken,
          refreshToken: tokenData.refreshToken,
          tokenExpiresAt: expiresAt.toISOString(),
          scopes: accountData.scopes,
          capabilities,
        },
        ENV.JWT_SECRET,
        { expiresIn: '60d' }
      )

      console.log(`[LinkedIn Integration] Connected LinkedIn account: ${profile.name} (${personUrn})`)
      res.redirect(
        `${ENV.CLIENT_URL}/?linkedin=connected&name=${encodeURIComponent(profile.name)}&session=${encodeURIComponent(sessionToken)}`
      )
    } catch (err: any) {
      console.error('[LinkedIn OAuth Callback Exception]:', err.message)
      res.redirect(`${ENV.CLIENT_URL}/?linkedin=error&message=${encodeURIComponent(err.message)}`)
    }
  },

  /**
   * Retrieves active LinkedIn account for the workspace
   */
  async getAccountStatus(req: AuthenticatedRequest, res: Response) {
    try {
      let account: any = null

      if (isDbConnected()) {
        try {
          account = await SocialAccount.findOne({
            workspaceId: req.workspaceId,
            platform: 'linkedin',
            status: 'connected',
          })
        } catch (e) {}
      }

      if (!account && memoryStore.accounts.has(req.workspaceId!)) {
        account = memoryStore.accounts.get(req.workspaceId!)
      }
      if (!account && memoryStore.accounts.size > 0) {
        account = memoryStore.accounts.values().next().value
      }

      if (!account) {
        return res.json({
          connected: false,
          account: null,
          isApiConfigured: linkedinService.isConfigured(),
          message: 'No LinkedIn account connected yet.',
        })
      }

      const isExpired = account.tokenExpiresAt ? new Date(account.tokenExpiresAt) < new Date() : false

      if (account.avatarUrl && !account.cachedAvatarUrl && account.avatarUrl.startsWith('http')) {
        const cached = await cacheAvatarAsDataUrl(account.avatarUrl)
        if (cached) {
          account.cachedAvatarUrl = cached
          if (!isDbConnected() && memoryStore.accounts.has(account.workspaceId || req.workspaceId!)) {
            memoryStore.accounts.set(account.workspaceId || req.workspaceId!, account)
          }
        }
      }

      res.json({
        connected: !isExpired,
        account: {
          id: account._id,
          name: account.name,
          headline: account.headline || 'LinkedIn Creator',
          avatarUrl: account.cachedAvatarUrl || account.avatarUrl || '',
          accountUrn: account.accountUrn,
          scopes: account.scopes,
          capabilities: account.capabilities,
          status: isExpired ? 'expired' : account.status,
          tokenExpiresAt: account.tokenExpiresAt,
          lastSyncedAt: account.lastSyncedAt,
        },
        isApiConfigured: linkedinService.isConfigured(),
      })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  /**
   * Disconnects LinkedIn account
   */
  async disconnect(req: AuthenticatedRequest, res: Response) {
    try {
      if (isDbConnected()) {
        try {
          await SocialAccount.deleteMany({
            workspaceId: req.workspaceId,
            platform: 'linkedin',
          })
        } catch (e) {}
      }
      memoryStore.accounts.delete(req.workspaceId!)
      res.json({ success: true, message: 'LinkedIn account disconnected.' })
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },
}
