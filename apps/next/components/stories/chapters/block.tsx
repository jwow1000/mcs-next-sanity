import { PortableText, type PortableTextComponents } from "next-sanity";
import { Image } from "next-sanity/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { blurredProps, type SanityImage } from "@/sanity/image";
import type { ChapterBlock, RichText } from "@/sanity/queries";
import LoopVideo from "../loop-video";
import CrossFade from "./cross-fade";
import Tabs from "./tabs";

export function chapterId(key: string) {
  return `chapter-${key}`;
}

// Blown up over the whole screen, so the largest size would be a slow download for
// little gain: this asks for about 1.4 pixels per point on sharp screens.
const FULL_SCREEN = "70vw";

/** Where a picture is cropped to. Maps have their details at the right. */
function focusStyle(hotspot: SanityImage["hotspot"]) {
  return {
    "--focus": hotspot ? `${hotspot.x * 100}% ${hotspot.y * 100}%` : "80% 50%",
  } as CSSProperties;
}

const textComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="reveal">{children}</p>,
    h3: ({ children }) => (
      <h3 className="reveal mb-12 text-3xl leading-tight md:-ml-16 md:text-5xl">
        {children}
      </h3>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? "";
      const className =
        "font-bold text-[#d7a953] underline-offset-4 hover:underline";
      return href.startsWith("/") ? (
        <Link href={href} className={className}>
          {children}
        </Link>
      ) : (
        <a href={href} target="_blank" rel="noreferrer" className={className}>
          {children}
        </a>
      );
    },
  },
};

const WIDTH = "mx-auto max-w-6xl px-6 md:px-16";
const SIDES = { left: "mr-auto", center: "mx-auto", right: "ml-auto" };

/** One piece of a story in chapters. */
export default function Block({ block }: { block: ChapterBlock }) {
  switch (block._type) {
    case "chapter":
      return (
        <div id={chapterId(block._key)} className={`${WIDTH} pt-40 pb-10`}>
          <h2 className="reveal max-w-3xl text-4xl leading-tight text-balance md:text-7xl">
            {block.title}
          </h2>
        </div>
      );
    case "passage":
      return (
        block.text && (
          <div className={`${WIDTH} py-16 md:py-24`}>
            <div
              className={`${SIDES[block.side ?? "center"]} max-w-xl space-y-6 leading-relaxed`}
            >
              <PortableText value={block.text} components={textComponents} />
            </div>
          </div>
        )
      );
    case "figure": {
      const image = blurredProps(block.image, 1024);
      return (
        image && (
          <div className={`${WIDTH} py-8`}>
            <figure
              className={`${SIDES[block.side ?? "center"]} w-full md:w-3/4`}
            >
              <Image
                {...image}
                alt={image.alt}
                sizes="(min-width: 1152px) 48rem, 100vw"
                className="h-auto max-h-svh w-full"
              />
              {block.source && (
                <figcaption className="mt-3 text-xs italic">
                  Source:{" "}
                  {block.sourceUrl ? (
                    <a
                      href={block.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2"
                    >
                      {block.source}
                    </a>
                  ) : (
                    block.source
                  )}
                </figcaption>
              )}
            </figure>
          </div>
        )
      );
    }
    case "fullImage": {
      const image = blurredProps(block.image, 2400);
      return (
        image && (
          <div className="my-16 md:h-[170svh]">
            <div className="md:sticky md:top-0 md:flex md:h-svh md:items-center">
              <Image
                {...image}
                alt={image.alt}
                sizes={`(min-width: 768px) ${FULL_SCREEN}, 150vw`}
                style={focusStyle(block.image?.hotspot)}
                // Phones get the right-hand side larger, where the map's details are.
                className="h-auto w-full object-cover object-(--focus) max-md:aspect-[5/4] md:max-h-full md:object-bottom"
              />
            </div>
          </div>
        )
      );
    }
    case "beforeAfter": {
      const before = blurredProps(block.before, 2000);
      const after = blurredProps(block.after, 2000);
      const focus = block.before?.hotspot;
      const className = focus
        ? // Phones zoom in on the part that matters.
          "absolute inset-0 size-full object-(--focus) max-md:inset-y-0 max-md:my-auto max-md:aspect-[5/4] max-md:h-auto max-md:object-cover md:object-contain"
        : "absolute inset-0 size-full";
      const style = focus && focusStyle(focus);
      return (
        before &&
        after && (
          <CrossFade
            before={
              <Image
                {...before}
                alt={before.alt}
                sizes={`(min-width: 768px) ${FULL_SCREEN}, 150vw`}
                style={style ?? before.style}
                className={className}
              />
            }
            after={
              <Image
                {...after}
                alt={after.alt}
                sizes={`(min-width: 768px) ${FULL_SCREEN}, 150vw`}
                style={style ?? after.style}
                className={className}
              />
            }
          />
        )
      );
    }
    case "clip":
      return block.isLarge ? (
        <div className="my-16">
          <LoopVideo
            src={block.video}
            poster={block.poster}
            label={block.alt ?? undefined}
            className="relative h-[60svh] md:h-[85svh]"
            mediaClassName="object-cover"
          />
        </div>
      ) : (
        <div className={`${WIDTH} py-8`}>
          <LoopVideo
            src={block.video}
            poster={block.poster}
            label={block.alt ?? undefined}
            sizes="(min-width: 1152px) 48rem, 100vw"
            className={`${SIDES[block.side ?? "center"]} relative aspect-video w-full md:w-3/4`}
            mediaClassName="object-cover"
          />
        </div>
      );
    case "tabs":
      return (
        <div className={`${WIDTH} py-16 md:pr-24`}>
          <Tabs
            tabs={(block.tabs ?? []).map(({ _key, title, image, text }) => ({
              key: _key,
              title,
              content: <TabContent image={image} text={text} />,
            }))}
          />
        </div>
      );
  }
}

function TabContent({
  image: source,
  text,
}: {
  image: SanityImage | null;
  text: RichText;
}) {
  const image = blurredProps(source, 1200);
  return (
    <div className="grid items-start gap-8 md:grid-cols-[3fr_2fr] md:gap-12">
      {image && (
        <Image
          {...image}
          alt={image.alt}
          sizes="(min-width: 768px) 38rem, 100vw"
          className="h-auto w-full"
        />
      )}
      {text && (
        <div className="space-y-6 leading-relaxed">
          <PortableText value={text} components={textComponents} />
        </div>
      )}
    </div>
  );
}
