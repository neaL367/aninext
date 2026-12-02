import { MULTI_FILTER_KEYS, readFilters, type SearchParamSource } from "./filter-core";

/**
 * The UI view of a filter set.
 *
 * Validation and value vocabulary live in `filter-core`; this module owns how
 * the sidebar presents filters — which controls are multi-select, how they are
 * labelled and ordered, and how selection becomes a URL. `getFilterState` is a
 * thin adapter over `readFilters`, not a second parser.
 */

export {
  FILTER_ADULT_GENRES,
  FILTER_COUNTRIES,
  FILTER_FORMATS,
  FILTER_SEASONS,
  FILTER_STATUSES,
  MULTI_FILTER_KEYS,
  isValidFilterYear,
} from "./filter-core";

export type FilterKey =
  | "search"
  | "genre"
  | "format"
  | "status"
  | "season"
  | "year"
  | "country"
  | "isAdult";

/** Form-shaped filters: every control is controlled, so empty is "" not undefined. */
export type FilterState = {
  genre: string[];
  format: string[];
  status: string[];
  season: string;
  year: string;
  country: string;
  search: string;
  isAdult: boolean;
};

export type FacetFilterKey = Exclude<FilterKey, "search" | "isAdult">;

/** Whatever `useSearchParams()` hands the sidebar. */
export type SearchParamReader = SearchParamSource;

export function isMultiFilter(key: FacetFilterKey): boolean {
  return MULTI_FILTER_KEYS.includes(key as (typeof MULTI_FILTER_KEYS)[number]);
}

export const FILTER_TYPE_LABELS: Record<FilterKey, string> = {
  search: "Search",
  genre: "Genre",
  format: "Format",
  status: "Status",
  season: "Season",
  year: "Year",
  country: "Country",
  isAdult: "Content",
};

export const FILTER_ORDER: FilterKey[] = [
  "search",
  "genre",
  "format",
  "status",
  "season",
  "year",
  "country",
  "isAdult",
];

/**
 * Client-side door: `useSearchParams()` projected into the form view-model.
 *
 * Uniqueness and validation belong to `readFilters`; this only adapts its
 * `undefined`-based `AnimeFilters` to the empty-string defaults the inputs need.
 */
export function getFilterState(searchParams: SearchParamReader): FilterState {
  const filters = readFilters(searchParams);

  return {
    genre: filters.genre ?? [],
    format: filters.format ?? [],
    status: filters.status ?? [],
    season: filters.season ?? "",
    year: filters.year === undefined ? "" : String(filters.year),
    country: filters.country ?? "",
    search: filters.search ?? "",
    isAdult: filters.isAdult === true,
  };
}

export function getFacetFilterCount(state: FilterState): number {
  return (
    state.genre.length +
    state.format.length +
    state.status.length +
    Number(Boolean(state.season)) +
    Number(Boolean(state.year)) +
    Number(Boolean(state.country)) +
    Number(state.isAdult)
  );
}

export function getYears(count: number = 30): number[] {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: count }, (_, i) => currentYear - i);
}

export { formatFilterValue, formatFormat, FORMAT_LABELS } from "./labels";
