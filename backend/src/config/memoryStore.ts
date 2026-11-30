// Persistent file-backed state store for offline development when local MongoDB is not running.
// Automatically persists to backend/data/localStore.json so user sessions, connected accounts,
// and posts survive server reboots and tsx watch restarts.

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ENV } from './env.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../../data')
const STORE_FILE = path.join(DATA_DIR, 'localStore.json')

class PersistentMap<K extends string, V> extends Map<K, V> {
  private onMutate?: () => void

  constructor(entries?: readonly (readonly [K, V])[] | null, onMutate?: () => void) {
    super(entries)
    this.onMutate = onMutate
  }

  set(key: K, value: V): this {
    super.set(key, value)
    this.onMutate?.()
    return this
  }

  delete(key: K): boolean {
    const res = super.delete(key)
    if (res) this.onMutate?.()
    return res
  }

  clear(): void {
    super.clear()
    this.onMutate?.()
  }
}

interface MemoryStoreState {
  accounts: PersistentMap<string, any>
  posts: PersistentMap<string, any>
  strategies: PersistentMap<string, any>
  insights: PersistentMap<string, any>
  settings: PersistentMap<string, any>
}

// Ensure data directory exists
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
} catch (e) {
  console.warn('[Store] Could not create data directory:', e)
}

let saveTimeout: NodeJS.Timeout | null = null

function saveToDisk() {
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => {
    try {
      const data = {
        accounts: Array.from(memoryStore.accounts.entries()),
        posts: Array.from(memoryStore.posts.entries()),
        strategies: Array.from(memoryStore.strategies.entries()),
        insights: Array.from(memoryStore.insights.entries()),
        settings: Array.from(memoryStore.settings.entries()),
      }
      fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8')
    } catch (err: any) {
      console.warn('[Store] Failed to write local store to disk:', err.message)
    }
  }, 100)
}

function loadInitialData(): {
  accounts: [string, any][]
  posts: [string, any][]
  strategies: [string, any][]
  insights: [string, any][]
  settings: [string, any][]
} {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8')
      const parsed = JSON.parse(raw)
      return {
        accounts: parsed.accounts || [],
        posts: parsed.posts || [],
        strategies: parsed.strategies || [],
        insights: parsed.insights || [],
        settings: parsed.settings || [],
      }
    }
  } catch (err: any) {
    console.warn('[Store] Failed to load local store from disk:', err.message)
  }
  return { accounts: [], posts: [], strategies: [], insights: [], settings: [] }
}

const initial = loadInitialData()

export const memoryStore: MemoryStoreState = {
  accounts: new PersistentMap(initial.accounts, saveToDisk),
  posts: new PersistentMap(initial.posts, saveToDisk),
  strategies: new PersistentMap(initial.strategies, saveToDisk),
  insights: new PersistentMap(initial.insights, saveToDisk),
  settings: new PersistentMap(initial.settings, saveToDisk),
}

// Auto-seed from .env if LINKEDIN_ACCESS_TOKEN is configured in .env and not already present
if (ENV.LINKEDIN_ACCESS_TOKEN) {
  const memberId = ENV.LINKEDIN_MEMBER_ID || 'member'
  const urn = memberId.startsWith('urn:li:') ? memberId : `urn:li:person:${memberId}`
  const existing = Array.from(memoryStore.accounts.values()).find((a: any) => a.platform === 'linkedin')
  if (!existing) {
    const seededAccount = {
      workspaceId: '674b00000000000000000001',
      platform: 'linkedin',
      accountType: 'personal',
      accountUrn: urn,
      name: 'LinkedIn User (.env configured)',
      avatarUrl: '',
      email: '',
      accessToken: ENV.LINKEDIN_ACCESS_TOKEN,
      tokenExpiresAt: new Date(Date.now() + 60 * 24 * 3600 * 1000),
      scopes: ['r_liteprofile', 'w_member_social', 'openid', 'profile', 'email'],
      capabilities: { canPostText: true, canPostMedia: true },
      status: 'connected',
      lastSyncedAt: new Date(),
    }
    memoryStore.accounts.set('674b00000000000000000001', seededAccount)
    console.log('[Store] Auto-loaded LinkedIn credentials from .env')
  }
}
