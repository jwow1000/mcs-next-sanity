import { cacheLife } from "next/cache";
import {
  isMarkedForDeletion,
  parseArticle,
  type Article,
  type PadmaDocument,
} from "./parse";

const KEYS: (keyof PadmaDocument)[] = [
  "id",
  "title",
  "keywords",
  "date",
  "publisher",
  "place",
  "description",
  "content",
  "translation",
  "ratio",
];

/** Every article in pad.ma's "Mojes" collection, newest first. Refreshed daily. */
export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("days");

  const response = await fetch("https://pad.ma/api/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "findDocuments",
      data: {
        query: {
          conditions: [{ key: "source", operator: "==", value: "Mojes" }],
        },
        keys: KEYS,
        sort: [{ key: "date", operator: "-" }],
        range: [0, 2000],
      },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`pad.ma answered ${response.status}`);

  const result = (await response.json()) as {
    data?: { items?: PadmaDocument[] };
  };
  const items = result.data?.items;
  // Failing keeps the last good copy, where an empty list would replace it.
  if (!items?.length) throw new Error("pad.ma returned no articles");

  return items
    .filter((item) => !isMarkedForDeletion(item))
    .map(parseArticle)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

const fold = (text: string) => text.normalize("NFC").toLowerCase();

/** IDs of articles containing every word of the query, in either language. */
export async function searchArticles(query: string): Promise<string[]> {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const articles = await getArticles();
  return articles
    .filter(({ headline, text, tags, publisher, place, voices, questions }) => {
      const haystack = fold(
        [
          headline.english,
          headline.marathi,
          ...text.english,
          ...text.marathi,
          ...tags,
          publisher,
          place,
          voices,
          questions,
        ].join("\n"),
      );
      return words.every((word) => haystack.includes(word));
    })
    .map(({ id }) => id);
}

export const scanUrl = (id: string) =>
  `https://pad.ma/documents/${id}/1024p.jpg`;
export const pdfUrl = (id: string) =>
  `https://pad.ma/documents/${id}/document.pdf`;

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
}
