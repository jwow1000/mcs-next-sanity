"use client";

import { useRef, type ReactNode } from "react";
import useScroll from "../use-scroll";

/** Holds two pictures on screen while scrolling fades the second in over the first. */
export default function CrossFade({
  before,
  after,
}: {
  before: ReactNode;
  after: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);

  useScroll(() => {
    if (!trackRef.current || !afterRef.current) return;
    const { top, height } = trackRef.current.getBoundingClientRect();
    const progress = -top / (height - window.innerHeight);
    // Each picture gets a moment on its own before and after the fade.
    const opacity = Math.min(Math.max((progress - 0.25) / 0.5, 0), 1);
    afterRef.current.style.opacity = String(opacity);
  });

  return (
    <div ref={trackRef} className="my-16 h-[250svh]">
      <div className="sticky top-0 h-svh">
        {before}
        <div ref={afterRef} className="absolute inset-0 opacity-0">
          {after}
        </div>
      </div>
    </div>
  );
}
