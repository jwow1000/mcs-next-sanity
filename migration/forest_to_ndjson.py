"""Convert the Webflow forest CSV into Sanity drafts (NDJSON for `sanity datasets import`).

Usage: python3 forest_to_ndjson.py <webflow.csv> <output.ndjson>
Writes a local file only. IDs derive from Webflow item IDs, so re-running gives the same documents.
"""
import csv, json, re, sys, uuid
from html.parser import HTMLParser

NS = uuid.uuid5(uuid.NAMESPACE_URL, "mumbai-climate-stories/webflow")
INTRO_IMAGE = "https://cdn.prod.website-files.com/66e5caea7c6fe1d7d071b5a4/6a1b22eefcc5c2be702044f2_Screenshot%202026-05-30%20at%2013.48.20.png"
INTRO_HTML = (
    "<p>Various stories of living in the forest. First Hand accounts</p>"
    "<blockquote>Wow very cool</blockquote>"
    "<p>Rich Text can embed video and photos</p>"
)


def key(*parts):
    return uuid.uuid5(NS, "/".join(map(str, parts))).hex[:12]


class Blocks(HTMLParser):
    STYLES = {"p": "normal", "h2": "h2", "blockquote": "blockquote"}

    def __init__(self, seed):
        super().__init__(convert_charrefs=True)
        self.seed, self.blocks, self.spans, self.style, self.em = seed, [], None, None, 0

    def handle_starttag(self, tag, attrs):
        if tag in self.STYLES:
            self.spans, self.style = [], self.STYLES[tag]
        elif tag == "em":
            self.em += 1
        elif tag == "br":
            self.handle_data("\n")
        else:
            raise ValueError(f"{self.seed}: unhandled tag <{tag}>")

    def handle_data(self, data):
        if self.spans is None:
            if data.strip("\u200d \n"):
                raise ValueError(f"{self.seed}: text outside a block: {data[:40]!r}")
            return
        marks = ["em"] if self.em else []
        data = data.replace("\u200d", "")
        if self.spans and self.spans[-1][1] == marks:
            self.spans[-1][0] += data
        else:
            self.spans.append([data, marks])

    def handle_endtag(self, tag):
        if tag == "em":
            self.em -= 1
        elif tag in self.STYLES and self.spans is not None:
            if "".join(t for t, _ in self.spans).strip():
                self.spans[0][0] = self.spans[0][0].lstrip()
                self.spans[-1][0] = self.spans[-1][0].rstrip()
                n = len(self.blocks)
                self.blocks.append({
                    "_type": "block", "_key": key(self.seed, n), "style": self.style, "markDefs": [],
                    "children": [{"_type": "span", "_key": key(self.seed, n, i), "text": t, "marks": m}
                                 for i, (t, m) in enumerate(self.spans) if t],
                })
            self.spans = None


def to_blocks(html, seed):
    parser = Blocks(seed)
    parser.feed(html)
    parser.close()
    return parser.blocks


def image(url, **extra):
    return {"_type": "image", "_sanityAsset": f"image@{url}", **extra}


def main(source, output):
    with open(source, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    ids = {r["Slug"]: str(uuid.uuid5(NS, r["Item ID"])) for r in rows}
    by_chapter = {r["Chapter"]: r["Slug"] for r in rows}
    docs = []
    for r in rows:
        slug = r["Slug"]
        # The slug-based columns are newer and win over "Connections" (only Crab has both).
        if r["strong connection"] or r["normal connection"]:
            links = [(s.strip(), "strong") for s in r["strong connection"].split(";") if s.strip()]
            links += [(s.strip(), "thin") for s in r["normal connection"].split(";") if s.strip()]
        else:
            links = []
            for part in filter(None, map(str.strip, r["Connections"].split(","))):
                chapter, _, strength = part.partition(" ")
                links.append((by_chapter[chapter], strength or "strong"))
        doc = {
            "_id": f"drafts.{ids[slug]}", "_type": "forestPiece",
            "name": r["Name"].strip(), "slug": {"_type": "slug", "current": slug},
            "quote": r["Ttile"].strip(), "chapter": r["Chapter"].strip(),
            "body": to_blocks(r["RichBodyText"], slug),
        }
        if r["Tags"]:
            doc["tag"] = r["Tags"].strip().lower()
        if r["Cutout"]:
            doc["cutout"] = image(r["Cutout"].strip())
        photos = [u.strip() for u in r["Images"].split(";") if u.strip()]
        if photos:
            doc["images"] = [image(u, _key=key(slug, u)) for u in photos]
        if links:
            doc["connections"] = [{
                "_type": "connection", "_key": key(slug, target), "strength": strength,
                "piece": {"_type": "reference", "_ref": ids[target], "_weak": True,
                          "_strengthenOnPublish": {"type": "forestPiece"}},
            } for target, strength in links]
        docs.append(doc)
    docs.append({
        "_id": f"drafts.{uuid.uuid5(NS, 'story/a-walk-in-the-forest')}", "_type": "story",
        "title": "A Walk in the Forest", "slug": {"_type": "slug", "current": "a-walk-in-the-forest"},
        "content": [{"_type": "walkInTheForest", "_key": key("story", "content"),
                     "introImage": image(INTRO_IMAGE), "intro": to_blocks(INTRO_HTML, "intro")}],
    })
    with open(output, "w", encoding="utf-8") as f:
        f.writelines(json.dumps(d, ensure_ascii=False) + "\n" for d in docs)


if __name__ == "__main__":
    main(*sys.argv[1:])
