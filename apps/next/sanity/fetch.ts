import { cacheLife } from "next/cache";
import { createClient, type QueryParams } from "next-sanity";

const token = process.env.SANITY_API_READ_TOKEN;

// Drafts are only ever shown by `next dev`, and only when a read token is set.
const showDrafts = process.env.NODE_ENV === "development" && Boolean(token);

const client = createClient({
  projectId: "3wvkikkj",
  dataset: "production",
  apiVersion: "2026-02-01",
  useCdn: !showDrafts,
  ...(showDrafts
    ? { perspective: "drafts" as const, token }
    : { perspective: "published" as const }),
});

export async function sanityFetch<T>(
  query: string,
  params: QueryParams = {},
): Promise<T> {
  "use cache";
  if (showDrafts) cacheLife({ stale: 300, revalidate: 1, expire: 3600 });
  else cacheLife("minutes");

  return client.fetch<T>(query, params);
}
