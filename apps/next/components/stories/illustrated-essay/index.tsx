import { PortableText, type PortableTextComponents } from "next-sanity";
import { Image } from "next-sanity/image";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps, type SanityImage } from "@/sanity/image";
import {
  ILLUSTRATED_ESSAY_QUERY,
  type IllustratedEssayBlock,
  type IllustratedEssay as Essay,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import Comic from "./comic";
import TranslatedDocument from "./translated-document";

export default async function IllustratedEssay({ story }: { story: Story }) {
  const essay = await sanityFetch<Essay | null>(ILLUSTRATED_ESSAY_QUERY, {
    slug: story.slug,
  });
  // The intro already has the main heading.
  const Title = story.hasIntro ? "h2" : "h1";

  return (
    <main>
      <StoryShell
        id="illustrated"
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
          className={`${epilogue.className} relative isolate bg-[#151f29] text-white`}
        >
          <Backdrop
            first={essay?.background ?? null}
            last={essay?.lastBackground ?? null}
          />
          <div className="relative -mt-[100svh] pb-[35svh]">
            {story.hasIntro && (
              <ShellLink
                to="intro"
                className="absolute top-4 left-4 z-10 text-sm text-white/80 underline-offset-4 hover:text-white hover:underline"
              >
                ← Back to the intro
              </ShellLink>
            )}
            <Title className="mx-auto max-w-[45rem] px-6 pt-28 pb-6 text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:pt-[28svh] lg:text-5xl">
              {story.title}
            </Title>
            {essay?.blocks?.map((block) => (
              <Block key={block._key} block={block} />
            ))}
          </div>
        </div>
      </StoryShell>
    </main>
  );
}

/** Drawings that stay behind the essay. The last one takes over at the end of the page. */
function Backdrop({
  first,
  last,
}: {
  first: SanityImage | null;
  last: SanityImage | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 -z-10 h-svh overflow-hidden mix-blend-luminosity"
    >
      {[first, last].map((source, index) => {
        const image = imageProps(source, 2000);
        return (
          image && (
            <Image
              key={index}
              {...image}
              alt=""
              sizes="(min-aspect-ratio: 2/1) 100vw, 190vh"
              className={`absolute inset-0 size-full object-cover object-[0%_100%] opacity-25 ${
                index === 1 ? "backdrop-in" : last ? "backdrop-out" : ""
              }`}
            />
          )
        );
      })}
    </div>
  );
}

function Block({ block }: { block: IllustratedEssayBlock }) {
  switch (block._type) {
    case "essayText":
      return (
        <section className="mx-auto max-w-[45rem] space-y-6 px-6 py-10 leading-relaxed md:py-14 md:text-lg md:leading-relaxed">
          {block.text && (
            <PortableText value={block.text} components={textComponents} />
          )}
        </section>
      );
    case "comic":
      return <Comic picture={block.picture} bubbles={block.bubbles ?? []} />;
    case "translatedDocument":
      return (
        <TranslatedDocument
          versions={block.versions ?? []}
          caption={block.caption}
        />
      );
  }
}

const textComponents: PortableTextComponents = {
  block: {
    blockquote: ({ children }) => (
      <blockquote className="reveal border-l-2 border-[#d9876b] pl-5 text-lg leading-relaxed font-medium italic md:text-xl md:leading-relaxed">
        {children}
      </blockquote>
    ),
    h3: ({ children }) => (
      <p className="reveal pt-[15svh] text-3xl leading-tight font-semibold text-balance md:text-4xl md:leading-tight">
        {children}
      </p>
    ),
  },
};
