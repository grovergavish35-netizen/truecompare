import type {
  DiscoveryProvider,
  ProviderSearchContext,
  ProviderSearchResult,
} from './providers/provider.interface.js'

import {
  discoveredProductSchema,
  type DiscoveredProduct,
  type DiscoveryProviderResult,
  type DiscoveryProviderStatus,
} from '../schemas/discovery-response.schema.js'

export interface ProviderExecutionResult {
  products: DiscoveredProduct[]
  provider: DiscoveryProviderResult
  warnings: string[]
}

const DEFAULT_TIMEOUT_MS = 10000

export async function executeProvider(
  provider: DiscoveryProvider,
  context: Omit<ProviderSearchContext, 'signal'>,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<ProviderExecutionResult> {
  const startedAt = Date.now()
  const controller = new AbortController()

  let timer: ReturnType<typeof setTimeout> | undefined

  function createResult(
    status: DiscoveryProviderStatus,
    products: DiscoveredProduct[] = [],
    message: string | null = null,
    warnings: string[] = []
  ): ProviderExecutionResult {
    return {
      products,
      provider: {
        providerId: provider.id,
        providerName: provider.name,
        retailer: provider.retailer,
        status,
        resultCount: products.length,
        durationMs: Date.now() - startedAt,
        message,
      },
      warnings,
    }
  }

  try {
    if (!provider.isConfigured()) {
      return createResult(
        'NOT_CONFIGURED',
        [],
        'Provider is not configured'
      )
    }

    const timeoutPromise =
      new Promise<ProviderSearchResult>((resolve) => {
        timer = setTimeout(() => {
          resolve({
            status: 'TIMEOUT',
            products: [],
            message: 'Provider request timed out',
            warnings: [],
          })

          controller.abort()
        }, timeoutMs)
      })

    const searchPromise = provider.search({
      ...context,
      signal: controller.signal,
    })

    const result = await Promise.race([
      searchPromise,
      timeoutPromise,
    ])

    if (result.status !== 'SUCCESS') {
      return createResult(
        result.status,
        [],
        result.message,
        result.warnings
      )
    }

    const validProducts: DiscoveredProduct[] = []
    const warnings = [...result.warnings]

    for (const product of result.products) {
      const validation =
        discoveredProductSchema.safeParse(product)

      if (validation.success) {
        validProducts.push(validation.data)
      } else {
        warnings.push(
          `Invalid product rejected from ${provider.name}`
        )
      }
    }

    if (validProducts.length === 0) {
      return createResult(
        result.products.length > 0
          ? 'ERROR'
          : 'NO_RESULTS',
        [],
        result.products.length > 0
          ? 'Provider returned invalid products'
          : 'No matching products found',
        warnings
      )
    }

    return createResult(
      'SUCCESS',
      validProducts,
      result.message,
      warnings
    )
  } catch {
    return createResult(
      'ERROR',
      [],
      'Provider execution failed'
    )
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer)
    }
  }
}