import { PortableText, type PortableTextComponents } from "next-sanity";
import { Image } from "next-sanity/image";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { imageProps, type SanityImage } from "@/sanity/image";
import {
  SEASCAPES_QUERY,
  type SeascapeMedia,
  type Seascapes,
  type SeascapeSection,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell from "../story-shell";
import Columns from "./columns";
import Video from "./video";

export default async function NavigatingSeascapes({ story }: { story: Story }) {
  const data = await sanityFetch<Seascapes | null>(SEASCAPES_QUERY, {
    slug: story.slug,
  });

  return (
    <main>
      <StoryShell
        id="seascapes"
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
        <Columns
          className={epilogue.className}
          background={<Cover image={data?.background} sizes="100vw" />}
          sections={(data?.sections ?? []).map((section) => ({
            id: section._key,
            title: section.title,
            cover: (
              // Wider than the column, whose tall shape crops a landscape photo's sides.
              <Cover
                image={section.cover}
                sizes="(min-width: 768px) 75vw, 100vw"
              />
            ),
            content: <Content {...section} />,
          }))}
        />
      </StoryShell>
    </main>
  );
}

function Cover({
  image,
  sizes,
}: {
  image: SanityImage | null | undefined;
  sizes: string;
}) {
  return (
    image?.asset && (
      <Image
        src={image.asset.url}
        alt={image.alt ?? ""}
        fill
        sizes={sizes}
        className="object-cover grayscale"
      />
    )
  );
}

const textComponents: PortableTextComponents = {
  types: {
    image: ({ value }: { value: SanityImage }) => (
      <Picture image={value} width={480} className="w-3/4" />
    ),
  },
};

function Content({ text, media }: SeascapeSection) {
  const rows = toRows(media ?? []);
  return (
    <div
      className={`m-auto grid w-full gap-8 lg:gap-16 ${
        rows.length > 0 ? "max-w-5xl lg:grid-cols-[2fr_3fr]" : "max-w-sm"
      }`}
    >
      {text && (
        <div className="max-w-prose space-y-5 self-center leading-relaxed">
          <PortableText value={text} components={textComponents} />
        </div>
      )}
      {rows.length > 0 && (
        <div className="w-full max-w-lg space-y-4 self-center">
          {rows.map((row) => (
            <div key={row[0]._key} className="flex gap-4">
              {row.map((item) => (
                <div key={item._key} className="min-w-0 flex-1">
                  {item._type === "image" ? (
                    <Picture
                      image={item}
                      width={768}
                      className="w-full object-contain object-left md:max-h-[calc(100svh-11rem)]"
                    />
                  ) : (
                    item.url && <Video src={item.url} label={item.alt} />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Portrait images that follow each other share a line. Everything else gets its own. */
function toRows(media: SeascapeMedia[]) {
  const rows: SeascapeMedia[][] = [];
  for (const item of media) {
    const last = rows.at(-1);
    if (last && isPortrait(item) && isPortrait(last[0])) last.push(item);
    else rows.push([item]);
  }
  return rows;
}

function isPortrait(item: SeascapeMedia) {
  if (item._type !== "image" || !item.asset) return false;
  const { width, height } = item.asset.metadata.dimensions;
  return height > width;
}

function Picture({
  image: source,
  width,
  className,
}: {
  image: SanityImage;
  width: number;
  className: string;
}) {
  const image = imageProps(source, width);
  return (
    image && (
      <Image
        {...image}
        alt={image.alt}
        sizes="(min-width: 1024px) 32rem, 100vw"
        className={`h-auto ${className}`}
      />
    )
  );
}
