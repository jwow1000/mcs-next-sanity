import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import AccretingMahim from "@/components/stories/accreting-mahim";
import BridgesThatDisconnect from "@/components/stories/bridges-that-disconnect";
import Cassettes from "@/components/stories/cassettes";
import ChapteredEssay from "@/components/stories/chaptered-essay";
import Compensation from "@/components/stories/compensation";
import GanpatPatilLifeCycle from "@/components/stories/ganpat-patil-life-cycle";
import IllustratedEssay from "@/components/stories/illustrated-essay";
import Marketplace from "@/components/stories/marketplace";
import NaturesClock from "@/components/stories/natures-clock";
import NavigatingSeascapes from "@/components/stories/navigating-seascapes";
import PhotoEssay from "@/components/stories/photo-essay";
import PhotoWall from "@/components/stories/photo-wall";
import SeasonMap from "@/components/stories/season-map";
import VideoEssay from "@/components/stories/video-essay";
import VideoWithText from "@/components/stories/video-with-text";
import WalkInTheForest from "@/components/stories/walk-in-the-forest";
import WorliNewspaperArchive from "@/components/stories/worli-newspaper-archive";
import { sanityFetch } from "@/sanity/fetch";
import { STORY_QUERY, STORY_SLUGS_QUERY, type Story } from "@/sanity/queries";

/** One component per custom story type in the studio's schemaTypes/stories folder. */
const storyComponents: Record<string, ComponentType<{ story: Story }>> = {
  walkInTheForest: WalkInTheForest,
  worliNewspaperArchive: WorliNewspaperArchive,
  ganpatPatilLifeCycle: GanpatPatilLifeCycle,
  accretingMahim: AccretingMahim,
  navigatingSeascapes: NavigatingSeascapes,
  bridgesThatDisconnect: BridgesThatDisconnect,
  compensationGame: Compensation,
  naturesClock: NaturesClock,
  videoEssay: VideoEssay,
  photoEssay: PhotoEssay,
  marketplace: Marketplace,
  cassettes: Cassettes,
  illustratedEssay: IllustratedEssay,
  chapteredEssay: ChapteredEssay,
  videoWithText: VideoWithText,
  photoWall: PhotoWall,
  seasonMap: SeasonMap,
};

// Unknown addresses wait for the lookup, so they get a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(STORY_SLUGS_QUERY);
  // Cache Components needs at least one entry, even before anything is published.
  return (slugs.length > 0 ? slugs : ["__placeholder__"]).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const story = await sanityFetch<Story | null>(STORY_QUERY, { slug });
  if (!story) return {};

  const { title, description, image } = story.seo;
  return {
    title,
    description,
    openGraph: image?.asset
      ? { images: [`${image.asset.url}?w=1200&h=630&fit=crop`] }
      : undefined,
  };
}

export default async function StoryPage({
  params,
}: PageProps<"/stories/[slug]">) {
  const { slug } = await params;
  const story = await sanityFetch<Story | null>(STORY_QUERY, { slug });
  if (!story) notFound();

  const StoryContent = story.contentType
    ? storyComponents[story.contentType]
    : undefined;
  if (StoryContent) return <StoryContent story={story} />;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-24">
      <h1 className="text-4xl font-semibold tracking-tight">{story.title}</h1>
    </main>
  );
}
