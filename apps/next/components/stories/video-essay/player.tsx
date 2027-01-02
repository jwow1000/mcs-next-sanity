"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import type { TimedLink } from "@/sanity/queries";
import { useStoryShown } from "../story-shell";
import TimedLinks, { toSeconds } from "./timed-links";

/** How long the controls stay after the last movement, in milliseconds. */
const IDLE = 2500;
/** How far the arrow keys jump, in seconds. */
const JUMP = 5;

function formatTime(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

const fill = (part: number) =>
  ({ "--fill": `${part * 100}%` }) as CSSProperties;

/** A video with simple controls, and links that appear at set times. */
export default function Player({
  src,
  poster,
  links,
  isBesideText = false,
  children,
}: {
  src: string;
  poster: string | null;
  links: TimedLink[];
  /**
   * For a video next to something to read: silent, on repeat, and still with reduced
   * motion until asked. Leaves the space bar to scrolling, except on a control.
   */
  isBesideText?: boolean;
  /** The line above the video. Hides along with the controls. */
  children: ReactNode;
}) {
  const isShown = useStoryShown();
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Cleared by pausing, so that the video doesn't start again on coming back to it.
  const wantsToPlay = useRef(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wokeByTouch = useRef(false);

  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [volume, setVolume] = useState(isBesideText ? 0 : 1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isIdle, setIsIdle] = useState(false);

  // As an attribute it would get lost on the way from the server.
  useEffect(() => {
    if (!isBesideText || !videoRef.current) return;
    videoRef.current.muted = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wantsToPlay.current = false;
    }
  }, [isBesideText]);

  // Starts on entering the story. Browsers refuse that when nothing was clicked
  // yet, and then the video waits for the play button.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isShown) return;
    if (wantsToPlay.current) video.play().catch(() => {});
    return () => video.pause();
  }, [isShown]);

  useEffect(() => {
    const onChange = () =>
      setIsFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => () => clearTimeout(idleTimer.current), []);

  // The length may have loaded before React was listening for it.
  const syncDuration = useEffectEvent(() => {
    if (videoRef.current?.duration) setDuration(videoRef.current.duration);
  });
  useEffect(() => syncDuration(), []);

  function wake() {
    setIsIdle(false);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIsIdle(true), IDLE);
  }

  function pause() {
    wantsToPlay.current = false;
    videoRef.current?.pause();
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) return pause();
    wantsToPlay.current = true;
    video.play().catch(() => {});
  }

  function seek(to: number) {
    const video = videoRef.current;
    if (!video || !duration) return;
    video.currentTime = Math.max(0, Math.min(duration, to));
    // Right away, as the video only reports back once it has loaded that part.
    setTime(video.currentTime);
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    const isSilent = video.muted || video.volume === 0;
    if (isSilent && video.volume === 0) video.volume = 1;
    video.muted = !isSilent;
  }

  function toggleFullscreen() {
    const video = videoRef.current as
      (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (playerRef.current?.requestFullscreen) {
      playerRef.current.requestFullscreen().catch(() => {});
    } else {
      // iPhones can only enlarge the video itself.
      video?.webkitEnterFullscreen?.();
    }
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isShown || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const isSlider = target.matches("input");
    const actions: Record<string, () => void> = {
      " ": togglePlay,
      k: togglePlay,
      m: toggleMute,
      f: toggleFullscreen,
      ArrowLeft: () => seek(time - JUMP),
      ArrowRight: () => seek(time + JUMP),
    };
    const action = actions[event.key];
    if (!action) return;
    // Buttons and links have their own use for the space bar, the volume for arrows.
    if (event.key === " " && target.closest("a, button")) return;
    if (
      event.key === " " &&
      isBesideText &&
      !playerRef.current?.contains(target)
    ) {
      return;
    }
    if (isSlider && target.dataset.slider === "volume" && event.key !== " ") {
      return;
    }
    event.preventDefault();
    wake();
    action();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const isHidden = isIdle && isPlaying;
  // Comes back for anyone who tabs to a control.
  const fade = `transition-opacity duration-300 [@media(max-height:500px)]:bg-black/60 ${
    isHidden
      ? "pointer-events-none opacity-0 has-focus-visible:pointer-events-auto has-focus-visible:opacity-100"
      : ""
  }`;
  // Phones on their side have no height to spare, so there everything sits on the video.
  const overlay =
    "[@media(max-height:500px)]:absolute [@media(max-height:500px)]:inset-x-0";
  const button =
    "cursor-pointer py-2 text-xs uppercase hover:underline underline-offset-4";

  return (
    <div
      ref={playerRef}
      onPointerMove={wake}
      onPointerDown={(event: PointerEvent) => {
        wokeByTouch.current = event.pointerType === "touch" && isHidden;
        wake();
      }}
      className={`relative flex size-full flex-col bg-black text-white ${
        isHidden ? "cursor-none" : ""
      }`}
    >
      {/* The space on the sides keeps clear of the nav square. */}
      <div
        className={`z-10 px-4 pt-4 pb-2 [text-shadow:0_0_6px_black] ${overlay} [@media(max-height:500px)]:top-0`}
      >
        <div
          className={`grid min-h-8 items-center pr-16 md:grid-cols-[1fr_auto_1fr] md:pr-0 ${fade}`}
        >
          {children}
        </div>
        {links.length > 0 && (
          <div className="mx-auto max-w-5xl max-md:mt-6 md:px-16">
            <TimedLinks links={links} time={time} onLeave={pause} />
          </div>
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        <video
          ref={videoRef}
          src={src}
          poster={poster ? `${poster}?w=1280&auto=format` : undefined}
          playsInline
          loop={isBesideText}
          preload="metadata"
          onClick={() => {
            // The first tap only brings the controls back.
            if (!wokeByTouch.current) togglePlay();
          }}
          onLoadedMetadata={(event) =>
            setDuration(event.currentTarget.duration)
          }
          onDurationChange={(event) =>
            setDuration(event.currentTarget.duration)
          }
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onSeeking={(event) => setTime(event.currentTarget.currentTime)}
          onPlay={() => {
            setIsPlaying(true);
            wake();
          }}
          onPause={() => {
            setIsPlaying(false);
            setIsWaiting(false);
          }}
          onWaiting={() => setIsWaiting(true)}
          onPlaying={() => setIsWaiting(false)}
          onSeeked={() => setIsWaiting(false)}
          onError={() => setHasFailed(true)}
          onVolumeChange={({ currentTarget: video }) =>
            setVolume(video.muted ? 0 : video.volume)
          }
          className="absolute inset-0 size-full object-contain"
        />
        {(isWaiting || hasFailed) && (
          <p
            role="status"
            className="pointer-events-none absolute inset-0 m-auto size-fit bg-black/60 px-4 py-2 text-sm"
          >
            {hasFailed ? "The video could not be loaded" : "Loading…"}
          </p>
        )}
        {!isPlaying && !hasFailed && time === 0 && (
          <button
            type="button"
            onClick={togglePlay}
            className="absolute inset-0 m-auto h-fit w-fit cursor-pointer bg-black/60 px-8 py-4 text-lg uppercase hover:bg-brand"
          >
            Play
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Video controls"
        className={`z-10 flex flex-wrap items-center gap-x-4 px-4 py-3 [text-shadow:0_0_6px_black] ${overlay} [@media(max-height:500px)]:bottom-0 ${fade}`}
      >
        <button
          type="button"
          onClick={togglePlay}
          className={`${button} w-12 text-left`}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
        <span className="text-xs tabular-nums">
          {formatTime(time)} / {formatTime(duration)}
        </span>
        {/* On phones the timeline has a line to itself. */}
        <div className="relative flex min-w-40 flex-1 max-md:order-first max-md:basis-full">
          <input
            type="range"
            aria-label="Timeline"
            aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
            min={0}
            max={duration || 1}
            step={0.1}
            value={time}
            onChange={(event) => seek(Number(event.target.value))}
            style={fill(duration ? time / duration : 0)}
            className="player-range w-full"
          />
          {duration > 0 &&
            links.map((link) => (
              <span
                key={link._key}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 size-1.5 -translate-1/2 rotate-45 bg-white"
                style={{ left: `${(toSeconds(link.time) / duration) * 100}%` }}
              />
            ))}
        </div>
        <button
          type="button"
          onClick={toggleMute}
          className={`${button} w-14 text-left max-md:ml-auto`}
        >
          {volume === 0 ? "Unmute" : "Mute"}
        </button>
        {/* Phones and tablets only let their own buttons change the volume. */}
        <input
          type="range"
          data-slider="volume"
          aria-label="Volume"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) => {
            const video = videoRef.current;
            if (!video) return;
            video.volume = Number(event.target.value);
            video.muted = video.volume === 0;
          }}
          style={fill(volume)}
          className="player-range w-16 pointer-coarse:hidden"
        />
        <button
          type="button"
          aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
          onClick={toggleFullscreen}
          className="cursor-pointer p-2"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-4 fill-none stroke-current"
            aria-hidden="true"
          >
            <path
              d={
                isFullscreen
                  ? "M6 1v5H1M10 1v5h5M6 15v-5H1M10 15v-5h5"
                  : "M1 6V1h5M15 6V1h-5M1 10v5h5M15 10v5h-5"
              }
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
