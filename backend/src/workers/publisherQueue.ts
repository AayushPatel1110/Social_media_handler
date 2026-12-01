import { Queue, Worker, Job } from 'bullmq'
import { getRedisClient, isRedisConnected } from '../config/redis.js'
import { Post, Schedule, PublishingLog, SocialAccount } from '../models/index.js'
import { linkedinService } from '../services/linkedin/LinkedInService.js'
import { isDbConnected } from '../config/database.js'
import { memoryStore } from '../config/memoryStore.js'

export const QUEUE_NAME = 'linkedin-publisher'

let publisherQueue: Queue | null = null
let publisherWorker: Worker | null = null

// Fallback in-memory schedule timeouts for offline development
const inMemoryTimeouts = new Map<string, NodeJS.Timeout>()

export interface PublishJobData {
  postId: string
  workspaceId: string
  socialAccountId: string
  scheduleId?: string
  idempotencyKey: string
}

export async function initPublisherQueue() {
  const redis = await getRedisClient()

  if (redis && isRedisConnected()) {
    try {
      publisherQueue = new Queue(QUEUE_NAME, {
        connection: redis,
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000,
          },
          removeOnComplete: 100,
          removeOnFail: 500,
        },
      })

      publisherWorker = new Worker(
        QUEUE_NAME,
        async (job: Job<PublishJobData>) => {
          return await executePublishJob(job.data)
        },
        {
          connection: redis,
          concurrency: 5,
        }
      )

      publisherQueue.on('error', (err) => {
        console.warn('[BullMQ] Queue error:', err.message)
      })

      publisherWorker.on('error', (err) => {
        console.warn('[BullMQ] Worker error:', err.message)
      })

      publisherWorker.on('completed', (job) => {
        console.log(`[BullMQ] Job ${job.id} for post ${job.data.postId} completed successfully`)
      })

      publisherWorker.on('failed', (job, err) => {
        console.error(`[BullMQ] Job ${job?.id} failed with error:`, err.message)
      })

      console.log(`[BullMQ] Publisher queue and worker initialized on Redis`)
    } catch (e) {
      publisherQueue = null
      publisherWorker = null
      console.warn(`[BullMQ] Initialization error, falling back to in-memory scheduler:`, (e as Error).message)
    }
  } else {
    console.log(`[PublisherQueue] Redis offline — operating with in-memory scheduler fallback`)
  }
}

/**
 * Core Publish Execution Logic
 * Strictly verifies approval, idempotency, and records audit logs
 */
export async function executePublishJob(data: PublishJobData) {
  const startTime = Date.now()
  const { postId, socialAccountId, idempotencyKey } = data

  let post: any = null
  if (isDbConnected()) {
    try {
      post = await Post.findById(postId)
    } catch (e) {}
  }
  if (!post && memoryStore.posts.has(postId)) {
    post = memoryStore.posts.get(postId)
  }

  if (!post) {
    throw new Error(`Post ${postId} not found`)
  }

  // 1. STRICT APPROVAL CHECK
  if (post.approvalStatus !== 'approved') {
    const errorMsg = `CRITICAL GATE: Post ${postId} is not approved (approvalStatus: ${post.approvalStatus}). Publishing rejected.`
    console.error(`[Publisher] ${errorMsg}`)
    if (isDbConnected()) {
      try {
        await PublishingLog.create({
          workspaceId: post.workspaceId,
          postId: post._id,
          socialAccountId: socialAccountId as any,
          status: 'failed',
          attemptNumber: (post.retryCount || 0) + 1,
          errorMessage: errorMsg,
          idempotencyKey,
          durationMs: Date.now() - startTime,
        })
      } catch (e) {}
    }
    post.status = 'rejected'
    post.lastError = errorMsg
    if (isDbConnected() && typeof post.save === 'function') {
      try { await post.save() } catch (e) {}
    } else {
      memoryStore.posts.set(postId, post)
    }
    return { success: false, reason: errorMsg }
  }

  // 2. IDEMPOTENCY / DUPLICATE PREVENTION
  if (post.status === 'published' && post.linkedinPostUrn) {
    console.log(`[Publisher] Post ${postId} is already published with URN ${post.linkedinPostUrn}. Skipping duplicate.`)
    return { success: true, alreadyPublished: true }
  }

  // 3. RETRIEVE LINKED SOCIAL ACCOUNT
  let socialAccount: any = null
  if (isDbConnected()) {
    try {
      socialAccount = await SocialAccount.findById(socialAccountId)
    } catch (e) {}
  }
  if (!socialAccount && memoryStore.accounts.has(post.workspaceId)) {
    socialAccount = memoryStore.accounts.get(post.workspaceId)
  }
  if (!socialAccount && memoryStore.accounts.size > 0) {
    socialAccount = memoryStore.accounts.values().next().value
  }

  if (!socialAccount || socialAccount.status !== 'connected') {
    const errorMsg = `Connected LinkedIn account not found or expired for accountId: ${socialAccountId}`
    throw new Error(errorMsg)
  }

  // 4. PUBLISH TO LINKEDIN
  console.log(`[Publisher] Publishing post ${postId} to LinkedIn for account ${socialAccount.name} (${socialAccount.accountUrn})...`)
  const result = await linkedinService.publishPost({
    accessToken: socialAccount.accessToken,
    authorUrn: socialAccount.accountUrn,
    text: post.content,
    idempotencyKey,
    mediaUrls: post.mediaUrls,
  })

  const durationMs = Date.now() - startTime

  if (result.success && result.postId) {
    // Record Success Audit Log
    if (isDbConnected()) {
      try {
        await PublishingLog.create({
          workspaceId: post.workspaceId,
          postId: post._id,
          socialAccountId: socialAccount._id,
          status: 'success',
          attemptNumber: (post.retryCount || 0) + 1,
          linkedinPostUrn: result.postId,
          responsePayload: result.rawResponse,
          durationMs,
          idempotencyKey,
        })
      } catch (e) {}
    }

    // Update Post
    post.status = 'published'
    post.publishedAt = result.publishedAt
    post.linkedinPostUrn = result.postId
    post.retryCount = (post.retryCount || 0) + 1
    post.lastError = undefined
    if (isDbConnected() && typeof post.save === 'function') {
      try { await post.save() } catch (e) {}
    } else {
      memoryStore.posts.set(postId, post)
    }

    // Update Schedule if present
    if (data.scheduleId && isDbConnected()) {
      try { await Schedule.findByIdAndUpdate(data.scheduleId, { status: 'completed' }) } catch (e) {}
    }

    console.log(`[Publisher] Post ${postId} successfully published to LinkedIn! URN: ${result.postId}`)
    return { success: true, postUrn: result.postId }
  } else {
    // Failure handling
    const errorMsg = result.error || 'Unknown error publishing to LinkedIn'
    await recordFailure(postId, post, socialAccountId, idempotencyKey, errorMsg, startTime, result.rawResponse)
    throw new Error(errorMsg)
  }
}

async function recordFailure(postId: string, post: any, socialAccountId: string, idempotencyKey: string, errorMsg: string, startTime: number, rawResponse?: any) {
  post.retryCount = (post.retryCount || 0) + 1
  post.lastError = errorMsg
  if (post.retryCount >= 3) {
    post.status = 'failed'
  }
  if (isDbConnected() && typeof post.save === 'function') {
    try { await post.save() } catch (e) {}
  } else {
    memoryStore.posts.set(postId, post)
  }

  if (isDbConnected()) {
    try {
      await PublishingLog.create({
        workspaceId: post.workspaceId,
        postId: post._id,
        socialAccountId: socialAccountId as any,
        status: 'failed',
        attemptNumber: post.retryCount,
        errorMessage: errorMsg,
        responsePayload: rawResponse,
        idempotencyKey,
        durationMs: Date.now() - startTime,
      })
    } catch (e) {}
  }
}

/**
 * Schedule post into queue at target runAt timestamp
 */
export async function schedulePostJob(data: PublishJobData & { runAt: Date }) {
  const delayMs = Math.max(0, data.runAt.getTime() - Date.now())

  if (publisherQueue) {
    const job = await publisherQueue.add('publish-post', data, {
      delay: delayMs,
      jobId: `publish-${data.postId}-${data.idempotencyKey}`,
    })
    return { queued: true, type: 'bullmq', jobId: job.id }
  }

  // In-memory fallback
  if (delayMs === 0) {
    executePublishJob(data).catch((e) => console.error('[InMemoryPublish Error]:', e.message))
  } else {
    const timeout = setTimeout(() => {
      executePublishJob(data).catch((e) => console.error('[InMemoryPublish Error]:', e.message))
      inMemoryTimeouts.delete(data.postId)
    }, delayMs)
    inMemoryTimeouts.set(data.postId, timeout)
  }

  return { queued: true, type: 'in-memory', delayMs }
}

export function cancelScheduledJob(postId: string) {
  if (inMemoryTimeouts.has(postId)) {
    clearTimeout(inMemoryTimeouts.get(postId)!)
    inMemoryTimeouts.delete(postId)
  }
}
