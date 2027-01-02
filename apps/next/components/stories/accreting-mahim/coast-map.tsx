"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import map1960 from "@/public/accreting-mahim/1960.jpg";
import map1970 from "@/public/accreting-mahim/1970.jpg";
import map1980 from "@/public/accreting-mahim/1980.jpg";
import { ShellLink } from "../story-shell";
import { MAP_HEIGHT, MAP_WIDTH, MAPS, type Place } from "./maps";

const BACKGROUNDS: Record<number, typeof map1960> = {
  1960: map1960,
  1970: map1970,
  1980: map1980,
};
const FADE = "transition-opacity duration-1000";

/** Maps of the same coast over the years, with a quote behind each marked place. */
export default function CoastMap({
  quotes,
  className,
}: {
  /** By place. Places without one can't be picked. */
  quotes: Record<string, ReactNode>;
  className: string;
}) {
  const [year, setYear] = useState(MAPS[0].year);
  const [hovered, setHovered] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const quoteRef = useRef<HTMLDivElement>(null);
  const lit = picked ?? hovered;

  useEffect(() => {
    if (!picked) return;
    quoteRef.current?.scrollTo({ top: 0 });
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setPicked(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [picked]);

  return (
    <section
      aria-label="The map"
      className={`${className} flex h-svh flex-col bg-[#d7d7d7] text-black md:flex-row`}
      onClick={() => setPicked(null)}
    >
      <div className="contents md:flex md:w-1/4 md:flex-col md:gap-6 md:p-4">
        <div className="flex shrink-0 flex-col gap-3 p-4 pr-20 md:p-0">
          <ShellLink
            to="intro"
            className="self-start text-sm underline-offset-4 hover:underline"
          >
            ← Back to the intro
          </ShellLink>
          <div
            role="group"
            aria-label="Year of the map"
            className="flex max-w-72 justify-between"
          >
            {MAPS.map((map) => (
              <button
                key={map.year}
                type="button"
                aria-pressed={map.year === year}
                onClick={() => {
                  setYear(map.year);
                  setHovered(null);
                }}
                className={`cursor-pointer py-1 pr-3 ${map.year === year ? "font-bold" : ""}`}
              >
                {map.year}
              </button>
            ))}
          </div>
        </div>
        <div
          ref={quoteRef}
          role="region"
          aria-label="Quote"
          aria-live="polite"
          onClick={(event) => event.stopPropagation()}
          className="order-last min-h-0 overflow-y-auto overscroll-contain px-4 py-6 max-md:flex-1 md:mt-auto md:p-0"
        >
          {picked ? (
            <div
              key={picked}
              className={`${FADE} flex flex-col items-start gap-4 starting:opacity-0`}
            >
              {quotes[picked]}
              <button
                type="button"
                onClick={() => setPicked(null)}
                className="cursor-pointer text-sm underline underline-offset-4"
              >
                Close
              </button>
            </div>
          ) : (
            <p className="text-sm text-neutral-700">
              Pick a brown marker to read a memory of the place.
            </p>
          )}
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-center md:h-full md:flex-1 md:p-4 md:pl-0">
        {/* The widest box of the map's shape that fits beside the text. */}
        <div
          className="relative w-full md:w-[min(100%,(100svh-2rem)*var(--ratio))]"
          style={
            {
              "--ratio": MAP_WIDTH / MAP_HEIGHT,
              aspectRatio: MAP_WIDTH / MAP_HEIGHT,
            } as React.CSSProperties
          }
        >
          {MAPS.map((map) => (
            <div
              key={map.year}
              inert={map.year !== year}
              className={`absolute inset-0 transition-[opacity,visibility] duration-1000 ${
                map.year === year ? "" : "invisible opacity-0"
              }`}
            >
              <Image
                src={BACKGROUNDS[map.year]}
                alt={`Illustrated map of the Mahim coast in ${map.year}`}
                fill
                sizes="(min-width: 768px) 75vw, 100vw"
                loading="eager"
                className={`${FADE} ${lit ? "opacity-20" : ""}`}
              />
              <Places
                places={map.places.filter(({ id }) => quotes[id])}
                lit={lit}
                onHover={setHovered}
                onPick={(id) => setPicked(id === picked ? null : id)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Places({
  places,
  lit,
  onHover,
  onPick,
}: {
  places: Place[];
  lit: string | null;
  onHover: (id: string | null) => void;
  onPick: (id: string) => void;
}) {
  const pointer = (id: string) => ({
    className: "cursor-pointer outline-none",
    onPointerEnter: () => onHover(id),
    onPointerLeave: () => onHover(null),
    onClick: (event: React.MouseEvent) => {
      event.stopPropagation();
      onPick(id);
    },
  });

  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      className="absolute inset-0 size-full"
    >
      {places.map(({ id, images, line, area }) => {
        const isLit = lit === id;
        return (
          <g key={id} {...pointer(id)}>
            <g className={`${FADE} ${lit && !isLit ? "opacity-20" : ""}`}>
              {images?.map(({ src, ...box }) => (
                <image
                  key={src}
                  href={`/accreting-mahim/${src}`}
                  {...box}
                  pointerEvents={line || area ? "none" : undefined}
                />
              ))}
            </g>
            {line && (
              <path
                d={line}
                fill="none"
                stroke="transparent"
                strokeWidth={14}
              />
            )}
            {area && (
              // Places that are only an area get a tint instead of a drawing.
              <path
                d={area}
                fill="#588fa0"
                className={`${FADE} ${isLit && !images ? "opacity-50" : "opacity-0"}`}
              />
            )}
          </g>
        );
      })}
      {/* In front of every drawing, so that no place is covered by another. */}
      {places.map(({ id, name, images, area, marker: [x, y] }) => {
        const isShown = !lit || (lit === id && !images && !area);
        return (
          <g
            key={id}
            {...pointer(id)}
            role="button"
            tabIndex={0}
            aria-label={name}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) onHover(id);
            }}
            onBlur={() => onHover(null)}
            onKeyDown={(event: KeyboardEvent) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              onPick(id);
            }}
          >
            <circle cx={x} cy={y} r={16} className="fill-transparent" />
            <rect
              x={x - 4}
              y={y - 4}
              width={8}
              height={8}
              fill="#603813"
              className={`${FADE} origin-center rotate-45 transform-fill ${isShown ? "" : "opacity-0"}`}
            />
          </g>
        );
      })}
    </svg>
  );
}
