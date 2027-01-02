import { PortableText } from "next-sanity";
import Link from "next/link";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import {
  VIDEO_WITH_TEXT_QUERY,
  type Story,
  type VideoWithText as Content,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import Player from "../video-essay/player";
import Reader from "./reader";

/** A video that stays in view while a long text scrolls: beside it, or below on upright screens. */
export default async function VideoWithText({ story }: { story: Story }) {
  const content = await sanityFetch<Content | null>(VIDEO_WITH_TEXT_QUERY, {
    slug: story.slug,
  });
  // The intro already has the main heading.
  const Title = story.hasIntro ? "h2" : "h1";
  const link = content?.link?.story && (
    <Link
      href={`/stories/${content.link.story}`}
      className="inline-block border-b-2 border-white pb-1 text-lg font-medium hover:border-transparent"
    >
      {content.link.text} →
    </Link>
  );

  return (
    <main>
      <StoryShell
        id="film"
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
          className={`${epilogue.className} bg-black text-white landscape:flex`}
        >
          <div className="sticky top-0 z-10 h-[45svh] landscape:h-svh landscape:w-[62%] landscape:shrink-0">
            {content?.video && (
              <Player
                src={content.video}
                poster={content.poster}
                links={[]}
                isBesideText
              >
                {story.hasIntro && (
                  <ShellLink
                    to="intro"
                    className="text-sm underline-offset-4 hover:underline"
                  >
                    ← Back to the intro
                  </ShellLink>
                )}
              </Player>
            )}
          </div>
          <article className="mx-auto max-w-2xl min-w-0 flex-1 px-6 pt-10 pb-24 landscape:pt-24 landscape:lg:px-12">
            <Title className="text-3xl leading-tight font-semibold tracking-tight text-balance lg:text-4xl lg:leading-tight">
              {story.title}
            </Title>
            {link && <p className="mt-6">{link}</p>}
            <Reader
              english={
                content?.text?.length ? (
                  <PortableText value={content.text} />
                ) : null
              }
              marathi={
                content?.textMarathi?.length ? (
                  <PortableText value={content.textMarathi} />
                ) : null
              }
            />
            {link && <p className="mt-16">{link}</p>}
          </article>
        </div>
      </StoryShell>
    </main>
  );
}
