import {
  Kulim_Park,
  Noto_Sans_Devanagari,
  Sometype_Mono,
} from "next/font/google";

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  preload: false,
});
const kulim = Kulim_Park({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-kulim",
});
const sometype = Sometype_Mono({
  subsets: ["latin"],
  variable: "--font-sometype",
});

/** Goes on a wrapper, which makes the two classes below work inside it. */
export const fontVariables = `${devanagari.variable} ${kulim.variable} ${sometype.variable}`;
export const sans =
  "font-[family-name:var(--font-kulim),var(--font-devanagari)]";
export const mono =
  "font-[family-name:var(--font-sometype),var(--font-devanagari)]";
