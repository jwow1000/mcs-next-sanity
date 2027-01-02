import { sanityFetch } from "@/sanity/fetch";
import { imageProps } from "@/sanity/image";
import {
  FOREST_PIECES_QUERY,
  type ForestCard,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell from "../story-shell";
import { sometype } from "./fonts";
import ForestScene from "./forest-scene";

export default async function WalkInTheForest({ story }: { story: Story }) {
  const pieces = await sanityFetch<ForestCard[] | null>(FOREST_PIECES_QUERY);

  return (
    <main className="bg-black">
      <StoryShell
        id="forest"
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
        <ForestScene
          className={sometype.className}
          pieces={(pieces ?? []).map(
            ({ _key, slug, quote, chapter, cutout }) => ({
              id: _key,
              slug,
              quote,
              chapter,
              cutout: imageProps(cutout, 320),
            }),
          )}
        />
      </StoryShell>
    </main>
  );
}
