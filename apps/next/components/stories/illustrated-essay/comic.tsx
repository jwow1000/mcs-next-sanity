"use client";

import { Image } from "next-sanity/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { blurredProps, type SanityImage } from "@/sanity/image";
import type { SpeechBubble } from "@/sanity/queries";

/** Seconds between two bubbles. */
const PAUSE = 0.9;
/** How wide a tail is where it leaves its bubble, in percent of the picture. */
const TAIL = 1.4;

/** A picture whose speech bubbles pop up one by one once it is in view. */
export default function Comic({
  picture,
  bubbles,
}: {
  picture: SanityImage | null;
  bubbles: SpeechBubble[];
}) {
  const ref = useRef<HTMLElement>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const image = blurredProps(picture, 2000);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setHasStarted(true);
        observer.disconnect();
      },
      // Once the picture has reached the middle of the screen.
      { rootMargin: "0px 0px -45% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  if (!image) return null;

  const pop = (index: number): CSSProperties => ({
    transitionDelay: hasStarted ? `${0.3 + index * PAUSE}s` : "0s",
  });

  return (
    <figure
      ref={ref}
      className="@container relative mx-auto my-12 w-full md:my-24 md:w-[min(76vw,120svh,62rem)]"
    >
      <Image
        {...image}
        alt={image.alt}
        sizes="(min-width: 768px) 62rem, 100vw"
        className="h-auto w-full shadow-xl"
      />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible fill-[#151f29] max-md:hidden"
      >
        {bubbles.map((bubble, index) => (
          <path
            key={bubble._key}
            d={tailPath(bubble)}
            style={pop(index)}
            className={`transition-opacity duration-300 ${hasStarted ? "" : "opacity-0"}`}
          />
        ))}
      </svg>
      {/* On phones they are listed below, as they would be too small in the picture. */}
      <ul className="flex flex-col items-start gap-3 px-6 pt-5 md:contents">
        {bubbles.map(({ _key, text, x, y, width }, index) => (
          <li
            key={_key}
            style={
              {
                ...pop(index),
                "--x": `${x}%`,
                "--y": `${y}%`,
                "--width": `${width}%`,
              } as CSSProperties
            }
            className={`rounded-xl px-4 py-2.5 whitespace-pre-line transition duration-300 ease-out max-md:bg-white max-md:text-[#151f29] max-md:odd:rounded-bl-none max-md:even:self-end max-md:even:rounded-br-none md:absolute md:top-(--y) md:left-(--x) md:w-(--width) md:bg-[#151f29] md:px-[1.2cqw] md:py-[1.1cqw] md:text-center md:text-[max(11px,1.4cqw)] md:leading-snug ${
              hasStarted ? "" : "opacity-0 motion-safe:scale-75"
            }`}
          >
            {text}
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** A triangle from inside the bubble to the person speaking. */
function tailPath({ x, y, width, tipX, tipY }: SpeechBubble) {
  const startX = Math.min(x + width - 4, Math.max(x + 4, tipX));
  const startY = y + 6;
  const isSideways = Math.abs(tipX - startX) > Math.abs(tipY - startY);
  const [dx, dy] = isSideways ? [0, TAIL * 1.4] : [TAIL, 0];
  return `M${startX - dx} ${startY - dy}L${tipX} ${tipY}L${startX + dx} ${startY + dy}Z`;
}
