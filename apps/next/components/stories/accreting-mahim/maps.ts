/** Shapes use the coordinates of the original drawings. */
export const MAP_WIDTH = 841.89;
export const MAP_HEIGHT = 595.28;

export type Place = {
  /** Matches the place picked in Sanity. The list there is in accretingMahim.ts. */
  id: string;
  name: string;
  marker: [x: number, y: number];
  /** Lit up when the place is picked. Files are in public/accreting-mahim. */
  images?: {
    src: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[];
  /** Outlines for the pointer, where the picture's own box would be too big. */
  line?: string;
  area?: string;
};

export const MAPS: { year: number; places: Place[] }[] = [
  {
    year: 1960,
    places: [
      {
        id: "1960-houses",
        name: "Houses",
        marker: [269.7, 185.8],
        images: [
          {
            src: "1960-houses.webp",
            x: 231.84,
            y: 171.12,
            width: 33.84,
            height: 40.08,
          },
        ],
      },
      {
        id: "1960-high-tide-line",
        name: "High tide line",
        marker: [507.5, 191.2],
        images: [
          {
            src: "1960-high-tide-line.svg",
            x: 0,
            y: 0,
            width: 841.89,
            height: 595.28,
          },
        ],
        line: "M622.53,176.22c-2.41,9.73-17.88,9.7-27.84,10.8-94.87,10.5-191.41,5.72-284.77-14.11-16.89-3.59-33.9-7.69-51.17-7.29-21.96.5-43.55,9.43-54.1,29.76-15.44,29.75-1.23,62.64,10.65,90.85,12.72,30.22,27.92,59.46,38.07,90.71,16.5,50.81,21.27,110.47,4.88,161.96-7.16,22.51-20.65,43.64-40.52,56.42 M1.15,27.24c58.6-1.88,117.35,2.53,175.59,8.81,18.48,1.99,37.66,4.57,54.5,12.93,16.73,8.31,28.23,25.58,47.89,27.9,26.57,3.14,49.94-23.22,76.35-9.83,6.43,3.26,13.22,7.79,20.21,6.05,8.34-2.07,11.98-11.81,13.34-20.29,3.03-18.86-.85-33.48-2.51-52.51 M536.04-.4c9.72,11.44,11.18,28.3,6.72,42.64-4.46,14.34-14.07,26.52-24.59,37.22-10.53,10.71-22.18,20.31-32.09,31.6-3.38,3.85-6.66,8.12-7.49,13.18-.99,5.98,1.73,12.14,5.94,16.51,4.21,4.37,9.75,7.2,15.35,9.52,36.18,14.99,77.5,11.48,114.89,23.11",
      },
      {
        id: "1960-bamboo-vana",
        name: "Bamboo vana",
        marker: [89.9, 474.0],
        images: [
          {
            src: "1960-bamboo-vana.svg",
            x: 0,
            y: 0,
            width: 841.89,
            height: 595.28,
          },
        ],
        line: "M156.45,139.42c0,.19,0,.39,0,.58-33.13,13.94-59.34,41.95-74.54,74.51s-19.93,69.38-17.36,105.23c2.62,36.46,14.13,69.58,24.18,104.31,9.02,31.18,23.95,61.45,43.59,87.46,21.71,28.76,52.76,52.68,90.12,53.48-.06,8.99-.12,17.97-.18,26.96-32.36-2.16-62.74-18.78-85.32-42.06-22.58-23.28-37.88-52.83-48.25-83.56-30.68-90.9-46.45-215.05,4.6-301.71,5.78-9.82,12.49-19.09,20.11-27.57,11.56-12.89,26.28-23.33,42.99-27.88.02,10.08.05,20.17.07,30.25Z",
      },
      {
        id: "1960-clams-and-crabs",
        name: "Clams and crabs",
        marker: [520.0, 400.3],
        images: [
          {
            src: "1960-clams-and-crabs.webp",
            x: 431.52,
            y: 393.84,
            width: 283.44,
            height: 43.92,
          },
        ],
      },
      {
        id: "1960-net-repairing",
        name: "Net repairing",
        marker: [215.8, 352.0],
        images: [
          {
            src: "1960-net-repairing.webp",
            x: 193.92,
            y: 319.2,
            width: 65.52,
            height: 59.52,
          },
        ],
      },
      {
        id: "1960-hotel",
        name: "Hotel",
        marker: [317.0, 400.3],
        images: [
          {
            src: "1960-hotel.webp",
            x: 255.12,
            y: 318.96,
            width: 85.68,
            height: 124.8,
          },
        ],
      },
      {
        id: "1960-reti-bunder",
        name: "Reti Bunder",
        marker: [255.1, 483.3],
        images: [
          {
            src: "1960-reti-bunder.webp",
            x: 168.0,
            y: 449.76,
            width: 195.84,
            height: 82.8,
          },
        ],
      },
      {
        id: "1960-khadak",
        name: "Khadak",
        marker: [228.4, 145.8],
        images: [
          {
            src: "1960-khadak.webp",
            x: 180.0,
            y: 139.68,
            width: 105.36,
            height: 36.48,
          },
        ],
      },
    ],
  },
  {
    year: 1970,
    places: [
      {
        id: "1970-rocks",
        name: "Rocks",
        marker: [158.5, 325.7],
        images: [
          {
            src: "1970-rocks.webp",
            x: 121.92,
            y: 249.84,
            width: 27.84,
            height: 38.64,
          },
          {
            src: "1970-rocks-2.webp",
            x: 150.72,
            y: 302.16,
            width: 65.28,
            height: 67.92,
          },
        ],
      },
      {
        id: "1970-pipeline",
        name: "Pipeline",
        marker: [435.4, 249.8],
        images: [
          {
            src: "1970-pipeline.svg",
            x: 0,
            y: 0,
            width: 841.89,
            height: 595.28,
          },
        ],
        line: "M359.68 394.6 434.3 268.84 463.51 -.18",
      },
      {
        id: "1970-colony2",
        name: "Colony 2",
        marker: [550.6, 310.7],
        images: [
          {
            src: "1970-colony2.webp",
            x: 514.8,
            y: 266.4,
            width: 63.84,
            height: 123.36,
          },
        ],
      },
      {
        id: "1970-toilets",
        name: "Toilets",
        marker: [192.9, 162.0],
        images: [
          {
            src: "1970-toilets.svg",
            x: 0,
            y: 0,
            width: 841.89,
            height: 595.28,
          },
        ],
        area: "M153 155H193V201H153Z",
      },
      {
        id: "1970-oyster-bed",
        name: "Oyster bed",
        marker: [145.8, 59.1],
        area: "M253.17,86.68s-6.69-21.6-18.91-32.2c-12.22-10.59-38.03-7.38-38.03-7.38,0,0-28.91,2.21-42.57-4.21-22.37-10.51-51.2-9.71-64.03-9.32-12.83.39-53.01-2.8-66.69,7.37-13.7,10.18-16.97,25.94-13.87,37.69,4.19,15.88,27.97,38.67,63.88,39.98,35.91,1.31,124.83,9.67,158.42-3.25,33.59-12.92,21.81-28.68,21.81-28.68Z",
      },
      {
        id: "1970-colony1",
        name: "Colony 1",
        marker: [427.8, 350.4],
      },
      {
        id: "1970-houses",
        name: "Houses",
        marker: [228.5, 173.6],
        images: [
          {
            src: "1970-houses.webp",
            x: 213.6,
            y: 137.28,
            width: 52.8,
            height: 50.4,
          },
        ],
      },
    ],
  },
  {
    year: 1980,
    places: [
      {
        id: "1980-creek",
        name: "Creek",
        marker: [428.7, 104.9],
        area: "M621.77,175.05c2.3,7.11-6.34,15.14-13.81,15.36-52.83,1.51-114.54,1.97-168.01-1.21-17.77-1.06-35.56-1.75-53.29-3.33-36.94-3.29-72.74-10.04-103.19-32.41-1.9-1.39-3.8-2.79-5.7-4.17v-57.64c1.72.21,3.46.23,5.22.03,12.6-1.41,20.73-12.6,30.91-18.83,11.51-7.04,24.05-6.16,35.41.91,9.02,5.62,16.44,13.56,25.55,19.01,17.35,10.39,38.75,10.71,58.94,9.68,22.14-1.14,39.05-5.18,49.75-25.98,7.26-14.15,13.12-29.01,17.47-44.3,2.37-8.31,15.84-29.37,3.19-31.54-4.1-.7-6.51-2.37-8.3-4.15,11.31.28,22.61,1.4,33.75,3.34,3.64.63,14.73-1.75,17.42.79,3.14,2.97,11.04,17.9,12.25,22.05,8.64,29.57,20.01,47.08,29.66,71.75,9.1,23.25,14.74,25.28,21.16,43.4.97,2.72,5.88,17.45,6.62,20.23.96,3.62,1.21.29,4.67,8.11.99,2.24,1.06,6.3.33,8.9Z",
      },
      {
        id: "1980-buildings4",
        name: "Buildings 4",
        marker: [504.6, 256.0],
        images: [
          {
            src: "1980-buildings4.webp",
            x: 485.04,
            y: 228.24,
            width: 41.76,
            height: 103.68,
          },
        ],
      },
      {
        id: "1980-rocks-and-shore",
        name: "Rocks and shore",
        marker: [149.3, 324.6],
        images: [
          {
            src: "1980-rocks-and-shore.webp",
            x: 102.48,
            y: 154.56,
            width: 93.6,
            height: 217.2,
          },
        ],
      },
      {
        id: "1980-buildings1",
        name: "Buildings 1",
        marker: [652.2, 331.9],
        images: [
          {
            src: "1980-buildings1.webp",
            x: 619.92,
            y: 236.88,
            width: 82.32,
            height: 149.04,
          },
        ],
      },
      {
        id: "1980-buildings2",
        name: "Buildings 2",
        marker: [573.3, 303.0],
        images: [
          {
            src: "1980-buildings2.webp",
            x: 514.8,
            y: 282.0,
            width: 63.84,
            height: 107.76,
          },
        ],
      },
      {
        id: "1980-buildings3",
        name: "Buildings 3",
        marker: [490.4, 358.6],
        images: [
          {
            src: "1980-buildings3.webp",
            x: 475.44,
            y: 315.12,
            width: 52.32,
            height: 75.6,
          },
        ],
      },
      {
        id: "1980-bokshi-nets",
        name: "Bokshi nets",
        marker: [264.1, 120.6],
        images: [
          {
            src: "1980-bokshi-nets.webp",
            x: 249.12,
            y: 86.4,
            width: 30.0,
            height: 36.96,
          },
        ],
      },
      {
        id: "1980-comments",
        name: "Houses by the causeway",
        marker: [216.6, 152.3],
        images: [
          {
            src: "1980-comments.webp",
            x: 207.12,
            y: 126.96,
            width: 64.56,
            height: 50.64,
          },
        ],
      },
    ],
  },
];
