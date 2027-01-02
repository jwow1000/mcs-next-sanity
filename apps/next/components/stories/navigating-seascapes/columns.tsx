"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ShellLink } from "../story-shell";
import { OpenContext } from "./video";

type Section = {
  id: string;
  title: string;
  cover: ReactNode;
  content: ReactNode;
};

const MOVE = "duration-800 ease-in-out";

/**
 * A photo split into columns. Opening one moves it to the left edge, or the top on
 * phones, and slides its content in beside it.
 */
export default function Columns({
  sections,
  background,
  className,
}: {
  sections: Section[];
  background: ReactNode;
  className: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const columnRefs = useRef(new Map<string, HTMLButtonElement>());
  const panelRefs = useRef(new Map<string, HTMLDivElement>());

  useEffect(() => {
    if (!openId) return;
    const column = columnRefs.current.get(openId);
    const panel = panelRefs.current.get(openId);
    panel?.scrollTo({ top: 0 });
    panel?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.fullscreenElement) return;
      setOpenId(null);
      column?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openId]);

  function close() {
    if (openId) columnRefs.current.get(openId)?.focus({ preventScroll: true });
    setOpenId(null);
  }

  return (
    <section
      aria-label="Ways of navigating"
      className={`${className} relative h-svh overflow-hidden bg-[#d7d7d7] text-black`}
      style={
        {
          "--count": sections.length,
          "--rows": Math.ceil(sections.length / 2),
        } as CSSProperties
      }
    >
      {background}

      {sections.map(({ id, title, cover }, i) => {
        const isOpen = openId === id;
        return (
          <button
            key={id}
            ref={(element) => {
              if (element) columnRefs.current.set(id, element);
              return () => void columnRefs.current.delete(id);
            }}
            type="button"
            aria-expanded={isOpen}
            onClick={() => (isOpen ? close() : setOpenId(id))}
            style={
              {
                "--i": i,
                "--col": i % 2,
                "--row": Math.floor(i / 2),
              } as CSSProperties
            }
            className={`group absolute cursor-pointer overflow-hidden border-black transition-[left,top,width,height,opacity,visibility] motion-reduce:transition-[opacity,visibility] ${MOVE} ${
              isOpen
                ? "top-0 left-0 h-28 w-full md:h-full md:w-1/4"
                : "top-[calc(var(--row)*100%/var(--rows))] left-[calc(var(--col)*50%)] h-[calc(100%/var(--rows))] w-1/2 border-l max-md:border-b md:top-0 md:left-[calc(4%+var(--i)*92%/var(--count))] md:h-full md:w-[calc(92%/var(--count))] md:last-of-type:border-r"
            } ${openId && !isOpen ? "invisible opacity-0" : ""}`}
          >
            <span
              className={`absolute inset-0 transition-opacity duration-500 ${
                isOpen
                  ? ""
                  : "opacity-0 group-focus-visible:opacity-100 hoverable:group-hover:opacity-100"
              }`}
            >
              {cover}
            </span>
            <span
              className={`absolute inset-x-2 text-xl uppercase underline underline-offset-4 [text-shadow:0_0_10px_rgb(255_255_255/0.8)] ${
                isOpen ? "top-10 md:top-48" : "top-1/3 md:top-48"
              }`}
            >
              {title}
            </span>
          </button>
        );
      })}

      {!openId && (
        <ShellLink
          to="intro"
          className="absolute top-4 left-4 text-sm underline-offset-4 [text-shadow:0_0_10px_rgb(255_255_255/0.8)] hover:underline"
        >
          ← Back to the intro
        </ShellLink>
      )}

      {sections.map(({ id, title, content }) => (
        <div
          key={id}
          ref={(element) => {
            if (element) panelRefs.current.set(id, element);
            return () => void panelRefs.current.delete(id);
          }}
          role="region"
          aria-label={title}
          tabIndex={-1}
          inert={openId !== id}
          className={`absolute inset-x-0 top-28 bottom-0 flex flex-col overflow-y-auto overscroll-contain bg-[#d7d7d7] outline-none transition-[translate,visibility] motion-reduce:transition-[opacity,visibility] md:top-0 md:left-1/4 ${MOVE} ${
            openId === id
              ? ""
              : "invisible translate-x-full motion-reduce:translate-x-0 motion-reduce:opacity-0"
          }`}
        >
          <div className="flex grow p-6 md:px-10 md:pt-20">
            <OpenContext value={openId === id}>{content}</OpenContext>
          </div>
          <button
            type="button"
            onClick={close}
            className="sticky bottom-0 w-full cursor-pointer bg-[#d7d7d7] px-6 py-4 text-left text-lg underline underline-offset-4 md:px-10"
          >
            BACK
          </button>
        </div>
      ))}
    </section>
  );
}
