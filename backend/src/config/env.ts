import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const renderUrl = (process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '')

export const ENV = {
  PORT: parseInt(process.env.PORT || '5001', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/postpulse',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY || '',
  CLERK_PUBLISHABLE_KEY: process.env.CLERK_PUBLISHABLE_KEY || '',
  JWT_SECRET: process.env.JWT_SECRET || 'postpulse_super_secure_jwt_secret_dev',

  LINKEDIN_CLIENT_ID: process.env.LINKEDIN_CLIENT_ID || '',
  LINKEDIN_CLIENT_SECRET: process.env.LINKEDIN_CLIENT_SECRET || '',
  LINKEDIN_REDIRECT_URI:
    process.env.LINKEDIN_REDIRECT_URI ||
    (renderUrl ? `${renderUrl}/api/linkedin/callback` : 'http://localhost:5001/api/linkedin/callback'),
  LINKEDIN_ACCESS_TOKEN: process.env.LINKEDIN_ACCESS_TOKEN || '',
  LINKEDIN_MEMBER_ID: process.env.LINKEDIN_MEMBER_ID || '',

  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GROQ_API_KEY: process.env.GROQ_API_KEY || '',
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || '',
  DEFAULT_AI_PROVIDER: (process.env.DEFAULT_AI_PROVIDER || 'gemini') as 'gemini' | 'groq' | 'openrouter',

  DEFAULT_TIMEZONE: process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata',
  DEFAULT_POSTING_TIME: process.env.DEFAULT_POSTING_TIME || '09:30',
}
