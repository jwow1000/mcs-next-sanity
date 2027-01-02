"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/** Whether the section around a video is open. */
export const OpenContext = createContext(false);

/** A video that loads once its section opens, and stops when that closes or the page is left. */
export default function Video({
  src,
  label,
}: {
  src: string;
  label: string | null;
}) {
  const isOpen = useContext(OpenContext);
  const [wasOpened, setWasOpened] = useState(isOpen);
  const ref = useRef<HTMLVideoElement>(null);

  if (isOpen && !wasOpened) setWasOpened(true);

  useLayoutEffect(() => {
    const video = ref.current;
    if (!video || !isOpen) return;
    const pause = () => video.pause();
    // The Back button can bring the intro down over an open section.
    window.addEventListener("popstate", pause);
    return () => {
      window.removeEventListener("popstate", pause);
      pause();
    };
  }, [isOpen]);

  return (
    <video
      ref={ref}
      // Without a time, iPhones show an empty box instead of the first frame.
      src={wasOpened ? `${src}#t=0.1` : undefined}
      aria-label={label ?? "Video"}
      controls
      playsInline
      preload="metadata"
      className="block aspect-video w-full bg-black"
    />
  );
}
