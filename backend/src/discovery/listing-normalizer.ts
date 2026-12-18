import { createHash } from 'node:crypto'

import type {
  SerpApiShoppingItem,
} from '../schemas/serpapi-response.schema.js'

import {
  normalizeRetailer,
  type NormalizedRetailer,
} from './retailer-normalizer.js'

import {
  normalizePrice,
  type NormalizedPrice,
} from './price-normalizer.js'

import {
  normalizeCondition,
  type NormalizedCondition,
} from './condition-normalizer.js'

import {
  extractProductIdentity,
  type ExtractedIdentity,
} from './identity-extractor.js'

import {
  matchProductListing,
  type ListingMatchResult,
} from './product-matcher.js'

export interface NormalizedListing {
  id: string
  provider: 'SERPAPI'
  providerProductId: string | null

  title: string

  retailer: NormalizedRetailer
  pricing: NormalizedPrice
  condition: NormalizedCondition
  identity: ExtractedIdentity
  match: ListingMatchResult

  productUrl: string | null
  imageUrl: string | null

  rating: number | null
  reviewCount: number | null

  deliveryInformation: string | null

  retrievedAt: string

  verificationStatus: 'UNVERIFIED'
  eligibleForPriceComparison: boolean
  isSample: false

  warnings: string[]
}

function validateHttpsUrl(
  value?: string | null
): string | null {

  if (!value) return null

  try {
    const url = new URL(value)

    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password
    ) {
      return null
    }

    return url.href

  } catch {
    return null
  }
}

function generateListingId(
  item: SerpApiShoppingItem
): string {

  const identity = JSON.stringify([
    item.product_id ?? null,
    item.title.trim(),
    item.source?.trim() ?? null,
    item.product_link ?? null,
    item.price ?? null,
    item.second_hand_condition ?? null,
  ])

  const hash = createHash('sha256')
    .update(identity)
    .digest('hex')

  return `serpapi-${hash.slice(0, 32)}`
}

export function normalizeListing(
  item: SerpApiShoppingItem,
  query: string,
  retrievedAt: string
): NormalizedListing {

  const retailer = normalizeRetailer(
    item.source
  )

  const pricing = normalizePrice(item)

  const condition = normalizeCondition(item)

  const identity = extractProductIdentity(
    item.title
  )

  const match = matchProductListing(
    query,
    item.title
  )

  const productUrl = validateHttpsUrl(
    item.product_link
  )

  const imageUrl = validateHttpsUrl(
    item.thumbnail
  )

  const warnings: string[] = [
    ...pricing.warnings,
    ...condition.warnings,
    ...identity.warnings,
  ]

  if (!retailer.isRecognized) {
    warnings.push(
      'Retailer is not recognized.'
    )
  }

  if (!productUrl) {
    warnings.push(
      'Valid product URL is unavailable.'
    )
  }

  if (match.status === 'MISMATCH') {
    warnings.push(
      'Listing does not match the requested product.'
    )
  }

  warnings.push(
    'Product identity and retailer claims have not been independently verified.'
  )

  return {
    id: generateListingId(item),

    provider: 'SERPAPI',

    providerProductId:
      item.product_id ?? null,

    title: item.title.trim(),

    retailer,
    pricing,
    condition,
    identity,
    match,

    productUrl,
    imageUrl,

    rating: item.rating ?? null,

    reviewCount: item.reviews ?? null,

    deliveryInformation:
      item.delivery ?? null,

    retrievedAt,

    verificationStatus: 'UNVERIFIED',

    eligibleForPriceComparison: false,

    isSample: false,

    warnings: [...new Set(warnings)],
  }
}

export function normalizeListings(
  items: SerpApiShoppingItem[],
  query: string,
  retrievedAt: string
): NormalizedListing[] {

  const uniqueListings = new Map<
    string,
    NormalizedListing
  >()

  for (const item of items) {

    const listing = normalizeListing(
      item,
      query,
      retrievedAt
    )

    if (!uniqueListings.has(listing.id)) {
      uniqueListings.set(
        listing.id,
        listing
      )
    }
  }

  return [...uniqueListings.values()]
}