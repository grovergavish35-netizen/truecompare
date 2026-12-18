import {
  useId,
  useState,
} from "react";

import ComparisonSelectionPanel
  from "./ComparisonSelectionPanel";

import ComparisonPrioritySelector
  from "./ComparisonPrioritySelector";

import ComparisonMatrix
  from "./ComparisonMatrix";

import ComparisonVerdictPanel
  from "./ComparisonVerdictPanel";

import ComparisonBiasPanel
  from "./ComparisonBiasPanel";

import ComparisonAIWorkspace
  from "./ComparisonAIWorkspace";

import {
  getComparisonCompatibility,
  getComparisonStatus,
} from "./comparison.types";

import type {
  ComparisonSelection,
  ComparisonPriority,
  ComparisonSlot,
} from "./comparison.types";

// ----------------------------------------
// Component props
// ----------------------------------------

interface ComparisonWorkspaceProps {
  selection: ComparisonSelection;

  priority: ComparisonPriority;

  onPriorityChange: (
    priority: ComparisonPriority
  ) => void;

  onSelectProduct: (
    slot: ComparisonSlot
  ) => void;

  onRemoveProduct: (
    slot: ComparisonSlot
  ) => void;

  onSwapProducts: () => void;

  onBack?: () => void;

  supportedSamplePhoneIds?:
    readonly string[];

  initialAIPanelOpen?: boolean;
}

// ----------------------------------------
// Workspace tabs
// ----------------------------------------

type WorkspaceTab =
  | "SPECIFICATIONS"
  | "VERDICT"
  | "BIAS";

const WORKSPACE_TABS: {
  id: WorkspaceTab;
  label: string;
}[] = [
  {
    id: "SPECIFICATIONS",
    label: "Specifications",
  },
  {
    id: "VERDICT",
    label: "Verdict",
  },
  {
    id: "BIAS",
    label: "Bias analysis",
  },
];

// ----------------------------------------
// Main comparison workspace
// ----------------------------------------

export default function ComparisonWorkspace({
  selection,
  priority,
  onPriorityChange,
  onSelectProduct,
  onRemoveProduct,
  onSwapProducts,
  onBack,
  supportedSamplePhoneIds = [],
  initialAIPanelOpen = true,
}: ComparisonWorkspaceProps) {
  const [activeTab, setActiveTab] =
    useState<WorkspaceTab>(
      "SPECIFICATIONS"
    );

  const [aiPanelOpen, setAIPanelOpen] =
    useState(initialAIPanelOpen);

  const aiPanelId = useId();

  const status =
    getComparisonStatus(selection);

  const compatibility =
    getComparisonCompatibility(selection);

  const selectedCount =
    Number(Boolean(selection.left)) +
    Number(Boolean(selection.right));

  return (
    <main
      className="
        min-h-screen bg-[#F5F4EF]
        text-[#142F32]
      "
    >
      <div
        className="
          mx-auto max-w-[1600px]
          px-3 pb-28 pt-5
          sm:px-6 sm:pt-7
          lg:px-8 lg:pb-10
        "
      >
        {/* Workspace header */}
        <header
          className="
            mb-6 flex flex-wrap
            items-center justify-between
            gap-4
          "
        >
          <div className="min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="
                  mb-3 inline-flex
                  items-center gap-2
                  text-xs font-semibold
                  text-[#687674]
                  hover:text-[#142F32]
                  focus-visible:outline-2
                  focus-visible:outline-[#142F32]
                "
              >
                <BackIcon />

                Back to discovery
              </button>
            )}

            <p
              className="
                text-[10px] font-bold
                uppercase tracking-[0.2em]
                text-[#687674]
              "
            >
              TrueCompare Intelligence
            </p>

            <h1
              className="
                mt-2 text-3xl font-bold
                tracking-tight
                text-[#142F32]
                sm:text-4xl
              "
            >
              Comparison Studio
            </h1>

            <p
              className="
                mt-2 max-w-xl text-xs
                leading-relaxed
                text-[#687674]
                sm:text-sm
              "
            >
              Compare products, understand
              evidence and explore
              personalized recommendations.
            </p>
          </div>

          {/* AI panel toggle */}
          <button
            type="button"
            aria-expanded={aiPanelOpen}
            aria-controls={aiPanelId}
            onClick={() =>
              setAIPanelOpen(
                (previous) => !previous
              )
            }
            className="
              inline-flex min-h-11
              items-center justify-center
              gap-2 rounded-xl
              bg-[#142F32] px-4 py-3
              text-xs font-bold text-white
              transition-colors
              hover:bg-[#23484C]
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#142F32]
            "
          >
            <SparklesIcon />

            {aiPanelOpen
              ? "Hide AI Studio"
              : "Open AI Studio"}
          </button>
        </header>

        {/* Workspace status bar */}
        <div
          className="
            mb-5 flex flex-wrap
            items-center gap-2
            rounded-2xl border
            border-[#DFE3DD]
            bg-white p-3
          "
        >
          <StatusChip
            label={
              `${selectedCount}/2 products selected`
            }
          />

          <StatusChip
            label={
              status === "INCOMPATIBLE"
                ? "Incompatible selection"
                : status === "READY"
                  ? "Selection ready"
                  : "Awaiting selection"
            }
            warning={
              status === "INCOMPATIBLE"
            }
          />

          {selectedCount === 2 && (
            <StatusChip
              label={
                compatibility === "COMPATIBLE"
                  ? "Matching category"
                  : compatibility === "UNKNOWN"
                    ? "Category unconfirmed"
                    : "Compatibility failed"
              }
              warning={
                compatibility !== "COMPATIBLE"
              }
            />
          )}

          {(selection.left?.isSample ||
            selection.right?.isSample) && (
            <StatusChip
              label="Sample information"
              warning
            />
          )}
        </div>

        {/* Responsive split-screen layout */}
        <div
          className={`
            grid min-w-0 items-start gap-5
            ${
              aiPanelOpen
                ? `
                  grid-cols-1
                  xl:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]
                `
                : "grid-cols-1"
            }
          `}
        >
          {/* Main comparison area */}
          <div
            className="
              min-w-0 space-y-5
            "
          >
            {/* Product selection */}
            <ComparisonSelectionPanel
              selection={selection}
              onSelectProduct={
                onSelectProduct
              }
              onRemoveProduct={
                onRemoveProduct
              }
              onSwapProducts={
                onSwapProducts
              }
            />

            {/* User priorities */}
            <ComparisonPrioritySelector
              priority={priority}
              onPriorityChange={
                onPriorityChange
              }
            />

            {/* Workspace view controls */}
            <nav
              aria-label="Comparison views"
              className="
                flex flex-wrap gap-2
                rounded-2xl border
                border-[#DFE3DD]
                bg-white p-2
              "
            >
              {WORKSPACE_TABS.map(
                (tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={
                      activeTab === tab.id
                    }
                    onClick={() =>
                      setActiveTab(tab.id)
                    }
                    className={`
                      flex-1 rounded-xl
                      px-3 py-3
                      text-[10px] font-bold
                      transition-colors
                      focus-visible:outline-2
                      focus-visible:outline-[#142F32]
                      sm:text-xs
                      ${
                        activeTab === tab.id
                          ? `
                            bg-[#142F32]
                            text-white
                          `
                          : `
                            bg-[#F5F4EF]
                            text-[#687674]
                            hover:text-[#142F32]
                          `
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                )
              )}
            </nav>

            {/* Active workspace content */}
            {activeTab ===
              "SPECIFICATIONS" && (
              <ComparisonMatrix
                selection={selection}
              />
            )}

            {activeTab === "VERDICT" && (
              <ComparisonVerdictPanel
                selection={selection}
                priority={priority}
              />
            )}

            {activeTab === "BIAS" && (
              <ComparisonBiasPanel
                selection={selection}
              />
            )}

            {/* Verdict shortcut */}
            {activeTab !== "VERDICT" && (
              <div
                className="
                  flex flex-wrap
                  items-center
                  justify-between gap-3
                  rounded-2xl
                  bg-[#142F32] p-4
                  text-white
                "
              >
                <div className="min-w-0">
                  <p
                    className="
                      text-[10px] font-bold
                      uppercase tracking-wider
                      text-[#C8E5D5]
                    "
                  >
                    Evidence-based verdict
                  </p>

                  <p
                    className="
                      mt-2 text-xs
                      leading-relaxed
                      text-[#DCE5EA]
                    "
                  >
                    Explore evaluation status
                    and evidence limitations.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveTab("VERDICT")
                  }
                  className="
                    rounded-xl
                    bg-[#C8E5D5]
                    px-4 py-3
                    text-[11px] font-bold
                    text-[#142F32]
                    hover:bg-white
                    focus-visible:outline-2
                    focus-visible:outline-white
                  "
                >
                  View verdict
                </button>
              </div>
            )}

            {/* Workspace transparency */}
            <div
              className="
                rounded-2xl border
                border-[#DFE3DD]
                bg-white p-4
              "
            >
              <div
                className="
                  flex items-start gap-3
                "
              >
                <ShieldIcon />

                <div>
                  <p
                    className="
                      text-xs font-bold
                      text-[#142F32]
                    "
                  >
                    Evidence before conclusions
                  </p>

                  <p
                    className="
                      mt-2 text-[11px]
                      leading-relaxed
                      text-[#687674]
                    "
                  >
                    Product information,
                    reported prices and
                    source claims may be
                    incomplete. TrueCompare
                    does not treat missing
                    evidence as poor
                    product performance.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* AI workspace */}
          <div
            id={aiPanelId}
            hidden={!aiPanelOpen}
            className={
              aiPanelOpen
                ? `
                  min-w-0
                  xl:sticky xl:top-24
                `
                : "hidden"
            }
          >
            {aiPanelOpen && (
              <div
                className="
                  h-[680px]
                  max-h-[85dvh]
                  min-h-[440px]
                  xl:h-[calc(100dvh-120px)]
                "
              >
                <ComparisonAIWorkspace
                  selection={selection}
                  priority={priority}
                  supportedSamplePhoneIds={
                    supportedSamplePhoneIds
                  }
                  onClose={() =>
                    setAIPanelOpen(false)
                  }
                />
              </div>
            )}
          </div>
        </div>

        {/* Mobile AI quick access */}
        {!aiPanelOpen && (
          <div
            className="
              fixed bottom-24 right-4
              z-40 xl:hidden
            "
          >
            <button
              type="button"
              onClick={() => {
                setAIPanelOpen(true);

                window.requestAnimationFrame(
                  () => {
                    document
                      .getElementById(
                        aiPanelId
                      )
                      ?.scrollIntoView({
                        behavior: "auto",
                        block: "start",
                      });
                  }
                );
              }}
              className="
                flex items-center gap-2
                rounded-2xl bg-[#142F32]
                px-4 py-3
                text-xs font-bold text-white
                shadow-lg
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#142F32]
              "
            >
              <SparklesIcon />

              Ask AI
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

// ----------------------------------------
// Workspace status chip
// ----------------------------------------

function StatusChip({
  label,
  warning = false,
}: {
  label: string;
  warning?: boolean;
}) {
  return (
    <span
      className={`
        inline-flex items-center
        gap-2 rounded-lg px-3 py-2
        text-[10px] font-semibold
        ${
          warning
            ? `
              bg-[#F5E8CE]
              text-[#85632B]
            `
            : `
              bg-[#E9EDE8]
              text-[#142F32]
            `
        }
      `}
    >
      <span
        aria-hidden="true"
        className={`
          h-1.5 w-1.5 rounded-full
          ${
            warning
              ? "bg-[#85632B]"
              : "bg-[#687674]"
          }
        `}
      />

      {label}
    </span>
  );
}

// ----------------------------------------
// Custom SVG icons
// ----------------------------------------

function SparklesIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="
          m12 3 2.5 6.5
          L21 12l-6.5 2.5
          L12 21l-2.5-6.5
          L3 12l6.5-2.5L12 3Z
        "
      />

      <path d="M19 2v4M17 4h4" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5m7-7-7 7 7 7" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="
        mt-0.5 shrink-0
        text-[#142F32]
      "
      aria-hidden="true"
    >
      <path
        d="
          m12 3 8 3v6
          c0 5-8 9-8 9
          s-8-4-8-9V6Z
        "
      />

      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}