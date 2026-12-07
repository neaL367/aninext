import { JsonLd } from "@/components/ui/json-ld";
import { renderBrowsePage } from "@/features/anime/components/browse-page-action";
import { buildFilterHash } from "@/features/anime/lib/filter-core";

import { BrowsePaginator } from "./browse-paginator";
import { EmptySearch, EmptyFilters, EmptyUpcoming } from "./empty-states";
import { MediaGridSkeleton } from "./media-grid";

import type { AnimeCollection, AnimeFilters } from "@/features/anime/types/anime";

const BROWSE_PAGE_SIZE = 25;
const TOP100_PAGE_SIZE = 25;

export async function AnimeResults({
  collection,
  filters,
}: {
  collection: AnimeCollection;
  filters: AnimeFilters;
}) {
  const pageSize = collection === "top100" ? TOP100_PAGE_SIZE : BROWSE_PAGE_SIZE;
  // Resolved here (inside the results Suspense boundary) so the ItemList is
  // emitted as server HTML. The paginator still consumes the page through
  // `use()`, just from an already-resolved promise. `jsonLd` is stripped before
  // the value crosses to the client: it is rendered below, not shipped.
  const firstPage = await renderBrowsePage(collection, filters, 1, pageSize);
  const { jsonLd, ...initialPage } = firstPage;

  return (
    <>
      {jsonLd ? <JsonLd data={jsonLd} /> : null}
      <BrowsePaginator
        key={buildFilterHash(filters)}
        initialPage={Promise.resolve(initialPage)}
        collection={collection}
        filters={filters}
        pageSize={pageSize}
        skeleton={<MediaGridSkeleton count={pageSize} />}
        emptyComponent={getEmptyComponent(collection, filters)}
      />
    </>
  );
}

function getEmptyComponent(collection: AnimeCollection, filters: AnimeFilters) {
  if (filters.search) {
    return <EmptySearch />;
  }
  if (
    filters.genre?.length ||
    filters.format?.length ||
    filters.status?.length ||
    filters.country ||
    filters.isAdult
  ) {
    return <EmptyFilters />;
  }
  if (collection === "upcoming") {
    return <EmptyUpcoming />;
  }
  return <EmptySearch />;
}
