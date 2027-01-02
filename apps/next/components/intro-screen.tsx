import { Image } from "next-sanity/image";
import type { ReactNode } from "react";
import { imageProps, type SanityImage } from "@/sanity/image";
import { epilogue } from "./fonts";

export const introButtonClass =
  "border border-brand px-5 pt-3 pb-2.5 transition-colors hover:bg-brand hover:text-white focus-visible:bg-brand focus-visible:text-white";

/** Opening with an image on one side, used by every story. Fills its parent. */
export default function IntroScreen({
  title,
  image: source,
  children,
}: {
  title: string;
  image: SanityImage | null | undefined;
  children: ReactNode;
}) {
  const image = imageProps(source, 1600);

  return (
    <section
      className={`${epilogue.className} flex h-full flex-col overflow-y-auto overscroll-contain bg-white text-brand sm:flex-row`}
    >
      <div className="h-[40svh] shrink-0 bg-brand/85 sm:h-full sm:w-1/2 lg:w-3/5">
        {/* Black and white, with the brown showing through the dark parts. */}
        {image && (
          <Image
            {...image}
            alt={image.alt}
            preload
            sizes="(min-width: 1024px) 60vw, (min-width: 640px) 50vw, 100vw"
            className="size-full object-contain mix-blend-screen grayscale"
          />
        )}
      </div>
      {/* The top padding on wider screens keeps the title clear of the nav square. */}
      <div className="flex flex-1 flex-col items-start gap-8 px-6 pt-10 pb-16 sm:overflow-y-auto sm:px-8 sm:pt-24 lg:px-12">
        <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance lg:text-5xl xl:text-6xl">
          {title}
        </h1>
        {children}
      </div>
    </section>
  );
}
