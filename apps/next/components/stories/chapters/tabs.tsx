"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

/** A row of titles, each with its own text and picture below. */
export default function Tabs({
  tabs,
}: {
  tabs: { key: string; title: string; content: ReactNode }[];
}) {
  const id = useId();
  const [current, setCurrent] = useState(0);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const next = {
      ArrowRight: current + 1,
      ArrowDown: current + 1,
      ArrowLeft: current - 1,
      ArrowUp: current - 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + tabs.length) % tabs.length;
    setCurrent(index);
    event.currentTarget.querySelectorAll("button")[index]?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        onKeyDown={move}
        className="flex flex-col md:flex-row md:gap-10"
      >
        {tabs.map(({ key, title }, index) => (
          <button
            key={key}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={index === current}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === current ? 0 : -1}
            onClick={() => setCurrent(index)}
            className="flex flex-1 cursor-pointer gap-4 border-b border-white/30 py-4 text-left text-xl leading-snug text-white/60 transition-colors hover:text-white aria-selected:border-white aria-selected:text-white md:flex-col md:gap-3 md:text-2xl md:leading-snug"
          >
            <span aria-hidden="true" className="w-6 shrink-0">
              {ROMAN[index] ?? index + 1}.
            </span>
            {title}
          </button>
        ))}
      </div>
      {tabs.map(({ key, content }, index) => (
        <div
          key={key}
          id={`${id}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== current}
          className="pt-10"
        >
          {content}
        </div>
      ))}
    </div>
  );
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
