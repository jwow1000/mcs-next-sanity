"use client";

import { Image, type ImageProps } from "next-sanity/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type Preview = {
  id: string;
  href: string;
  title: string;
  image: Pick<ImageProps, "src" | "alt" | "width" | "height">;
};
/** Positions in the list. `next` is already on the page so its image can load unseen. */
type Shown = {
  previous: number | null;
  current: number | null;
  next: number | null;
};

const SHOW_MS = 7000;
const FIRST_MS = 400;

function pickOther(count: number, except: number | null) {
  const choices = Array.from({ length: count }, (_, i) => i).filter(
    (i) => i !== except,
  );
  if (choices.length === 0) return null;
  return choices[Math.floor(Math.random() * choices.length)];
}

/** Story thumbnails in random order, slowly fading from one to the next. */
export default function StoryPreviews({ previews }: { previews: Preview[] }) {
  const [paused, setPaused] = useState(false);
  const [shown, setShown] = useState<Shown>({
    previous: null,
    current: null,
    next: null,
  });
  const count = previews.length;

  useEffect(() => {
    const { current, next } = shown;
    const started = current !== null || next !== null;
    // With a single story there is nothing to fade to, so it simply stays.
    if (count === 0 || (paused && current !== null)) return;
    if (started && next === null) return;

    const delay = !started ? 0 : current === null ? FIRST_MS : SHOW_MS;
    const timer = setTimeout(() => {
      setShown({
        previous: current,
        current: next,
        next: pickOther(count, next),
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [shown, paused, count]);

  const visible = new Set([shown.previous, shown.current, shown.next]);

  return (
    <div
      className="relative min-h-0 flex-1"
      // Hold still while someone is about to click, so the link can't change.
      onPointerEnter={(event) => setPaused(event.pointerType === "mouse")}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {previews.map(({ id, href, title, image }, i) => {
        if (!visible.has(i)) return null;
        const active = i === shown.current;
        return (
          <Link
            key={id}
            href={href}
            inert={!active}
            className={`group absolute inset-0 flex flex-col items-center gap-3 transition-opacity duration-[2500ms] ease-in-out ${
              active ? "opacity-100" : "opacity-0"
            }`}
          >
            <span className="relative min-h-0 w-full flex-1">
              <Image
                {...image}
                alt={image.alt}
                loading="eager"
                sizes="(min-width: 640px) 50vw, 100vw"
                className="absolute inset-0 size-full object-contain"
              />
            </span>
            <span className="underline-offset-4 group-hover:underline group-focus-visible:underline">
              {title}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
