"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import type { Article } from "@/padma/parse";
import { ShellLink } from "../story-shell";
import { mono, sans } from "./fonts";
import { LanguageSwitch, useLanguage } from "./language";
import PaperBackground from "./paper-background";

export type Listing = Pick<Article, "id" | "headline" | "tags"> & {
  date: string | null;
};

const TAGS = [
  "Fishing",
  "Policies & Regulations",
  "Infrastructure",
  "Environment",
  "Development",
  "Protests",
  "Politics",
  "Risks",
];

// Every other column sits behind the page, and comes forward when pointed at.
// With reduced motion it is only drawn smaller, so it scrolls at the same speed.
const SET_BACK = [
  "motion-safe:max-md:nth-[2n]:not-hover:not-focus-within:translate-z-[-0.25px]",
  "motion-safe:md:max-2xl:nth-[2n]:not-hover:not-focus-within:translate-z-[-0.5px]",
  "motion-safe:2xl:nth-[3n+2]:not-hover:not-focus-within:translate-z-[-0.5px]",
  "motion-reduce:max-2xl:nth-[2n]:not-hover:not-focus-within:scale-75",
  "motion-reduce:2xl:nth-[3n+2]:not-hover:not-focus-within:scale-75",
].join(" ");

/** Looks through the full text of every article on the server. */
function useSearch(query: string) {
  const [result, setResult] = useState<{
    query: string;
    ids: Set<string> | null;
  }>({ query: "", ids: null });

  useEffect(() => {
    if (!query) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/stories/worli-newspaper-archive/search?q=${encodeURIComponent(query)}`,
          { signal: request.signal },
        );
        if (!response.ok) throw new Error(`Search answered ${response.status}`);
        setResult({ query, ids: new Set((await response.json()) as string[]) });
      } catch {
        if (!request.signal.aborted) setResult({ query, ids: null });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [query]);

  const settled = result.query === query;
  return {
    ids: query ? result.ids : null,
    failed: Boolean(query) && settled && result.ids === null,
  };
}

export default function Archive({ articles }: { articles: Listing[] }) {
  const language = useLanguage();
  const [tag, setTag] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const { ids, failed } = useSearch(useDeferredValue(input.trim()));

  const listRef = useRef<HTMLUListElement>(null);

  const shown = articles.filter(
    (article) =>
      (!tag || article.tags.includes(tag)) && (!ids || ids.has(article.id)),
  );
  const backToTop = () => listRef.current?.scrollTo({ top: 0 });

  return (
    <section
      aria-label="The archive"
      className="relative isolate flex h-svh flex-col overflow-clip text-black md:flex-row"
    >
      <PaperBackground />
      <div
        className={`${mono} flex shrink-0 flex-col gap-4 border-b border-black p-4 pr-20 md:w-1/4 md:border-0 md:py-8 md:pr-4 md:pl-10`}
      >
        <ShellLink
          to="intro"
          className="text-sm underline-offset-4 hover:underline"
        >
          ← Back to the intro
        </ShellLink>
        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          className="border-b border-black md:w-3/4"
        >
          <input
            type="search"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              backToTop();
            }}
            placeholder="Search..."
            aria-label="Search the articles in English or Marathi"
            className="w-full bg-transparent py-1 outline-offset-4"
          />
        </form>
        <LanguageSwitch />
        <p role="status" className="text-sm text-neutral-600">
          {failed
            ? "Search isn’t working right now"
            : `${shown.length} ${shown.length === 1 ? "article" : "articles"}`}
        </p>
        <div
          role="group"
          aria-label="Filter by tag"
          className="flex flex-wrap gap-x-4 gap-y-1 md:mt-auto md:flex-col"
        >
          {[null, ...TAGS].map((option, i) => (
            <button
              key={option ?? "all"}
              type="button"
              aria-pressed={tag === option}
              onClick={() => {
                setTag(option);
                backToTop();
              }}
              className={`cursor-pointer text-left text-xs tracking-wider uppercase transition-opacity hover:opacity-100 md:text-sm ${
                tag === option ? "font-bold" : "opacity-60"
              }`}
            >
              <sup className="mr-2 text-[11px] font-bold">0{i}</sup>
              {option ?? "All"}
            </button>
          ))}
        </div>
      </div>

      {/* The list is its own 3D space, so columns set back from the page look
          smaller and scroll more slowly than the ones beside them. */}
      <ul
        ref={listRef}
        className="grid min-h-0 flex-1 auto-rows-max grid-cols-2 gap-x-6 gap-y-10 overflow-x-hidden px-4 pt-10 pb-24 perspective-[1px] md:gap-x-16 md:pt-16 md:pr-20 2xl:grid-cols-3 overflow-y-auto"
      >
        {shown.map((article, i) => (
          <li
            key={article.id}
            style={{ animationDelay: `${Math.min(i, 12) * 60}ms` }}
            className={`group min-h-24 max-w-72 animate-[archive-in_1s_ease_backwards] in-[[inert]]:animate-none transition-[translate,scale] duration-[2s] hover:z-10 motion-reduce:duration-300 ${SET_BACK}`}
          >
            <Link
              href={`/stories/worli-newspaper-archive/${article.id}`}
              prefetch={false}
              className="block outline-offset-8"
            >
              <span
                className={`${mono} block min-h-6 text-sm font-bold uppercase transition-[opacity,translate] duration-500 md:text-base hoverable:translate-y-5 hoverable:opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100`}
              >
                {article.date}
              </span>
              <h2
                lang={language === "marathi" ? "mr" : "en"}
                className={`${sans} mt-1 text-lg leading-[1.15] md:text-2xl`}
              >
                {article.headline[language]}
              </h2>
              <span
                className={`${mono} mt-2 block text-sm leading-tight text-neutral-600 uppercase transition-[opacity,translate] duration-500 md:text-base hoverable:-translate-y-5 hoverable:opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100`}
              >
                {article.tags.join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
