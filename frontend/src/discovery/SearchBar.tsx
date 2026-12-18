import { useState } from "react";
import type { FormEvent } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

const SUGGESTED_QUERIES = [
  "Samsung Galaxy S25 256GB",
  "iPhone 16",
  "Sony WH-1000XM5",
  "MacBook Air M4",
];

export default function SearchBar({
  onSearch,
  isLoading = false,
  disabled = false,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isDisabled = isLoading || disabled;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isDisabled) return;

    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      setError("Enter at least 2 characters.");
      return;
    }

    if (trimmedQuery.length > 500) {
      setError("Search query is too long.");
      return;
    }

    setError(null);
    onSearch(trimmedQuery);
  }

  function selectSuggestion(suggestion: string) {
    setQuery(suggestion);
    setError(null);
  }

  function clearSearch() {
    setQuery("");
    setError(null);
  }

  return (
    <section className="w-full space-y-4">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="w-full"
      >
        <div
          className="
            flex items-center gap-2
            rounded-2xl border border-[#DFE3DD]
            bg-white p-2 shadow-sm
            transition-shadow duration-200
            focus-within:border-[#142F32]
            focus-within:shadow-md
          "
        >
          {/* Search icon */}
          <div className="hidden shrink-0 pl-3 text-[#687674] sm:block">
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 5 5" />
            </svg>
          </div>

          {/* Search input */}
          <input
            type="search"
            value={query}
            maxLength={500}
            disabled={isDisabled}
            aria-label="Search products"
            aria-invalid={Boolean(error)}
            placeholder="Search any electronic product..."
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.target.value);
              setError(null);
            }}
            className="
              min-w-0 flex-1 bg-transparent
              px-2 py-3 text-sm font-medium
              text-[#142F32] outline-none
              placeholder:text-[#687674]
              disabled:opacity-60
              sm:text-base
              [&::-webkit-search-cancel-button]:hidden
            "
          />

          {/* Clear button */}
          {query && !isDisabled && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg text-[#687674]
                hover:bg-[#F5F4EF]
              "
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          )}

          {/* Search action */}
          <button
            type="submit"
            disabled={
              isDisabled || query.trim().length < 2
            }
            className="
              flex shrink-0 items-center justify-center
              gap-2 rounded-xl bg-[#142F32]
              px-4 py-3.5 text-sm font-semibold
              text-white transition-colors
              hover:bg-[#23484C]
              disabled:cursor-not-allowed
              disabled:opacity-50
              sm:px-6
            "
          >
            {isLoading ? (
              <>
                <span
                  aria-hidden="true"
                  className="
                    h-4 w-4 animate-spin rounded-full
                    border-2 border-white/30
                    border-t-white
                    motion-reduce:animate-none
                  "
                />

                <span>Searching...</span>
              </>
            ) : (
              <>
                <span>Search</span>

                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                  className="hidden sm:block"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </>
            )}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-2 text-xs font-medium text-red-700"
          >
            {error}
          </p>
        )}
      </form>

      {/* Suggested searches */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-[#687674]">
          Try searching:
        </span>

        {SUGGESTED_QUERIES.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={isDisabled}
            onClick={() => selectSuggestion(suggestion)}
            className="
              rounded-full border border-[#DFE3DD]
              bg-white px-3 py-1.5
              text-xs font-medium text-[#687674]
              transition-colors
              hover:border-[#142F32]
              hover:text-[#142F32]
              disabled:opacity-50
            "
          >
            {suggestion}
          </button>
        ))}
      </div>

      <p className="text-xs leading-relaxed text-[#687674]">
        Discover shopping listings across supported retailers.
        Independent product and price verification may be pending.
      </p>
    </section>
  );
}