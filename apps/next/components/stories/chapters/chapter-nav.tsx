"use client";

import { useRef, useState } from "react";
import useScroll from "../use-scroll";

/** Dots at the side of the page, with a marker that moves between them while scrolling. */
export default function ChapterNav({
  chapters,
}: {
  chapters: { id: string; title: string }[];
}) {
  const markerRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useScroll(() => {
    if (!markerRef.current || chapters.length < 2) return;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    const starts = chapters.map(({ id }, i) => {
      const element = document.getElementById(id);
      const top = element
        ? element.getBoundingClientRect().top + window.scrollY
        : 0;
      return i === 0 ? 0 : Math.min(top, end);
    });
    const y = window.scrollY + 1;
    const index = Math.max(
      starts.findLastIndex((start) => start <= y),
      0,
    );
    const next = starts[index + 1];
    const between =
      next === undefined ? 0 : (y - starts[index]) / (next - starts[index]);
    markerRef.current.style.top = `${((index + between) / (chapters.length - 1)) * 100}%`;
    setCurrent(index);
  });

  if (chapters.length < 2) return null;

  return (
    <nav
      aria-label="Chapters"
      className="fixed top-1/2 right-8 z-30 h-[60svh] w-3 -translate-y-1/2 max-md:hidden"
    >
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/30" />
      <div
        ref={markerRef}
        className="absolute top-0 left-1/2 h-6 w-0.5 -translate-1/2 bg-white"
      />
      {chapters.map(({ id, title }, i) => (
        <button
          key={id}
          type="button"
          aria-current={i === current ? "location" : undefined}
          onClick={() => {
            const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
            document
              .getElementById(id)
              ?.scrollIntoView({ behavior: calm ? "instant" : "smooth" });
          }}
          style={{ top: `${(i / (chapters.length - 1)) * 100}%` }}
          className="group absolute left-1/2 flex size-8 -translate-1/2 cursor-pointer items-center justify-center outline-none"
        >
          <span
            className={`rounded-full bg-white transition-[width,height] duration-300 ${
              i === current
                ? "size-3"
                : "size-1.5 group-hover:size-3 group-focus-visible:size-3"
            }`}
          />
          <span className="pointer-events-none absolute right-full mr-2 rounded bg-black/80 px-3 py-2 text-sm whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            {title}
          </span>
        </button>
      ))}
    </nav>
  );
}
