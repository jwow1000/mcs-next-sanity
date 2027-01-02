"use client";

import { useEffect, useEffectEvent } from "react";

/** Calls back once per frame while the page scrolls or changes size, and once at the start. */
export default function useScroll(onScroll: () => void) {
  const update = useEffectEvent(onScroll);

  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => update());
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    // Images that load late move everything below them.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, []);
}
