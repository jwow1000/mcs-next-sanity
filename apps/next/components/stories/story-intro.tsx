import {
  PortableText,
  type PortableTextBlock,
  type PortableTextComponents,
} from "next-sanity";
import { Image } from "next-sanity/image";
import IntroScreen, { introButtonClass } from "@/components/intro-screen";
import { imageProps, type SanityImage } from "@/sanity/image";
import { ShellLink } from "./story-shell";

const textComponents: PortableTextComponents = {
  block: {
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-brand/40 pl-4 text-xl">
        {children}
      </blockquote>
    ),
  },
  types: {
    image: ({ value }: { value: SanityImage }) => {
      const image = imageProps(value, 640);
      return (
        image && (
          <Image
            {...image}
            alt={image.alt}
            sizes="(min-width: 640px) 40vw, 100vw"
            className="h-auto w-full"
          />
        )
      );
    },
  },
};

/** Blank lines left in the editor would otherwise show up as gaps. */
function isBlank(block: PortableTextBlock) {
  return (
    block._type === "block" &&
    block.children.every((child) => !String(child.text ?? "").trim())
  );
}

/** The opening screen shared by every story. */
export default function StoryIntro({
  title,
  image,
  text,
  enterLabel,
}: {
  title: string;
  image: SanityImage | null | undefined;
  text: PortableTextBlock[] | null | undefined;
  enterLabel: string | null | undefined;
}) {
  const blocks = text?.filter((block) => !isBlank(block)) ?? [];

  return (
    <IntroScreen title={title} image={image}>
      {blocks.length > 0 && (
        <div className="max-w-prose space-y-4 text-lg leading-relaxed">
          <PortableText value={blocks} components={textComponents} />
        </div>
      )}
      <ShellLink to="story" className={introButtonClass}>
        {enterLabel || "Enter the story"} <span aria-hidden="true"></span>
      </ShellLink>
    </IntroScreen>
  );
}
