import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import {
  VIDEO_ESSAY_QUERY,
  type Story,
  type VideoEssay as Essay,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import Player from "./player";

export default async function VideoEssay({ story }: { story: Story }) {
  const essay = await sanityFetch<Essay | null>(VIDEO_ESSAY_QUERY, {
    slug: story.slug,
  });

  return (
    <main>
      <StoryShell
        id="video"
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
        <div className={`${epilogue.className} h-svh bg-black text-white`}>
          {essay?.video && (
            <Player
              src={essay.video}
              poster={essay.poster}
              links={essay.links ?? []}
            >
              <ShellLink
                to="intro"
                className="text-sm underline-offset-4 hover:underline"
              >
                ← Back to the intro
              </ShellLink>
              {/* Without an intro, the link above turns into the title. */}
              {story.hasIntro && (
                <p className="text-center max-md:hidden md:text-xl">
                  {story.title}
                </p>
              )}
            </Player>
          )}
        </div>
      </StoryShell>
    </main>
  );
}
