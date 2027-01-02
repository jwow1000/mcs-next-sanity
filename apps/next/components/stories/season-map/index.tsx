import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import {
  SEASON_MAP_QUERY,
  type SeasonMap as Content,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import SeasonalMap from "./seasonal-map";

export default async function SeasonMap({ story }: { story: Story }) {
  const content = await sanityFetch<Content | null>(SEASON_MAP_QUERY, {
    slug: story.slug,
  });
  // The intro already has the main heading.
  const Title = story.hasIntro ? "h2" : "h1";

  return (
    <main>
      <StoryShell
        id="seasons"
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
        <SeasonalMap
          className={epilogue.className}
          seasons={content?.seasons ?? []}
          topics={content?.topics ?? []}
        >
          {story.hasIntro && (
            <ShellLink
              to="intro"
              className="text-sm text-brand underline-offset-4 hover:underline"
            >
              ← Back to the intro
            </ShellLink>
          )}
          <Title className="pt-4 pr-16 text-3xl leading-tight font-semibold tracking-tight text-brand lg:text-4xl">
            {story.title}
          </Title>
        </SeasonalMap>
      </StoryShell>
    </main>
  );
}
