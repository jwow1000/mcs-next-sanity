import { Image } from "next-sanity/image";
import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import {
  COMPENSATION_QUERY,
  type CompensationGame,
  type Story,
} from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import Game from "./game";
import Timelapse from "./timelapse";

export default async function Compensation({ story }: { story: Story }) {
  const game = await sanityFetch<CompensationGame | null>(COMPENSATION_QUERY, {
    slug: story.slug,
  });
  const background = game?.background?.asset;

  return (
    <main>
      <StoryShell
        id="game"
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
          className={`${epilogue.className} relative isolate h-svh overflow-hidden bg-black font-light text-white [text-shadow:0_0_12px_rgb(0_0_0/0.5)]`}
        >
          {/* Dimmed, so that the white text stays readable in front of the sky. */}
          <div className="absolute inset-0 -z-10 scale-110 -rotate-1 brightness-55 grayscale">
            {background && (
              <Image
                src={background.url}
                alt=""
                fill
                sizes="100vw"
                loading="eager"
                className="object-cover"
              />
            )}
          </div>
          <Game cards={game?.cards ?? []} steps={game?.steps ?? []} />
          {game?.videoUrl && <Timelapse src={game.videoUrl} />}
          <ShellLink
            to="intro"
            className="absolute top-4 left-4 z-10 text-sm underline-offset-4 hover:underline"
          >
            ← Back to the intro
          </ShellLink>
        </div>
      </StoryShell>
    </main>
  );
}
