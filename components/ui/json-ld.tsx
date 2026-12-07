/**
 * Renders schema.org structured data.
 *
 * Server-only by nature (it is just a script element), so it lives in the shared
 * UI layer and both app routes and feature components can emit their own graph.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // `<` is escaped so a title like "</script><img onerror=...>" can never
      // terminate the element early. JSON.stringify already handles quotes.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
