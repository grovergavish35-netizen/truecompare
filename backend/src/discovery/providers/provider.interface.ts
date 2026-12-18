import type { Retailer } from '@truecompare/shared'

import type {
  DiscoveryRequest,
} from '../../schemas/discovery-request.schema.js'

import type {
  DiscoveredProduct,
  DiscoveryProviderStatus,
} from '../../schemas/discovery-response.schema.js'

export type DiscoverySearchMode =
  DiscoveryRequest['searchMode']

export interface ProviderCapabilities {
  supportedModes: readonly DiscoverySearchMode[]

  supportedRetailers: readonly Retailer[]

  supportsCategoryFilter: boolean

  supportsPriceFilter: boolean

  supportsLivePrices: boolean

  supportsAvailability: boolean

  supportsProductImages: boolean
}

export interface ProviderSearchContext {
  request: DiscoveryRequest

  normalizedQuery: string

  signal: AbortSignal
}

export interface ProviderSearchResult {
  status: DiscoveryProviderStatus

  products: DiscoveredProduct[]

  message: string | null

  warnings: string[]
}

export interface DiscoveryProvider {
  readonly id: string

  readonly name: string

  readonly retailer: Retailer | null

  readonly capabilities: ProviderCapabilities

  isConfigured(): boolean

  search(
    context: ProviderSearchContext
  ): Promise<ProviderSearchResult>
}