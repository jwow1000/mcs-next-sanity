import Link from "next/link";
import { epilogue } from "@/components/fonts";
import { introButtonClass } from "@/components/intro-screen";
import StoryPreviews from "@/components/story-previews";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps } from "@/sanity/image";
import {
  HOMEPAGE_QUERY,
  STORIES_QUERY,
  type Homepage,
  type StoryCard,
} from "@/sanity/queries";

export default async function Home() {
  const [homepage, stories] = await Promise.all([
    sanityFetch<Homepage | null>(HOMEPAGE_QUERY),
    sanityFetch<StoryCard[]>(STORIES_QUERY),
  ]);
  const previews = stories.flatMap(({ _id, slug, title, thumbnail }) => {
    const image = imageProps(thumbnail, 1600);
    return image ? [{ id: _id, href: `/stories/${slug}`, title, image }] : [];
  });

  return (
    <main
      className={`${epilogue.className} flex min-h-svh flex-col gap-10 bg-white px-6 pt-10 pb-8 text-brand sm:px-8 lg:px-12`}
    >
      <header className="flex flex-col items-start gap-6">
        {/* The right margin keeps the title clear of the nav square. */}
        <h1 className="mr-16 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {homepage?.title || "Mumbai Climate Stories"}
        </h1>
        {homepage?.description && (
          <p className="max-w-prose text-lg leading-relaxed whitespace-pre-line">
            {homepage.description}
          </p>
        )}
        <Link href="/stories" className={introButtonClass}>
          Explore the stories <span aria-hidden="true">→</span>
        </Link>
      </header>
      {previews.length > 0 && (
        // Half the width and half the height: a quarter of the screen.
        <section className="mt-auto mx-auto flex h-[45svh] flex-col gap-4 sm:ml-auto sm:h-[50svh] sm:w-1/2 outline-1 p-4">
          <h2 className="text-center text-md font-medium">Jump into a story</h2>
          <StoryPreviews previews={previews} />
        </section>
      )}
    </main>
  );
}
