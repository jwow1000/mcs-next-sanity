"use client";

import { Image } from "next-sanity/image";
import { useEffect, useState } from "react";
import { blurredProps, type SanityImage } from "@/sanity/image";

const SECONDS = 3;

/** Photos that take turns. Only rendered in the browser, once its dialog opens. */
export default function Slideshow({ photos }: { photos: SanityImage[] }) {
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const hasMany = photos.length > 1;

  useEffect(() => {
    if (!isPlaying || !hasMany) return;
    const timer = setTimeout(
      () => setCurrent((current + 1) % photos.length),
      SECONDS * 1000,
    );
    return () => clearTimeout(timer);
  }, [current, isPlaying, hasMany, photos.length]);

  return (
    <div>
      <div
        className={`relative w-full ${hasMany ? "aspect-square max-h-[75svh]" : ""}`}
      >
        {photos.map((photo, index) => {
          const image = blurredProps(photo, 1200);
          return (
            image && (
              <Image
                key={photo._key ?? index}
                {...image}
                alt={image.alt}
                aria-hidden={index !== current}
                sizes="(min-width: 768px) 50vw, 100vw"
                className={
                  hasMany
                    ? `absolute inset-0 size-full transition-opacity duration-700 ${index === current ? "" : "opacity-0"}`
                    : "h-auto max-h-[75svh] w-full"
                }
              />
            )
          );
        })}
      </div>
      {hasMany && (
        <div className="mt-3 flex justify-center gap-6 text-sm">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="cursor-pointer underline-offset-4 hover:underline"
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => setCurrent((current + 1) % photos.length)}
            className="cursor-pointer underline-offset-4 hover:underline"
          >
            Next photo ({current + 1}/{photos.length})
          </button>
        </div>
      )}
    </div>
  );
}
