import Link from "next/link";
import type { TimedLink } from "@/sanity/queries";

/** "1:30" in seconds. */
export function toSeconds(time: string) {
  return time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** The links whose time has come, in order. */
export default function TimedLinks({
  links,
  time,
  onLeave,
}: {
  links: TimedLink[];
  time: number;
  /** A link opened in a new tab, leaving the video behind. */
  onLeave: () => void;
}) {
  const reached = links
    .filter((link) => toSeconds(link.time) <= time)
    .sort((a, b) => toSeconds(a.time) - toSeconds(b.time));

  return (
    <ul
      aria-live="polite"
      aria-label="Links"
      className="flex min-h-12 flex-wrap items-end justify-around gap-x-6 gap-y-2 text-center"
    >
      {reached.map(({ _key, label, text, story, url }) => {
        const content = (
          <>
            {label && (
              <span className="block text-[0.65rem] tracking-wide uppercase">
                {label}
              </span>
            )}
            <span className="border-b border-white/60 pb-0.5 group-hover:border-b-2 group-hover:border-white">
              {text}
            </span>
          </>
        );
        // On phones held sideways the links lie on top of the video.
        const className =
          "group block py-1 [@media(max-height:500px)]:bg-black/60 [@media(max-height:500px)]:px-3";
        return (
          <li key={_key} className="animate-[archive-in_700ms_ease-out]">
            {story ? (
              <Link href={`/stories/${story}`} className={className}>
                {content}
              </Link>
            ) : (
              <a
                href={url ?? undefined}
                target="_blank"
                rel="noreferrer"
                onClick={onLeave}
                className={className}
              >
                {content}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
