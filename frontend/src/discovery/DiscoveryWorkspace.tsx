import { useEffect, useState } from "react";

import SearchBar from "./SearchBar";
import SearchFilters, {
  DEFAULT_FILTERS,
} from "./SearchFilters";
import SearchResults from "./SearchResults";

import { useDiscovery } from "./useDiscovery";

import type { DiscoveryFilters } from "./SearchFilters";

export default function DiscoveryWorkspace() {
  const discovery = useDiscovery();

  const [filters, setFilters] =
    useState<DiscoveryFilters>({
      ...DEFAULT_FILTERS,
      retailers: [...DEFAULT_FILTERS.retailers],
    });

  const [retryAt, setRetryAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const cooldownSeconds = Math.max(
    0,
    Math.ceil((retryAt - now) / 1000)
  );

  const isCoolingDown = cooldownSeconds > 0;

  useEffect(() => {
    if (retryAt === 0) return;

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [retryAt]);

  async function handleSearch(query: string) {
    if (
      discovery.isLoading ||
      Date.now() < retryAt
    ) {
      return;
    }

    await discovery.search({
      query,
      searchMode: "PRODUCT_NAME",
      retailers: filters.retailers,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      limit: filters.limit,
      currency: "INR",
      country: "IN",
    });
  }

  useEffect(() => {
    if (discovery.status !== "RATE_LIMITED") {
      return;
    }

    const seconds =
      discovery.error?.retryAfterSeconds ?? 60;

    const duration =
      Number.isFinite(seconds) && seconds > 0
        ? seconds
        : 60;

    const timestamp = Date.now();

    const timer = window.setTimeout(() => {
      setNow(timestamp);
      setRetryAt(timestamp + duration * 1000);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [
    discovery.status,
    discovery.error?.retryAfterSeconds,
  ]);

  function handleFiltersApply(
    updatedFilters: DiscoveryFilters
  ) {
    setFilters(updatedFilters);
  }

  return (
    <section
      aria-label="Product discovery workspace"
      className="mx-auto w-full max-w-7xl space-y-6"
    >
      {/* Search workspace */}
      <div
        className="
          rounded-3xl border border-[#DFE3DD]
          bg-white p-5 sm:p-7
        "
      >
        <div className="mb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#687674]">
            TrueCompare Discovery
          </p>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#142F32] sm:text-3xl">
            Discover your next product.
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#687674]">
            Explore electronic products across supported
            shopping platforms with transparent pricing
            and product identity information.
          </p>
        </div>

        <SearchBar
          onSearch={(query) => void handleSearch(query)}
          isLoading={discovery.isLoading}
          disabled={
            isCoolingDown ||
            (discovery.isRateLimited && retryAt === 0)
          }
        />

        <div className="mt-5 border-t border-[#DFE3DD] pt-4">
          <SearchFilters
            filters={filters}
            onApply={handleFiltersApply}
            disabled={discovery.isLoading}
          />
        </div>

        {isCoolingDown && (
          <div
            role="status"
            className="
              mt-4 rounded-xl border border-amber-200
              bg-amber-50 p-3 text-sm text-amber-800
            "
          >
            Search will be available in approximately{" "}
            <strong>{cooldownSeconds} seconds.</strong>
          </div>
        )}
      </div>

      {/* Initial workspace state */}
      {discovery.status === "IDLE" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FeatureTile
            number="01"
            title="Discover products"
            description="Search electronic product listings from supported retailers."
          />

          <FeatureTile
            number="02"
            title="Check identity"
            description="Explore product matching scores and missing variant information."
          />

          <FeatureTile
            number="03"
            title="Understand prices"
            description="View reported prices with clear verification limitations."
          />
        </div>
      )}

      {/* Live results */}
      <SearchResults discovery={discovery} />
    </section>
  );
}

interface FeatureTileProps {
  number: string;
  title: string;
  description: string;
}

function FeatureTile({
  number,
  title,
  description,
}: FeatureTileProps) {
  return (
    <article
      className="
        rounded-2xl border border-[#DFE3DD]
        bg-[#F5F4EF] p-5
        transition-colors hover:bg-white
      "
    >
      <span
        className="
          inline-flex h-9 w-9 items-center
          justify-center rounded-xl bg-[#C8E5D5]
          text-xs font-bold text-[#142F32]
        "
      >
        {number}
      </span>

      <h3 className="mt-4 text-sm font-bold text-[#142F32]">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-relaxed text-[#687674]">
        {description}
      </p>
    </article>
  );
}