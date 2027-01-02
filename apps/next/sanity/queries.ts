import { defineQuery, type PortableTextBlock } from "next-sanity";
import { IMAGE, type SanityImage } from "./image";

export type StoryCard = {
  _id: string;
  title: string;
  slug: string;
  thumbnail: SanityImage | null;
};
export const STORIES_QUERY = defineQuery(`
  *[_type == "story" && defined(slug.current)] | order(title asc) {
    _id, title, "slug": slug.current, thumbnail ${IMAGE}
  }
`);

export type Homepage = { title: string | null; description: string | null };
export const HOMEPAGE_QUERY = defineQuery(
  `*[_id == "homepage"][0] { title, description }`,
);

export type Story = {
  slug: string;
  title: string;
  /** Whether it opens with the shared intro screen. */
  hasIntro: boolean;
  mainImage: SanityImage | null;
  intro: PortableTextBlock[] | null;
  enterLabel: string | null;
  contentType: string | null;
  seo: {
    title: string;
    description: string | null;
    image: SanityImage | null;
  };
};
export const STORY_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0] {
    "slug": slug.current,
    title,
    "hasIntro": coalesce(hasIntro, true),
    mainImage ${IMAGE},
    intro[] { ..., _type == "image" => ${IMAGE} },
    enterLabel,
    "contentType": content[0]._type,
    "seo": {
      "title": coalesce(seo.title, title),
      "description": seo.description,
      "image": coalesce(seo.image, mainImage, thumbnail) ${IMAGE}
    }
  }
`);
export const STORY_SLUGS_QUERY = defineQuery(
  `*[_type == "story" && defined(slug.current)].slug.current`,
);

export type ForestCard = {
  _id: string;
  slug: string;
  quote: string;
  chapter: string;
  cutout: SanityImage | null;
};
export const FOREST_PIECES_QUERY = defineQuery(`
  *[_type == "forestPiece" && defined(slug.current)] | order(chapter asc) {
    _id, "slug": slug.current, quote, chapter, cutout ${IMAGE}
  }
`);

export type ForestPiece = {
  quote: string;
  chapter: string;
  cutout: SanityImage | null;
  body: PortableTextBlock[] | null;
  images: SanityImage[] | null;
};
export const FOREST_PIECE_QUERY = defineQuery(`
  *[_type == "forestPiece" && slug.current == $slug][0] {
    quote, chapter, cutout ${IMAGE}, body, images[] ${IMAGE}
  }
`);
export const FOREST_PIECE_SLUGS_QUERY = defineQuery(
  `*[_type == "forestPiece" && defined(slug.current)].slug.current`,
);

export type LifeCycleStructure = {
  _id: string;
  name: string;
  displayImage: SanityImage | null;
  blueprintImage: SanityImage | null;
  blueprintX: number | null;
  blueprintY: number | null;
  lifeCycles:
    | {
        _key: string;
        dataPoints:
          | {
              _key: string;
              year: number;
              season: number | null;
              phase: string;
              previewImage: SanityImage | null;
              previewX: number | null;
              previewY: number | null;
              contentImage: SanityImage | null;
            }[]
          | null;
      }[]
    | null;
  events:
    | {
        _key: string;
        title: string;
        kind: string | null;
        year: number;
        season: number | null;
        phase: string | null;
        content:
          | (
              | ({ _type: "image" } & SanityImage)
              | { _type: "file"; url: string | null }
            )[]
          | null;
      }[]
    | null;
};
export const LIFE_CYCLE_STRUCTURES_QUERY = defineQuery(`
  *[_type == "lifeCycleStructure"] | order(name asc) {
    _id, name,
    displayImage ${IMAGE},
    blueprintImage ${IMAGE},
    "blueprintX": blueprintImage.x,
    "blueprintY": blueprintImage.y,
    lifeCycles[] {
      _key,
      dataPoints[defined(year) && defined(phase)] {
        _key, year, season, phase,
        previewImage ${IMAGE},
        "previewX": previewImage.x,
        "previewY": previewImage.y,
        contentImage ${IMAGE}
      }
    },
    events[defined(year)] {
      _key, title, kind, year, season, phase,
      content[] {
        _type,
        _type == "file" => { "url": asset->url },
        _type == "image" => ${IMAGE}
      }
    }
  }
`);

export type PlaceQuote = {
  place: string;
  text: PortableTextBlock[] | null;
  image: SanityImage | null;
};
export const PLACE_QUOTES_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "accretingMahim"][0].quotes[defined(place)] {
    place, text, image ${IMAGE}
  }
`);

export type SeascapeMedia =
  | ({ _type: "image"; _key: string } & SanityImage)
  | { _type: "video"; _key: string; alt: string | null; url: string | null };
export type SeascapeSection = {
  _key: string;
  title: string;
  cover: SanityImage | null;
  text: PortableTextBlock[] | null;
  media: SeascapeMedia[] | null;
};
export type Seascapes = {
  background: SanityImage | null;
  sections: SeascapeSection[] | null;
};
export const SEASCAPES_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "navigatingSeascapes"][0] {
    background ${IMAGE},
    sections[defined(title)] {
      _key, title,
      cover ${IMAGE},
      text[] { ..., _type == "image" => ${IMAGE} },
      media[] {
        _key, _type,
        _type == "image" => ${IMAGE},
        _type == "video" => { alt, "url": asset->url }
      }
    }
  }
`);

type Side = "left" | "center" | "right" | null;
export type BridgesBlock = { _key: string } & (
  | { _type: "chapter"; title: string }
  | { _type: "passage"; text: PortableTextBlock[] | null; side: Side }
  | {
      _type: "figure";
      image: SanityImage | null;
      source: string | null;
      sourceUrl: string | null;
      side: Side;
    }
  | { _type: "fullImage"; image: SanityImage | null }
  | {
      _type: "beforeAfter";
      before: SanityImage | null;
      after: SanityImage | null;
    }
  | {
      _type: "bridgeMap";
      links: { bridge: string; url: string }[] | null;
    }
);
export const BRIDGES_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "bridgesThatDisconnect"][0].blocks[] {
    _key, _type,
    _type == "chapter" => { title },
    _type == "passage" => { text, side },
    _type == "figure" => { image ${IMAGE}, source, sourceUrl, side },
    _type == "fullImage" => { image ${IMAGE} },
    _type == "beforeAfter" => { before ${IMAGE}, after ${IMAGE} },
    _type == "bridgeMap" => { links[defined(bridge) && defined(url)] { bridge, url } }
  }
`);
