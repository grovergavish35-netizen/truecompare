import { useState } from "react";
import type { ProductCandidate } from "./discovery.types";

interface ProductCardProps {
  candidate: ProductCandidate;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function safeUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);

    return url.protocol === "https:" &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function ProductCard({
  candidate,
}: ProductCardProps) {
  const [failedImage, setFailedImage] =
    useState<string | null>(null);

  const imageUrl = safeUrl(candidate.imageUrl);
  const productUrl = safeUrl(candidate.productUrl);

  const price = candidate.pricing.price;

  const hasPrice =
    candidate.pricing.status === "AVAILABLE" &&
    typeof price === "number" &&
    Number.isFinite(price) &&
    price > 0;

  const matchScore = Number.isFinite(candidate.match.score)
    ? Math.min(100, Math.max(0, candidate.match.score))
    : 0;

  const missingFields = candidate.match.missingFields ?? [];

  const condition =
    candidate.condition.condition === "UNKNOWN"
      ? "Condition not confirmed"
      : candidate.condition.condition.toLowerCase();

  return (
    <article
      className="
        group flex h-full flex-col
        rounded-3xl border border-[#DFE3DD]
        bg-white p-4
        transition-all duration-300
        hover:-translate-y-1
        hover:shadow-xl
        motion-reduce:transform-none
        motion-reduce:transition-none
      "
    >
      {/* Retailer and verification */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#687674]">
          {candidate.retailer.retailerName}
        </span>

        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
          Unverified
        </span>
      </div>

      {/* Product visual */}
      <div
        className="
          relative flex h-48 items-center justify-center
          overflow-hidden rounded-2xl bg-[#F5F4EF]
          p-5
        "
      >
        {imageUrl && failedImage !== imageUrl ? (
          <img
            src={imageUrl}
            alt={candidate.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailedImage(imageUrl)}
            className="
              h-full w-full object-contain
              transition-transform duration-500
              group-hover:scale-105
              motion-reduce:transform-none
              motion-reduce:transition-none
            "
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#687674]">
            <svg
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              aria-hidden="true"
            >
              <path d="M3 7l9-5 9 5v10l-9 5-9-5z" />
              <path d="M3 7l9 5 9-5M12 12v10" />
            </svg>

            <span className="text-xs">
              Image unavailable
            </span>
          </div>
        )}
      </div>

      {/* Product identity */}
      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#687674]">
          {candidate.identity.brand ?? "Shopping listing"}
        </p>

        <h3
          className="mt-1 line-clamp-2 min-h-12 text-base font-bold leading-6 text-[#142F32]"
          title={candidate.title}
        >
          {candidate.title}
        </h3>

        <p className="mt-1 text-xs capitalize text-[#687674]">
          {condition}
        </p>

        {/* Reported price */}
        <div className="mt-4">
          <p className="text-xs text-[#687674]">
            Reported listing price
          </p>

          <p className="mt-1 text-2xl font-bold tracking-tight text-[#142F32]">
            {hasPrice
              ? formatPrice(price)
              : "Price unavailable"}
          </p>
        </div>

        {/* Identity matching */}
        <div className="mt-4 rounded-xl bg-[#F5F4EF] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#687674]">
              Identity match
            </span>

            <span className="text-xs font-bold text-[#142F32]">
              {matchScore}/100
            </span>
          </div>

          <div
            role="meter"
            aria-label="Product identity match"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={matchScore}
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#DFE3DD]"
          >
            <div
              className="h-full rounded-full bg-[#16877C]"
              style={{ width: `${matchScore}%` }}
            />
          </div>

          <p className="mt-2 text-[11px] leading-relaxed text-[#687674]">
            {missingFields.length > 0
              ? `Not confirmed: ${missingFields.join(", ")}`
              : "Independent verification pending"}
          </p>
        </div>

        {/* Listing action */}
        <div className="mt-auto pt-4">
          {productUrl ? (
            <a
              href={productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                flex w-full items-center justify-center
                gap-2 rounded-xl bg-[#142F32]
                px-4 py-3 text-sm font-semibold
                text-white transition-colors
                hover:bg-[#23484C]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#142F32]
              "
            >
              View listing

              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M7 17L17 7M7 7h10v10" />
              </svg>
            </a>
          ) : (
            <span className="block rounded-xl bg-[#F5F4EF] px-4 py-3 text-center text-sm text-[#687674]">
              Listing link unavailable
            </span>
          )}

          <p className="mt-2 text-center text-[10px] leading-relaxed text-[#687674]">
            Not eligible for verified price comparison
          </p>
        </div>
      </div>
    </article>
  );
}