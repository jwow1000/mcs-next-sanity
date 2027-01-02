import {
  PortableText,
  type PortableTextBlock,
  type PortableTextComponents,
} from "next-sanity";
import { Image } from "next-sanity/image";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { blurredProps, type SanityImage } from "@/sanity/image";
import {
  PHOTO_ESSAY_QUERY,
  type PhotoEssayBlock,
  type Story,
} from "@/sanity/queries";
import LoopVideo from "../loop-video";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";

export default async function PhotoEssay({ story }: { story: Story }) {
  const blocks =
    (await sanityFetch<PhotoEssayBlock[] | null>(PHOTO_ESSAY_QUERY, {
      slug: story.slug,
    })) ?? [];

  // The intro already has the main heading.
  const Title = story.hasIntro ? "h2" : "h1";

  return (
    <main>
      <StoryShell
        id="essay"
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
          className={`${epilogue.className} relative bg-white pt-16 pb-32 leading-relaxed text-neutral-900`}
        >
          {story.hasIntro && (
            <ShellLink
              to="intro"
              className="absolute top-4 left-4 z-10 text-sm text-brand underline-offset-4 hover:underline"
            >
              ← Back to the intro
            </ShellLink>
          )}
          <Title className="max-w-5xl px-6 pt-8 pb-10 text-4xl leading-[1.05] font-semibold tracking-tight text-balance text-brand md:pt-16 md:pr-20 lg:text-5xl xl:text-6xl">
            {story.title}
          </Title>
          {blocks.map((block) => (
            <Block key={block._key} block={block} />
          ))}
        </div>
      </StoryShell>
    </main>
  );
}

function Block({ block }: { block: PhotoEssayBlock }) {
  switch (block._type) {
    case "photoWithText":
      return <PhotoWithText {...block} />;
    case "fullPhoto":
      return <FullPhoto {...block} />;
    case "photoRow":
      return (
        <section className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-16 md:flex-row md:gap-8 md:py-24">
          {block.photos?.map(({ _key, photo, text }, _, { length }) => {
            const image = blurredProps(photo, 800);
            return (
              <div
                key={_key}
                className={`space-y-5 md:flex-1 ${length === 1 ? "mx-auto max-w-md" : ""}`}
              >
                {image && (
                  <Image
                    {...image}
                    alt={image.alt}
                    sizes="(min-width: 768px) 30rem, 100vw"
                    className="h-auto w-full"
                  />
                )}
                <Text value={text} />
              </div>
            );
          })}
        </section>
      );
    case "textOnly":
      return (
        <section className="mx-auto max-w-prose px-6 py-16 md:py-24 md:text-lg">
          <Text value={block.text} />
        </section>
      );
  }
}

/** Shows whole photos, as large as fits, whatever their shape. */
function fitted(ratio: number) {
  return {
    width: `min(100%, calc(80svh * ${ratio}))`,
    aspectRatio: ratio,
  };
}

function PhotoWithText({
  photo,
  inColor,
  video,
  hasSound,
  text,
  source,
  sourceUrl,
}: Extract<PhotoEssayBlock, { _type: "photoWithText" }>) {
  const image = blurredProps(photo, 1600);
  const ratio = image ? Number(image.width) / Number(image.height) : 16 / 9;

  return (
    // The photo holds still while the text, centered at first, scrolls up and away. The
    // space on the right keeps the text clear of the nav square.
    <section className="grid gap-6 px-6 py-16 md:grid-cols-[2fr_1fr] md:gap-10 md:py-0 md:pr-20">
      <figure className="md:sticky md:top-0 md:flex md:h-svh md:flex-col md:justify-center md:self-start">
        {video ? (
          <div style={fitted(ratio)} className="relative mx-auto">
            <LoopVideo
              src={video}
              poster={photo}
              hasAudio={hasSound ?? false}
              label={photo?.alt || "Video"}
              sizes="(min-width: 768px) 65vw, 100vw"
              className="absolute inset-0"
              mediaClassName={`object-cover ${inColor ? "" : "grayscale"}`}
            />
          </div>
        ) : (
          image && (
            <Image
              {...image}
              alt={image.alt}
              sizes="(min-width: 768px) 65vw, 100vw"
              style={{ ...image.style, ...fitted(ratio) }}
              className={`mx-auto ${inColor ? "" : "grayscale"}`}
            />
          )
        )}
        {source && (
          <figcaption className="mt-3 text-xs italic">
            Source:{" "}
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {source}
              </a>
            ) : (
              source
            )}
          </figcaption>
        )}
      </figure>
      {/* The space below is what it takes for any text to leave before the photo does. */}
      <div className="max-w-prose md:pb-[100svh]">
        <div className="md:flex md:min-h-svh md:flex-col md:justify-center md:py-16">
          <Text value={text} />
        </div>
      </div>
    </section>
  );
}

function FullPhoto({
  photo,
  text,
}: {
  photo: SanityImage | null;
  text: PortableTextBlock[] | null;
}) {
  const image = blurredProps(photo, 2400, "cover");
  const { x = 0.5, y = 0.5 } = photo?.hotspot ?? {};

  return (
    <section
      className={`photo-timeline relative my-16 overflow-clip text-white ${
        text?.length ? "after:block after:h-svh" : "h-[150svh]"
      }`}
    >
      <div className="sticky top-0 h-svh">
        <div className="photo-grow relative size-full overflow-hidden bg-neutral-900">
          {image && (
            <Image
              {...image}
              alt={image.alt}
              sizes="100vw"
              style={{
                ...image.style,
                objectPosition: `${x * 100}% ${y * 100}%`,
              }}
              className="absolute inset-0 size-full"
            />
          )}
          {text?.length ? (
            <div className="photo-darken absolute inset-0 bg-black/45" />
          ) : null}
        </div>
      </div>
      {text?.length ? (
        // Lies over the photo: fades in centered, holds for a moment, then scrolls away.
        // Both of these times are "after" blocks, as sticky parts stop at any padding.
        <div className="relative -mt-[100svh] after:block after:h-[50svh]">
          <div className="photo-text sticky top-0 flex min-h-svh max-w-2xl flex-col justify-center px-6 py-24 [text-shadow:0_0_10px_rgb(0_0_0/0.6)] md:ml-[7vw] md:text-lg">
            <Text value={text} />
          </div>
        </div>
      ) : null}
    </section>
  );
}

const textComponents: PortableTextComponents = {
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4 hover:no-underline"
      >
        {children}
      </a>
    ),
  },
};

function Text({ value }: { value: PortableTextBlock[] | null }) {
  return (
    value && (
      <div className="space-y-4">
        <PortableText value={value} components={textComponents} />
      </div>
    )
  );
}
