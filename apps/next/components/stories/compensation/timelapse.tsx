"use client";

import { useEffect, useRef, useState } from "react";

/** The moving background, with a button to stop it. Stays still with reduced motion. */
export default function Timelapse({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // Keeps the image behind it showing until there is something to see.
  const [hasPlayed, setHasPlayed] = useState(false);

  // Not autoplay, because the video is long: it has to stop loading when the page is left.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) video.play().catch(() => {});
    return () => video.pause();
  }, []);

  return (
    <>
      <video
        ref={ref}
        src={src}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => {
          setIsPlaying(true);
          setHasPlayed(true);
        }}
        onPause={() => setIsPlaying(false)}
        className={`absolute inset-0 -z-10 size-full scale-110 -rotate-1 object-cover brightness-55 grayscale transition-opacity duration-1000 ${
          hasPlayed ? "" : "opacity-0"
        }`}
      />
      <button
        type="button"
        aria-label={isPlaying ? "Pause the background" : "Play the background"}
        onClick={() => {
          if (isPlaying) ref.current?.pause();
          else ref.current?.play().catch(() => {});
        }}
        className="absolute right-0 bottom-0 z-10 cursor-pointer p-6 text-sm text-white/70 hover:text-white"
      >
        {isPlaying ? "pause" : "play"}
      </button>
    </>
  );
}
