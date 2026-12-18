import { Router } from 'express'

import {
  discoveryRequestSchema,
} from '../schemas/discovery-request.schema.js'

import {
  discoverProducts,
} from '../discovery/discovery-engine.js'

import {
  providerRegistry,
} from '../discovery/providers/provider.registry.js'

const router = Router()

router.post('/search', async (req, res) => {
  const validation =
    discoveryRequestSchema.safeParse(req.body)

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_DISCOVERY_REQUEST',
        message: 'Invalid product search request',
        details: validation.error.issues.map(
          (issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })
        ),
      },
    })
  }

  try {
    const result = await discoverProducts(
      validation.data
    )

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch {
    console.error('[Discovery] Search execution failed')

    return res.status(500).json({
      success: false,
      error: {
        code: 'DISCOVERY_INTERNAL_ERROR',
        message: 'Unable to complete product discovery',
      },
    })
  }
})

router.get('/providers', (_req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        totalProviders:
          providerRegistry.getProviderCount(),

        configuredProviders:
          providerRegistry.getConfiguredProviders().length,

        providers:
          providerRegistry.getProviderSummary(),
      },
    })
  } catch {
    return res.status(500).json({
      success: false,
      error: {
        code: 'PROVIDER_STATUS_ERROR',
        message: 'Unable to retrieve provider status',
      },
    })
  }
})

export default router