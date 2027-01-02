"use client";

import { PortableText } from "next-sanity";
import { Image } from "next-sanity/image";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { blurredProps, imageProps } from "@/sanity/image";
import type { Season, SeasonTopic } from "@/sanity/queries";

/** What a topic has to say in a season, if anything. */
function entryFor(topic: SeasonTopic, season: number) {
  return topic.entries.find(
    (entry) => entry.season === null || entry.season === season + 1,
  );
}

/**
 * A drawing that changes with the season, with topics to open. On wide screens they
 * lie on the drawing, on others they are listed below it.
 */
export default function SeasonalMap({
  className,
  seasons,
  topics,
  children,
}: {
  /** For the font, which the open topic doesn't get from the page. */
  className: string;
  seasons: Season[];
  topics: SeasonTopic[];
  /** The line above the map. */
  children: ReactNode;
}) {
  const [season, setSeason] = useState(0);
  const [picked, setPicked] = useState<SeasonTopic | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const entry = picked && entryFor(picked, season);

  useLayoutEffect(() => {
    // Next keeps pages alive after leaving them, so don't come back to an open topic.
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  return (
    <section
      className={`${className} relative min-h-svh bg-[#f0efed] text-neutral-900 lg:h-svh lg:overflow-hidden`}
    >
      <div className="relative z-10 p-4 lg:absolute lg:top-0 lg:left-0">
        {children}
      </div>

      {/* Very wide screens would only show the sky, so there the map stops growing. */}
      <div className="relative mx-auto lg:w-[min(100vw,205svh)]">
        <div className="relative aspect-[3508/2481]">
          {seasons.map(({ _key, drawing }, index) => {
            const image = imageProps(drawing, 2400);
            return (
              image && (
                <Image
                  key={_key}
                  {...image}
                  alt=""
                  sizes="100vw"
                  className={`absolute inset-0 size-full transition-opacity duration-700 ${index === season ? "" : "opacity-0"}`}
                />
              )
            );
          })}
        </div>
        <ul className="inset-x-0 top-0 grid gap-2 p-4 max-lg:pb-40 sm:max-lg:grid-cols-2 lg:absolute lg:block lg:aspect-video lg:p-0">
          {topics.map((topic) => {
            const isShown = Boolean(entryFor(topic, season));
            return (
              <li
                key={topic._key}
                style={
                  {
                    "--x": `${topic.x}%`,
                    "--y": `${topic.y}%`,
                  } as CSSProperties
                }
                className={`transition-[opacity,visibility] duration-500 lg:absolute lg:top-(--y) lg:left-(--x) ${
                  isShown ? "" : "invisible opacity-0 max-lg:hidden"
                }`}
              >
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setPicked(topic);
                    dialogRef.current?.showModal();
                  }}
                  className={`${BUTTON} w-full bg-[#f0efed]/85 px-3 py-2.5 text-left text-sm font-semibold uppercase lg:w-auto lg:px-2 lg:py-1.5 lg:text-xs lg:whitespace-nowrap xl:text-sm`}
                >
                  {topic.title}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <Seasons
        seasons={seasons}
        current={season}
        onPick={setSeason}
        className="fixed inset-x-0 bottom-0 z-10 p-4 max-lg:bg-[#f0efed]/95 lg:absolute"
      />

      <dialog
        ref={dialogRef}
        aria-label={picked?.title}
        onClose={() => setPicked(null)}
        onClick={(event) => {
          if (!(event.target as Element).closest("[data-keep-open]")) {
            event.currentTarget.close();
          }
        }}
        className={`${className} m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain bg-[#f0efed]/80 text-neutral-900 backdrop-blur-[4px] backdrop:bg-transparent`}
      >
        {picked && (
          <div className="flex min-h-full flex-col items-center justify-center gap-6 p-4 pt-16 pb-10 lg:p-16">
            <Topic
              topic={picked}
              entry={entry ?? null}
              isAlone={!entry?.photo?.asset}
            />
            {/* Topics that change with the season can be followed through the year. */}
            {picked.entries.length > 1 && (
              <Seasons
                seasons={seasons}
                current={season}
                onPick={setSeason}
                isDisabled={(index) => !entryFor(picked, index)}
                className="w-full max-w-6xl"
              />
            )}
          </div>
        )}
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
          className="fixed top-2 right-4 flex size-12 cursor-pointer items-center justify-center text-4xl leading-none hover:opacity-60"
        >
          ×
        </button>
      </dialog>
    </section>
  );
}

const BUTTON =
  "cursor-pointer rounded-[10px] border border-black/80 transition-colors duration-500 hoverable:hover:bg-neutral-600 hoverable:hover:text-white";

function Topic({
  topic,
  entry,
  isAlone,
}: {
  topic: SeasonTopic;
  entry: SeasonTopic["entries"][number] | null;
  isAlone: boolean;
}) {
  const photo = blurredProps(entry?.photo, 1600);
  return (
    <div
      data-keep-open
      className={`grid w-full items-center gap-6 lg:gap-10 ${isAlone ? "max-w-2xl" : "max-w-6xl lg:grid-cols-[3fr_2fr]"}`}
    >
      {photo && (
        <Image
          key={entry?._key}
          {...photo}
          alt={photo.alt}
          sizes="(min-width: 1024px) 42rem, 100vw"
          className="mx-auto h-auto max-h-[72svh] w-auto max-w-full transition-opacity duration-500 max-lg:max-h-[55svh] starting:opacity-0"
        />
      )}
      <div className="rounded-[10px] border border-black/80 bg-[#f7f7f7] p-5 lg:p-6">
        <h3 className="text-xl font-semibold first-letter:uppercase">
          {topic.title}
        </h3>
        <div aria-live="polite" className="mt-4 space-y-4 leading-relaxed">
          {entry?.text && <PortableText value={entry.text} />}
        </div>
      </div>
    </div>
  );
}

function Seasons({
  seasons,
  current,
  onPick,
  isDisabled,
  className,
}: {
  seasons: Season[];
  current: number;
  onPick: (season: number) => void;
  isDisabled?: (season: number) => boolean;
  className: string;
}) {
  return (
    <div
      role="group"
      aria-label="Season"
      data-keep-open
      className={`grid grid-cols-2 gap-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-6 ${className}`}
    >
      {seasons.map(({ _key, name }, index) => (
        <button
          key={_key}
          type="button"
          aria-pressed={index === current}
          disabled={isDisabled?.(index)}
          onClick={() => onPick(index)}
          className={`${BUTTON} bg-[#f0efed]/85 px-3 py-2 text-sm disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-black aria-pressed:text-white lg:text-base`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
