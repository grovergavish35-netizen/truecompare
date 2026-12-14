
import { useState } from 'react'
import type { Phone } from '../schemas/phone.schema'
import { claims, sources } from '../data/evidenceLoader'

type EvidenceExplorerProps = {
  firstPhone: Phone
  secondPhone: Phone
}

type SourceFilter =
  | 'ALL'
  | 'BRAND'
  | 'LAB_TEST'
  | 'REVIEWER'

const sourceLabels = {
  BRAND: 'Brand specification',
  LAB_TEST: 'Lab test',
  REVIEWER: 'Technology reviewer',
}

const disclosureLabels = {
  VISIBLE: 'Disclosure visible',
  NOT_VISIBLE: 'Disclosure not visible',
  NOT_APPLICABLE: 'Not applicable',
}

const specificationLabels: Record<string, string> = {
  'display.type': 'Display type',
  'display.sizeInches': 'Screen size',
  'display.resolution': 'Display resolution',
  'display.refreshRateHz': 'Refresh rate',
  'display.peakBrightnessNits': 'Peak brightness',

  'performance.processor': 'Processor',
  'performance.ramGB': 'RAM',
  'performance.storageGB': 'Storage',
  'performance.storageType': 'Storage type',

  'camera.mainMP': 'Main camera',
  'camera.ultrawideMP': 'Ultrawide camera',
  'camera.frontMP': 'Front camera',
  'camera.ois': 'Optical stabilization',
  'camera.videoRecording': 'Video recording',

  'battery.capacityMah': 'Battery capacity',
  'battery.chargingWatts': 'Charging power',
  'battery.wirelessCharging': 'Wireless charging',

  'buildAndSoftware.weightGrams': 'Weight',
  'buildAndSoftware.ipRating': 'IP rating',
  'buildAndSoftware.operatingSystem': 'Operating system',
  'buildAndSoftware.osUpdateYears': 'OS updates',
  'buildAndSoftware.securityUpdateYears': 'Security updates',

  'connectivity.fiveG': '5G support',
  'connectivity.wifi': 'Wi-Fi',
  'connectivity.bluetooth': 'Bluetooth',
  'connectivity.nfc': 'NFC',
  'connectivity.usb': 'USB',
}

const specificationUnits: Record<string, string> = {
  'display.sizeInches': 'inches',
  'display.refreshRateHz': 'Hz',
  'display.peakBrightnessNits': 'nits',
  'performance.ramGB': 'GB',
  'performance.storageGB': 'GB',
  'camera.mainMP': 'MP',
  'camera.ultrawideMP': 'MP',
  'camera.frontMP': 'MP',
  'battery.capacityMah': 'mAh',
  'battery.chargingWatts': 'W',
  'buildAndSoftware.weightGrams': 'g',
  'buildAndSoftware.osUpdateYears': 'years',
  'buildAndSoftware.securityUpdateYears': 'years',
}

function formatClaimValue(
  value: string | number | boolean,
  specPath: string,
) {
  if (typeof value === 'boolean') {
    return value ? 'Supported' : 'Not supported'
  }

  const unit = specificationUnits[specPath]

  return unit ? `${value} ${unit}` : String(value)
}

function formatDate(value: string | null) {
  if (!value) {
    return 'Not available'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function getSafeSourceUrl(value: string | null) {
  if (!value) return null

  try {
    const url = new URL(value)

    return url.protocol === 'https:' ||
      url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

function EvidenceExplorer({
  firstPhone,
  secondPhone,
}: EvidenceExplorerProps) {
  const [search, setSearch] = useState('')
  const [phoneFilter, setPhoneFilter] = useState('ALL')

  const [sourceFilter, setSourceFilter] =
    useState<SourceFilter>('ALL')

  const [expandedClaim, setExpandedClaim] =
    useState<string | null>(null)

  const selectedPhones = [firstPhone, secondPhone]

  const selectedClaims = claims.filter(
    (claim) =>
      claim.phoneId === firstPhone.id ||
      claim.phoneId === secondPhone.id,
  )

  const selectedSources = sources.filter((source) =>
    selectedClaims.some(
      (claim) => claim.sourceId === source.id,
    ),
  )

  const evidenceItems = selectedClaims.flatMap((claim) => {
    const source = sources.find(
      (item) => item.id === claim.sourceId,
    )

    const phone = selectedPhones.find(
      (item) => item.id === claim.phoneId,
    )

    if (!source || !phone) {
      return []
    }

    return [
      {
        claim,
        source,
        phone,
        label:
          specificationLabels[claim.specPath] ??
          claim.specPath,
      },
    ]
  })

  const visibleEvidence = evidenceItems.filter((item) => {
    const matchesPhone =
      phoneFilter === 'ALL' ||
      item.phone.id === phoneFilter

    const matchesSource =
      sourceFilter === 'ALL' ||
      item.source.type === sourceFilter

    const searchableText = [
      item.phone.name,
      item.label,
      item.claim.specPath,
      item.claim.exactQuote,
      String(item.claim.value),
      item.source.name,
      sourceLabels[item.source.type],
    ]
      .join(' ')
      .toLowerCase()

    const matchesSearch = searchableText.includes(
      search.trim().toLowerCase(),
    )

    return (
      matchesPhone &&
      matchesSource &&
      matchesSearch
    )
  })

  const sampleCount = selectedClaims.filter(
    (claim) => claim.isSample,
  ).length

  function resetFilters() {
    setSearch('')
    setPhoneFilter('ALL')
    setSourceFilter('ALL')
    setExpandedClaim(null)
  }

  return (
    <section className="space-y-4">

      {/* ========================================
          EVIDENCE WORKSPACE HEADER
      ======================================== */}

      <article className="premium-card p-5">

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

          <div>

            <p className="text-[10px] font-semibold tracking-[0.18em] text-verified">
              PROOF-FIRST INTELLIGENCE
            </p>

            <h2 className="mt-1 text-2xl font-bold text-petrol">
              Evidence Explorer
            </h2>

            <p className="mt-1 text-sm text-slate-muted">
              Every claim deserves a source.
              Explore the evidence behind the specifications.
            </p>

          </div>

          <div className="grid grid-cols-3 gap-2">

            <div className="rounded-xl bg-porcelain p-3">

              <p className="numeric-text text-2xl font-bold text-petrol">
                {selectedClaims.length}
              </p>

              <p className="text-xs text-slate-muted">
                Claims
              </p>

            </div>

            <div className="rounded-xl bg-jade p-3">

              <p className="numeric-text text-2xl font-bold text-petrol">
                {selectedSources.length}
              </p>

              <p className="text-xs text-petrol">
                Sources
              </p>

            </div>

            <div className="rounded-xl bg-glacier p-3">

              <p className="numeric-text text-2xl font-bold text-petrol">
                {sampleCount}
              </p>

              <p className="text-xs text-slate-muted">
                Sample claims
              </p>

            </div>

          </div>

        </div>

      </article>

      {/* ========================================
          TRANSPARENCY NOTICE
      ======================================== */}

      <div className="rounded-panel border border-[#DCC7B8] bg-[#FAF1E9] p-4">

        <div className="flex items-start gap-3">

          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#F1DFD1] font-bold text-warning">
            !
          </div>

          <div>

            <h3 className="text-sm font-bold text-warning">
              Evidence transparency
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-carbon">

              {sampleCount > 0 &&
                'Sample evidence is fictional and intended only for demonstration. '}

              Verification has not been performed.
              Source disclosure visibility does not establish
              whether content is sponsored or independent.

            </p>

          </div>

        </div>

      </div>

      {/* ========================================
          SEARCH AND FILTERS
      ======================================== */}

      <article className="premium-card p-4">

        <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto]">

          {/* SEARCH */}

          <div>

            <label
              htmlFor="evidence-search"
              className="mb-1.5 block text-xs font-medium text-slate-muted"
            >
              Search evidence
            </label>

            <div className="flex items-center gap-2 rounded-xl border border-mineral bg-porcelain px-3">

              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0 text-slate-muted"
              >
                <circle
                  cx="10.5"
                  cy="10.5"
                  r="6.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M16 16L21 21"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>

              <input
                id="evidence-search"
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Battery, display, reviewer..."
                className="w-full min-w-0 bg-transparent py-3 text-sm"
              />

            </div>

          </div>

          {/* PHONE FILTER */}

          <div>

            <label
              htmlFor="evidence-phone"
              className="mb-1.5 block text-xs font-medium text-slate-muted"
            >
              Product
            </label>

            <select
              id="evidence-phone"
              value={phoneFilter}
              onChange={(event) =>
                setPhoneFilter(event.target.value)
              }
              className="w-full rounded-xl border border-mineral bg-porcelain px-3 py-3 text-sm"
            >

              <option value="ALL">
                All products
              </option>

              {selectedPhones.map((phone) => (

                <option
                  key={phone.id}
                  value={phone.id}
                >
                  {phone.name}
                </option>

              ))}

            </select>

          </div>

          {/* SOURCE FILTER */}

          <div>

            <label
              htmlFor="evidence-source"
              className="mb-1.5 block text-xs font-medium text-slate-muted"
            >
              Source type
            </label>

            <select
              id="evidence-source"
              value={sourceFilter}
              onChange={(event) =>
                setSourceFilter(
                  event.target.value as SourceFilter,
                )
              }
              className="w-full rounded-xl border border-mineral bg-porcelain px-3 py-3 text-sm"
            >

              <option value="ALL">
                All sources
              </option>

              <option value="BRAND">
                Brand
              </option>

              <option value="LAB_TEST">
                Lab test
              </option>

              <option value="REVIEWER">
                Reviewer
              </option>

            </select>

          </div>

          {/* RESET FILTERS */}

          <button
            onClick={resetFilters}
            className="self-end rounded-xl border border-mineral px-4 py-3 text-sm font-medium text-petrol transition-colors hover:bg-sage"
          >
            Reset
          </button>

        </div>

      </article>

      {/* RESULTS COUNT */}

      <div className="flex items-center justify-between px-1">

        <p
          aria-live="polite"
          className="text-xs text-slate-muted"
        >
          Showing {visibleEvidence.length} of{' '}
          {selectedClaims.length} claims
        </p>

        <span className="text-xs font-medium text-slate-muted">
          Verification pending
        </span>

      </div>

      {/* ========================================
          EVIDENCE CARDS
      ======================================== */}

      {visibleEvidence.map((item) => {

        const { claim, source, phone, label } = item

        const isExpanded =
          expandedClaim === claim.id

        const safeUrl = getSafeSourceUrl(source.url)

        return (

          <article
            key={claim.id}
            className="premium-card overflow-hidden"
          >

            {/* CLAIM SUMMARY */}

            <div className="p-4 sm:p-5">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex flex-wrap items-center gap-2">

                  <span className="rounded-full bg-sage px-3 py-1 text-xs font-medium text-petrol">
                    {phone.name}
                  </span>

                  <span className="rounded-full bg-porcelain px-3 py-1 text-xs text-slate-muted">
                    {sourceLabels[source.type]}
                  </span>

                  {claim.isSample && (

                    <span className="rounded-full border border-[#DCC7B8] bg-[#FAF1E9] px-3 py-1 text-xs font-medium text-warning">
                      Sample
                    </span>

                  )}

                </div>

                <span className="rounded-full border border-mineral bg-porcelain px-3 py-1 text-xs font-medium text-unverified">
                  Unverified
                </span>

              </div>

              {/* CLAIM VALUE */}

              <div className="mt-4">

                <p className="text-xs text-slate-muted">
                  {label}
                </p>

                <h3 className="numeric-text mt-1 text-2xl font-bold text-petrol">

                  {formatClaimValue(
                    claim.value,
                    claim.specPath,
                  )}

                </h3>

              </div>

              {/* EXACT QUOTE */}

              <blockquote className="mt-4 rounded-r-xl border-l-4 border-verified bg-porcelain p-4">

                <p className="mb-1 text-[10px] font-semibold tracking-[0.15em] text-verified">
                  RECORDED EVIDENCE QUOTE
                </p>

                <p className="break-words text-sm leading-relaxed text-carbon">
                  “{claim.exactQuote}”
                </p>

              </blockquote>

              {/* SOURCE SUMMARY */}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                <div>

                  <p className="text-xs text-slate-muted">
                    Source
                  </p>

                  <p className="mt-1 text-sm font-medium text-petrol">
                    {source.name}
                  </p>

                </div>

                <button
                  onClick={() =>
                    setExpandedClaim(
                      isExpanded ? null : claim.id,
                    )
                  }
                  aria-expanded={isExpanded}
                  aria-controls={`details-${claim.id}`}
                  className="rounded-xl border border-mineral px-4 py-2 text-xs font-semibold text-petrol transition-colors hover:bg-sage"
                >

                  {isExpanded
                    ? 'Hide details'
                    : 'Inspect evidence'}

                  <span
                    aria-hidden="true"
                    className="ml-2"
                  >
                    {isExpanded ? '−' : '+'}
                  </span>

                </button>

              </div>

            </div>

            {/* ========================================
                EXPANDED EVIDENCE DETAILS
            ======================================== */}

            {isExpanded && (

              <div
                id={`details-${claim.id}`}
                className="border-t border-mineral bg-porcelain p-5"
              >

                <h4 className="mb-4 text-sm font-bold text-petrol">
                  Evidence metadata
                </h4>

                <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                  {[
                    {
                      label: 'Claim ID',
                      value: claim.id,
                    },
                    {
                      label: 'Source ID',
                      value: source.id,
                    },
                    {
                      label: 'Specification path',
                      value: claim.specPath,
                    },
                    {
                      label: 'Source type',
                      value: sourceLabels[source.type],
                    },
                    {
                      label: 'Published at',
                      value: formatDate(
                        source.publishedAt,
                      ),
                    },
                    {
                      label: 'Evidence timestamp',
                      value: formatDate(
                        claim.timestamp,
                      ),
                    },
                    {
                      label: 'Disclosure',
                      value:
                        disclosureLabels[
                          source.disclosureStatus
                        ],
                    },
                    {
                      label: 'Recorded independence group',
                      value: source.independenceGroup,
                    },
                    {
                      label: 'Verification status',
                      value: 'Not evaluated',
                    },
                  ].map((detail) => (

                    <div
                      key={detail.label}
                      className="rounded-xl border border-mineral bg-white p-3"
                    >

                      <dt className="text-xs text-slate-muted">
                        {detail.label}
                      </dt>

                      <dd className="mt-1 break-words text-sm font-medium text-petrol">
                        {detail.value}
                      </dd>

                    </div>

                  ))}

                </dl>

                {/* SOURCE LINK */}

                <div className="mt-4 rounded-xl border border-mineral bg-white p-4">

                  <p className="text-xs text-slate-muted">
                    Original source
                  </p>

                  {safeUrl && !source.isSample ? (

                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm font-semibold text-verified underline"
                    >
                      Open original source ↗
                    </a>

                  ) : (

                    <p className="mt-1 text-sm text-slate-muted">

                      {source.isSample
                        ? 'No external link — fictional sample source.'
                        : 'Original source link unavailable.'}

                    </p>

                  )}

                </div>

                {/* VERIFICATION DISCLAIMER */}

                <p className="mt-4 text-xs leading-relaxed text-slate-muted">

                  A recorded quote is not proof of accuracy.
                  Source independence, quote authenticity
                  and agreement between sources must be
                  evaluated before verification.

                </p>

              </div>

            )}

          </article>

        )
      })}

      {/* ========================================
          EMPTY STATE
      ======================================== */}

      {visibleEvidence.length === 0 && (

        <article className="premium-card p-10 text-center">

          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-sage text-xl text-petrol">
            ?
          </div>

          <h3 className="text-lg font-bold text-petrol">
            No matching evidence
          </h3>

          <p className="mt-2 text-sm text-slate-muted">
            Try another search term or reset your filters.
          </p>

          <button
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-petrol px-5 py-2.5 text-sm text-white"
          >
            Reset filters
          </button>

        </article>

      )}

      {/* ========================================
          VERIFICATION FRAMEWORK
      ======================================== */}

      <article className="premium-card p-5">

        <h3 className="text-lg font-bold text-petrol">
          Understanding evidence status
        </h3>

        <p className="mt-1 text-xs text-slate-muted">
          Planned verification framework.
          Automated evaluation is not active yet.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              title: 'Verified',
              description:
                'At least two validated independent sources agree.',
              style: 'bg-jade text-verified',
            },
            {
              title: 'Single-source',
              description:
                'Only one independent supporting source is available.',
              style: 'bg-glacier text-petrol',
            },
            {
              title: 'Conflicting',
              description:
                'Available evidence contains incompatible claims.',
              style: 'bg-[#F8E6E6] text-contradiction',
            },
            {
              title: 'Unverified',
              description:
                'Evidence is missing or has not been adequately validated.',
              style: 'bg-porcelain text-unverified',
            },
          ].map((status) => (

            <div
              key={status.title}
              className="rounded-xl border border-mineral p-3"
            >

              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${status.style}`}
              >
                {status.title}
              </span>

              <p className="mt-3 text-xs leading-relaxed text-slate-muted">
                {status.description}
              </p>

            </div>

          ))}

        </div>

      </article>

    </section>
  )
}

export default EvidenceExplorer
