"use client";

import { Image } from "next-sanity/image";
import { useState } from "react";
import { blurredProps } from "@/sanity/image";
import type { DocumentVersion } from "@/sanity/queries";

/** A scanned document with a switch between its languages. */
export default function TranslatedDocument({
  versions,
  caption,
}: {
  versions: DocumentVersion[];
  caption: string | null;
}) {
  const [current, setCurrent] = useState(0);

  return (
    <figure className="mx-auto my-8 w-full max-w-2xl px-6 md:my-12">
      {versions.length > 1 && (
        <div role="group" aria-label="Language" className="mb-4 flex gap-6">
          {versions.map(({ _key, language }, index) => (
            <button
              key={_key}
              type="button"
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
              className="cursor-pointer border-b border-transparent py-1.5 text-white/70 hover:text-white aria-pressed:border-white aria-pressed:text-white"
            >
              {language}
            </button>
          ))}
        </div>
      )}
      <div className="grid bg-white shadow-xl *:col-start-1 *:row-start-1">
        {versions.map(({ _key, picture }, index) => {
          const image = blurredProps(picture, 1200);
          return (
            image && (
              <Image
                key={_key}
                {...image}
                alt={image.alt}
                aria-hidden={index !== current}
                sizes="(min-width: 672px) 39rem, 100vw"
                className={`h-auto w-full transition-opacity duration-500 ${index === current ? "" : "opacity-0"}`}
              />
            )
          );
        })}
      </div>
      {caption && (
        <figcaption className="mt-4 text-sm leading-relaxed text-white/85 italic">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
