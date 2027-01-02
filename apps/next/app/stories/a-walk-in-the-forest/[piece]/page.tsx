import type { Metadata } from "next";
import { PortableText } from "next-sanity";
import { Image } from "next-sanity/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { anek, karla } from "@/components/stories/walk-in-the-forest/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps } from "@/sanity/image";
import {
  FOREST_PIECE_QUERY,
  FOREST_PIECE_SLUGS_QUERY,
  type ForestPiece,
} from "@/sanity/queries";

type Props = PageProps<"/stories/a-walk-in-the-forest/[piece]">;

// Unknown addresses wait for the lookup, so they get a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  const slugs =
    (await sanityFetch<string[] | null>(FOREST_PIECE_SLUGS_QUERY)) ?? [];
  // Cache Components needs at least one entry, even before anything is published.
  return (slugs.length > 0 ? slugs : ["__placeholder__"]).map((piece) => ({
    piece,
  }));
}

async function getPiece(params: Props["params"]) {
  const { piece: slug } = await params;
  return sanityFetch<ForestPiece | null>(FOREST_PIECE_QUERY, { slug });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const piece = await getPiece(params);
  return piece ? { title: piece.quote } : {};
}

export default async function ForestPiecePage({ params }: Props) {
  const piece = await getPiece(params);
  if (!piece) notFound();

  const cutout = imageProps(piece.cutout, 1200);

  return (
    <main
      className={`${karla.className} relative isolate flex-1 bg-black px-4 pt-20 pb-32 text-[#e8e8e8]`}
    >
      {cutout && (
        <div className="fixed inset-0 -z-10">
          <Image
            {...cutout}
            alt=""
            preload
            sizes="100vw"
            className="size-full object-contain opacity-60"
          />
        </div>
      )}
      <Link
        href="/stories/a-walk-in-the-forest#forest"
        className={`${anek.className} fixed bottom-4 left-4 z-10 bg-black p-2 font-extralight text-white uppercase hover:underline lg:top-7 lg:bottom-auto lg:left-20 lg:bg-transparent`}
      >
        A Walk in the Forest
      </Link>
      <h1
        className={`${anek.className} mx-auto mb-8 max-w-[24ch] text-center text-4xl`}
      >
        {piece.quote}
      </h1>
      {piece.body && (
        <div className="mx-auto max-w-[75ch] space-y-4 bg-black/95 p-7 leading-normal font-light">
          <PortableText value={piece.body} />
        </div>
      )}
      {piece.images && (
        <ul className="mx-auto mt-16 flex max-w-6xl flex-wrap justify-center gap-6">
          {piece.images.map((item) => {
            const image = imageProps(item, 1200);
            return (
              image && (
                <li
                  key={item._key}
                  className="w-full md:max-w-[calc(50%-0.75rem)]"
                >
                  <Image
                    {...image}
                    alt={image.alt}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="h-auto max-h-svh w-full object-contain"
                  />
                </li>
              )
            );
          })}
        </ul>
      )}
    </main>
  );
}
