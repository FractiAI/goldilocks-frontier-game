// Where things stand on Goldilocks's four maps: one place, so the painter, the story (which names beacons and tiles), the scripted
// playthrough and the checks agree. A tile is [x, y]. The walk is one night: the Quarter, the Works, the Commons, the Crossing.

/** The Quarter, the start: a lane of sleeping houses and the Chart House, where the first step is taken. 24 by 16. */
export const QUARTER = {
  width: 24,
  height: 16,
  start: [2, 12],
  laneSign: [3, 11],
  /** The three survey sheets: two in the lane, one in the house. */
  sheets: [{ id: 'sheet-a', at: [6, 9] }, { id: 'sheet-b', at: [9, 14] }, { id: 'sheet-c', at: [20, 4] }],
  broker: [10, 13],
  house: { x0: 12, y0: 2, x1: 22, y1: 11 },
  doorway: [12, 7],
  table: [17, 6],
  pinSign: [14, 3],
  gate: [22, 12],
  warp: [23, 12],
  fillPlace: [17, 6],
  lane: [6, 12],
};

/** The Works: the Mirror Hall (west), the Pattern Yard (middle) and the Switchyard (east). 36 by 18. */
export const WORKS = {
  width: 36,
  height: 18,
  warp: [0, 9],
  arrival: [1, 9],
  /** The Mirror Hall: three boards that say how Vigil behaves, three plates, a broker. */
  hall: { x0: 1, y0: 1, x1: 8, y1: 16 },
  habits: [{ id: 'habit-1', at: [2, 4] }, { id: 'habit-2', at: [5, 4] }, { id: 'habit-3', at: [8, 4] }],
  /** The plates, west to east, and the order they are struck in (listen, share, act). */
  plates: [{ id: 'listen', x: 3 }, { id: 'share', x: 5 }, { id: 'act', x: 7 }],
  plateY: 12,
  order: ['listen', 'share', 'act'],
  brokerIntel: [7, 15],
  gate2: [9, 9],
  /** The Pattern Yard: a bay is a ring of plan stones five tiles square; three stand and the fourth place is empty. */
  yard: { x0: 10, y0: 1, x1: 24, y1: 16 },
  bays: [[11, 2], [18, 2], [11, 9]],
  emptyBay: [18, 9],
  heart: [20, 11],
  yardSign: [10, 11],
  socket: [16, 15],
  gate3: [25, 15],
  /** The Switchyard: a stair of five levers, the lowest first, a board that takes the template, a lamp at the top. */
  yardEast: { x0: 26, y0: 1, x1: 34, y1: 16 },
  stairX: 28,
  levers: [{ id: 'lever-energy', y: 14 }, { id: 'lever-materials', y: 13 }, { id: 'lever-machines', y: 12 }, { id: 'lever-roads', y: 11 }, { id: 'lever-network', y: 10 }],
  board: [30, 15],
  stairLevels: { 15: 0, 14: 0, 13: 1, 12: 2, 11: 3, 10: 4, 9: 4, 8: 4 },
  grid: [31, 8],
  brokerInfra: [32, 13],
  gate4: [34, 8],
  exit: [35, 8],
  fillHall: [4, 9],
  fillYard: [14, 10],
  fillSwitch: [30, 12],
};

/** The Commons: the Market (west), the Hearing Room (middle, with a closet), the Gauge Garden (east). 36 by 18. */
export const COMMONS = {
  width: 36,
  height: 18,
  warp: [0, 9],
  arrival: [1, 9],
  marketSign: [2, 7],
  stall: [4, 4],
  cistern: [8, 3],
  homes: [{ id: 'home-a', at: [3, 12] }, { id: 'home-b', at: [6, 13] }, { id: 'home-c', at: [9, 12] }],
  brokerEcon: [9, 7],
  gate5: [11, 9],
  hall: { x0: 12, y0: 1, x1: 21, y1: 16 },
  notice: [13, 5],
  bench: [17, 3],
  clerk: [14, 7],
  clerkTo: [18, 7],
  appeal: [20, 6],
  closet: { x0: 12, y0: 13, x1: 15, y1: 16, wallY: 12, wallX: 16 },
  recordsDoor: [14, 12],
  recordsSign: [13, 15],
  brokerCentral: [19, 14],
  gate6: [22, 9],
  garden: { x0: 23, y0: 1, x1: 34, y1: 16 },
  /** The four dials in the north wall, the lever in front of each, and the reading each shows: low needs more, high needs less, middle holds. */
  dials: [{ id: 'a', x: 24, needle: 'low', lever: 3 }, { id: 'b', x: 27, needle: 'high', lever: 1 }, { id: 'c', x: 30, needle: 'mid', lever: 2 }, { id: 'd', x: 33, needle: 'low', lever: 3 }],
  dialY: 3,
  leverY: 4,
  gardenSign: [24, 8],
  seal: [29, 9],
  gate7: [34, 9],
  exit: [35, 9],
  fillMarket: [6, 9],
  fillHearing: [17, 9],
  fillGarden: [28, 12],
};

/** The Crossing: the west bank (three households, three masts behind a rail), the canal and its bridge, the east bank, the Morning Hill. 30 by 18. */
export const CROSSING = {
  width: 30,
  height: 18,
  warp: [0, 10],
  arrival: [1, 10],
  /** The masts stand in the north wall behind a low rail; each household stands in front of the rail below its mast. The pips on the mast say when that household crosses. */
  mastY: 2,
  railY: 3,
  kinY: 4,
  kin: [{ id: 'kin-a', x: 3, pips: 2 }, { id: 'kin-b', x: 5, pips: 3 }, { id: 'kin-c', x: 7, pips: 1 }],
  /** Where each household ends: [column of the bank it crosses to, row to turn at, then its place]. */
  places: { 'kin-a': [13, 13], 'kin-b': [15, 7], 'kin-c': [13, 7] },
  bridgeY: 10,
  canal: { x0: 8, x1: 11 },
  bridgeLevel: 1,
  farLamp: [15, 4],
  bankSign: [2, 6],
  gate8: [17, 10],
  hill: { x0: 18, x1: 28 },
  summit: [27, 7],
  ledger: [28, 9],
  hillSign: [19, 12],
  fillBridge: [10, 10],
  fillHill: [24, 10],
  fillLane: [6, 12],
};

/** The nine steps, in order, as the districts they restore. */
export const STEPS = ['chart-the-world', 'read-the-mirror', 'find-the-pattern', 'raise-the-stack', 'share-the-world', 'hear-the-case', 'read-the-gauges', 'bring-everyone-across', 'keep-improving'];
