/** The part of the original 1920 by 1080 drawing that has something in it. */
export const SCENE = { x: 278, y: 12, width: 1366, height: 1056 };

export type Spot = {
  /** Matches the spot picked in Sanity. The list there is in marketplace.ts. */
  id: string;
  /** Files are in public/marketplace. */
  images: {
    src: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[];
};

/**
 * Everything in the market that can be clicked. The rest is drawn in market.webp.
 * Later ones are in front: the arrows come first, as they reach behind some people.
 */
export const SPOTS: Spot[] = [
  {
    id: "towards-jetty",
    images: [
      { src: "towards-jetty.svg", x: 1359, y: 318, width: 233, height: 125 },
    ],
  },
  {
    id: "towards-varaa",
    images: [
      { src: "towards-varaa.svg", x: 294, y: 168, width: 184, height: 150 },
    ],
  },
  {
    id: "towards-koliwada",
    images: [
      { src: "towards-koliwada.svg", x: 1391, y: 763, width: 242, height: 119 },
    ],
  },
  {
    id: "cats",
    images: [
      { src: "cats-1.webp", x: 1233.89, y: 640.1, width: 28.56, height: 30 },
      { src: "cats-2.webp", x: 1147.63, y: 376.6, width: 23.28, height: 24.24 },
      { src: "cats-3.webp", x: 1308.29, y: 343.43, width: 21.6, height: 24.48 },
      { src: "cats-4.webp", x: 1040.53, y: 343.19, width: 28.56, height: 30 },
      { src: "cats-5.webp", x: 928.68, y: 915.45, width: 31.68, height: 28.56 },
      { src: "cats-6.webp", x: 1239.1, y: 815.22, width: 27.6, height: 31.92 },
      { src: "cats-7.webp", x: 1129.39, y: 909.06, width: 27.6, height: 25.2 },
      { src: "cats-8.webp", x: 1209.24, y: 362.15, width: 24.24, height: 27.6 },
      { src: "cats-9.webp", x: 950.95, y: 397.45, width: 24.24, height: 27.6 },
    ],
  },
  {
    id: "boat-owners",
    images: [
      {
        src: "boat-owners-1.webp",
        x: 1344.08,
        y: 269.02,
        width: 117.6,
        height: 106.32,
      },
      {
        src: "boat-owners-2.webp",
        x: 684.13,
        y: 262.38,
        width: 150,
        height: 122.88,
      },
      {
        src: "boat-owners-3.webp",
        x: 1130.1,
        y: 472.1,
        width: 47.04,
        height: 119.28,
      },
    ],
  },
  {
    id: "retail-vendors",
    images: [
      {
        src: "retail-vendors.webp",
        x: 1268.25,
        y: 672.57,
        width: 68.64,
        height: 75.36,
      },
    ],
  },
  {
    id: "inherited-spot-vendors",
    images: [
      {
        src: "inherited-spot-vendors-1.webp",
        x: 1211.14,
        y: 607.64,
        width: 27.36,
        height: 68.16,
      },
      {
        src: "inherited-spot-vendors-2.webp",
        x: 568.26,
        y: 324,
        width: 61.92,
        height: 71.76,
      },
    ],
  },
  {
    id: "sorters",
    images: [
      { src: "sorters.webp", x: 491.01, y: 183, width: 133.44, height: 99.12 },
    ],
  },
  {
    id: "helpers",
    images: [
      {
        src: "helpers-1.webp",
        x: 1096.45,
        y: 139.4,
        width: 35.52,
        height: 74.64,
      },
      {
        src: "helpers-2.webp",
        x: 811.38,
        y: 184.42,
        width: 36.96,
        height: 73.44,
      },
    ],
  },
  {
    id: "kala-kolim",
    images: [
      {
        src: "kala-kolim.webp",
        x: 1271.8,
        y: 427.55,
        width: 107.28,
        height: 101.28,
      },
    ],
  },
  {
    id: "crab-and-nevti-pickers",
    images: [
      {
        src: "crab-and-nyuti-pickers.webp",
        x: 863.51,
        y: 510.25,
        width: 84.72,
        height: 84.96,
      },
    ],
  },
  {
    id: "clam-and-oyster-pickers",
    images: [
      {
        src: "clam-and-oyster-pickers.webp",
        x: 951.66,
        y: 455.04,
        width: 80.16,
        height: 92.4,
      },
    ],
  },
  {
    id: "door-to-door",
    images: [
      {
        src: "door-to-door-1.webp",
        x: 488.17,
        y: 664.75,
        width: 48,
        height: 96,
      },
      {
        src: "door-to-door-2.webp",
        x: 1099.06,
        y: 619.25,
        width: 36,
        height: 73.44,
      },
    ],
  },
  {
    id: "javla-dryers",
    images: [
      {
        src: "javla-driers-1.webp",
        x: 1362.08,
        y: 325.65,
        width: 27.6,
        height: 72.72,
      },
      {
        src: "javla-driers-2.webp",
        x: 1082.47,
        y: 224.47,
        width: 29.52,
        height: 80.16,
      },
      {
        src: "javla-driers-3.webp",
        x: 1357.82,
        y: 468.54,
        width: 85.68,
        height: 70.08,
      },
    ],
  },
  {
    id: "board",
    images: [
      { src: "board.webp", x: 351.2, y: 449.59, width: 110.88, height: 219.36 },
    ],
  },
  {
    id: "crows",
    images: [
      {
        src: "crows-1.webp",
        x: 759.73,
        y: 178.97,
        width: 28.08,
        height: 26.88,
      },
      { src: "crows-2.webp", x: 1048.11, y: 150.3, width: 34.08, height: 26.4 },
      {
        src: "crows-3.webp",
        x: 1216.59,
        y: 277.79,
        width: 22.8,
        height: 22.08,
      },
      {
        src: "crows-4.webp",
        x: 1425.83,
        y: 168.07,
        width: 50.4,
        height: 51.12,
      },
      { src: "crows-5.webp", x: 658.07, y: 139.64, width: 25.2, height: 28.08 },
      {
        src: "crows-6.webp",
        x: 1137.92,
        y: 260.49,
        width: 32.4,
        height: 16.08,
      },
      {
        src: "crows-7.webp",
        x: 881.29,
        y: 137.74,
        width: 21.36,
        height: 22.56,
      },
    ],
  },
];
