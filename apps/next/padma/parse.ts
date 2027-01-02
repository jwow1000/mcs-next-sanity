/** The fields we ask pad.ma for. Text fields hold HTML with a bold label at the start. */
export type PadmaDocument = {
  id: string;
  title: string;
  keywords?: string[];
  date?: string;
  publisher?: string | string[];
  place?: string[];
  description?: string;
  content?: string;
  translation?: string;
  ratio?: number;
};

export type Language = "english" | "marathi";

export type Article = {
  id: string;
  headline: Record<Language, string>;
  /** Paragraphs of plain text. */
  text: Record<Language, string[]>;
  date: string | null;
  tags: string[];
  publisher: string | null;
  place: string | null;
  voices: string | null;
  questions: string | null;
  /** Width divided by height of the scan. */
  ratio: number;
};

const MAX_HEADLINE = 160;

// Tags are typed by hand on pad.ma, so the same one turns up in several spellings.
const TAG_ALIASES: Record<string, string> = {
  "policies and regulation": "Policies & Regulations",
  "policies and regulations": "Policies & Regulations",
  infrastructures: "Infrastructure",
  protest: "Protests",
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** Turns pad.ma's HTML into plain text, keeping only the line breaks a browser would show. */
function toPlainText(html = "") {
  return html
    .replace(/\s+/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x?[\da-f]+|\w+);/gi, (match, code: string) => {
      if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? match;
      const hex = code[1].toLowerCase() === "x";
      const point = parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : "";
    })
    .replace(/ *\n */g, "\n")
    .trim();
}

function toParagraphs(html: string | undefined, label: RegExp) {
  return toPlainText(html)
    .replace(label, "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** The opening paragraph is the headline, unless the whole article ran together. */
function headlineFrom(paragraphs: string[]) {
  const [first] = paragraphs;
  if (!first) return null;
  const joined = first.replace(/\n/g, " ");
  if (joined.length <= MAX_HEADLINE) return joined;
  const line = first.split("\n")[0];
  return line.length <= MAX_HEADLINE
    ? line
    : `${line.slice(0, MAX_HEADLINE).replace(/\s+\S*$/, "")}…`;
}

function normaliseTag(tag: string) {
  const clean = tag.replace(/[,\s]+$/, "").trim();
  const lower = clean.toLowerCase();
  return TAG_ALIASES[lower] ?? lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** Some entries carry a note from pad.ma's editors saying they should be removed. */
export function isMarkedForDeletion({ description }: PadmaDocument) {
  const text = toPlainText(description);
  return /please delete|refer to SKMBT\S* instead/i.test(text);
}

export function parseArticle(doc: PadmaDocument): Article {
  const description = toPlainText(doc.description);
  const english = toParagraphs(doc.translation, /^Automated Translation:?\s*/i);
  const marathi = toParagraphs(doc.content, /^OCR text:?\s*/i);
  const field = (pattern: RegExp) => {
    const value = description.match(pattern)?.[1].trim();
    return value && !/^n\/?a\.?$/i.test(value) ? value : null;
  };

  const englishHeadline =
    field(/^Headline Translation:[^\S\n]*(.+)/i) ??
    headlineFrom(english) ??
    doc.title.replace(/^Mojes Worli:\s*/, "");

  return {
    id: doc.id,
    headline: {
      english: englishHeadline,
      marathi: headlineFrom(marathi) ?? englishHeadline,
    },
    text: { english, marathi },
    date: doc.date && !Number.isNaN(Date.parse(doc.date)) ? doc.date : null,
    tags: [...new Set((doc.keywords ?? []).map(normaliseTag).filter(Boolean))],
    publisher: [doc.publisher ?? []].flat().join(", ") || null,
    place: doc.place?.join(", ") || null,
    voices: field(
      /Voices in the article:\s*([\s\S]*?)\s*(?:Larger Questions|$)/i,
    ),
    questions: field(
      /Larger Questions\/ ?Comments\/ ?Summary:\s*([\s\S]*)$/i,
    ),
    ratio: doc.ratio || 0.75,
  };
}
