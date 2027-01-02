"use client";

import { Image } from "next-sanity/image";
import { useEffect, useRef, useState } from "react";
import { imageProps, type SanityImage } from "@/sanity/image";
import { useStoryShown } from "./story-shell";

/** A silent video on repeat, with its controls. Only plays, and loads, while it is in view. */
export default function LoopVideo({
  src,
  poster,
  hasAudio = false,
  label,
  sizes = "100vw",
  className,
  mediaClassName,
}: {
  src: string | null;
  poster: SanityImage | null;
  /** Adds a button for the sound. */
  hasAudio?: boolean;
  /** Describes the video. Left out for videos that are only decoration. */
  label?: string;
  sizes?: string;
  /** For the box around the video, which has to be positioned. */
  className: string;
  mediaClassName: string;
}) {
  const screenRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isShown = useStoryShown();
  const [inView, setInView] = useState(false);
  // What the visitor asked for. Until then, it plays unless they prefer less motion.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [hasSound, setHasSound] = useState(false);

  useEffect(() => {
    if (!screenRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        // Every scene starts out silent.
        if (!entry.isIntersecting) setHasSound(false);
      },
      { threshold: 0.5 },
    );
    observer.observe(screenRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isShown || !inView || choice === "pause") return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm && choice === null) return;
    video.play().catch(() => {});
    return () => video.pause();
  }, [isShown, inView, choice]);

  // The sound comes up gently.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hasSound) return;
    video.volume = 0;
    video.muted = false;
    const timer = setInterval(() => {
      video.volume = Math.min(1, video.volume + 0.1);
      if (video.volume === 1) clearInterval(timer);
    }, 50);
    return () => {
      clearInterval(timer);
      video.muted = true;
    };
  }, [hasSound]);

  const image = imageProps(poster, 1920);
  const look = `absolute inset-0 size-full ${mediaClassName}`;
  const buttonClass =
    "cursor-pointer p-2 text-sm text-white/80 underline-offset-4 hover:text-white hover:underline";

  return (
    <div ref={screenRef} className={`overflow-hidden ${className}`}>
      {image && (
        <Image
          {...image}
          alt={src ? "" : (label ?? "")}
          sizes={sizes}
          className={look}
        />
      )}
      {src && (
        <>
          <video
            ref={videoRef}
            src={src}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden={label ? undefined : true}
            aria-label={label}
            onPlaying={() => {
              setIsPlaying(true);
              setHasPlayed(true);
            }}
            onPause={() => setIsPlaying(false)}
            className={`${look} transition-opacity duration-700 ${hasPlayed ? "" : "opacity-0"}`}
          />
          <div className="absolute bottom-3 left-4 z-10 flex gap-2 [text-shadow:0_0_8px_black]">
            <button
              type="button"
              onClick={() => setChoice(isPlaying ? "pause" : "play")}
              className={buttonClass}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
            {hasAudio && (
              <button
                type="button"
                onClick={() => {
                  // Sound needs a video that is running.
                  if (!hasSound) setChoice("play");
                  setHasSound(!hasSound);
                }}
                className={buttonClass}
              >
                {hasSound ? "Mute" : "Unmute"}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
