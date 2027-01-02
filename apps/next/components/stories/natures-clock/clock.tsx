"use client";

import { Image } from "next-sanity/image";
import { useRef, useState } from "react";
import { imageProps, type SanityImage } from "@/sanity/image";
import useScroll from "../use-scroll";

/** How much scrolling each day takes, in percent of the screen's height. */
const DAY = 12;

/** A picture per day. Scrolling down moves time forward, scrolling up turns it back. */
export default function Clock({ days }: { days: SanityImage[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [today, setToday] = useState(0);

  useScroll(() => {
    const section = sectionRef.current;
    const screen = section?.firstElementChild;
    if (!section || !screen) return;
    const { top, height } = section.getBoundingClientRect();
    const progress = -top / (height - screen.clientHeight);
    const day = Math.floor(progress * days.length);
    setToday(Math.max(0, Math.min(days.length - 1, day)));
  });

  return (
    <section
      ref={sectionRef}
      className="relative"
      style={{ height: `${100 + days.length * DAY}svh` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-6 md:p-12">
        <div className="relative aspect-video w-full md:aspect-auto md:flex-1">
          {days.map((day, i) => {
            const image = imageProps(day, 1920);
            return (
              image && (
                <Image
                  key={i}
                  {...image}
                  alt={i === today ? image.alt : ""}
                  sizes="100vw"
                  // Earlier days stay underneath, for while a later one is still loading.
                  className={`absolute inset-0 size-full object-contain ${i <= today ? "" : "invisible"}`}
                />
              )
            );
          })}
        </div>
        {/* The writing in the pictures is too small to read on a phone. */}
        <p
          aria-hidden="true"
          className="min-h-[3lh] px-6 text-center md:hidden"
        >
          {days[today]?.alt}
        </p>
      </div>
    </section>
  );
}
