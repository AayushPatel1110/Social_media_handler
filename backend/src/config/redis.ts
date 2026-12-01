import { Redis } from 'ioredis'
import net from 'net'
import { ENV } from './env.js'

let redisClient: Redis | null = null
let isRedisAvailable = false

/**
 * Fast non-blocking TCP probe so local dev without Redis never triggers
 * ioredis connection retry loops or unhandled socket errors.
 */
function checkRedisTcpReachable(redisUrl: string, timeoutMs = 400): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const parsed = new URL(redisUrl)
      const host = parsed.hostname || '127.0.0.1'
      const port = parseInt(parsed.port || '6379', 10)

      const socket = net.createConnection({ host, port })
      let settled = false

      const done = (reachable: boolean) => {
        if (settled) return
        settled = true
        socket.destroy()
        resolve(reachable)
      }

      socket.setTimeout(timeoutMs)
      socket.once('connect', () => done(true))
      socket.once('timeout', () => done(false))
      socket.once('error', () => done(false))
    } catch {
      resolve(false)
    }
  })
}

export async function getRedisClient(): Promise<Redis | null> {
  if (redisClient && isRedisAvailable) return redisClient
  if (!ENV.REDIS_URL) return null

  const reachable = await checkRedisTcpReachable(ENV.REDIS_URL)
  if (!reachable) {
    isRedisAvailable = false
    return null
  }

  try {
    redisClient = new Redis(ENV.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: true,
      lazyConnect: true,
      retryStrategy(times) {
        if (times > 2) {
          isRedisAvailable = false
          return null
        }
        return Math.min(times * 500, 1500)
      },
    })

    redisClient.on('ready', () => {
      isRedisAvailable = true
      console.log('[Redis] Connected successfully to', ENV.REDIS_URL)
    })

    redisClient.on('error', () => {
      isRedisAvailable = false
    })

    redisClient.on('close', () => {
      isRedisAvailable = false
    })

    await redisClient.connect()
    isRedisAvailable = true
    return redisClient
  } catch {
    isRedisAvailable = false
    redisClient = null
    return null
  }
}

export function isRedisConnected(): boolean {
  return isRedisAvailable
}
