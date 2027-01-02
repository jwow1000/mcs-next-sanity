"use client";

import Image from "next/image";
import { useState } from "react";
import map from "@/public/bridges-that-disconnect/map.jpg";
import {
  BRIDGE_TYPES,
  BRIDGES,
  MAP_HEIGHT,
  MAP_WIDTH,
  type Bridge,
} from "./bridges";

const LABEL_X = 2899;
const LINE = 78;
const POP =
  "transition-transform duration-500 origin-center transform-fill motion-reduce:transition-none";

/** The bridges over the creek. Each one opens its place on Google Maps. */
export default function BridgeMap({
  links,
}: {
  links: { bridge: string; url: string }[];
}) {
  const [active, setActive] = useState<string | null>(null);
  const urls = new Map(links.map(({ bridge, url }) => [bridge, url]));

  return (
    <div className="my-16 md:h-[200svh]">
      <div className="overflow-x-clip md:sticky md:top-0 md:flex md:h-svh md:justify-center">
        {/* Phones cut off the sides of the map, which are empty, to show the rest larger. */}
        <div className="relative aspect-[4383/3914] max-md:-ml-[35%] max-md:w-[150%] md:h-full md:max-w-full">
          <Image
            src={map}
            alt="Satellite image of Thane Creek, between Mumbai and Navi Mumbai"
            fill
            placeholder="blur"
            sizes="(min-width: 768px) 112vh, 150vw"
          />
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="absolute inset-0 size-full fill-white font-bold"
          >
            <Annotations />
            <Legend />
            {BRIDGES.map((bridge) => (
              <BridgeLink
                key={bridge.id}
                bridge={bridge}
                url={urls.get(bridge.id)}
                isActive={active === bridge.id}
                isDimmed={active !== null && active !== bridge.id}
                onActive={(isActive) => setActive(isActive ? bridge.id : null)}
              />
            ))}
          </svg>
        </div>
      </div>

      {/* The names on the map are too small to tap on phones. */}
      <ul className="grid gap-x-4 px-6 pt-6 text-sm min-[420px]:grid-cols-2 md:hidden">
        {BRIDGES.map(({ id, name, type }) => {
          const url = urls.get(id);
          const label = (
            <>
              <span
                aria-hidden="true"
                className="h-1 w-5 shrink-0 rounded-full"
                style={{ background: BRIDGE_TYPES[type].color }}
              />
              {name.join(" ")}
            </>
          );
          const className = "flex items-center gap-3 py-2.5";
          return (
            <li key={id}>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className={`${className} underline underline-offset-4`}
                >
                  {label}
                </a>
              ) : (
                <span className={className}>{label}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function BridgeLink({
  bridge: { name, type, path, ends, leader },
  url,
  isActive,
  isDimmed,
  onActive,
}: {
  bridge: Bridge;
  url: string | undefined;
  isActive: boolean;
  isDimmed: boolean;
  onActive: (isActive: boolean) => void;
}) {
  const { color } = BRIDGE_TYPES[type];
  const [[startX, y], corner, end] = leader;
  const isLong = name.length > 1;
  const content = (
    <>
      <polyline
        points={[[startX, y], corner, end].join(" ")}
        className="fill-none stroke-white"
        strokeWidth={6}
        strokeDasharray="12 14"
      />
      <circle cx={startX} cy={y} r={23} />
      <g
        className={`${POP} ${isActive ? (isLong || type === "vehicular" ? "scale-110" : "scale-125") : ""}`}
      >
        <path
          d={path}
          className="fill-none"
          stroke={color}
          strokeWidth={isActive ? 24 : 16}
        />
        {ends.map(([cx, cy]) => (
          <circle
            key={cx}
            cx={cx}
            cy={cy}
            r={isLong ? 17 : 10}
            stroke={color}
            strokeWidth={4}
          />
        ))}
      </g>
      <text
        x={LABEL_X}
        y={y}
        dominantBaseline="central"
        fontSize={66}
        className={`origin-left transition-transform duration-500 transform-fill motion-reduce:transition-none ${
          isActive ? "scale-110" : ""
        }`}
      >
        {name.map((line, i) => (
          <tspan key={line} x={LABEL_X} dy={i && LINE}>
            {line}
          </tspan>
        ))}
      </text>
      {/* Catches the pointer in the gaps between the letters and around the thin lines. */}
      <path d={path} fill="none" stroke="transparent" strokeWidth={22} />
      <rect
        x={startX - 30}
        y={y - 46}
        width={1180}
        height={92 + (name.length - 1) * LINE}
        fill="transparent"
      />
    </>
  );
  const className = `transition-opacity duration-500 ${isDimmed ? "opacity-40" : ""}`;

  if (!url) return <g className={className}>{content}</g>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${name.join(" ")} on Google Maps`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onActive(true);
      }}
      onPointerLeave={() => onActive(false)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) onActive(true);
      }}
      onBlur={() => onActive(false)}
      className={`${className} outline-none`}
    >
      {content}
    </a>
  );
}

function Annotations() {
  return (
    <g opacity={0.5}>
      <text x={323} y={1773} fontSize={52} fontStyle="italic">
        Arabian Sea
      </text>
      <text x={942} y={1417} fontSize={76} fontStyle="italic">
        MUMBAI
      </text>
      <text x={2137} y={1417} fontSize={76} fontStyle="italic">
        NAVI MUMBAI
      </text>
      <text x={1599} y={2122} fontSize={52} fontStyle="italic">
        THANE CREEK
      </text>
      <text x={2922} y={169} fontSize={52}>
        Ulhas River
      </text>
    </g>
  );
}

function Legend() {
  return (
    <g>
      <rect
        x={2566}
        y={2946}
        width={1346}
        height={858}
        className="fill-black/40"
      />
      <rect
        x={2566}
        y={3616}
        width={1346}
        height={188}
        className="fill-black/40"
      />
      {Object.values(BRIDGE_TYPES).map(({ name, color }, i) => {
        const y = 3055 + i * 132;
        return (
          <g key={name}>
            <line
              x1={2711}
              x2={2940}
              y1={y}
              y2={y}
              stroke={color}
              strokeWidth={15}
            />
            {[2711, 2940].map((x) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r={17}
                stroke={color}
                strokeWidth={4}
              />
            ))}
            <text x={3032} y={y} dominantBaseline="central" fontSize={62}>
              {name}
            </text>
          </g>
        );
      })}
      <text x={2684} y={3710} dominantBaseline="central" fontSize={62}>
        BRIDGES OVER THANE CREEK
      </text>
    </g>
  );
}
