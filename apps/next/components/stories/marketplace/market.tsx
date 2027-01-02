"use client";

import Image from "next/image";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import drawing from "@/public/marketplace/market.webp";
import { ShellLink } from "../story-shell";
import { SCENE, SPOTS } from "./spots";

const FADE = "transition-opacity duration-1000";
/** Cats and crows are tiny, so what can be clicked is at least this big. */
const MIN_TARGET = 44;

type SpotStory = { title: string; text: ReactNode; photos: ReactNode };

/** A drawing of the market, with a story behind the people and things in it. */
export default function Market({
  stories,
  className,
}: {
  /** By spot. Spots without one are drawn but can't be clicked. */
  stories: Record<string, SpotStory>;
  className: string;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lit = picked ?? hovered;
  const story = picked ? stories[picked] : null;

  useLayoutEffect(() => {
    // On small screens the drawing is wider than the screen: start in the middle.
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
    }
    // Next keeps pages alive after leaving them, so don't come back to an open story.
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  function open(id: string) {
    setPicked(id);
    dialogRef.current?.showModal();
  }

  return (
    <section
      aria-label="The market"
      className={`${className} relative h-svh bg-white text-neutral-900`}
    >
      <ShellLink
        to="intro"
        className="absolute top-4 left-4 z-10 text-sm text-brand underline-offset-4 hover:underline"
      >
        ← Back to the intro
      </ShellLink>

      <div ref={scrollerRef} className="flex size-full overflow-auto">
        {/* As large as fits, but never so small that the people can't be made out. */}
        <div
          className="relative m-auto w-[min(100%,100svh*var(--ratio))] min-w-[800px] shrink-0"
          style={
            {
              "--ratio": SCENE.width / SCENE.height,
              aspectRatio: SCENE.width / SCENE.height,
            } as CSSProperties
          }
        >
          <Image
            src={drawing}
            alt="Line drawing of Trombay's fish market, with vendors, trucks, rickshaws and a bus"
            fill
            sizes="(min-width: 800px) 100vw, 800px"
            loading="eager"
            className={`${FADE} ${lit ? "opacity-20" : ""}`}
          />
          <svg
            viewBox={`${SCENE.x} ${SCENE.y} ${SCENE.width} ${SCENE.height}`}
            className="absolute inset-0 size-full"
          >
            {SPOTS.map(({ id, images }) => (
              <g
                key={id}
                className={`${FADE} ${lit && lit !== id ? "opacity-20" : ""} ${stories[id] ? "cursor-pointer outline-none" : ""}`}
                {...(stories[id] && {
                  role: "button",
                  tabIndex: 0,
                  "aria-label": stories[id].title,
                  "aria-haspopup": "dialog",
                  onPointerEnter: (event: React.PointerEvent) => {
                    if (event.pointerType === "mouse") setHovered(id);
                  },
                  onPointerLeave: () => setHovered(null),
                  onFocus: (event: React.FocusEvent) => {
                    if (event.currentTarget.matches(":focus-visible")) {
                      setHovered(id);
                    }
                  },
                  onBlur: () => setHovered(null),
                  onClick: () => open(id),
                  onKeyDown: (event: KeyboardEvent) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    open(id);
                  },
                })}
              >
                {images.map(({ src, ...box }) => {
                  const width = Math.max(box.width, MIN_TARGET);
                  const height = Math.max(box.height, MIN_TARGET);
                  return (
                    <g key={src}>
                      <image href={`/marketplace/${src}`} {...box} />
                      <rect
                        x={box.x - (width - box.width) / 2}
                        y={box.y - (height - box.height) / 2}
                        width={width}
                        height={height}
                        fill="transparent"
                      />
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-1/3 -translate-y-1/2 text-center ${FADE} ${hovered && !picked ? "" : "opacity-0"}`}
      >
        {hovered && (
          <>
            <p className="text-3xl font-semibold">{stories[hovered]?.title}</p>
            <p className="mt-2 text-sm">Click to learn more</p>
          </>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={story?.title}
        onClose={() => setPicked(null)}
        onClick={(event) => {
          if (!(event.target as Element).closest("[data-keep-open]")) {
            event.currentTarget.close();
          }
        }}
        className={`${className} m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain bg-white/85 text-neutral-900 backdrop-blur-[3px] backdrop:bg-transparent`}
      >
        {story && (
          <div
            key={picked}
            className={`${FADE} mx-auto flex min-h-full max-w-6xl flex-col justify-center gap-8 px-6 py-20 starting:opacity-0 ${
              story.text && story.photos
                ? "md:grid md:grid-cols-2 md:content-center md:items-center md:gap-14"
                : "max-w-3xl"
            }`}
          >
            <div data-keep-open className={story.text ? "" : "text-center"}>
              <h2 className="text-3xl md:text-4xl">{story.title}</h2>
              {story.text && (
                <div className="mt-6 max-w-prose space-y-4 leading-relaxed">
                  {story.text}
                </div>
              )}
            </div>
            {story.photos && <div data-keep-open>{story.photos}</div>}
          </div>
        )}
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
          className="fixed top-6 right-6 flex size-12 cursor-pointer items-center justify-center text-4xl leading-none hover:opacity-70"
        >
          ×
        </button>
      </dialog>
    </section>
  );
}
