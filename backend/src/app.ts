
import express from 'express'
import cors from 'cors'

import type {
  Request,
  Response,
  NextFunction,
} from 'express'

import {
  env,
  isGeminiConfigured,
} from './config/env.js'

import aiRoutes from './routes/ai.routes.js'

const app = express()

// Disable Express identification header
app.disable('x-powered-by')

// Configure CORS
app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: false,
  }),
)

// Parse JSON request bodies
app.use(
  express.json({
    limit: '100kb',
  }),
)

// Security headers
app.use(
  (
    _req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    res.setHeader(
      'X-Content-Type-Options',
      'nosniff',
    )

    res.setHeader(
      'X-Frame-Options',
      'DENY',
    )

    res.setHeader(
      'Referrer-Policy',
      'no-referrer',
    )

    next()
  },
)

// Root endpoint
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'TrueCompare API is running',
    version: '1.0.0',
  })
})

// Health check endpoint
app.get(
  '/api/health',
  (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      service: 'TrueCompare API',
      status: 'healthy',
      version: '1.0.0',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),

      ai: {
        provider: 'Gemini',
        configured: isGeminiConfigured,
      },
    })
  },
)

// Register AI Assistant routes
app.use('/api/ai', aiRoutes)

// Handle unknown routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,

    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'The requested endpoint does not exist.',
    },
  })
})

// Global error handler
app.use(
  (
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (res.headersSent) {
      next(error)
      return
    }

    const errorType =
      typeof error === 'object' &&
      error !== null &&
      'type' in error
        ? error.type
        : null

    if (errorType === 'entity.parse.failed') {
      res.status(400).json({
        success: false,

        error: {
          code: 'INVALID_JSON',
          message: 'Request body contains invalid JSON.',
        },
      })

      return
    }

    if (errorType === 'entity.too.large') {
      res.status(413).json({
        success: false,

        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Request body exceeds the allowed size.',
        },
      })

      return
    }

    console.error('Unexpected server error')

    res.status(500).json({
      success: false,

      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected server error occurred.',
      },
    })
  },
)

export default app



