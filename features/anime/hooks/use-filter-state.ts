"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import {
  getActiveFilters,
  getFacetFilterCount,
  getFilterState,
  type ActiveFilter,
  type FilterState,
} from "../lib/filter-constants";

export function useFilterState() {
  const searchParams = useSearchParams();
  const state = useMemo<FilterState>(() => getFilterState(searchParams), [searchParams]);
  const activeFilters = useMemo<ActiveFilter[]>(() => getActiveFilters(state), [state]);

  const groupedFilters = useMemo(() => {
    const groups: Record<string, ActiveFilter[]> = {};
    activeFilters.forEach((filter) => {
      (groups[filter.key] ??= []).push(filter);
    });
    return groups;
  }, [activeFilters]);

  return {
    state,
    activeFilters,
    groupedFilters,
    facetCount: getFacetFilterCount(state),
  };
}
