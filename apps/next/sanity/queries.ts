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

/** The pages of the pieces are below this story's address, so it is always this one. */
const FOREST_PIECES = `*[_type == "story" && slug.current == "a-walk-in-the-forest"][0].content[_type == "walkInTheForest"][0].pieces`;

export type ForestCard = {
  _key: string;
  slug: string;
  quote: string;
  chapter: string;
  cutout: SanityImage | null;
};
export const FOREST_PIECES_QUERY = defineQuery(`
  ${FOREST_PIECES}[defined(slug.current)] {
    _key, "slug": slug.current, quote, chapter, cutout ${IMAGE}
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
  ${FOREST_PIECES}[slug.current == $slug][0] {
    quote, chapter, cutout ${IMAGE}, body, images[] ${IMAGE}
  }
`);
export const FOREST_PIECE_SLUGS_QUERY = defineQuery(
  `${FOREST_PIECES}[defined(slug.current)].slug.current`,
);

export type LifeCycleStructure = {
  _key: string;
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
  *[_type == "story" && slug.current == $slug][0].content[_type == "ganpatPatilLifeCycle"][0].structures[] {
    _key, name,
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
/** The pieces that stories in chapters are made of. */
export type ChapterBlock = { _key: string } & (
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
      _type: "clip";
      video: string | null;
      poster: SanityImage | null;
      alt: string | null;
      isLarge: boolean | null;
      side: Side;
    }
  | {
      _type: "tabs";
      tabs:
        | {
            _key: string;
            title: string;
            image: SanityImage | null;
            text: RichText;
          }[]
        | null;
    }
);
const CHAPTER_BLOCK = `
  _key, _type,
  _type == "chapter" => { title },
  _type == "passage" => { text, side },
  _type == "figure" => { image ${IMAGE}, source, sourceUrl, side },
  _type == "fullImage" => { image ${IMAGE} },
  _type == "beforeAfter" => { before ${IMAGE}, after ${IMAGE} },
  _type == "clip" => { "video": video.asset->url, poster ${IMAGE}, alt, isLarge, side },
  _type == "tabs" => { tabs[defined(title)] { _key, title, image ${IMAGE}, text } }
`;

export type BridgesBlock =
  | ChapterBlock
  | {
      _key: string;
      _type: "bridgeMap";
      links: { bridge: string; url: string }[] | null;
    };
export const BRIDGES_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "bridgesThatDisconnect"][0].blocks[] {
    ${CHAPTER_BLOCK},
    _type == "bridgeMap" => { links[defined(bridge) && defined(url)] { bridge, url } }
  }
`);

export type ChapteredEssay = {
  backgroundVideo: string | null;
  backgroundImage: SanityImage | null;
  blocks: ChapterBlock[] | null;
};
export const CHAPTERED_ESSAY_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "chapteredEssay"][0] {
    "backgroundVideo": backgroundVideo.asset->url, backgroundImage ${IMAGE},
    blocks[] { ${CHAPTER_BLOCK} }
  }
`);

export type GameStep = {
  name: string;
  text: string;
  documents: string[] | null;
  /** The game ends at a step without any. */
  answers: { label: string; goTo: string }[] | null;
};
export type CompensationGame = {
  videoUrl: string | null;
  background: SanityImage | null;
  cards: string[] | null;
  steps: GameStep[] | null;
};
export const COMPENSATION_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "compensationGame"][0] {
    videoUrl,
    background ${IMAGE},
    cards,
    steps[defined(name) && defined(text)] {
      name, text, documents,
      answers[defined(label) && defined(goTo)] { label, goTo }
    }
  }
`);

export type ClockScene = { _key: string } & (
  | {
      _type: "videoScene";
      video: string | null;
      poster: SanityImage | null;
      isBright: boolean | null;
      text: string | null;
      textMarathi: string | null;
    }
  | { _type: "clockScene"; days: SanityImage[] | null }
);
export const NATURES_CLOCK_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "naturesClock"][0].scenes[] {
    _key, _type,
    _type == "videoScene" => {
      "video": video.asset->url, poster ${IMAGE}, isBright, text, textMarathi
    },
    _type == "clockScene" => { days[] ${IMAGE} }
  }
`);

export type TimedLink = {
  _key: string;
  time: string;
  label: string | null;
  text: string;
  /** Leads to a story by its slug, or else to a web address. */
  story: string | null;
  url: string | null;
};
export type VideoEssay = {
  video: string | null;
  poster: string | null;
  links: TimedLink[] | null;
};
export const VIDEO_ESSAY_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "videoEssay"][0] {
    "video": video.asset->url,
    "poster": poster.asset->url,
    "links": links[defined(time) && defined(text)] {
      _key, time, label, text, "story": story->slug.current, url
    }[defined(story) || defined(url)]
  }
`);

export type RichText = PortableTextBlock[] | null;
export type PhotoEssayBlock = { _key: string } & (
  | {
      _type: "photoWithText";
      photo: SanityImage | null;
      inColor: boolean | null;
      video: string | null;
      hasSound: boolean | null;
      text: RichText;
      source: string | null;
      sourceUrl: string | null;
    }
  | { _type: "fullPhoto"; photo: SanityImage | null; text: RichText }
  | {
      _type: "photoRow";
      photos:
        { _key: string; photo: SanityImage | null; text: RichText }[] | null;
    }
  | { _type: "textOnly"; text: RichText }
);
export const PHOTO_ESSAY_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "photoEssay"][0].blocks[] {
    _key, _type,
    _type == "photoWithText" => {
      photo ${IMAGE}, inColor, "video": video.asset->url, hasSound, text, source, sourceUrl
    },
    _type == "fullPhoto" => { photo ${IMAGE}, text },
    _type == "photoRow" => { photos[] { _key, photo ${IMAGE}, text } },
    _type == "textOnly" => { text }
  }
`);

export type MarketSpot = {
  _key: string;
  spot: string;
  title: string;
  text: RichText;
  photos: SanityImage[] | null;
};
export const MARKETPLACE_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "marketplace"][0]
    .spots[defined(spot) && defined(title)] { _key, spot, title, text, photos[] ${IMAGE} }
`);

export type Cassette = {
  _key: string;
  title: string;
  length: string | null;
  description: string | null;
  url: string | null;
  cover: SanityImage | null;
  spine: SanityImage | null;
};
export const CASSETTES_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "cassettes"][0]
    .cassettes[defined(title)] {
      _key, title, length, description, url, cover ${IMAGE}, spine ${IMAGE}
    }
`);

export type SpeechBubble = {
  _key: string;
  text: string;
  /** All in percent of the picture. */
  x: number;
  y: number;
  width: number;
  tipX: number;
  tipY: number;
};
export type DocumentVersion = {
  _key: string;
  language: string;
  picture: SanityImage | null;
};
export type IllustratedEssayBlock = { _key: string } & (
  | { _type: "essayText"; text: RichText }
  | {
      _type: "comic";
      picture: SanityImage | null;
      bubbles: SpeechBubble[] | null;
    }
  | {
      _type: "translatedDocument";
      versions: DocumentVersion[] | null;
      caption: string | null;
    }
);
export type IllustratedEssay = {
  background: SanityImage | null;
  lastBackground: SanityImage | null;
  blocks: IllustratedEssayBlock[] | null;
};
export const ILLUSTRATED_ESSAY_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "illustratedEssay"][0] {
    background ${IMAGE}, lastBackground ${IMAGE},
    blocks[] {
      _key, _type,
      _type == "essayText" => { text },
      _type == "comic" => {
        picture ${IMAGE},
        bubbles[defined(text) && defined(x) && defined(y) && defined(width) && defined(tipX) && defined(tipY)] {
          _key, text, x, y, width, tipX, tipY
        }
      },
      _type == "translatedDocument" => {
        versions[defined(language)] { _key, language, picture ${IMAGE} }, caption
      }
    }
  }
`);

export type VideoWithText = {
  video: string | null;
  poster: string | null;
  text: RichText;
  textMarathi: RichText;
  link: { text: string; story: string | null } | null;
};
export const VIDEO_WITH_TEXT_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "videoWithText"][0] {
    "video": video.asset->url,
    "poster": poster.asset->url,
    text, textMarathi,
    "link": select(defined(link.text) => { "text": link.text, "story": link.story->slug.current })
  }
`);

export type Voice = {
  _key: string;
  photo: SanityImage | null;
  quote: string;
  speaker: string | null;
};
export const PHOTO_WALL_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "photoWall"][0].voices[defined(quote)] {
    _key, photo ${IMAGE}, quote, speaker
  }
`);

export type Season = {
  _key: string;
  name: string;
  drawing: SanityImage | null;
};
export type SeasonTopic = {
  _key: string;
  title: string;
  /** In percent of the map. */
  x: number;
  y: number;
  entries: {
    _key: string;
    /** Counts from 1. Empty for every season. */
    season: number | null;
    photo: SanityImage | null;
    text: RichText;
  }[];
};
export type SeasonMap = {
  seasons: Season[] | null;
  topics: SeasonTopic[] | null;
};
export const SEASON_MAP_QUERY = defineQuery(`
  *[_type == "story" && slug.current == $slug][0].content[_type == "seasonMap"][0] {
    seasons[defined(name)] { _key, name, drawing ${IMAGE} },
    topics[defined(title) && defined(x) && defined(y) && count(entries) > 0] {
      _key, title, x, y, entries[] { _key, season, photo ${IMAGE}, text }
    }
  }
`);
