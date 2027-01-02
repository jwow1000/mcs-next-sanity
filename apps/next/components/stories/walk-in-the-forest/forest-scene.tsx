"use client";

import { Image, type ImageProps } from "next-sanity/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ShellLink } from "../story-shell";

type Piece = {
  id: string;
  slug: string;
  quote: string;
  chapter: string;
  cutout: Pick<ImageProps, "src" | "alt" | "width" | "height"> | null;
};
type Point = { x: number; y: number; z: number };

// Distances are in CSS pixels. The Webflow scene drew each pixel at 0.03 world
// units, so one of its units is 1 / 0.03 pixels here and the two look the same.
const UNIT = 1 / 0.03;
const SPREAD = 20 * UNIT;
const DEPTH = 10 * UNIT;
const MIN_DISTANCE = 10 * UNIT;
const MAX_DISTANCE = 20 * UNIT;
const PAN_LIMIT = { x: 8 * UNIT, y: 5 * UNIT };
/** Seconds for the camera to cover most of the way to where it was dragged. */
const PAN_EASE = 1.6;
const ZOOM_EASE = 0.15;
/** Half the height seen at a distance of 1, for a 60 degree field of view. */
const HALF_VIEW = Math.tan(Math.PI / 6);
const DRAG_THRESHOLD = 6;
/** How far towards the camera the front piece is pulled. Under 0.5 clears all others. */
const FRONT = 0.45;

const clamp = (value: number, limit: number) =>
  Math.min(limit, Math.max(-limit, value));

/** Random places, one per cell of a loose grid so pieces don't land on each other. */
function scatter(count: number): Point[] {
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  const cells = Array.from({ length: columns * rows }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const place = (cell: number, cellCount: number) =>
    ((cell + 0.2 + Math.random() * 0.6) / cellCount) * 2 * SPREAD - SPREAD;

  return cells.slice(0, count).map((cell) => ({
    x: place(cell % columns, columns),
    y: place(Math.floor(cell / columns), rows),
    z: -Math.random() * DEPTH,
  }));
}

export default function ForestScene({
  pieces,
  className,
}: {
  pieces: Piece[];
  className: string;
}) {
  const sceneRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLUListElement>(null);
  const positions = useRef<Point[]>([]);
  const front = useRef<number | null>(null);
  const goal = useRef({ x: 0, y: 0, distance: MAX_DISTANCE });
  const touched = useRef(false);
  const dragged = useRef(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const stage = stageRef.current;
    if (!scene || !stage) return;

    // Kept between visits, so coming back from a piece finds the same forest.
    if (positions.current.length !== pieces.length) {
      positions.current = scatter(pieces.length);
    }
    const place = (i: number, { x, y, z }: Point, scale = 1) => {
      const item = stage.children[i] as HTMLElement;
      item.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
    };
    positions.current.forEach((position, i) => place(i, position));
    let lastFront: number | null = null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const camera = { ...goal.current };
    const pointers = new Map<number, { x: number; y: number }>();
    let dragLength = 0;
    let width = 0;
    let height = 0;
    let perspective = 1;
    let frame = 0;
    let previous = performance.now();
    const start = previous;

    function measure() {
      width = scene!.clientWidth;
      height = scene!.clientHeight;
      perspective = height / 2 / HALF_VIEW;
      scene!.style.perspective = `${perspective}px`;
      clampGoal();
    }

    function clampGoal() {
      const g = goal.current;
      // Narrow screens see less at once, so let them pan further to reach every piece.
      const halfHeight = MAX_DISTANCE * HALF_VIEW;
      const halfWidth = halfHeight * (width / height || 1);
      g.x = clamp(g.x, Math.max(PAN_LIMIT.x, SPREAD - halfWidth));
      g.y = clamp(g.y, Math.max(PAN_LIMIT.y, SPREAD - halfHeight));
      g.distance = Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, g.distance));
    }

    function render(now: number) {
      const elapsed = Math.min((now - previous) / 1000, 0.1);
      previous = now;
      const still = reducedMotion.matches;
      const pan = still ? 1 : 1 - Math.exp(-elapsed / PAN_EASE);
      const zoom = still ? 1 : 1 - Math.exp(-elapsed / ZOOM_EASE);
      camera.x += (goal.current.x - camera.x) * pan;
      camera.y += (goal.current.y - camera.y) * pan;
      camera.distance += (goal.current.distance - camera.distance) * zoom;

      const time = still ? 0 : (now - start) / 1000;
      const yaw = (Math.sin(time * 0.04) * 3 * UNIT) / camera.distance;
      const pitch = (Math.sin(time * 0.03) * 1.5 * UNIT) / camera.distance;
      stage!.style.transform =
        `translateZ(${perspective - camera.distance}px) ` +
        `rotateX(${pitch}rad) rotateY(${-yaw}rad) ` +
        `translate3d(${-camera.x}px, ${-camera.y}px, 0)`;

      // Slide the front piece along its line of sight and shrink it to match:
      // it looks the same but is no longer covered by its neighbours.
      if (lastFront !== null && lastFront !== front.current) {
        place(lastFront, positions.current[lastFront]);
      }
      lastFront = front.current;
      if (lastFront !== null) {
        const { x, y, z } = positions.current[lastFront];
        const eye = {
          x: camera.x + camera.distance * Math.cos(pitch) * Math.sin(yaw),
          y: camera.y + camera.distance * Math.sin(pitch),
          z: camera.distance * Math.cos(pitch) * Math.cos(yaw),
        };
        place(
          lastFront,
          {
            x: eye.x + (x - eye.x) * FRONT,
            y: eye.y + (y - eye.y) * FRONT,
            z: eye.z + (z - eye.z) * FRONT,
          },
          FRONT,
        );
      }
      frame = requestAnimationFrame(render);
    }

    function onPointerDown(event: PointerEvent) {
      touched.current = event.pointerType === "touch";
      if (event.button !== 0) return;
      if (pointers.size === 0) {
        dragLength = 0;
        dragged.current = false;
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }

    function onPointerMove(event: PointerEvent) {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      const next = { x: event.clientX, y: event.clientY };
      const dx = next.x - last.x;
      const dy = next.y - last.y;
      const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
      pointers.set(event.pointerId, next);

      dragLength += Math.hypot(dx, dy);
      if (dragLength > DRAG_THRESHOLD) dragged.current = true;
      // Capturing only once it is a drag keeps plain clicks on the links.
      if (dragged.current && !scene!.hasPointerCapture(event.pointerId)) {
        scene!.setPointerCapture(event.pointerId);
      }

      const g = goal.current;
      const scale = g.distance / perspective / pointers.size;
      g.x -= dx * scale;
      g.y -= dy * scale;
      if (other) {
        const before = Math.hypot(last.x - other.x, last.y - other.y);
        const after = Math.hypot(next.x - other.x, next.y - other.y);
        if (before > 0 && after > 0) g.distance *= before / after;
      }
      clampGoal();
    }

    function onPointerEnd(event: PointerEvent) {
      pointers.delete(event.pointerId);
    }

    function onWheel(event: WheelEvent) {
      event.preventDefault();
      goal.current.distance *= Math.pow(0.95, -event.deltaY * 0.005);
      clampGoal();
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(scene);
    scene.addEventListener("pointerdown", onPointerDown);
    scene.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
    scene.addEventListener("wheel", onWheel, { passive: false });
    frame = requestAnimationFrame(render);
    stage.style.visibility = "visible";

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scene.removeEventListener("pointerdown", onPointerDown);
      scene.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      scene.removeEventListener("wheel", onWheel);
    };
  }, [pieces.length]);

  return (
    <section
      ref={sceneRef}
      aria-label="The forest"
      className={`${className} relative isolate h-svh cursor-grab touch-none overflow-clip bg-black select-none active:cursor-grabbing`}
      onClickCapture={(event) => {
        // The click that ends a drag is not a click on a piece.
        if (dragged.current && event.detail > 0) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onClick={() => setActive(null)}
    >
      <ShellLink
        to="intro"
        className="absolute top-7.5 left-20 z-10 p-2 text-sm text-neutral-300 underline-offset-4 hover:underline"
      >
        ← Back to the intro
      </ShellLink>
      <ul
        ref={stageRef}
        className="invisible absolute top-1/2 left-1/2 size-0 transform-3d"
      >
        {pieces.map((piece, i) => (
          <li key={piece.id} className="pointer-events-none absolute w-80">
            <Link
              href={`/stories/a-walk-in-the-forest/${piece.slug}`}
              draggable={false}
              data-active={active === piece.slug || undefined}
              onClick={(event) => {
                event.stopPropagation();
                // Touch has no hover: the first tap reveals, the second opens.
                if (
                  touched.current &&
                  event.detail > 0 &&
                  active !== piece.slug
                ) {
                  event.preventDefault();
                  setActive(piece.slug);
                }
              }}
              onPointerEnter={() => {
                front.current = i;
              }}
              onFocus={(event) => {
                front.current = i;
                // Bring pieces reached with the keyboard into view.
                const position = positions.current[i];
                if (position && event.currentTarget.matches(":focus-visible")) {
                  goal.current.x = position.x;
                  goal.current.y = position.y;
                }
              }}
              className="group block outline-none"
            >
              <span className="pointer-events-auto block scale-50 cursor-pointer grayscale transition-[filter,scale] duration-[500ms,1000ms] ease-in-out group-hover:scale-100 group-hover:grayscale-0 group-focus-visible:scale-100 group-focus-visible:grayscale-0 group-data-active:scale-100 group-data-active:grayscale-0 motion-reduce:transition-none">
                {piece.cutout ? (
                  <Image
                    {...piece.cutout}
                    alt={piece.cutout.alt}
                    draggable={false}
                    sizes="40rem"
                    className="h-auto w-full"
                  />
                ) : (
                  <span className="block aspect-square bg-neutral-700" />
                )}
              </span>
              <span className="flex leading-tight opacity-0 transition-opacity duration-500 ease-in-out group-hover:opacity-100 group-focus-visible:opacity-100 group-data-active:opacity-100">
                <span className="w-1/2 p-4 text-right text-neutral-500">
                  {piece.chapter}
                </span>
                <span className="w-1/2 font-bold text-neutral-300">
                  {piece.quote}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
