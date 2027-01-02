import type { Voice } from "@/sanity/queries";

/** How wide the columns are, compared to each other. */
export const COLUMNS = [2, 1, 1.5, 1.25];

/** Height divided by width. A quote without a photo takes up a square. */
function shape({ photo }: Voice) {
  const size = photo?.asset?.metadata.dimensions;
  return size ? size.height / size.width : 1;
}

/** Splits the list into columns of about the same height, without changing its order. */
export function arrange(voices: Voice[]): Voice[][] {
  const count = COLUMNS.length;
  if (voices.length <= count) {
    return COLUMNS.map((_, column) => voices.slice(column, column + 1));
  }
  let best: { split: Voice[][]; gap: number } | null = null;

  // There are few photos, so this can simply try every way to split them.
  function tryFrom(start: number, done: Voice[][], heights: number[]) {
    const column = done.length;
    const last = column === count - 1;
    let height = 0;
    for (let end = start + 1; end <= voices.length; end++) {
      height += shape(voices[end - 1]) * COLUMNS[column];
      if (last && end < voices.length) continue;
      const split = [...done, voices.slice(start, end)];
      const all = [...heights, height];
      if (!last) {
        tryFrom(end, split, all);
        continue;
      }
      const gap = Math.max(...all) - Math.min(...all);
      if (!best || gap < best.gap) best = { split, gap };
    }
  }
  tryFrom(0, [], []);
  return best!.split;
}
