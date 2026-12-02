import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { ENV } from './config/env.js'
import { connectDatabase } from './config/database.js'
import { initPublisherQueue } from './workers/publisherQueue.js'
import { apiRouter } from './routes/api.js'

const app = express()

// Required on Render / reverse proxies so express-rate-limit reads client IP accurately
app.set('trust proxy', 1)

// Security & Logging Middlewares
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }))

// Flexible CORS for local frontend & configured client URL
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman) or localhost
      if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return callback(null, true)
      }
      return callback(null, true)
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-LinkedIn-Session'],
  })
)

// Handle preflight explicitly
app.options('*', cors())

app.use(morgan('dev'))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true }))

// Rate limiting (generous for dev)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api', limiter)

// Root & Healthcheck
app.get('/', (req, res) => {
  res.json({
    service: 'postpulse-backend',
    status: 'healthy',
    environment: ENV.NODE_ENV,
  })
})

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'postpulse-backend',
    port: ENV.PORT,
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

// Mount API
app.use('/api', apiRouter)

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Unhandled Error]:', err.stack || err.message)
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    code: err.code || 'INTERNAL_ERROR',
  })
})

async function bootstrap() {
  await connectDatabase()
  await initPublisherQueue()

  app.listen(ENV.PORT, () => {
    console.log(`=======================================================`)
    console.log(`🚀 PostPulse LinkedIn Growth Automation Server Running`)
    console.log(`🌐 URL: http://localhost:${ENV.PORT}`)
    console.log(`⚡ Environment: ${ENV.NODE_ENV}`)
    console.log(`🔗 Client: ${ENV.CLIENT_URL}`)
    console.log(`=======================================================`)
  })
}

bootstrap().catch((err) => {
  console.error('Fatal bootstrap error:', err)
  process.exit(1)
})
