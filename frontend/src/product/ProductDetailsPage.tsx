import { useId, useState } from "react";

import ProductGallery from "./ProductGallery";
import ProductSummary from "./ProductSummary";
import ProductSpecifications from "./ProductSpecifications";
import ProductPricing from "./ProductPricing";
import ProductEvidencePanel from "./ProductEvidencePanel";
import ProductTabs from "./ProductTabs";

import type {
  ProductDetails,
  ProductDetailsTab,
} from "./product.types";

interface ProductDetailsPageProps {
  product: ProductDetails;
  onBack: () => void;
}

const TAB_IDS: ProductDetailsTab[] = [
  "OVERVIEW",
  "SPECIFICATIONS",
  "PRICES",
  "EVIDENCE",
];

export default function ProductDetailsPage(
  props: ProductDetailsPageProps
) {
  return (
    <ProductDetailsContent
      key={props.product.id}
      {...props}
    />
  );
}

function ProductDetailsContent({
  product,
  onBack,
}: ProductDetailsPageProps) {
  const [activeTab, setActiveTab] =
    useState<ProductDetailsTab>("OVERVIEW");

  const idPrefix = useId();

  function handleTabChange(
    tab: ProductDetailsTab
  ) {
    setActiveTab(tab);
  }

  return (
    <div
      className="
        min-h-screen w-full
        bg-[#F5F4EF] text-[#142F32]
      "
    >
      <div
        className="
          mx-auto max-w-7xl
          space-y-6 px-4 py-5
          sm:px-6 sm:py-7
          lg:px-8
        "
      >
        {/* Page navigation */}
        <div
          className="
            flex flex-wrap items-center
            justify-between gap-3
          "
        >
          <button
            type="button"
            onClick={onBack}
            className="
              inline-flex min-h-10 items-center
              gap-2 rounded-xl
              border border-[#DFE3DD]
              bg-white px-4 py-2
              text-xs font-semibold
              text-[#142F32]
              transition-colors
              hover:bg-[#C8E5D5]
              focus-visible:outline-2
              focus-visible:outline-[#142F32]
            "
          >
            <ArrowIcon direction="left" />
            Back to discovery
          </button>

          <p
            className="
              text-[10px] font-bold uppercase
              tracking-[0.16em] text-[#687674]
            "
          >
            Product intelligence
          </p>
        </div>

        {/* Main product presentation */}
        <div
          className="
            grid items-start gap-6
            lg:grid-cols-[1.05fr_0.95fr]
            lg:gap-10
          "
        >
          <ProductGallery
            images={product.images}
            title={product.title}
          />

          <ProductSummary
            product={product}
            onTabChange={handleTabChange}
          />
        </div>

        {/* Product details navigation */}
        <div className="space-y-5">
          <ProductTabs
            activeTab={activeTab}
            onTabChange={handleTabChange}
            idPrefix={idPrefix}
          />

          {/* Accessible tab panels */}
          {TAB_IDS.map((tab) => (
            <section
              key={tab}
              role="tabpanel"
              id={`${idPrefix}-panel-${tab}`}
              aria-labelledby={`${idPrefix}-tab-${tab}`}
              hidden={activeTab !== tab}
              tabIndex={0}
              className="
                min-w-0 rounded-2xl
                focus-visible:outline-2
                focus-visible:outline-[#142F32]
              "
            >
              {activeTab === tab && (
                <>
                  {tab === "OVERVIEW" && (
                    <ProductOverview
                      product={product}
                      onTabChange={handleTabChange}
                    />
                  )}

                  {tab === "SPECIFICATIONS" && (
                    <ProductSpecifications
                      specifications={
                        product.specifications
                      }
                    />
                  )}

                  {tab === "PRICES" && (
                    <ProductPricing
                      listings={product.listings}
                    />
                  )}

                  {tab === "EVIDENCE" && (
                    <ProductEvidencePanel
                      product={product}
                    />
                  )}
                </>
              )}
            </section>
          ))}
        </div>

        {/* Bottom transparency note */}
        <div
          className="
            flex items-start gap-3
            rounded-2xl border
            border-[#DFE3DD]
            bg-white p-4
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
              Transparency before recommendations
            </p>

            <p
              className="
                mt-1 text-[11px]
                leading-relaxed text-[#687674]
              "
            >
              TrueCompare separates reported
              shopping information from verified
              evidence. Missing information is
              not automatically treated as false,
              and unverified listings are not
              eligible for verified price comparisons.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProductOverviewProps {
  product: ProductDetails;
  onTabChange: (tab: ProductDetailsTab) => void;
}

function ProductOverview({
  product,
  onTabChange,
}: ProductOverviewProps) {
  const evidenceCount = product.isSample
    ? 0
    : product.evidence.filter(
        (item) =>
          !item.isSample &&
          item.sourceName.trim() !== "" &&
          item.exactQuote.trim() !== "" &&
          product.specifications.some(
            (specification) =>
              specification.id ===
              item.specificationId
          )
      ).length;

  const cards: {
    label: string;
    value: number;
    description: string;
    tab: ProductDetailsTab;
  }[] = [
    {
      label: "Specifications",
      value: product.specifications.length,
      description: "Available product fields",
      tab: "SPECIFICATIONS",
    },
    {
      label: "Retailer listings",
      value: product.listings.length,
      description: "Reported shopping listings",
      tab: "PRICES",
    },
    {
      label: "Evidence records",
      value: evidenceCount,
      description: "Linked non-sample records",
      tab: "EVIDENCE",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Overview heading */}
      <div>
        <p
          className="
            text-[10px] font-bold uppercase
            tracking-[0.18em] text-[#687674]
          "
        >
          At a glance
        </p>

        <h2
          className="
            mt-1 text-2xl font-bold
            tracking-tight text-[#142F32]
          "
        >
          Product overview
        </h2>

        <p className="mt-2 text-xs text-[#687674]">
          Explore available information without
          unnecessary scrolling.
        </p>
      </div>

      {/* Interactive overview cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <button
            key={card.tab}
            type="button"
            onClick={() => onTabChange(card.tab)}
            className="
              group min-w-0 rounded-[22px]
              border border-[#DFE3DD]
              bg-white p-5 text-left
              transition-[transform,box-shadow,border-color]
              duration-200
              hover:-translate-y-0.5
              hover:border-[#A8C5B7]
              hover:shadow-[0_8px_24px_rgba(20,47,50,0.06)]
              focus-visible:outline-2
              focus-visible:outline-[#142F32]
              motion-reduce:transform-none
              motion-reduce:transition-none
            "
          >
            <div className="flex items-center justify-between">
              <div
                className="
                  flex h-11 w-11 items-center
                  justify-center rounded-xl
                  bg-[#C8E5D5] text-[#142F32]
                "
              >
                <OverviewIcon tab={card.tab} />
              </div>

              <ArrowIcon direction="right" />
            </div>

            <p
              className="
                mt-4 text-3xl font-bold
                tracking-tight tabular-nums
              "
            >
              {card.value}
            </p>

            <h3 className="mt-1 text-sm font-bold">
              {card.label}
            </h3>

            <p
              className="
                mt-1 text-[11px]
                leading-relaxed text-[#687674]
              "
            >
              {card.description}
            </p>
          </button>
        ))}
      </div>

      {/* Available information */}
      <div
        className="
          rounded-[22px] border
          border-[#DFE3DD] bg-white p-5
        "
      >
        <h3 className="text-sm font-bold">
          Information availability
        </h3>

        <div className="mt-4 space-y-3">
          <AvailabilityRow
            label="Product images"
            available={product.images.length > 0}
          />

          <AvailabilityRow
            label="Reported specifications"
            available={
              product.specifications.length > 0
            }
          />

          <AvailabilityRow
            label="Retailer listings"
            available={product.listings.length > 0}
          />

          <AvailabilityRow
            label="Non-sample evidence records"
            available={evidenceCount > 0}
          />
        </div>

        <p
          className="
            mt-4 border-t border-[#DFE3DD]
            pt-3 text-[11px] leading-relaxed
            text-[#687674]
          "
        >
          Availability indicates that information
          was supplied. It does not confirm its
          accuracy or verification status.
        </p>
      </div>

      {/* Known data limitations */}
      {product.warnings.length > 0 && (
        <details
          className="
            rounded-2xl border
            border-[#E8D6AF]
            bg-[#F5E8CE] p-4
          "
        >
          <summary
            className="
              cursor-pointer text-xs
              font-bold text-[#85632B]
            "
          >
            Known data limitations
          </summary>

          <ul
            className="
              mt-3 list-disc space-y-2
              pl-4 text-[11px]
              leading-relaxed text-[#85632B]
            "
          >
            {[...new Set(product.warnings)].map(
              (warning) => (
                <li
                  key={warning}
                  className="break-words"
                >
                  {warning}
                </li>
              )
            )}
          </ul>
        </details>
      )}
    </div>
  );
}

function AvailabilityRow({
  label,
  available,
}: {
  label: string;
  available: boolean;
}) {
  return (
    <div
      className="
        flex items-center justify-between
        gap-3 rounded-xl bg-[#F5F4EF] p-3
      "
    >
      <p className="text-xs font-medium">
        {label}
      </p>

      <span
        className={`
          shrink-0 rounded-md px-2 py-1
          text-[10px] font-semibold
          ${
            available
              ? "bg-[#C8E5D5] text-[#142F32]"
              : "bg-[#F5E8CE] text-[#85632B]"
          }
        `}
      >
        {available ? "Provided" : "Unavailable"}
      </span>
    </div>
  );
}

function ArrowIcon({
  direction,
}: {
  direction: "left" | "right";
}) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? (
        <path d="M19 12H5m7-7-7 7 7 7" />
      ) : (
        <path d="M5 12h14m-7-7 7 7-7 7" />
      )}
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-[#142F32]"
      aria-hidden="true"
    >
      <path d="m12 22 7-4V5l-7-3-7 3v13l7 4Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function OverviewIcon({
  tab,
}: {
  tab: ProductDetailsTab;
}) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {tab === "SPECIFICATIONS" ? (
        <>
          <rect
            x="6"
            y="6"
            width="12"
            height="12"
            rx="2"
          />
          <rect
            x="9"
            y="9"
            width="6"
            height="6"
            rx="1"
          />
          <path d="M9 3v3M15 3v3M9 18v3M15 18v3" />
          <path d="M3 9h3M3 15h3M18 9h3M18 15h3" />
        </>
      ) : tab === "PRICES" ? (
        <>
          <path d="M3 3h8l10 10-8 8L3 11V3Z" />
          <circle cx="7.5" cy="7.5" r="1.2" />
        </>
      ) : (
        <>
          <path d="m12 22 7-4V5l-7-3-7 3v13l7 4Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
    </svg>
  );
}