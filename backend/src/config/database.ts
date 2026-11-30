import mongoose from 'mongoose'
import { ENV } from './env.js'

let isConnected = false

// Disable buffering so queries never hang when local MongoDB is not running
mongoose.set('bufferCommands', false)

export async function connectDatabase(): Promise<boolean> {
  if (isConnected) return true

  try {
    const opts: mongoose.ConnectOptions = {
      serverSelectionTimeoutMS: 2000,
    }
    await mongoose.connect(ENV.MONGODB_URI, opts)
    isConnected = true
    console.log(`[MongoDB] Connected successfully to ${ENV.MONGODB_URI}`)
    return true
  } catch (error) {
    console.log(`[MongoDB] Offline (running in resilient in-memory mode for local dev):`, (error as Error).message)
    isConnected = false
    return false
  }
}

export function isDbConnected(): boolean {
  return isConnected && mongoose.connection.readyState === 1
}

export async function disconnectDatabase(): Promise<void> {
  if (isConnected) {
    await mongoose.disconnect()
    isConnected = false
  }
}
