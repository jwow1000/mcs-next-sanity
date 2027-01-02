"use client";

import { useState, type ReactNode } from "react";

/** The text, with a switch for the language if there is more than one. */
export default function Reader({
  english,
  marathi,
}: {
  english: ReactNode;
  marathi: ReactNode;
}) {
  const [language, setLanguage] = useState("en");
  const hasBoth = Boolean(english && marathi);
  const shown = hasBoth ? language : marathi ? "mr" : "en";

  return (
    <>
      {hasBoth && (
        <div role="group" aria-label="Language" className="mt-8 flex gap-6">
          {[
            ["en", "English"],
            ["mr", "मराठी"],
          ].map(([code, name]) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={shown === code}
              onClick={() => setLanguage(code)}
              className="cursor-pointer border-b border-transparent py-1.5 text-white/70 hover:text-white aria-pressed:border-white aria-pressed:text-white"
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div lang={shown} className="mt-10 space-y-6 leading-relaxed">
        {shown === "mr" ? marathi : english}
      </div>
    </>
  );
}
