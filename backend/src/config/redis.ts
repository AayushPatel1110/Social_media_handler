import { Redis } from 'ioredis'
import { ENV } from './env.js'

let redisClient: Redis | null = null
let isRedisAvailable = false

export function getRedisClient(): Redis | null {
  if (redisClient) return redisClient

  try {
    redisClient = new Redis(ENV.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      lazyConnect: true,
      retryStrategy(times) {
        if (times > 3) {
          console.warn('[Redis] Connection not available. Queue will use graceful in-memory scheduler fallback for offline dev.')
          return null
        }
        return Math.min(times * 1000, 3000)
      },
    })

    redisClient.on('connect', () => {
      isRedisAvailable = true
      console.log('[Redis] Connected successfully to', ENV.REDIS_URL)
    })

    redisClient.on('error', (err) => {
      isRedisAvailable = false
      // Suppress spamming logs if local redis is not running
    })

    redisClient.connect().catch(() => {
      isRedisAvailable = false
    })

    return redisClient
  } catch (error) {
    console.warn('[Redis] Initialization error:', (error as Error).message)
    return null
  }
}

export function isRedisConnected(): boolean {
  return isRedisAvailable
}
