import { epilogue } from "@/components/fonts";
import { sanityFetch } from "@/sanity/fetch";
import { CASSETTES_QUERY, type Cassette, type Story } from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell, { ShellLink } from "../story-shell";
import Shelf from "./shelf";

export default async function Cassettes({ story }: { story: Story }) {
  const cassettes =
    (await sanityFetch<Cassette[] | null>(CASSETTES_QUERY, {
      slug: story.slug,
    })) ?? [];

  return (
    <main>
      <StoryShell
        id="cassettes"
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
          className={`${epilogue.className} relative isolate min-h-svh overflow-clip bg-black text-white`}
        >
          <DustyBackground />
          <ShellLink
            to="intro"
            className="absolute top-4 left-4 z-10 text-sm text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            ← Back to the intro
          </ShellLink>
          {cassettes.length > 0 && <Shelf cassettes={cassettes} />}
        </div>
      </StoryShell>
    </main>
  );
}

/** Dark, worn paper with the dust and scratches of old film. */
function DustyBackground() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[linear-gradient(#0000008c,#0000008c),url(/cassettes/grunge.webp)] bg-cover bg-center"
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        className="size-full object-cover opacity-40 mix-blend-lighten motion-reduce:hidden"
      >
        <source src="/cassettes/dust.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
