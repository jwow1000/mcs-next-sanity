import type { ImageProps } from "next-sanity/image";

/** GROQ projection for an image field. Use as `thumbnail ${IMAGE}`. */
export const IMAGE = `{
  _key, alt, crop, hotspot,
  asset->{ _id, url, metadata { lqip, dimensions { width, height } } }
}`;

export type SanityImage = {
  _key?: string;
  alt?: string | null;
  /** The part to keep in view when cropping, from 0 to 1. */
  hotspot?: { x: number; y: number } | null;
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

/** Like imageProps, with a blurred preview that comes with the page until the image has loaded. */
export function blurredProps(
  source: SanityImage | null | undefined,
  width: number,
  objectFit: "contain" | "cover" = "contain",
) {
  const image = imageProps(source, width);
  const lqip = source?.asset?.metadata.lqip;
  return (
    image && {
      ...image,
      ...(lqip && { placeholder: "blur" as const, blurDataURL: lqip }),
      // As a style and not a class, because the preview copies its fit from here.
      style: { objectFit },
    }
  );
}
