"use client";

import type { Article } from "@/padma/parse";
import { useLanguage } from "./language";

export function ArticleHeadline({ headline }: Pick<Article, "headline">) {
  const language = useLanguage();
  return (
    <span lang={language === "marathi" ? "mr" : "en"}>
      {headline[language]}
    </span>
  );
}

export function ArticleBody({ text }: Pick<Article, "text">) {
  const language = useLanguage();
  const paragraphs = text[language];
  return (
    <div
      lang={language === "marathi" ? "mr" : "en"}
      className="max-w-prose space-y-4 leading-relaxed whitespace-pre-line"
    >
      {paragraphs.length > 0 ? (
        paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)
      ) : (
        <p>There is no text for this article in this language.</p>
      )}
    </div>
  );
}
