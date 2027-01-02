"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { GameStep } from "@/sanity/queries";

const FADE = 700;
// How far each bubble wanders. Fixed, so that the server and the browser agree.
const DRIFTS = ["14px -10px", "-12px 12px", "10px 14px", "-14px -8px"];

type Scene = { card: number } | { step: string };

/** Opening cards, then questions whose answers lead to other questions or an ending. */
export default function Game({
  cards,
  steps,
}: {
  cards: string[];
  steps: GameStep[];
}) {
  const first: Scene = { step: steps[0]?.name ?? "" };
  const [scene, setScene] = useState<Scene>(
    cards.length > 0 ? { card: 0 } : first,
  );
  const [next, setNext] = useState<Scene | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const hasMoved = useRef(false);

  // The old scene fades away before the new one comes in.
  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(() => {
      hasMoved.current = true;
      setScene(next);
      setNext(null);
    }, FADE);
    return () => clearTimeout(timer);
  }, [next]);

  // The button that was pressed is gone, so move on to what replaced it.
  useEffect(() => {
    if (hasMoved.current) {
      sceneRef.current
        ?.querySelector<HTMLElement>("[data-focus]")
        ?.focus({ preventScroll: true });
    }
  }, [scene]);

  const step =
    "step" in scene ? steps.find(({ name }) => name === scene.step) : undefined;

  return (
    <div
      key={JSON.stringify(scene)}
      ref={sceneRef}
      inert={next !== null}
      className={`size-full animate-[blur-in_700ms_ease-in-out] transition-[opacity,filter] duration-700 ease-in-out motion-reduce:blur-none ${
        next ? "opacity-0 blur-[5px]" : ""
      }`}
    >
      {"card" in scene ? (
        <Card
          text={cards[scene.card]}
          onContinue={() =>
            setNext(
              scene.card + 1 < cards.length ? { card: scene.card + 1 } : first,
            )
          }
        />
      ) : (
        step && (
          <Question step={step} onGo={(name) => setNext({ step: name })}>
            {!step.answers?.length && (
              <Bubble index={0} onClick={() => setNext(first)}>
                Replay
              </Bubble>
            )}
          </Question>
        )
      )}
    </div>
  );
}

function Card({ text, onContinue }: { text: string; onContinue: () => void }) {
  return (
    <button
      type="button"
      data-focus
      onClick={onContinue}
      className="relative flex size-full cursor-pointer items-center justify-center overflow-hidden outline-none"
    >
      {[40, 48, 56].map((size, i) => (
        <span
          key={size}
          aria-hidden="true"
          className="absolute animate-[spin_linear_infinite] rounded-full border border-dashed border-[#c8640a]/70 motion-reduce:animate-none"
          style={{
            width: `${size}rem`,
            height: `${size}rem`,
            animationDuration: `${90 + i * 30}s`,
            animationDirection: i % 2 ? "reverse" : "normal",
          }}
        />
      ))}
      <span className="max-w-[46ch] px-8 text-lg leading-relaxed whitespace-pre-line md:text-xl">
        {text}
      </span>
      <span className="absolute inset-x-0 bottom-6 text-sm text-white/70">
        Click anywhere to continue
      </span>
    </button>
  );
}

function Question({
  step: { text, documents, answers },
  onGo,
  children,
}: {
  step: GameStep;
  onGo: (name: string) => void;
  children: ReactNode;
}) {
  const [ticked, setTicked] = useState<number[]>([]);
  const isComplete = ticked.length === (documents?.length ?? 0);
  const isEnding = !answers?.length;

  return (
    <div className="flex size-full flex-col items-center gap-10 overflow-y-auto px-6 pt-24 pb-20 md:pt-[12svh]">
      <h2
        data-focus
        tabIndex={-1}
        className={`max-w-[45ch] text-center leading-snug whitespace-pre-line outline-none ${
          isEnding ? "text-lg md:text-2xl" : "text-2xl text-balance md:text-4xl"
        }`}
      >
        {text}
      </h2>
      <div className="my-auto flex w-full max-w-6xl flex-col gap-12">
        {documents && documents.length > 0 && (
          <div
            role="group"
            aria-label="Documents"
            className="flex flex-wrap justify-around gap-8"
          >
            {documents.map((name, i) => {
              const isTicked = ticked.includes(i);
              return (
                <Bubble
                  key={name}
                  index={i}
                  isTicked={isTicked}
                  onClick={() =>
                    setTicked(
                      isTicked
                        ? ticked.filter((other) => other !== i)
                        : [...ticked, i],
                    )
                  }
                >
                  {name}
                </Bubble>
              );
            })}
          </div>
        )}
        <div className="flex flex-wrap justify-around gap-8">
          {answers?.map(({ label, goTo }, i) =>
            i === 0 && !isComplete ? null : (
              <Bubble key={label} index={i + 1} onClick={() => onGo(goTo)}>
                {label}
              </Bubble>
            ),
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

function Bubble({
  index,
  isTicked,
  onClick,
  children,
}: {
  index: number;
  /** Only for things to tick off. */
  isTicked?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const isDocument = isTicked !== undefined;
  return (
    <button
      type="button"
      aria-pressed={isTicked}
      onClick={onClick}
      style={
        {
          "--drift": DRIFTS[index % DRIFTS.length],
          animationDuration: `700ms, ${14 + ((index * 5) % 12)}s`,
        } as CSSProperties
      }
      className={`group relative flex size-28 animate-[blur-in_700ms_ease-in-out,drift_14s_ease-in-out_infinite_alternate] cursor-pointer items-center justify-center rounded-full p-3 text-center leading-tight transition-colors duration-500 outline-none hover:[animation-play-state:running,paused] focus-visible:[animation-play-state:running,paused] motion-reduce:animate-none md:size-40 ${
        isDocument ? "text-sm md:text-lg" : "text-base md:text-2xl"
      } ${
        isTicked
          ? "bg-[#557f1c]/85"
          : isDocument
            ? "bg-[#c95208]/60 hover:bg-[#c95208]/85"
            : "bg-[#cecece]/40 hover:bg-[#cecece]/70"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute -inset-[9%] animate-[spin_36s_linear_infinite] rounded-full border-3 border-dotted border-[#d9d9d9]/50 group-focus-visible:border-solid group-focus-visible:border-white motion-reduce:animate-none"
      />
      {children}
    </button>
  );
}
