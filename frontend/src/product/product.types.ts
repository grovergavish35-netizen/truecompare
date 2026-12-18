import type {
  ProductCandidate,
  CandidatePrice,
  CandidateIdentity,
  CandidateMatch,
  CandidateCondition,
  CandidateRetailer,
} from "../discovery/discovery.types";

// Product details tabs
export type ProductDetailsTab =
  | "OVERVIEW"
  | "SPECIFICATIONS"
  | "PRICES"
  | "EVIDENCE";

// Evidence classification
export type ProductEvidenceTier =
  | "VERIFIED"
  | "SINGLE_SOURCE"
  | "CONFLICTING"
  | "UNVERIFIED";

// Product image
export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  type:
    | "FRONT"
    | "BACK"
    | "SIDE"
    | "ANGLE"
    | "OTHER";
}

// Product specification
export interface ProductSpecification {
  id: string;
  label: string;
  value: string | number | boolean | string[];
  unit: string | null;
  group: string;
  evidenceTier: ProductEvidenceTier;
}

// Retailer listing
export interface ProductListing {
  id: string;
  title: string;
  retailer: CandidateRetailer;
  pricing: CandidatePrice;
  condition: CandidateCondition;
  match: CandidateMatch;
  productUrl: string | null;
  retrievedAt: string;
  verificationStatus: "UNVERIFIED";
  eligibleForPriceComparison: false;
}

// Evidence record
export interface ProductEvidence {
  id: string;
  specificationId: string;
  sourceName: string;
  sourceUrl: string | null;
  exactQuote: string;
  retrievedAt: string | null;
  tier: ProductEvidenceTier;
  isSample: boolean;
}

// Data origin
export type ProductDataOrigin =
  | "LIVE_DISCOVERY"
  | "SAMPLE_DATA"
  | "VALIDATED_CATALOG";

// Product details model
export interface ProductDetails {
  id: string;
  title: string;
  brand: string | null;
  category: string | null;
  description: string | null;

  identity: CandidateIdentity | null;

  images: ProductImage[];
  specifications: ProductSpecification[];
  listings: ProductListing[];
  evidence: ProductEvidence[];

  rating: number | null;
  reviewCount: number | null;

  verificationStatus: ProductEvidenceTier;
  origin: ProductDataOrigin;

  isSample: boolean;
  retrievedAt: string | null;
  warnings: string[];
}

// Product details component state
export type ProductDetailsStatus =
  | "IDLE"
  | "LOADING"
  | "READY"
  | "ERROR";

// Convert a discovery candidate into product details
export function createProductDetails(
  candidate: ProductCandidate
): ProductDetails {
  const images: ProductImage[] = candidate.imageUrl
    ? [
        {
          id: `${candidate.id}-image`,
          url: candidate.imageUrl,
          alt: candidate.title,
          type: "OTHER",
        },
      ]
    : [];

  const specifications: ProductSpecification[] = [];

  const identityFields = [
    {
      id: "model",
      label: "Model",
      value: candidate.identity.model,
    },
    {
      id: "edition",
      label: "Edition",
      value: candidate.identity.edition,
    },
    {
      id: "ram",
      label: "RAM",
      value: candidate.identity.ram,
    },
    {
      id: "storage",
      label: "Storage",
      value: candidate.identity.storage,
    },
    {
      id: "connectivity",
      label: "Connectivity",
      value: candidate.identity.connectivity,
    },
  ];

  for (const field of identityFields) {
    if (field.value !== null && field.value !== "") {
      specifications.push({
        id: field.id,
        label: field.label,
        value: field.value,
        unit: null,
        group: "Reported product identity",
        evidenceTier: "UNVERIFIED",
      });
    }
  }

  return {
    id: candidate.id,
    title: candidate.title,
    brand: candidate.identity.brand,

    category: null,
    description: null,

    identity: candidate.identity,

    images,
    specifications,

    listings: [
      {
        id: candidate.id,
        title: candidate.title,
        retailer: candidate.retailer,
        pricing: candidate.pricing,
        condition: candidate.condition,
        match: candidate.match,
        productUrl: candidate.productUrl,
        retrievedAt: candidate.retrievedAt,
        verificationStatus: "UNVERIFIED",
        eligibleForPriceComparison: false,
      },
    ],

    evidence: [],

    rating: candidate.rating,
    reviewCount: candidate.reviewCount,

    verificationStatus: "UNVERIFIED",
    origin: "LIVE_DISCOVERY",

    isSample: false,
    retrievedAt: candidate.retrievedAt,

    warnings: [
      ...new Set([
        ...candidate.warnings,
        "Product identity is based on reported shopping listing information.",
        "Independent product evidence is not yet available.",
        "Reported prices are not independently verified.",
      ]),
    ],
  };
}