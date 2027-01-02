import { PortableText } from "next-sanity";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import {
  MARKETPLACE_QUERY,
  type MarketSpot,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell from "../story-shell";
import Market from "./market";
import Slideshow from "./slideshow";

export default async function Marketplace({ story }: { story: Story }) {
  const spots =
    (await sanityFetch<MarketSpot[] | null>(MARKETPLACE_QUERY, {
      slug: story.slug,
    })) ?? [];

  return (
    <main>
      <StoryShell
        id="market"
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
        <Market
          className={epilogue.className}
          stories={Object.fromEntries(
            spots.map(({ _key, spot, title, text, photos }) => [
              spot,
              {
                title,
                text: text?.length ? <PortableText value={text} /> : null,
                photos: photos?.length ? (
                  <Slideshow key={_key} photos={photos} />
                ) : null,
              },
            ]),
          )}
        />
      </StoryShell>
    </main>
  );
}
