"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

type View = "intro" | "story";

// Lifts the intro away, or fades it with reduced motion. Visibility only waits for
// the end on the way out: a hidden intro couldn't take focus on the way back in.
const TRANSITION =
  "duration-1000 ease-in-out motion-reduce:duration-700 transition-[translate] motion-reduce:transition-[opacity] story-entered:transition-[translate,visibility] motion-reduce:story-entered:transition-[opacity,visibility]";

const ShellContext = createContext<{
  id: string;
  title: string;
  /** False while the intro covers the story. */
  isShown: boolean;
  /** Missing when the story has no intro to move to. */
  show?: (view: View) => void;
} | null>(null);

type Props = {
  /** Names the story in the address, such as "forest" for #forest. */
  id: string;
  title: string;
  /** Left out, the story shows right away. */
  intro?: ReactNode;
  children: ReactNode;
};

/** Holds a story, with its intro if it has one. */
export default function StoryShell(props: Props) {
  if (props.intro) return <CoveredStory {...props} />;

  const { id, title, children } = props;
  return (
    <ShellContext value={{ id, title, isShown: true }}>
      <div className="story-shell" data-view="story">
        <div id={id} className="story-body">
          {children}
        </div>
      </div>
    </ShellContext>
  );
}

/**
 * Holds a story with its intro as a fixed cover on top. The address decides which
 * one shows: `#id` is the story, anything else the intro. So the Back button works
 * and other pages can link straight into the story.
 */
function CoveredStory({ id, title, intro, children }: Props) {
  // The server can't see the hash. Until this is set, CSS goes by :target.
  const [view, setView] = useState<View | null>(null);
  // Off when arriving from another page, where the right part should just be there.
  const [animated, setAnimated] = useState(false);
  const introRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);

  // Runs before painting, and again whenever Next brings a kept page back.
  useLayoutEffect(() => {
    const sync = (animate: boolean) => {
      setAnimated(animate);
      setView(window.location.hash === `#${id}` ? "story" : "intro");
    };
    const onHashChange = () => sync(true);
    sync(false);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [id]);

  function show(next: View) {
    window.history.pushState(null, "", `#${next === "story" ? id : "intro"}`);
    // The part being shown must stop being inert before it can take focus.
    flushSync(() => {
      setAnimated(true);
      setView(next);
    });
    const shown = next === "story" ? storyRef : introRef;
    shown.current?.focus({ preventScroll: true });
  }

  return (
    <ShellContext value={{ id, title, isShown: view === "story", show }}>
      <div className="story-shell" data-view={view ?? "auto"}>
        <div
          ref={introRef}
          id="intro"
          tabIndex={-1}
          inert={view === "story"}
          className={`fixed inset-0 z-40 outline-none story-entered:invisible story-entered:-translate-y-full motion-reduce:story-entered:translate-y-0 motion-reduce:story-entered:opacity-0 ${
            animated ? TRANSITION : ""
          }`}
        >
          {intro}
        </div>
        <div
          ref={storyRef}
          id={id}
          tabIndex={-1}
          inert={view === "intro"}
          className="story-body outline-none"
        >
          {children}
        </div>
      </div>
    </ShellContext>
  );
}

/** Whether the story can be seen, for things that should wait behind the intro. */
export function useStoryShown() {
  return useContext(ShellContext)?.isShown ?? true;
}

/**
 * Moves between the intro and the story. Only works inside a StoryShell. Without an
 * intro, the link back to it becomes the story's title, which would show nowhere else.
 */
export function ShellLink({
  to,
  className,
  children,
}: {
  to: View;
  className?: string;
  children: ReactNode;
}) {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error("ShellLink must be inside a StoryShell");

  const { id, title, show } = shell;
  if (!show) {
    return (
      <h1 className={`${className ?? ""} pointer-events-none`}>{title}</h1>
    );
  }

  return (
    <a
      href={`#${to === "story" ? id : "intro"}`}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        show(to);
      }}
    >
      {children}
    </a>
  );
}
