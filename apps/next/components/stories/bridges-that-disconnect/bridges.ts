/** Shapes use the coordinates of the original drawing. */
export const MAP_WIDTH = 4383;
export const MAP_HEIGHT = 3914;

export const BRIDGE_TYPES = {
  vehicular: { name: "Vehicular Bridge", color: "#ffb450" },
  railway: { name: "Railway Bridge", color: "#ff5050" },
  skywalk: { name: "Skywalk Bridge", color: "#ff76e5" },
  pipeline: { name: "Water Pipeline Bridge", color: "#0066f9" },
};

type Point = [x: number, y: number];

export type Bridge = {
  /** Matches the bridge picked in Sanity. The list there is in bridgesThatDisconnect.ts. */
  id: string;
  /** One item per line. */
  name: string[];
  type: keyof typeof BRIDGE_TYPES;
  path: string;
  ends: [Point, Point];
  /** The dotted line, from the name to the bridge. */
  leader: [Point, Point, Point];
};

export const BRIDGES: Bridge[] = [
  {
    id: "saket",
    name: ["Saket Bridge"],
    type: "vehicular",
    path: "M1951,511L2034,527L2065,518L2158,419",
    ends: [
      [1951, 511],
      [2158, 419],
    ],
    leader: [
      [2800, 276],
      [2398, 276],
      [2171, 415],
    ],
  },
  {
    id: "water-1",
    name: ["Water Pipeline Bridge - 1"],
    type: "pipeline",
    path: "M1970,533L2023,547",
    ends: [
      [1970, 533],
      [2023, 547],
    ],
    leader: [
      [2800, 369],
      [2398, 369],
      [2030, 545],
    ],
  },
  {
    id: "water-2",
    name: ["Water Pipeline Bridge - 2"],
    type: "pipeline",
    path: "M1957,551L1991,587",
    ends: [
      [1957, 551],
      [1991, 587],
    ],
    leader: [
      [2800, 471],
      [2375, 471],
      [2008, 583],
    ],
  },
  {
    id: "kalwa-3",
    name: ["Kalwa Bridge - 3rd"],
    type: "vehicular",
    path: "M1904,576L1957,610",
    ends: [
      [1904, 576],
      [1957, 610],
    ],
    leader: [
      [2800, 562],
      [2375, 562],
      [1972, 609],
    ],
  },
  {
    id: "kalwa-2",
    name: ["Kalwa Bridge - 2nd"],
    type: "vehicular",
    path: "M1890,618L1953,628",
    ends: [
      [1890, 618],
      [1953, 628],
    ],
    leader: [
      [2800, 656],
      [2375, 656],
      [1970, 629],
    ],
  },
  {
    id: "kalwa-1",
    name: ["Kalwa Bridge - 1st"],
    type: "vehicular",
    path: "M1887,636L1950,646",
    ends: [
      [1887, 636],
      [1950, 646],
    ],
    leader: [
      [2800, 752],
      [2375, 752],
      [1959, 649],
    ],
  },
  {
    id: "railway",
    name: ["Thane Creek Railway Bridge"],
    type: "railway",
    path: "M1871,697L1933,680",
    ends: [
      [1871, 697],
      [1933, 680],
    ],
    leader: [
      [2800, 881],
      [2397, 881],
      [1938, 681],
    ],
  },
  {
    id: "vitava",
    name: ["Vitava Thane Skywalk"],
    type: "skywalk",
    path: "M1876,719L1938,703",
    ends: [
      [1876, 719],
      [1938, 703],
    ],
    leader: [
      [2800, 1007],
      [2398, 1007],
      [1939, 708],
    ],
  },
  {
    id: "airoli",
    name: ["Airoli Bridge"],
    type: "vehicular",
    path: "M1716,969L1918,1004",
    ends: [
      [1716, 969],
      [1918, 1004],
    ],
    leader: [
      [2800, 1292],
      [2397, 1292],
      [1931, 1007],
    ],
  },
  {
    id: "old-vashi",
    name: ["Old Vashi Bridge"],
    type: "vehicular",
    path: "M1578,1734L1875,1643",
    ends: [
      [1578, 1734],
      [1875, 1643],
    ],
    leader: [
      [2800, 1521],
      [2375, 1521],
      [1888, 1637],
    ],
  },
  {
    id: "vashi-2",
    name: ["Vashi Bridge - 2nd"],
    type: "vehicular",
    path: "M1581,1757L1878,1666",
    ends: [
      [1581, 1757],
      [1878, 1666],
    ],
    leader: [
      [2800, 1620],
      [2375, 1620],
      [1856, 1657],
    ],
  },
  {
    id: "vashi-3",
    name: ["Vashi Bridge - 3rd"],
    type: "vehicular",
    path: "M1512,1812L1680,1751L1878,1695L1922,1657",
    ends: [
      [1512, 1812],
      [1922, 1657],
    ],
    leader: [
      [2800, 1728],
      [2375, 1728],
      [1904, 1666],
    ],
  },
  {
    id: "mankhurd",
    name: ["Mankhurd - Vashi", "Railway Bridge"],
    type: "railway",
    path: "M1566,1818L1912,1706L1973,1727L2031,1702",
    ends: [
      [1566, 1818],
      [2031, 1702],
    ],
    leader: [
      [2800, 1846],
      [2375, 1846],
      [2040, 1709],
    ],
  },
  {
    id: "shri-atal",
    name: ["Shri Atal Bihari Vajpayee", "Trans Harbour Link"],
    type: "vehicular",
    path: "M931.11,2223.93c41.03-19.93,81.39-32.04,127.57-14.26,43.2,16.62,81.99,43.39,124.13,62.84,29.77,13.74,60.69,25.35,92.73,32.51,32.46,7.25,64.13,4.73,97.1,2.96,34.48-1.85,68.94-4.19,103.35-7.03,43.42-3.58,86.78-7.96,130.04-13.12,41.29-4.93,82.78-13.51,124.4-14.37,44.48-.92,89.9,5.8,129.95,25.98,43.16,21.74,81.42,51.87,118.05,83.06,18.43,15.69,36.51,31.77,54.85,47.57,8.41,7.25,17.59,13.37,23.76,22.58,7.08,10.55,13.63,21.45,19.64,32.65,8.38,15.62,15.42,31.86,23.39,47.65,9.77,19.99,19.36,32.79,39.7,43.44,16.7,8.75,46.75,16.82,51.34,37.95.41,1.9.38,3.86.37,5.8-.05,13.06.9,26.2,5.08,38.66,1.96,5.84,3.91,11.93,8.86,15.8,5.23,4.09,11.55,6.57,17.82,8.58,6.32,2.03,23.76,5.64,38.35,8.54",
    ends: [
      [932, 2224],
      [2260, 2691],
    ],
    leader: [
      [2800, 2735],
      [2375, 2735],
      [2280, 2704],
    ],
  },
];
