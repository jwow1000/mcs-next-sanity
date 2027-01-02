import { sanityFetch } from "@/sanity/fetch";
import { imageProps, type SanityImage } from "@/sanity/image";
import {
  LIFE_CYCLE_STRUCTURES_QUERY,
  type LifeCycleStructure,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell from "../story-shell";
import { kulim } from "./fonts";
import Graph, { type Structure } from "./graph";
import type { Content } from "./viewer";

export default async function GanpatPatilLifeCycle({
  story,
}: {
  story: Story;
}) {
  const structures = await sanityFetch<LifeCycleStructure[] | null>(
    LIFE_CYCLE_STRUCTURES_QUERY,
    { slug: story.slug },
  );

  return (
    <main>
      <StoryShell
        id="graph"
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
        <Graph
          className={kulim.className}
          structures={(structures ?? []).map(toStructure)}
        />
      </StoryShell>
    </main>
  );
}

function toContent(image: SanityImage | null): Content[] {
  const props = imageProps(image, 1920);
  return props ? [{ image: props }] : [];
}

function toStructure(structure: LifeCycleStructure): Structure {
  const blueprint = imageProps(structure.blueprintImage, 240);
  return {
    id: structure._key,
    name: structure.name,
    content: toContent(structure.displayImage),
    blueprint: blueprint && {
      image: blueprint,
      x: structure.blueprintX ?? 50,
      y: structure.blueprintY ?? 50,
    },
    lines: (structure.lifeCycles ?? []).map(({ _key, dataPoints }) => ({
      id: _key,
      points: (dataPoints ?? []).map((point) => ({
        id: point._key,
        year: point.year,
        season: point.season ?? 1,
        phase: point.phase,
        preview: imageProps(point.previewImage, 240),
        previewX: point.previewX ?? 0,
        previewY: point.previewY ?? 0,
        content: toContent(point.contentImage),
      })),
    })),
    events: (structure.events ?? []).map((event) => ({
      id: event._key,
      title: event.title,
      year: event.year,
      season: event.season ?? 1,
      // Major events span every phase, so they have none of their own.
      phase: event.kind === "major" ? null : event.phase,
      content: (event.content ?? []).flatMap((item): Content[] => {
        if (item._type === "image") return toContent(item);
        return item.url ? [{ pdf: item.url }] : [];
      }),
    })),
  };
}
