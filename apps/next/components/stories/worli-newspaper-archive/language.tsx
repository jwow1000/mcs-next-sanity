"use client";

import { useSyncExternalStore } from "react";
import type { Language } from "@/padma/parse";

// Kept outside React so the choice carries over between the archive and its articles.
let language: Language = "english";
const listeners = new Set<() => void>();

function setLanguage(next: Language) {
  language = next;
  listeners.forEach((listener) => listener());
}

export function useLanguage() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => language,
    () => "english" as const,
  );
}

export function LanguageSwitch() {
  const current = useLanguage();
  return (
    <div
      role="group"
      aria-label="Language"
      className="flex gap-4 md:flex-col md:gap-1"
    >
      {(["english", "marathi"] as const).map((option, i) => (
        <button
          key={option}
          type="button"
          aria-pressed={current === option}
          onClick={() => setLanguage(option)}
          className={`cursor-pointer text-left text-sm tracking-wider uppercase transition-opacity hover:opacity-100 ${
            current === option ? "font-bold" : "opacity-60"
          }`}
        >
          <sup className="mr-2 text-[11px] font-bold">0{i + 1}</sup>
          {option}
        </button>
      ))}
    </div>
  );
}
