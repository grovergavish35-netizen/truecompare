import express from 'express'
import cors from 'cors'

import {
  env,
  isGeminiConfigured,
} from './config/env.js'

import aiRoutes from './routes/ai.routes.js'
import discoveryRoutes from './routes/discovery.routes.js'

const app = express()

app.disable('x-powered-by')

app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: false,
  })
)

app.use(express.json({ limit: '100kb' }))

// Security headers
app.use((_req, res, next) => {
  res.setHeader(
    'X-Content-Type-Options',
    'nosniff'
  )

  res.setHeader(
    'X-Frame-Options',
    'DENY'
  )

  res.setHeader(
    'Referrer-Policy',
    'no-referrer'
  )

  next()
})

// Root endpoint
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'TrueCompare API is running',
    version: '1.0.0',
  })
})

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'TrueCompare Backend',
    status: 'healthy',
    version: '1.0.0',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),

    ai: {
      provider: 'Gemini',
      configured: isGeminiConfigured,
    },
  })
})

// Existing Gemini AI routes
app.use('/api/ai', aiRoutes)

// Product discovery routes
app.use('/api/discovery', discoveryRoutes)

// Unknown routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'Requested endpoint was not found',
    },
  })
})

// Global error handler
const errorHandler: express.ErrorRequestHandler = (
  error,
  _req,
  res,
  next
) => {
  if (res.headersSent) {
    next(error)
    return
  }

  if (error.type === 'entity.parse.failed') {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Request body contains invalid JSON',
      },
    })
    return
  }

  if (error.type === 'entity.too.large') {
    res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body is too large',
      },
    })
    return
  }

  console.error('[Server] Internal application error')

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected server error occurred',
    },
  })
}

app.use(errorHandler)

export default app



