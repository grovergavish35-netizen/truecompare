import {
  discoveryRequestSchema,
} from '../schemas/discovery-request.schema.js'

import {
  discoveryResponseSchema,
  type DiscoveryResponse,
  type DiscoveredProduct,
} from '../schemas/discovery-response.schema.js'

import {
  providerRegistry,
} from './providers/provider.registry.js'

import {
  normalizeSearchQuery,
} from './query-normalizer.js'

import {
  executeProvider,
} from './provider-executor.js'

export async function discoverProducts(
  input: unknown
): Promise<DiscoveryResponse> {
  const startedAt = Date.now()

  const request = discoveryRequestSchema.parse(input)

  const query = normalizeSearchQuery(request)

  const providers =
    providerRegistry.getEligibleProviders(request)

  const warnings: string[] = []

  if (providers.length === 0) {
    warnings.push(
      'No eligible discovery providers are registered'
    )
  }

  const executions = await Promise.all(
    providers.map((provider) =>
      executeProvider(provider, {
        request,
        normalizedQuery: query.normalizedQuery,
      })
    )
  )

  const providerResults = executions.map(
    (execution) => execution.provider
  )

  const collectedProducts: DiscoveredProduct[] = []

  for (const execution of executions) {
    warnings.push(...execution.warnings)

    for (const result of execution.products) {
      if (result.product.isSample) {
        warnings.push(
          'Sample product excluded from live discovery'
        )
        continue
      }

      if (
        request.category &&
        result.product.category !== request.category
      ) {
        continue
      }

      const offers = result.offers.filter((offer) => {
        if (!request.retailers.includes(offer.retailer)) {
          return false
        }

        if (offer.matchStatus !== 'EXACT') {
          return false
        }

        if (
          request.minPrice !== undefined ||
          request.maxPrice !== undefined
        ) {
          if (offer.price === null) {
            return false
          }

          if (
            request.minPrice !== undefined &&
            offer.price < request.minPrice
          ) {
            return false
          }

          if (
            request.maxPrice !== undefined &&
            offer.price > request.maxPrice
          ) {
            return false
          }
        }

        return true
      })

      const hasBudgetFilter =
        request.minPrice !== undefined ||
        request.maxPrice !== undefined

      if (hasBudgetFilter && offers.length === 0) {
        continue
      }

      collectedProducts.push({
        ...result,
        offers,
      })
    }
  }

  const products = collectedProducts
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, request.limit)

  const completedProviders = providerResults.filter(
    (provider) =>
      provider.status === 'SUCCESS' ||
      provider.status === 'NO_RESULTS'
  )

  const hasProviderFailure =
    completedProviders.length !== providerResults.length

  let status: DiscoveryResponse['status']

  if (products.length > 0) {
    status = hasProviderFailure
      ? 'PARTIAL_SUCCESS'
      : 'SUCCESS'
  } else if (completedProviders.length === 0) {
    status = 'UNAVAILABLE'
  } else {
    status = 'NO_RESULTS'
  }

  if (hasProviderFailure) {
    warnings.push(
      'Some providers could not complete the search'
    )
  }

  return discoveryResponseSchema.parse({
    query: request.query,
    normalizedQuery: query.normalizedQuery,
    status,
    products,
    providers: providerResults,
    totalResults: products.length,
    searchedAt: new Date().toISOString(),
    durationMs: Date.now() - startedAt,
    warnings: [...new Set(warnings)],
  })
}