import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { PHOTO_WALL_QUERY, type Story, type Voice } from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import Wall from "./wall";

export default async function PhotoWall({ story }: { story: Story }) {
  const voices =
    (await sanityFetch<Voice[] | null>(PHOTO_WALL_QUERY, {
      slug: story.slug,
    })) ?? [];
  // The intro already has the main heading.
  const Title = story.hasIntro ? "h2" : "h1";

  return (
    <main>
      <StoryShell
        id="wall"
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
          className={`${epilogue.className} min-h-svh overflow-x-clip bg-white px-4 pt-4 pb-16 text-neutral-900`}
        >
          {story.hasIntro && (
            <ShellLink
              to="intro"
              className="text-sm text-brand underline-offset-4 hover:underline"
            >
              ← Back to the intro
            </ShellLink>
          )}
          <Title className="pt-8 pr-16 pb-12 text-4xl leading-tight font-semibold tracking-tight text-balance text-brand md:text-5xl">
            {story.title}
          </Title>
          <Wall className={epilogue.className} voices={voices} />
        </div>
      </StoryShell>
    </main>
  );
}
