import type { ImageProps } from "next-sanity/image";

/** GROQ projection for an image field. Use as `thumbnail ${IMAGE}`. */
export const IMAGE = `{
  _key, alt, crop, hotspot,
  asset->{ _id, url, metadata { lqip, dimensions { width, height } } }
}`;

export type SanityImage = {
  _key?: string;
  alt?: string | null;
  asset: {
    _id: string;
    url: string;
    metadata: { lqip?: string; dimensions: { width: number; height: number } };
  } | null;
};

/** Props for next-sanity's Image at the picture's natural proportions, or null if it is empty. */
export function imageProps(
  image: SanityImage | null | undefined,
  width: number,
): Pick<ImageProps, "src" | "alt" | "width" | "height"> | null {
  if (!image?.asset) return null;
  const { dimensions } = image.asset.metadata;
  return {
    src: image.asset.url,
    alt: image.alt ?? "",
    width,
    height: Math.round((width * dimensions.height) / dimensions.width),
  };
}
