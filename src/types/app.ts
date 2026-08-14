export interface PlayStoreApp {
  name: string | null;
  packageName: string | null;
  developer: string | null;
  developerUrl?: string | null;
  category: string | null;
  icon: string | null;
  appUrl: string | null;
  installRange: string | null;
  minimumInstall: number | null;
  rating: number | null;
  reviewCount: number | null;
  firstAvailable: string | null;
  appAge: string | null;
  lastUpdated: string | null;
  version: string | null;
  size: string | null;
  price: string | null;
  containsAds: boolean | null;
  inAppPurchases: boolean | null;
  scannedAt: string;
  source: string;
  rank?: number | null;
}

export interface SearchPageContext {
  query: string | null;
  category: string | null;
  language: string;
  country: string | null;
  isAppSearch: boolean;
}

export interface SearchSummaryMetrics {
  totalDetected: number;
  totalAnalyzed: number;
  highestInstallRange: string | null;
  highestRating: number | null;
  mostReviewedCount: number | null;
  mostReviewedFormatted: string | null;
  newestUpdateDate: string | null;
  oldestKnownDate: string | null;
  topAppByInstalls?: PlayStoreApp | null;
  topAppByRating?: PlayStoreApp | null;
  topAppByReviews?: PlayStoreApp | null;
}

export type SortField = 'original' | 'installs' | 'rating' | 'reviews' | 'age' | 'updated';

export interface FilterOptions {
  minInstalls: number; // e.g. 0, 1000, 10000, 100000, 1000000, etc.
  minRating: number;   // e.g. 0, 3.0, 3.5, 4.0, 4.5
}
