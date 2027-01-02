import { Image } from "next-sanity/image";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps, type SanityImage } from "@/sanity/image";
import {
  CHAPTERED_ESSAY_QUERY,
  type ChapteredEssay as Essay,
  type Story,
} from "@/sanity/queries";
import Block from "../chapters/block";
import ChapterStory from "../chapters/chapter-story";

export default async function ChapteredEssay({ story }: { story: Story }) {
  const essay = await sanityFetch<Essay | null>(CHAPTERED_ESSAY_QUERY, {
    slug: story.slug,
  });
  const blocks = essay?.blocks ?? [];

  return (
    <ChapterStory
      id="chapters"
      story={story}
      blocks={blocks}
      backdrop={
        <Backdrop
          video={essay?.backgroundVideo ?? null}
          still={essay?.backgroundImage ?? null}
        />
      }
    >
      {blocks.map((block) => (
        <Block key={block._key} block={block} />
      ))}
    </ChapterStory>
  );
}

/** Stays put behind the page, dark enough to read on. */
function Backdrop({
  video,
  still,
}: {
  video: string | null;
  still: SanityImage | null;
}) {
  const image = imageProps(still, 1280);
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-black">
      <div className="size-full opacity-20 sepia-50">
        {image && (
          <Image
            {...image}
            alt=""
            sizes="100vw"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {video && (
          <video
            src={video}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 size-full object-cover motion-reduce:hidden"
          />
        )}
      </div>
    </div>
  );
}
