
import { useRef, useState } from 'react'

import { MotionConfig } from 'motion/react'

import { phones } from './data/phoneLoader'
import { claims, sources } from './data/evidenceLoader'

import PhoneVisual from './components/PhoneVisual'
import Specifications from './components/Specifications'
import EvidenceExplorer from './components/EvidenceExplorer'
import PriceComparison from './components/PriceComparison'
import Reviews from './components/Reviews'
import AIAssistant from './components/AIAssistant'

import AnimatedCard from './components/AnimatedCard'
import AnimatedTabs from './components/AnimatedTabs'
import AnimatedButton from './components/AnimatedButton'
import AnimatedPanel from './components/AnimatedPanel'

import './components/PhoneVisual.css'
import './styles/responsive.css'

// ==========================================
// CONFIGURATION
// ==========================================

const tabs = [
  'Overview',
  'Specifications',
  'Evidence',
  'Prices',
  'Reviews',
] as const

const priorities = [
  'Everyday',
  'Gaming',
  'Camera',
  'Battery',
  'Value',
] as const

type Tab = (typeof tabs)[number]
type Priority = (typeof priorities)[number]

const navigation: {
  label: string
  tab: Tab
}[] = [
  { label: 'Compare', tab: 'Overview' },
  { label: 'Evidence', tab: 'Evidence' },
  { label: 'Prices', tab: 'Prices' },
  { label: 'Reviews', tab: 'Reviews' },
]

const priorityDescriptions: Record<Priority, string> = {
  Everyday:
    'Balanced performance, reliability and daily usability.',

  Gaming:
    'Performance, sustained gaming and display responsiveness.',

  Camera:
    'Photo quality, video capabilities and camera reliability.',

  Battery:
    'Battery endurance, charging speed and convenience.',

  Value:
    'Useful features and overall value for your budget.',
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)

// ==========================================
// REUSABLE ICONS
// ==========================================

function SparkleIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12H19M13 6L19 12L13 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SwapIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 7H20M16 3L20 7L16 11M20 17H4M8 13L4 17L8 21"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BrandIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 8H27M16 8V26M8 14L16 22L24 14"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  const [activeTab, setActiveTab] =
    useState<Tab>('Overview')

  const [priority, setPriority] =
    useState<Priority>('Everyday')

  const [firstId, setFirstId] =
    useState(phones[0].id)

  const [secondId, setSecondId] =
    useState(phones[1].id)

  const [aiOpen, setAiOpen] = useState(false)

  const assistantTriggerRef =
    useRef<HTMLButtonElement>(null)

  // ========================================
  // SELECTED PRODUCT DATA
  // ========================================

  const firstPhone =
    phones.find((phone) => phone.id === firstId) ??
    phones[0]

  const secondPhone =
    phones.find((phone) => phone.id === secondId) ??
    phones[1]

  const selectedPhones = [
    firstPhone,
    secondPhone,
  ]

  const isSampleComparison =
    firstPhone.isSample || secondPhone.isSample

  const comparisonKey = [
    firstPhone.id,
    secondPhone.id,
  ]
    .sort()
    .join('|')

  const assistantKey = [
    firstPhone.id,
    secondPhone.id,
    priority,
  ].join('|')

  // ========================================
  // EVIDENCE DATA
  // ========================================

  const selectedClaims = claims.filter(
    (claim) =>
      claim.phoneId === firstPhone.id ||
      claim.phoneId === secondPhone.id,
  )

  const selectedSources = sources.filter(
    (source) =>
      selectedClaims.some(
        (claim) => claim.sourceId === source.id,
      ),
  )

  // ========================================
  // KEY DIFFERENCES
  // ========================================

  const keyDifferences = [
    {
      label: 'Refresh rate',
      first: `${firstPhone.display.refreshRateHz} Hz`,
      second: `${secondPhone.display.refreshRateHz} Hz`,
    },

    {
      label: 'RAM',
      first: `${firstPhone.performance.ramGB} GB`,
      second: `${secondPhone.performance.ramGB} GB`,
    },

    {
      label: 'Storage',
      first: `${firstPhone.performance.storageGB} GB`,
      second: `${secondPhone.performance.storageGB} GB`,
    },

    {
      label: 'Battery',
      first: `${firstPhone.battery.capacityMah} mAh`,
      second: `${secondPhone.battery.capacityMah} mAh`,
    },

    {
      label: 'Charging',
      first: `${firstPhone.battery.chargingWatts} W`,
      second: `${secondPhone.battery.chargingWatts} W`,
    },
  ]

  // ========================================
  // EVENT HANDLERS
  // ========================================

  function swapPhones() {
    setFirstId(secondId)
    setSecondId(firstId)
  }

  function openAssistant() {
    setAiOpen(true)

    requestAnimationFrame(() => {
      document
        .getElementById('ai-assistant')
        ?.scrollIntoView({
          block: 'start',
          behavior: window.matchMedia(
            '(prefers-reduced-motion: reduce)',
          ).matches
            ? 'instant'
            : 'smooth',
        })
    })
  }

  function closeAssistant() {
    setAiOpen(false)

    requestAnimationFrame(() => {
      assistantTriggerRef.current?.focus({
        preventScroll: true,
      })
    })
  }

  // ========================================
  // APPLICATION LAYOUT
  // ========================================

  return (
    <MotionConfig reducedMotion="user">

      <div className="min-h-dvh bg-porcelain text-carbon">

        {/* =================================
            NAVIGATION BAR
        ================================= */}

        <header className="sticky top-0 z-30 border-b border-mineral bg-porcelain/95 backdrop-blur-xl">

          <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-8">

            <button
              type="button"
              onClick={() =>
                setActiveTab('Overview')
              }
              className="flex shrink-0 items-center gap-2.5"
              aria-label="TrueCompare home"
            >

              <div className="grid h-10 w-10 place-items-center rounded-xl bg-petrol text-jade">
                <BrandIcon />
              </div>

              <span className="font-heading text-xl font-bold tracking-tight text-petrol">
                truecompare.
              </span>

            </button>

            <div className="hidden items-center gap-8 md:flex">

              {navigation.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() =>
                    setActiveTab(item.tab)
                  }
                  aria-pressed={
                    activeTab === item.tab
                  }
                  className={`
                    text-sm transition-colors
                    ${
                      activeTab === item.tab
                        ? 'font-semibold text-petrol'
                        : 'text-slate-muted hover:text-petrol'
                    }
                  `}
                >
                  {item.label}
                </button>
              ))}

            </div>

            <AnimatedButton
              size="sm"
              variant="primary"
              leftIcon={<SparkleIcon />}
              onClick={openAssistant}
              className="shrink-0 rounded-full px-4"
            >
              Ask AI
            </AnimatedButton>

          </nav>

        </header>

        {/* =================================
            MAIN WORKSPACE
        ================================= */}

        <main className="tc-workspace">

          {/* PAGE HEADING */}

          <section className="mb-4 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

            <div>

              <p className="mb-1 text-[10px] font-semibold tracking-[0.2em] text-slate-muted">
                THE COMPARISON STUDIO
              </p>

              <h1 className="tc-page-heading font-bold text-petrol">
                Beyond the spec sheet.
              </h1>

              <p className="mt-1 text-sm text-slate-muted">
                Two products. One informed decision.
              </p>

            </div>

            {/* PRODUCT SELECTORS */}

            <div className="tc-product-selectors xl:w-auto">

              <select
                aria-label="Select first phone"
                value={firstId}
                onChange={(event) =>
                  setFirstId(event.target.value)
                }
                className="min-h-11 rounded-xl border border-mineral bg-white px-3 py-3 text-sm text-petrol"
              >

                {phones.map((phone) => (
                  <option
                    key={phone.id}
                    value={phone.id}
                    disabled={
                      phone.id === secondId
                    }
                  >
                    {phone.name}
                  </option>
                ))}

              </select>

              <AnimatedButton
                variant="secondary"
                size="icon"
                onClick={swapPhones}
                aria-label="Swap selected phones"
                className="rounded-full"
              >
                <SwapIcon />
              </AnimatedButton>

              <select
                aria-label="Select second phone"
                value={secondId}
                onChange={(event) =>
                  setSecondId(event.target.value)
                }
                className="min-h-11 rounded-xl border border-mineral bg-white px-3 py-3 text-sm text-petrol"
              >

                {phones.map((phone) => (
                  <option
                    key={phone.id}
                    value={phone.id}
                    disabled={
                      phone.id === firstId
                    }
                  >
                    {phone.name}
                  </option>
                ))}

              </select>

            </div>

          </section>

          {/* SAMPLE DATA NOTICE */}

          {isSampleComparison && (

            <div className="mb-3 flex items-center gap-2 text-xs text-slate-muted">

              <span className="h-2 w-2 shrink-0 rounded-full bg-copper" />

              Demo workspace — fictional products
              and sample evidence

            </div>

          )}

          {/* =================================
              PRODUCT COMPARISON CARDS
          ================================= */}

          <section className="tc-product-grid">

            {selectedPhones.map((phone, index) => {
              const isSage =
                phone.id === 'sample-phone-a'

              return (
                <AnimatedCard
                  key={phone.id}
                  variant="product"
                  hoverEffect
                  delay={index * 0.09}
                  className={`
                    tc-product-card
                    rounded-card
                    border
                    border-petrol/5
                    p-4
                    transition-shadow
                    hover:shadow-card
                    ${
                      isSage
                        ? 'bg-sage'
                        : 'bg-glacier'
                    }
                  `}
                >

                  {/* DEVICE LABEL */}

                  <div className="flex items-center justify-between">

                    <p className="text-[10px] font-semibold tracking-[0.18em] text-slate-muted">
                      DEVICE 0{index + 1}
                    </p>

                    {phone.isSample && (

                      <span className="rounded-full border border-petrol/10 bg-white/50 px-2.5 py-1 text-[10px] font-medium text-petrol">
                        Sample
                      </span>

                    )}

                  </div>

                  {/* DEVICE VISUAL AND DETAILS */}

                  <div className="flex items-center gap-3 py-1">

                    <div className="flex w-[45%] shrink-0 items-center justify-center">

                      <PhoneVisual
                        variant={
                          isSage
                            ? 'sage'
                            : 'glacier'
                        }
                      />

                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="tc-break-text text-xs text-slate-muted">
                        {phone.brand}
                      </p>

                      <h2 className="tc-break-text mt-1 text-lg font-bold text-petrol">
                        {phone.name}
                      </h2>

                      <p className="numeric-text mt-2 text-xl font-bold text-petrol 2xl:text-2xl">
                        {formatPrice(phone.price)}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-muted">
                        {phone.isSample
                          ? 'Sample reference price'
                          : 'Recorded reference price'}
                      </p>

                      <p className="mt-2 text-xs text-slate-muted">
                        {phone.performance.ramGB} GB RAM
                        {' / '}
                        {phone.performance.storageGB} GB
                      </p>

                      <p className="mt-2 text-[10px] text-slate-muted">
                        Illustrative device
                      </p>

                    </div>

                  </div>

                  {/* QUICK SPECIFICATIONS */}

                  <div className="grid grid-cols-3 gap-2 border-t border-petrol/10 pt-3">

                    {[
                      {
                        label: 'Display',
                        value: `${phone.display.refreshRateHz} Hz`,
                      },

                      {
                        label: 'Battery mAh',
                        value:
                          phone.battery.capacityMah,
                      },

                      {
                        label: 'Charging',
                        value: `${phone.battery.chargingWatts} W`,
                      },
                    ].map((item) => (

                      <div
                        key={item.label}
                        className="min-w-0"
                      >

                        <p className="numeric-text text-sm font-semibold">
                          {item.value}
                        </p>

                        <p className="text-xs text-slate-muted">
                          {item.label}
                        </p>

                      </div>

                    ))}

                  </div>

                  <AnimatedButton
                    variant="outline"
                    size="sm"
                    fullWidth
                    rightIcon={<ArrowIcon />}
                    onClick={() =>
                      setActiveTab('Prices')
                    }
                    className="mt-3 justify-between border-petrol/10 bg-white/40"
                  >
                    Compare retailer prices
                  </AnimatedButton>

                </AnimatedCard>
              )
            })}

            {/* =================================
                DECISION BRIEF
            ================================= */}

            <AnimatedCard
              variant="panel"
              delay={0.18}
              className="tc-decision-card flex flex-col justify-between rounded-card bg-petrol p-5 text-white"
            >

              <div>

                <p className="text-[10px] font-semibold tracking-[0.18em] text-jade">
                  DECISION BRIEF
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  Clarity, not hype.
                </h2>

                <p className="mt-2 text-sm text-jade/80">
                  Personalized, evidence-based decisions.
                </p>

                <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">

                  <div className="flex items-center gap-2 text-sm">

                    <span className="h-2 w-2 shrink-0 rounded-full bg-copper" />

                    Verdict awaiting verified evidence.

                  </div>

                  <p className="mt-2 text-xs text-white/60">
                    Selected preference: {priority}
                  </p>

                </div>

              </div>

              {/* EVIDENCE STATISTICS */}

              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-3">

                {[
                  {
                    label: 'Claims',
                    value: String(
                      selectedClaims.length,
                    ).padStart(2, '0'),
                  },

                  {
                    label: 'Sources',
                    value: String(
                      selectedSources.length,
                    ).padStart(2, '0'),
                  },

                  {
                    label: 'Verified',
                    value: '—',
                  },
                ].map((item) => (

                  <div key={item.label}>

                    <p className="numeric-text text-2xl font-semibold text-jade">
                      {item.value}
                    </p>

                    <p className="text-xs text-white/60">
                      {item.label}
                    </p>

                  </div>

                ))}

              </div>

              <AnimatedButton
                variant="secondary"
                size="sm"
                fullWidth
                rightIcon={<ArrowIcon />}
                onClick={() =>
                  setActiveTab('Evidence')
                }
                className="mt-4 justify-between border-white/15 bg-white/5 text-jade hover:bg-white/10"
              >
                Explore supporting evidence
              </AnimatedButton>

              <AnimatedButton
                variant="secondary"
                size="sm"
                fullWidth
                leftIcon={<SparkleIcon />}
                onClick={openAssistant}
                className="mt-2"
              >
                Ask TrueCompare
              </AnimatedButton>

            </AnimatedCard>

          </section>

          {/* =================================
              ANIMATED NAVIGATION TABS
          ================================= */}

          <section className="mt-4">

            <AnimatedTabs
              tabs={tabs}
              activeTab={activeTab}
              onChange={setActiveTab}
            />

          </section>

          {/* =================================
              DYNAMIC COMPARISON WORKSPACE
          ================================= */}

          <section className="mt-4 min-w-0">

            <AnimatedPanel
              panelKey={activeTab}
              variant="fade"
            >

              {/* OVERVIEW TAB */}

              {activeTab === 'Overview' && (

                <div className="tc-overview-grid">

                  {/* KEY DIFFERENCES */}

                  <AnimatedCard
                    className="premium-card p-4"
                  >

                    <div className="mb-3 flex items-center justify-between gap-2">

                      <h2 className="text-lg font-bold text-petrol">
                        Key differences
                      </h2>

                      <AnimatedButton
                        variant="ghost"
                        size="sm"
                        rightIcon={<ArrowIcon />}
                        onClick={() =>
                          setActiveTab(
                            'Specifications',
                          )
                        }
                      >
                        View all
                      </AnimatedButton>

                    </div>

                    <div className="grid grid-cols-3 gap-2 pb-2 text-xs text-slate-muted">

                      <span>Specification</span>

                      <span className="tc-break-text">
                        {firstPhone.name}
                      </span>

                      <span className="tc-break-text">
                        {secondPhone.name}
                      </span>

                    </div>

                    {keyDifferences.map((item) => (

                      <div
                        key={item.label}
                        className="grid grid-cols-3 gap-2 border-t border-mineral py-2.5 text-sm"
                      >

                        <span className="text-slate-muted">
                          {item.label}
                        </span>

                        <span className="numeric-text tc-break-text font-medium">
                          {item.first}
                        </span>

                        <span className="numeric-text tc-break-text font-medium">
                          {item.second}
                        </span>

                      </div>

                    ))}

                    <AnimatedButton
                      variant="secondary"
                      size="sm"
                      fullWidth
                      rightIcon={<ArrowIcon />}
                      onClick={() =>
                        setActiveTab('Evidence')
                      }
                      className="mt-3 justify-between"
                    >
                      Inspect available evidence
                    </AnimatedButton>

                  </AnimatedCard>

                  {/* USER PRIORITIES */}

                  <AnimatedCard
                    className="premium-card p-4"
                    delay={0.08}
                  >

                    <h2 className="text-lg font-bold text-petrol">
                      Your priorities
                    </h2>

                    <p className="mt-1 text-sm text-slate-muted">
                      What matters most to you?
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">

                      {priorities.map((item) => (

                        <AnimatedButton
                          key={item}
                          variant={
                            priority === item
                              ? 'secondary'
                              : 'outline'
                          }
                          size="md"
                          aria-pressed={
                            priority === item
                          }
                          onClick={() =>
                            setPriority(item)
                          }
                          className={
                            priority === item
                              ? 'border-[#93B8A7]'
                              : 'bg-porcelain'
                          }
                        >
                          {item}
                        </AnimatedButton>

                      ))}

                    </div>

                    <div className="mt-3 rounded-xl bg-sage p-3">

                      <p className="text-xs text-slate-muted">
                        Selected preference
                      </p>

                      <p className="mt-1 text-sm font-semibold text-petrol">
                        {priority} mode
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                        {
                          priorityDescriptions[
                            priority
                          ]
                        }
                      </p>

                    </div>

                    <AnimatedButton
                      variant="outline"
                      size="sm"
                      fullWidth
                      rightIcon={<ArrowIcon />}
                      onClick={() =>
                        setActiveTab('Reviews')
                      }
                      className="mt-3 justify-between"
                    >
                      Explore owner experiences
                    </AnimatedButton>

                  </AnimatedCard>

                </div>

              )}

              {/* SPECIFICATIONS TAB */}

              {activeTab === 'Specifications' && (

                <Specifications
                  firstPhone={firstPhone}
                  secondPhone={secondPhone}
                />

              )}

              {/* EVIDENCE TAB */}

              {activeTab === 'Evidence' && (

                <EvidenceExplorer
                  key={comparisonKey}
                  firstPhone={firstPhone}
                  secondPhone={secondPhone}
                />

              )}

              {/* PRICES TAB */}

              {activeTab === 'Prices' && (

                <PriceComparison
                  key={comparisonKey}
                  firstPhone={firstPhone}
                  secondPhone={secondPhone}
                />

              )}

              {/* REVIEWS TAB */}

              {activeTab === 'Reviews' && (

                <Reviews
                  key={comparisonKey}
                  firstPhone={firstPhone}
                  secondPhone={secondPhone}
                />

              )}

            </AnimatedPanel>

          </section>

          {/* =================================
              ANIMATED AI ASSISTANT
          ================================= */}

          <section
            id="ai-assistant"
            className="tc-assistant-panel mt-4"
          >

            {/* COLLAPSED ASSISTANT TRIGGER */}

            <button
              ref={assistantTriggerRef}
              type="button"
              onClick={() => {
                if (aiOpen) {
                  closeAssistant()
                } else {
                  openAssistant()
                }
              }}
              aria-expanded={aiOpen}
              aria-controls="assistant-content"
              className="flex w-full items-center gap-3 rounded-card border border-[#B8C7BE] bg-white p-3 text-left shadow-card transition-colors hover:bg-porcelain"
            >

              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-jade text-petrol">
                <SparkleIcon />
              </div>

              <div className="min-w-0 flex-1">

                <p className="text-sm font-semibold text-petrol">
                  Ask TrueCompare
                </p>

                <p className="mt-1 text-xs text-slate-muted">
                  Understand the evidence behind
                  your decision.
                </p>

              </div>

              <span className="hidden rounded-full border border-mineral bg-porcelain px-3 py-1 text-[10px] text-slate-muted sm:inline-block">
                Preview mode
              </span>

              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-petrol text-xl text-white">

                {aiOpen ? '−' : '+'}

              </div>

            </button>

            {/* EXPANDABLE ASSISTANT CONTENT */}

            <div id="assistant-content">

              <AnimatedPanel
                panelKey={assistantKey}
                isOpen={aiOpen}
                variant="expand"
                preserveState
              >

                <div className="pt-3">

                  <AIAssistant
                    firstPhone={firstPhone}
                    secondPhone={secondPhone}
                    priority={priority}
                    onClose={closeAssistant}
                  />

                </div>

              </AnimatedPanel>

            </div>

          </section>

          {/* =================================
              FOOTER
          ================================= */}

          <footer className="flex flex-wrap items-center justify-between gap-3 py-5 text-[11px] text-slate-muted">

            <span>
              Independent thinking.
              Transparent evidence.
            </span>

            <div className="flex items-center gap-3">

              {isSampleComparison && (
                <span>Demo workspace</span>
              )}

              <span className="font-medium text-petrol">
                TrueCompare V1
              </span>

            </div>

          </footer>

        </main>

      </div>

    </MotionConfig>
  )
}

export default App







