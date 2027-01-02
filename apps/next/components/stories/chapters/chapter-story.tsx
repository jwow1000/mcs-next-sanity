import type { ReactNode } from "react";
import { epilogue } from "@/components/fonts";
import type { ChapterBlock, Story } from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import { chapterId } from "./block";
import ChapterNav from "./chapter-nav";

/** The frame of a long story in chapters, with their navigation at the side. */
export default function ChapterStory({
  id,
  story,
  blocks,
  backdrop,
  children,
}: {
  id: string;
  story: Story;
  /** Everything in the story. The navigation lists the chapters. */
  blocks: (ChapterBlock | { _type: "bridgeMap" })[];
  backdrop: ReactNode;
  children: ReactNode;
}) {
  return (
    <main>
      <StoryShell
        id={id}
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
        <div
          className={`${epilogue.className} relative isolate bg-black pb-40 text-white`}
        >
          {backdrop}
          <ShellLink
            to="intro"
            className="absolute top-4 left-4 text-sm underline-offset-4 hover:underline"
          >
            ↑ Back to the intro
          </ShellLink>
          <ChapterNav
            chapters={blocks.flatMap((block) =>
              block._type === "chapter"
                ? [{ id: chapterId(block._key), title: block.title }]
                : [],
            )}
          />
          {children}
        </div>
      </StoryShell>
    </main>
  );
}
