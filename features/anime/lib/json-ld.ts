import { SITE_URL } from "@/lib/site";

import { COLLECTIONS } from "./collection-config";
import { getMediaTitle, stripHtml } from "./media-helpers";

import type { AnimeCollection, Media } from "../types/anime";

/**
 * schema.org graphs for the three page shapes.
 *
 * Built as plain objects (no React) so they stay testable and can be emitted
 * from whichever server component already holds the data. Every URL is
 * absolute against SITE_URL, as crawlers require.
 */

type JsonLdObject = Record<string, unknown>;

const MAX_DESCRIPTION_CHARS = 300;

export function websiteJsonLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AniNext",
    url: SITE_URL,
    inLanguage: "en",
    description: "What to watch next. A quiet index of anime worth your evening.",
    // Search lives on the collection routes (`?search=`), so the action points
    // at the default collection rather than the homepage.
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/anime/trending?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function animeJsonLd(media: Media): JsonLdObject {
  const image = media.bannerImage ?? media.coverImage.extraLarge ?? media.coverImage.large;
  const description = stripHtml(media.description)?.slice(0, MAX_DESCRIPTION_CHARS);

  return {
    "@context": "https://schema.org",
    "@type": media.format === "MOVIE" ? "Movie" : "TVSeries",
    name: getMediaTitle(media),
    url: `${SITE_URL}/anime/${media.id}`,
    ...(image ? { image } : {}),
    ...(description ? { description } : {}),
    ...(media.genres.length > 0 ? { genre: media.genres } : {}),
    ...(media.episodes ? { numberOfEpisodes: media.episodes } : {}),
    ...(media.seasonYear ? { datePublished: String(media.seasonYear) } : {}),
    ...(media.studios?.nodes?.length
      ? {
          productionCompany: media.studios.nodes.map((studio) => ({
            "@type": "Organization",
            name: studio.name,
          })),
        }
      : {}),
    // No aggregateRating: schema.org requires ratingCount or reviewCount with
    // it, and AniList exposes a score but not how many people produced it.
    // popularity/favourites are list sizes, not rating counts.
  };
}

export function collectionJsonLd(
  collection: AnimeCollection,
  items: Media[],
  { page = 1, perPage = 25 }: { page?: number; perPage?: number } = {},
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: COLLECTIONS[collection].title,
    url: `${SITE_URL}/anime/${collection}`,
    numberOfItems: items.length,
    itemListElement: items.map((media, index) => ({
      "@type": "ListItem",
      position: (page - 1) * perPage + index + 1,
      url: `${SITE_URL}/anime/${media.id}`,
      name: getMediaTitle(media),
    })),
  };
}
