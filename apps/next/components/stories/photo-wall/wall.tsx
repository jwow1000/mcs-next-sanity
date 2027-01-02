"use client";

import { Image } from "next-sanity/image";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { blurredProps } from "@/sanity/image";
import type { Voice } from "@/sanity/queries";
import useScroll from "../use-scroll";
import { arrange, COLUMNS } from "./arrange";

/** How each column floats: how far in pixels, for how long and from where in seconds. */
const DRIFT = [
  { by: 10, time: 16, delay: -8 },
  { by: 20, time: 14, delay: -2 },
  { by: 24, time: 15, delay: -11 },
  { by: 24, time: 12, delay: -5 },
];

/** Photos that float gently. Each opens in color with the words of a fisher. */
export default function Wall({
  className,
  voices,
}: {
  /** For the font, which the open photo doesn't get from the page. */
  className: string;
  voices: Voice[];
}) {
  const [isStill, setIsStill] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const columns = useMemo(() => arrange(voices), [voices]);
  const voice = picked === null ? null : voices[picked];

  // Shorter columns scroll a little slower, so that all of them end together.
  useScroll(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const { top, height } = wall.getBoundingClientRect();
    const start = top + window.scrollY;
    const end = Math.max(start + height - window.innerHeight, 1);
    const progress = Math.min(Math.max(window.scrollY / end, 0), 1);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const column of wall.children as HTMLCollectionOf<HTMLElement>) {
      const spare = height - column.offsetHeight;
      const isStacked = column.offsetWidth === wall.clientWidth;
      column.style.translate =
        calm || isStacked ? "" : `0 ${spare * progress}px`;
    }
  });

  useLayoutEffect(() => {
    // Next keeps pages alive after leaving them, so don't come back to an open photo.
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  function step(by: number) {
    setPicked((current) =>
      current === null ? null : (current + by + voices.length) % voices.length,
    );
    dialogRef.current?.scrollTo(0, 0);
  }

  return (
    <>
      <div
        ref={wallRef}
        className="flex flex-col gap-4 md:flex-row md:items-start"
      >
        {columns.map((column, index) => (
          <div
            key={index}
            style={{ "--grow": COLUMNS[index] } as CSSProperties}
            className="min-w-0 md:flex-[var(--grow)_1_0%]"
          >
            <ul
              style={
                {
                  "--by": `${DRIFT[index].by}px`,
                  "--time": `${DRIFT[index].time}s`,
                  "--delay": `${DRIFT[index].delay}s`,
                  animationPlayState:
                    isStill || picked !== null ? "paused" : "running",
                } as CSSProperties
              }
              className="wall-drift flex flex-col gap-4"
            >
              {column.map((item) => (
                <li key={item._key}>
                  <Tile
                    voice={item}
                    sizes={`(min-width: 768px) ${Math.round((COLUMNS[index] / 5.75) * 100)}vw, 100vw`}
                    onOpen={() => {
                      setPicked(voices.indexOf(item));
                      dialogRef.current?.showModal();
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setIsStill(!isStill)}
        className="fixed right-4 bottom-4 z-10 cursor-pointer bg-white/85 px-4 py-2 text-sm text-brand hover:bg-brand hover:text-white max-md:hidden motion-reduce:hidden"
      >
        {isStill ? "Start the motion" : "Stop the motion"}
      </button>

      <dialog
        ref={dialogRef}
        aria-label={voice?.speaker ?? "Quote"}
        onClose={() => setPicked(null)}
        onClick={(event) => {
          if (!(event.target as Element).closest("[data-keep-open]")) {
            event.currentTarget.close();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          else if (event.key === "ArrowLeft") step(-1);
        }}
        className={`${className} m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain bg-white/90 text-neutral-900 backdrop:bg-transparent`}
      >
        {voice && <OpenVoice key={voice._key} voice={voice} />}
        <div
          data-keep-open
          className="fixed right-4 bottom-4 flex gap-1 bg-white text-brand"
        >
          <button
            type="button"
            aria-label="Previous"
            onClick={() => step(-1)}
            className={ARROW}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => step(1)}
            className={ARROW}
          >
            →
          </button>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
          className="fixed top-2 right-4 flex size-12 cursor-pointer items-center justify-center bg-white text-4xl leading-none text-brand hover:bg-brand hover:text-white"
        >
          ×
        </button>
      </dialog>
    </>
  );
}

const ARROW =
  "flex size-12 cursor-pointer items-center justify-center text-2xl hover:bg-brand hover:text-white";

function Tile({
  voice: { photo, quote, speaker },
  sizes,
  onOpen,
}: {
  voice: Voice;
  sizes: string;
  onOpen: () => void;
}) {
  const image = blurredProps(photo, 1600);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`Quote by ${speaker ?? "a fisher"}${image?.alt ? `. Photo: ${image.alt}` : ""}`}
      onClick={onOpen}
      className="group block w-full cursor-pointer text-left"
    >
      {image ? (
        <Image
          {...image}
          alt=""
          sizes={sizes}
          className="h-auto w-full grayscale transition-[filter] duration-500 group-focus-visible:grayscale-0 hoverable:group-hover:grayscale-0"
        />
      ) : (
        <span className="flex aspect-square w-full items-center bg-neutral-200 p-[8%] transition-colors duration-500 hoverable:group-hover:bg-[#e64611] hoverable:group-hover:text-white">
          <span className="line-clamp-6 text-lg leading-snug font-semibold md:text-[clamp(0.8rem,1.5vw,1.5rem)]">
            {quote}
          </span>
        </span>
      )}
    </button>
  );
}

function OpenVoice({ voice: { photo, quote, speaker } }: { voice: Voice }) {
  const image = blurredProps(photo, 2400);
  // Long quotes are set smaller, so that most fit next to their photo.
  const size =
    quote.length > 450
      ? "text-lg lg:text-xl"
      : "text-xl md:text-2xl lg:text-3xl";
  return (
    <div className="flex min-h-full flex-col gap-6 p-4 pt-16 pb-24 md:flex-row md:items-center md:justify-center md:gap-10 md:p-8 md:pr-20">
      {image && (
        <Image
          {...image}
          alt={image.alt}
          data-keep-open
          sizes="(min-width: 768px) 60vw, 100vw"
          className="h-auto max-h-[calc(100svh-4rem)] w-auto max-w-full min-w-0 self-start object-contain transition-opacity duration-500 max-md:max-h-[60svh] md:max-w-[58%] md:self-center starting:opacity-0"
        />
      )}
      <figure
        data-keep-open
        className="max-w-2xl min-w-0 text-[#d63d0c] md:flex-1"
      >
        <blockquote
          className={`${size} leading-snug font-semibold whitespace-pre-line md:leading-snug lg:leading-snug`}
        >
          {quote}
        </blockquote>
        {speaker && (
          <figcaption className="mt-6 text-lg font-medium">
            – {speaker}
          </figcaption>
        )}
      </figure>
    </div>
  );
}
