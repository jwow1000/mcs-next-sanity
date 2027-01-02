import { PortableText } from "next-sanity";
import { Image } from "next-sanity/image";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps } from "@/sanity/image";
import {
  PLACE_QUOTES_QUERY,
  type PlaceQuote,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell from "../story-shell";
import CoastMap from "./coast-map";

export default async function AccretingMahim({ story }: { story: Story }) {
  const quotes =
    (await sanityFetch<PlaceQuote[] | null>(PLACE_QUOTES_QUERY, {
      slug: story.slug,
    })) ?? [];

  return (
    <main>
      <StoryShell
        id="map"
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
        <CoastMap
          className={epilogue.className}
          quotes={Object.fromEntries(
            quotes.map((quote) => [
              quote.place,
              <Quote key={quote.place} {...quote} />,
            ]),
          )}
        />
      </StoryShell>
    </main>
  );
}

function Quote({ text, image: source }: PlaceQuote) {
  const image = imageProps(source, 480);
  return (
    <div className="space-y-4 leading-relaxed">
      {image && (
        <Image
          {...image}
          alt={image.alt}
          sizes="(min-width: 768px) 25vw, 60vw"
          className="h-auto w-3/5 md:w-4/5"
        />
      )}
      {text && <PortableText value={text} />}
    </div>
  );
}
