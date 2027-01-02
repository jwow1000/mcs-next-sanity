import type { ReactNode } from "react";
import type { SanityImage } from "@/sanity/image";
import LoopVideo from "../loop-video";

/** Text that scrolls over a video. */
export default function VideoScene({
  src,
  poster,
  isBright,
  children,
}: {
  src: string | null;
  poster: SanityImage | null;
  isBright: boolean;
  children: ReactNode;
}) {
  return (
    // The text and the screen share one cell. The cell is taller, so the text scrolls away.
    <section className="grid min-h-[200svh]">
      <LoopVideo
        src={src}
        poster={poster}
        hasAudio
        className="sticky top-0 col-start-1 row-start-1 h-svh"
        mediaClassName={`object-cover ${
          isBright ? "brightness-50 grayscale" : "contrast-110 grayscale-70"
        }`}
      />
      <div className="pointer-events-none relative col-start-1 row-start-1 flex min-h-svh items-center self-start px-6 py-24 text-base leading-relaxed whitespace-pre-line [text-shadow:0_0_10px_rgb(0_0_0/0.8)] md:px-[10%] md:text-lg">
        <div className="max-w-lg">{children}</div>
      </div>
    </section>
  );
}
