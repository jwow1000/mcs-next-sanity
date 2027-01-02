import type { Metadata } from "next";
import { Image } from "next-sanity/image";
import Link from "next/link";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps } from "@/sanity/image";
import { STORIES_QUERY, type StoryCard } from "@/sanity/queries";

export const metadata: Metadata = {
  title: "Stories",
};

export default async function StoriesPage() {
  const stories = await sanityFetch<StoryCard[]>(STORIES_QUERY);

  return (
    <main
      className={`${epilogue.className} min-h-svh bg-white px-6 pt-10 pb-16 text-brand sm:px-8 lg:px-12`}
    >
      {/* The right margin keeps the title clear of the nav square. */}
      <h1 className="mr-16 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
        Stories
      </h1>
      {stories.length === 0 ? (
        <p className="mt-6 text-lg">No stories yet.</p>
      ) : (
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((story, i) => {
            const thumbnail = imageProps(story.thumbnail, 640);
            return (
              <li key={story._id}>
                <Link href={`/stories/${story.slug}`} className="group block border border-brand p-4">
                  <div className="aspect-4/3">
                    {thumbnail && (
                      <Image
                        {...thumbnail}
                        alt={thumbnail.alt}
                        loading={i < 3 ? "eager" : "lazy"}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="size-full object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                      />
                    )}
                  </div>
                  <h2 className="mt-4 text-center text-lg underline-offset-4 group-hover:underline group-focus-visible:underline">
                    {story.title}
                  </h2>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
