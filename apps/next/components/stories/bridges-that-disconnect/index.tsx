import { sanityFetch } from "@/sanity/fetch";
import { BRIDGES_QUERY, type BridgesBlock, type Story } from "@/sanity/queries";
import Block from "../chapters/block";
import ChapterStory from "../chapters/chapter-story";
import BridgeMap from "./bridge-map";

export default async function BridgesThatDisconnect({
  story,
}: {
  story: Story;
}) {
  const blocks =
    (await sanityFetch<BridgesBlock[] | null>(BRIDGES_QUERY, {
      slug: story.slug,
    })) ?? [];

  return (
    <ChapterStory
      id="bridges"
      story={story}
      blocks={blocks}
      backdrop={<Grain />}
    >
      {blocks.map((block) =>
        block._type === "bridgeMap" ? (
          <BridgeMap key={block._key} links={block.links ?? []} />
        ) : (
          <Block key={block._key} block={block} />
        ),
      )}
    </ChapterStory>
  );
}

/** Moving film grain that stays put behind the page. */
function Grain() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-black">
      <div className="size-full bg-[url(/bridges-that-disconnect/grain.jpg)] bg-cover opacity-20">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="size-full object-cover motion-reduce:hidden"
        >
          <source src="/bridges-that-disconnect/grain.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
