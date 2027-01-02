import { PortableText, type PortableTextComponents } from "next-sanity";
import { Image } from "next-sanity/image";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps, type SanityImage } from "@/sanity/image";
import { BRIDGES_QUERY, type BridgesBlock, type Story } from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import BridgeMap from "./bridge-map";
import ChapterNav from "./chapter-nav";
import CrossFade from "./cross-fade";

export default async function BridgesThatDisconnect({
  story,
}: {
  story: Story;
}) {
  const blocks =
    (await sanityFetch<BridgesBlock[] | null>(BRIDGES_QUERY, {
      slug: story.slug,
    })) ?? [];

  return (
    <main>
      <StoryShell
        id="bridges"
        title={story.title}
        intro={
          story.hasIntro && (
            <StoryIntro
              title={story.title}
              image={story.mainImage}
              text={story.intro}
              enterLabel={story.enterLabel}
            />
          )
        }
      >
        <div
          className={`${epilogue.className} relative isolate bg-black pb-40 text-white`}
        >
          <Grain />
          <ShellLink
            to="intro"
            className="absolute top-4 left-4 text-sm underline-offset-4 hover:underline"
          >
            ↑ Back to the intro
          </ShellLink>
          <ChapterNav
            chapters={blocks.flatMap((block) =>
              block._type === "chapter"
                ? [{ id: chapterId(block._key), title: block.title }]
                : [],
            )}
          />
          {blocks.map((block) => (
            <Block key={block._key} block={block} />
          ))}
        </div>
      </StoryShell>
    </main>
  );
}

function chapterId(key: string) {
  return `chapter-${key}`;
}

/** Moving film grain that stays put behind the page. */
function Grain() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-black">
      <div className="size-full bg-[url(/bridges-that-disconnect/grain.jpg)] bg-cover opacity-20">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="size-full object-cover motion-reduce:hidden"
        >
          <source src="/bridges-that-disconnect/grain.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}

// Blown up over the whole screen, so the largest size would be a slow download for
// little gain: this asks for about 1.4 pixels per point on sharp screens.
const FULL_SCREEN = "70vw";

/** Shows a blurred preview, which comes with the page, until the image has loaded. */
function blurredProps(source: SanityImage | null, width: number) {
  const image = imageProps(source, width);
  const lqip = source?.asset?.metadata.lqip;
  return (
    image && {
      ...image,
      ...(lqip && { placeholder: "blur" as const, blurDataURL: lqip }),
      // As a style and not a class, because the preview copies its fit from here.
      style: { objectFit: "contain" as const },
    }
  );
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
    link: ({ children, value }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noreferrer"
        className="font-bold text-[#d7a953] underline-offset-4 hover:underline"
      >
        {children}
      </a>
    ),
  },
};

const WIDTH = "mx-auto max-w-6xl px-6 md:px-16";
const SIDES = { left: "mr-auto", center: "mx-auto", right: "ml-auto" };

function Block({ block }: { block: BridgesBlock }) {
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
                style={undefined}
                // Phones get the right-hand side larger, where the map's details are.
                className="h-auto w-full object-cover object-[80%_50%] max-md:aspect-[5/4] md:max-h-full md:object-bottom"
              />
            </div>
          </div>
        )
      );
    }
    case "beforeAfter": {
      const before = blurredProps(block.before, 2000);
      const after = blurredProps(block.after, 2000);
      const className = "absolute inset-0 size-full";
      return (
        before &&
        after && (
          <CrossFade
            before={
              <Image
                {...before}
                alt={before.alt}
                sizes={FULL_SCREEN}
                className={className}
              />
            }
            after={
              <Image
                {...after}
                alt={after.alt}
                sizes={FULL_SCREEN}
                className={className}
              />
            }
          />
        )
      );
    }
    case "bridgeMap":
      return <BridgeMap links={block.links ?? []} />;
  }
}
