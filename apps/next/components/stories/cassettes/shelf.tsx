"use client";

import { Image } from "next-sanity/image";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent,
} from "react";
import { imageProps, type SanityImage } from "@/sanity/image";
import type { Cassette } from "@/sanity/queries";
import { useStoryShown } from "../story-shell";

// Everything is measured in heights of a cassette, which is --h on the page.
const COVER = 0.634;
const SPINE = 0.158;
const GAP = 0.02;
/** How far the open cassette comes forward. */
const FORWARD = 0.3;
/** From the middle of the open cassette to the middle of the one next to it. */
const BESIDE = COVER * 0.56 + GAP * 2 + SPINE / 2;

/** Lets the intro get out of the way before the first cassette opens. */
const OPENING_DELAY = 600;
const SWIPE = 40;

const TURN =
  "transition-transform duration-1000 ease-[cubic-bezier(0.45,0,0.15,1)] motion-reduce:transition-none";

const h = (size: number) => `calc(var(--h) * ${size.toFixed(4)})`;

/** Cassettes on a shelf, of which one at a time turns around to show its cover. */
export default function Shelf({ cassettes }: { cassettes: Cassette[] }) {
  const isShown = useStoryShown();
  const [current, setCurrent] = useState(0);
  // They all start out on the shelf.
  const [isOpen, setIsOpen] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const last = cassettes.length - 1;
  const open = cassettes[current];

  useEffect(() => {
    if (!isShown) return;
    const timer = setTimeout(() => setIsOpen(true), OPENING_DELAY);
    return () => {
      clearTimeout(timer);
      setIsOpen(false);
    };
  }, [isShown]);

  const move = (by: number) =>
    setCurrent((index) => Math.min(last, Math.max(0, index + by)));

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
  useEffect(() => {
    if (!isShown) return;
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [isShown]);

  function onTouchEnd(event: TouchEvent) {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const x = event.changedTouches[0].clientX - start.x;
    const y = event.changedTouches[0].clientY - start.y;
    if (Math.abs(x) > SWIPE && Math.abs(x) > Math.abs(y)) move(x < 0 ? 1 : -1);
  }

  return (
    <section
      aria-label="Cassettes"
      className="flex min-h-svh flex-col items-center justify-center px-6 pt-24 pb-8 [--h:min(50svh,105vw)] md:pt-20 md:[--h:min(50svh,30vw)]"
    >
      <div
        className="h-(--h) w-full touch-pan-y perspective-[1600px]"
        onTouchStart={({ touches }) => {
          const touch = touches[0];
          touchRef.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={onTouchEnd}
      >
        {/* One space for all of them, so that nearer ones cover those further back.
            It has no width, or it would be in front of them and catch the clicks. */}
        <ul className="relative mx-auto h-full w-0 transform-3d">
          {cassettes.map((cassette, index) => (
            <Tape
              key={cassette._key}
              cassette={cassette}
              isOpen={isOpen && index === current}
              position={
                isOpen
                  ? besideOpen(index - current)
                  : (index - last / 2) * (SPINE + GAP)
              }
              onPick={() => setCurrent(index)}
            />
          ))}
        </ul>
      </div>

      <div
        className={`mt-8 flex w-full max-w-prose flex-col items-center transition-opacity duration-700 ${isOpen ? "" : "opacity-0"}`}
      >
        <div className="flex items-center gap-6">
          <ArrowButton
            label="Previous cassette"
            isDisabled={current === 0}
            onClick={() => move(-1)}
            path="M15 5l-7 7 7 7"
          />
          <p className="min-w-12 text-center text-sm tabular-nums">
            {current + 1} / {cassettes.length}
          </p>
          <ArrowButton
            label="Next cassette"
            isDisabled={current === last}
            onClick={() => move(1)}
            path="M9 5l7 7-7 7"
          />
        </div>
        {/* As tall as about the longest text, so that the cassettes stay in place. */}
        <div aria-live="polite" className="mt-1 min-h-52 w-full text-center">
          <div
            key={current}
            className="transition-opacity delay-300 duration-700 starting:opacity-0"
          >
            <h2 className="text-lg font-semibold">
              {open.title}
              {open.length && (
                <span className="ml-3 text-sm font-normal text-white/70">
                  {open.length}
                </span>
              )}
            </h2>
            {open.description && (
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                {open.description}
              </p>
            )}
            {open.url && (
              <a
                href={open.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm underline underline-offset-4 hover:no-underline"
              >
                Listen to the song
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function besideOpen(steps: number) {
  if (steps === 0) return 0;
  return Math.sign(steps) * (BESIDE + (Math.abs(steps) - 1) * (SPINE + GAP));
}

/** A box with the spine in front and the cover on its right, until it turns. */
function Tape({
  cassette: { title, url, cover, spine },
  isOpen,
  position,
  onPick,
}: {
  cassette: Cassette;
  isOpen: boolean;
  position: number;
  onPick: () => void;
}) {
  const depth = isOpen ? FORWARD - SPINE / 2 : -COVER / 2;

  return (
    <li
      // Steps forward a little under the mouse.
      className={`absolute top-0 left-0 h-full w-0 transform-3d ${TURN} ${isOpen ? "" : "hoverable:hover:[--step:1.25rem]"}`}
      style={{
        transform: `translate3d(${h(position)}, 0, calc(${h(depth)} + var(--step, 0px))) rotateY(${isOpen ? -90 : 0}deg)`,
      }}
    >
      <button
        type="button"
        aria-label={`Open the cassette ${title}`}
        aria-hidden={isOpen}
        tabIndex={isOpen ? -1 : 0}
        onClick={onPick}
        className="absolute inset-y-0 cursor-pointer bg-neutral-900 outline-offset-4 focus-visible:outline-2 focus-visible:outline-white"
        style={{
          ...face(SPINE),
          transform: `translateZ(${h(COVER / 2)})`,
        }}
      >
        <Face image={spine} alt="" width={200} />
      </button>
      {/* While closed, only a sliver of the cover can be seen next to the spine. */}
      <a
        href={url ?? undefined}
        target="_blank"
        rel="noreferrer"
        aria-label={url ? `Listen to ${title}` : undefined}
        aria-hidden={!isOpen}
        tabIndex={isOpen && url ? 0 : -1}
        onClick={(event) => {
          if (isOpen) return;
          event.preventDefault();
          onPick();
        }}
        className={`absolute inset-y-0 bg-neutral-900 outline-offset-4 focus-visible:outline-2 focus-visible:outline-white ${isOpen && !url ? "" : "cursor-pointer"}`}
        style={{
          ...face(COVER),
          transform: `rotateY(90deg) translateZ(${h(SPINE / 2)})`,
        }}
      >
        <Face
          image={cover}
          alt={`Cover of the cassette ${title}`}
          width={800}
        />
      </a>
      <div
        className="absolute inset-y-0 border border-neutral-600 bg-neutral-800"
        style={{
          ...face(COVER),
          transform: `rotateY(-90deg) translateZ(${h(SPINE / 2)})`,
        }}
      />
    </li>
  );
}

/** Centers a side of the box on its axis. */
function face(width: number): CSSProperties {
  return { width: h(width), left: h(-width / 2) };
}

function Face({
  image: source,
  alt,
  width,
}: {
  image: SanityImage | null;
  alt: string;
  width: number;
}) {
  const image = imageProps(source, width);
  return (
    image && (
      <Image
        {...image}
        alt={alt}
        loading="eager"
        draggable={false}
        sizes={`${width / 2}px`}
        className="absolute inset-0 size-full"
      />
    )
  );
}

function ArrowButton({
  label,
  isDisabled,
  onClick,
  path,
}: {
  label: string;
  isDisabled: boolean;
  onClick: () => void;
  path: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={isDisabled}
      onClick={onClick}
      className="flex size-12 cursor-pointer items-center justify-center hover:opacity-70 aria-disabled:cursor-default aria-disabled:opacity-25"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        aria-hidden="true"
        className="size-9"
      >
        <path d={path} />
      </svg>
    </button>
  );
}
