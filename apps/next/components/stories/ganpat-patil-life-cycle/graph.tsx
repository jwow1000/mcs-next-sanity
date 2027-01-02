"use client";

import { Image } from "next-sanity/image";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { ShellLink } from "../story-shell";
import { THEMES } from "./phases";
import Viewer, { type Content, type Picture } from "./viewer";

type Point = {
  id: string;
  year: number;
  season: number;
  phase: string;
  preview: Picture | null;
  /** Distance of the preview from its point, in pixels. */
  previewX: number;
  previewY: number;
  content: Content[];
};
type StructureEvent = {
  id: string;
  title: string;
  year: number;
  season: number;
  /** The row it sits on, or null for a major event, which spans them all. */
  phase: string | null;
  content: Content[];
};
export type Structure = {
  id: string;
  name: string;
  /** Opens from the lines and the blueprint. */
  content: Content[];
  /** Placed by percentages of the graph's width and height. */
  blueprint: { image: Picture; x: number; y: number } | null;
  lines: { id: string; points: Point[] }[];
  events: StructureEvent[];
};
type Size = { width: number; height: number };

const BLUE = "rgb(0 32 191)";
const SEASONS = [1, 2, 3, 4];
// Drawn at least this big. Smaller screens shrink it to fit their width.
const MIN_WIDTH = 1000;
const MIN_HEIGHT = 560;
const TOP = 76;
const BOTTOM = 56;
const LEFT = 210;
// Keeps the last year clear of the nav square.
const RIGHT = 84;
// Each theme gets a row for its heading, followed by one row per phase.
const ROWS = THEMES.flatMap(({ name, phases }) => [
  { name, heading: true },
  ...phases.map((phase) => ({ name: phase, heading: false })),
]);
const PHASE_ROWS = new Map(
  ROWS.flatMap(({ name, heading }, row) => (heading ? [] : [[name, row]])),
);

/** Makes an SVG shape behave as a button. */
function buttonProps(label: string, onPress: () => void) {
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    onClick: onPress,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      onPress();
    },
  };
}

/** Shows one structure's timeline, with a way to switch once there are several. */
export default function Graph({
  structures,
  className,
}: {
  structures: Structure[];
  className: string;
}) {
  const [selected, setSelected] = useState(structures[0]?.id);
  const structure =
    structures.find(({ id }) => id === selected) ?? structures[0];

  const scrollRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<{ size: Size; zoom: number }>();
  const [opened, setOpened] = useState<{ label: string; content: Content[] }>();

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const measure = () => {
      const zoom = Math.min(1, element.clientWidth / MIN_WIDTH);
      const width = Math.max(MIN_WIDTH, element.clientWidth);
      const height = Math.floor(element.clientHeight / zoom);
      setView({ size: { width, height: Math.max(MIN_HEIGHT, height) }, zoom });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-label="The graph"
      className={`${className} relative h-svh bg-[#c2c8d8] text-black`}
    >
      <div
        ref={scrollRef}
        className="relative size-full overflow-x-hidden overflow-y-auto max-sm:portrait:invisible"
      >
        {structure && view && (
          <div className="relative" style={{ zoom: view.zoom }}>
            <Timeline
              key={structure.id}
              structure={structure}
              size={view.size}
              onOpen={(label, content) => setOpened({ label, content })}
            />
            {structures.length > 1 && (
              <div
                role="group"
                aria-label="Structure"
                className="absolute top-1 right-20 left-52 flex gap-2 overflow-x-auto text-sm"
              >
                {structures.map(({ id, name }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={id === structure.id}
                    onClick={() => setSelected(id)}
                    className={`shrink-0 cursor-pointer rounded-full border border-black px-3 py-0.5 ${
                      id === structure.id
                        ? "bg-black text-white"
                        : "hover:bg-white"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Stays visible on narrow screens, where the rest of the graph is hidden. */}
        <ShellLink
          to="intro"
          className="visible absolute top-3 left-3 py-1 text-sm underline-offset-4 hover:underline"
        >
          ← Back to the intro
        </ShellLink>
      </div>
      <div className="absolute inset-0 hidden flex-col items-center justify-center gap-6 px-10 text-center text-xl max-sm:portrait:flex pointer-events-none">
        <span
          aria-hidden="true"
          className="h-24 w-14 rotate-90 rounded-xl border-2 border-black"
        />
        <p>Turn your phone to landscape to see the graph</p>
      </div>
      {opened && <Viewer {...opened} onClose={() => setOpened(undefined)} />}
    </section>
  );
}

function Timeline({
  structure,
  size,
  onOpen,
}: {
  structure: Structure;
  size: Size;
  onOpen: (label: string, content: Content[]) => void;
}) {
  const { blueprint } = structure;
  const events = structure.events.filter(
    ({ phase }) => phase === null || PHASE_ROWS.has(phase),
  );
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const [phases, setPhases] = useState<string[]>([]);
  const [namedEvent, setNamedEvent] = useState<string | null>(null);

  const years = useMemo(() => {
    const used = [
      ...structure.lines.flatMap(({ points }) => points),
      ...structure.events,
    ].map(({ year }) => year);
    const first = Math.min(2003, ...used);
    const last = Math.max(2024, ...used);
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  }, [structure]);

  const plotWidth = size.width - LEFT - RIGHT;
  const rowHeight = (size.height - TOP - BOTTOM) / ROWS.length;
  const seasonWidth = plotWidth / years.length / 5;
  const bottom = TOP + rowHeight * ROWS.length;
  const x = ({ year, season }: { year: number; season: number }) =>
    LEFT + ((year - years[0]) * 5 + season - 1) * seasonWidth;
  const rowY = (row: number) => TOP + (row + 0.5) * rowHeight;
  const y = (phase: string) => rowY(PHASE_ROWS.get(phase) ?? 0);

  /** Heights of an event's dots: both ends of the graph, or its own phase. */
  const eventDots = ({ phase }: StructureEvent) =>
    phase === null ? [TOP - 34, bottom + 34] : [y(phase)];

  function open(label: string, content: Content[]) {
    if (content.length > 0) onOpen(label, content);
  }
  const openPoint = ({ phase, year, content }: Point) =>
    open(`${phase}, ${year}`, content);
  const hoverPoint = (point: Point) => ({
    onPointerEnter: () => {
      setHoveredPoint(point.id);
      setPhases([point.phase]);
    },
    onPointerLeave: () => {
      setHoveredPoint(null);
      setPhases([]);
    },
  });
  // A phase missing from the list has no row to be drawn on.
  const lines = structure.lines.map(({ id, points }) => ({
    id,
    points: points.filter(({ phase }) => PHASE_ROWS.has(phase)),
  }));
  const points = lines.flatMap((line) => line.points);

  // The lines and the blueprint stand for the structure as a whole.
  const allPhases = points.map(({ phase }) => phase);
  const wholeStructure = {
    onPointerEnter: () => setPhases(allPhases),
    onPointerLeave: () => setPhases([]),
    onClick: () => open(structure.name, structure.content),
    className: structure.content.length > 0 ? "cursor-pointer" : "",
  };

  function drawEvent(event: StructureEvent) {
    const cx = x(event);
    const hover = {
      onPointerEnter: () => {
        setNamedEvent(event.id);
        if (event.phase) setPhases([event.phase]);
      },
      onPointerLeave: () => {
        setNamedEvent(null);
        setPhases([]);
      },
    };
    const press = () => {
      setNamedEvent(event.id);
      open(event.title, event.content);
    };
    const cursor = event.content.length > 0 ? "cursor-pointer" : "";
    // The first dot is the one reached with the keyboard.
    const [first, ...rest] = eventDots(event);
    return (
      <g key={event.id} fill={BLUE}>
        {event.phase === null && (
          <line
            x1={cx}
            x2={cx}
            y1={first}
            y2={rest[0]}
            stroke={BLUE}
            strokeDasharray="10 3 2 3"
          />
        )}
        <g
          {...hover}
          {...buttonProps(`${event.title}, ${event.year}`, press)}
          onFocus={hover.onPointerEnter}
          onBlur={hover.onPointerLeave}
          className={`${cursor} outline-none focus-visible:stroke-black focus-visible:stroke-2`}
        >
          <circle cx={cx} cy={first} r={5} />
          <circle cx={cx} cy={first} r={11} fillOpacity={0} stroke="none" />
        </g>
        {rest.map((cy) => (
          <g key={cy} {...hover} onClick={press} className={cursor}>
            <circle cx={cx} cy={cy} r={5} />
            <circle cx={cx} cy={cy} r={11} fillOpacity={0} />
          </g>
        ))}
      </g>
    );
  }

  return (
    <div
      className="relative overflow-clip transition-opacity duration-700 starting:opacity-0"
      style={size}
    >
      <svg width={size.width} height={size.height} className="block">
        {/* Major events run the full height, behind everything else. */}
        {events.filter(({ phase }) => phase === null).map(drawEvent)}

        {/* Years, along the top and the bottom. */}
        {years.flatMap((year) =>
          [TOP - 8, bottom + 12].map((labelY) => (
            <text
              key={`${year}-${labelY}`}
              x={x({ year, season: 2.5 })}
              y={labelY}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-[11px] font-semibold"
            >
              {year}
            </text>
          )),
        )}

        {/* Themes and phases, down the left. */}
        {ROWS.map(({ name, heading }, row) =>
          heading ? (
            <g key={`theme-${name}`}>
              <rect
                x={12}
                y={rowY(row) - 8}
                width={120}
                height={16}
                rx={8}
                fill="none"
                stroke="black"
                strokeWidth={0.5}
              />
              <text
                x={72}
                y={rowY(row) + 0.5}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-[11px] tracking-wider"
              >
                {name}
              </text>
              {row > 0 && (
                <line
                  x1={132}
                  x2={size.width - RIGHT}
                  y1={rowY(row)}
                  y2={rowY(row)}
                  stroke="black"
                  strokeDasharray="5 8"
                />
              )}
            </g>
          ) : (
            <g key={name}>
              <text
                x={LEFT - 44}
                y={rowY(row) + 0.5}
                textAnchor="end"
                dominantBaseline="middle"
                className="text-[10px] tracking-wider"
              >
                {name}
              </text>
              <circle
                cx={LEFT - 28}
                cy={rowY(row)}
                r={Math.min(7, rowHeight / 2 - 1)}
                stroke="black"
                fill={phases.includes(name) ? BLUE : "white"}
                className="transition-[fill] duration-500"
              />
            </g>
          ),
        )}

        {/* The grid of seasons: one column of dots, repeated. */}
        <defs>
          <g id="life-cycle-dots" fill="white" stroke="grey">
            {[...PHASE_ROWS.values()].map((row) => (
              <circle key={row} cy={rowY(row)} r={2.5} />
            ))}
          </g>
        </defs>
        {years.flatMap((year) =>
          SEASONS.map((season) => (
            <use
              key={`${year}-${season}`}
              href="#life-cycle-dots"
              x={x({ year, season })}
            />
          )),
        )}

        {lines.map((line) => {
          const path = line.points
            .map((point) => `${x(point)},${y(point.phase)}`)
            .join(" ");
          return (
            <g key={line.id} fill="none" {...wholeStructure}>
              <polyline points={path} stroke="black" />
              <polyline points={path} stroke="transparent" strokeWidth={12} />
            </g>
          );
        })}
        {/* Other events sit on their phase, in front of the grid. */}
        {events.filter(({ phase }) => phase !== null).map(drawEvent)}
        {points.map((point) => {
          const opens = point.content.length > 0;
          return (
            <g
              key={point.id}
              {...hoverPoint(point)}
              {...(opens &&
                buttonProps(`Open ${point.phase}, ${point.year}`, () =>
                  openPoint(point),
                ))}
              className={`outline-none focus-visible:stroke-white focus-visible:stroke-2 ${opens ? "cursor-pointer" : ""}`}
            >
              <circle
                cx={x(point)}
                cy={y(point.phase)}
                r={5}
                className={`origin-center transition-[scale] duration-500 transform-fill ${
                  hoveredPoint === point.id ? "scale-160" : ""
                }`}
              />
              <circle
                cx={x(point)}
                cy={y(point.phase)}
                r={9}
                fillOpacity={0}
                stroke="none"
              />
            </g>
          );
        })}
      </svg>

      {/* Small drawings beside their points. They only repeat what the
                points do, so they are hidden from screen readers. */}
      <div aria-hidden="true">
        {blueprint && (
          <div
            {...wholeStructure}
            className={`absolute size-15 -translate-1/2 ${wholeStructure.className}`}
            style={{ left: `${blueprint.x}%`, top: `${blueprint.y}%` }}
          >
            <Drawing image={blueprint.image} />
          </div>
        )}
        {points.map(
          (point) =>
            point.preview && (
              <div
                key={point.id}
                {...hoverPoint(point)}
                onClick={() => openPoint(point)}
                className={`absolute size-15 -translate-1/2 ${point.content.length > 0 ? "cursor-pointer" : ""}`}
                style={{
                  left: x(point) + point.previewX,
                  top: y(point.phase) + point.previewY,
                }}
              >
                <Drawing
                  image={point.preview}
                  enlarged={hoveredPoint === point.id}
                />
              </div>
            ),
        )}
      </div>

      {events.map((event) => {
        const cx = x(event);
        const toRight = cx < size.width / 2;
        return eventDots(event).map((labelY) => (
          <p
            key={`${event.id}-${labelY}`}
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 -translate-y-1/2 bg-neutral-300 px-1.5 py-1 text-sm leading-none whitespace-nowrap transition-opacity duration-200 ${
              namedEvent === event.id ? "" : "opacity-0"
            }`}
            style={{
              color: BLUE,
              top: labelY,
              ...(toRight
                ? { left: cx + 10 }
                : { right: size.width - cx + 10 }),
            }}
          >
            {event.title}
          </p>
        ));
      })}
    </div>
  );
}

/** Centred on its parent, which is the smaller area that reacts to the pointer. */
function Drawing({ image, enlarged }: { image: Picture; enlarged?: boolean }) {
  return (
    <Image
      {...image}
      alt=""
      sizes="240px"
      className={`pointer-events-none absolute -top-16 left-1/2 h-auto w-47 max-w-none -translate-x-1/2 transition-[scale] duration-500 ${
        enlarged ? "scale-125" : ""
      }`}
    />
  );
}
