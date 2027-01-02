"use client";

import { useState } from "react";
import type { ClockScene } from "@/sanity/queries";
import Clock from "./clock";
import VideoScene from "./video-scene";

const LANGUAGES = [
  { code: "mr", label: "मराठी" },
  { code: "en", label: "English" },
];

/** The scenes in order, with a switch for the language if there is more than one. */
export default function Scenes({ scenes }: { scenes: ClockScene[] }) {
  const [language, setLanguage] = useState("en");
  const hasMarathi = scenes.some(
    (scene) => scene._type === "videoScene" && scene.textMarathi,
  );

  return (
    <>
      {scenes.map((scene) => {
        if (scene._type === "clockScene") {
          return <Clock key={scene._key} days={scene.days ?? []} />;
        }
        // A scene that isn't translated yet stays in English.
        const marathi = language === "mr" ? scene.textMarathi : null;
        const text = marathi || scene.text;
        return (
          <VideoScene
            key={scene._key}
            src={scene.video}
            poster={scene.poster}
            isBright={scene.isBright ?? false}
          >
            {text && <p lang={marathi ? "mr" : "en"}>{text}</p>}
          </VideoScene>
        );
      })}
      {hasMarathi && (
        <div
          role="group"
          aria-label="Language"
          className="fixed bottom-4 left-1/2 z-10 flex -translate-x-1/2 bg-black/50"
        >
          {LANGUAGES.map(({ code, label }) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={language === code}
              onClick={() => setLanguage(code)}
              className="cursor-pointer px-4 py-2 text-sm underline-offset-4 hover:underline aria-pressed:underline"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
