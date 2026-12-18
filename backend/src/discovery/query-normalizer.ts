import { URL } from 'node:url'

import type {
  DiscoveryRequest,
} from '../schemas/discovery-request.schema.js'

export interface NormalizedQuery {
  originalQuery: string
  normalizedQuery: string
  searchMode: DiscoveryRequest['searchMode']
  tokens: string[]
  isUrl: boolean
  hostname: string | null
}

const standardUnits: Record<string, string> = {
  gb: 'GB',
  tb: 'TB',
  mb: 'MB',
  mah: 'mAh',
  hz: 'Hz',
  ghz: 'GHz',
  mhz: 'MHz',
  w: 'W',
}

function normalizeText(value: string): string {
  return value
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(
      /(\d+(?:\.\d+)?)\s*(GB|TB|MB|mAh|Hz|GHz|MHz|W)\b/gi,
      (match: string, amount: string, unit: string) =>
        `${amount}${standardUnits[unit.toLowerCase()] ?? unit}`
    )
}

export function normalizeSearchQuery(
  request: DiscoveryRequest
): NormalizedQuery {
  const originalQuery = request.query

  if (request.searchMode === 'PRODUCT_URL') {
    const url = new URL(originalQuery.trim())

    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password
    ) {
      throw new Error('Invalid product URL')
    }

    return {
      originalQuery,
      normalizedQuery: originalQuery.trim(),
      searchMode: request.searchMode,
      tokens: [],
      isUrl: true,
      hostname: url.hostname.toLowerCase(),
    }
  }

  const normalizedQuery = normalizeText(originalQuery)

  const tokens = normalizedQuery
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)

  return {
    originalQuery,
    normalizedQuery,
    searchMode: request.searchMode,
    tokens,
    isUrl: false,
    hostname: null,
  }
}