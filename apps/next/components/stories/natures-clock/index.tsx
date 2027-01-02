import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import {
  NATURES_CLOCK_QUERY,
  type ClockScene,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import Scenes from "./scenes";

export default async function NaturesClock({ story }: { story: Story }) {
  const scenes = await sanityFetch<ClockScene[] | null>(NATURES_CLOCK_QUERY, {
    slug: story.slug,
  });

  return (
    <main>
      <StoryShell
        id="clock"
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
          className={`${epilogue.className} relative min-h-svh bg-black font-light text-white`}
        >
          <Scenes scenes={scenes ?? []} />
          <ShellLink
            to="intro"
            className="absolute top-4 left-4 z-10 text-sm underline-offset-4 hover:underline"
          >
            ← Back to the intro
          </ShellLink>
        </div>
      </StoryShell>
    </main>
  );
}
