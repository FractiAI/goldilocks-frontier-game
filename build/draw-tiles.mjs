// Draws Goldilocks's tile atlas as data and writes it to games/goldilocks/art/goldilocks-tiles.png. The picture is made only from
// the rules below and the colors of tileset.mjs, so it is reproducible: `checks.mjs` redraws it and compares byte for byte.
//
//   node games/goldilocks/build/draw-tiles.mjs            write the PNG
//   node games/goldilocks/build/draw-tiles.mjs --check    compare the PNG on disk with a fresh drawing
//
// Every tile is sixteen pixels square. A wall kind has a top (the cell the plan view draws) and a face (the cell the two ground
// views draw on its standing side). The three masts share one top and the three dial walls share another, so from above they cannot
// be told apart; their faces differ (one, two or three pips on a tablet; a needle low, in the middle or high on a dial). Figures
// are letter-coded pixel rows with a see-through background and their feet on the bottom row.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMain, requireNode } from '../../../tools/lib.mjs';
import { encodePng } from '../../../tools/png.mjs';
import { KINDS } from './tileset.mjs';

export const SIZE = 16;
const COLS = 16;
const GAME = join(dirname(fileURLToPath(import.meta.url)), '..');
export const FILE = 'goldilocks-tiles.png';

// ---- color helpers (arrays of three numbers from 0 to 1) --------------------------------------------------
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scale = (c, k) => c.map(v => Math.min(1, v * k));
const light = (c, t) => mix(c, [1, 1, 1], t);
const dark = (c, t) => mix(c, [0, 0, 0], t);

/** A stateless hash of integers to [0, 1): the same drawing every time. */
function h(a, b = 0, c = 0) {
  let x = Math.imul(a + 0x2f6e2b1, 0x9e3779b1) ^ Math.imul(b + 0x6c8e9cf5, 0x85ebca77) ^ Math.imul(c + 0x1b873593, 0xc2b2ae3d);
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

const grid = fn => Array.from({ length: SIZE }, (_, y) => Array.from({ length: SIZE }, (_, x) => fn(x, y)));
const kindOf = key => KINDS.find(k => k.key === key);

// ---- the ground -----------------------------------------------------------------------------------------

/** Lane: trodden dust, with the marks of many feet and a few small stones. */
function lane({ color: c, accent: a }) {
  return grid((x, y) => {
    if (h(x, y, 1) > 0.94) return a;
    if (h(x, y, 2) > 0.9) return dark(c, 0.2);
    const drift = h(Math.floor(x / 3), Math.floor(y / 2), 3);
    return scale(c, 0.93 + drift * 0.14);
  });
}

/** Cobble: round-edged stones in courses, each its own shade, dark mortar between. */
function cobble({ color: c, accent: a }) {
  return grid((x, y) => {
    const row = Math.floor(y / 4);
    const shift = (row % 2) * 3;
    const cx = Math.floor((x + shift) / 6);
    if (y % 4 === 3 || (x + shift) % 6 === 5) return a;
    return scale(c, 0.86 + h(cx, row, 4) * 0.3);
  });
}

/** Floor: pale flags with a thin seam and a worn middle. */
function floor({ color: c, accent: a }) {
  return grid((x, y) => {
    if (x === 0 || y === 0) return a;
    const worn = Math.abs(x - 8) + Math.abs(y - 8) < 5 ? 0.06 : 0;
    return scale(c, 0.97 + h(x, y, 5) * 0.06 + worn);
  });
}

/** Grass: short blades in rows, a few bright seed-heads. */
function grass({ color: c, accent: a }) {
  return grid((x, y) => {
    if (h(x, y, 6) > 0.95) return light(a, 0.3);
    if ((x * 3 + y * 5) % 7 === 0) return a;
    return scale(c, 0.88 + h(Math.floor(x / 2), y, 7) * 0.24);
  });
}

/** Plan: dark inlaid stone with a gold survey line: a cross and a small square, the sign of a plan laid in the ground. */
function plan({ color: c, accent: a }) {
  return grid((x, y) => {
    if (x === 7 || x === 8 || y === 7 || y === 8) return Math.abs(x - 7.5) + Math.abs(y - 7.5) < 3 ? light(a, 0.2) : a;
    const edge = x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1;
    if (edge) return dark(c, 0.35);
    return scale(c, 0.9 + h(x, y, 8) * 0.14);
  });
}

/** Wire: slate plating with an orange conduit running across it and rivets at the corners. */
function wire({ color: c, accent: a }) {
  return grid((x, y) => {
    if (y === 7 || y === 8) return y === 7 ? light(a, 0.25) : dark(a, 0.2);
    if ((x === 1 || x === 14) && (y === 1 || y === 14)) return light(c, 0.5);
    if (x === 0 || y === 0) return dark(c, 0.3);
    return scale(c, 0.92 + h(Math.floor(x / 4), Math.floor(y / 4), 9) * 0.16);
  });
}

/** Deck: planks laid across, with dark gaps and a nail at each end. */
function deck({ color: c, accent: a }) {
  return grid((x, y) => {
    if (y % 4 === 3) return a;
    if ((x === 1 || x === 14) && y % 4 === 1) return dark(a, 0.3);
    return scale(c, 0.9 + h(Math.floor(x / 8), Math.floor(y / 4), 10) * 0.2);
  });
}

/** Canal: still water with long pale ripples. */
function canal({ color: c, accent: a }) {
  return grid((x, y) => {
    const ripple = (y * 5 + Math.floor(h(Math.floor(y / 3), 0, 11) * 16)) % 16;
    if (y % 4 === 1 && x >= ripple % 8 && x < (ripple % 8) + 6) return mix(c, a, 0.65);
    return scale(c, 0.92 + h(x, y, 12) * 0.12);
  });
}

/** The beacon: a street lamp, a brass cage with a flame in it, on a stone footing, on trodden dust. */
function beacon({ color: c, accent: a }) {
  const ground = lane(kindOf('lane'));
  return grid((x, y) => {
    const dx = x - 7.5;
    if (y >= 13 && y <= 14 && Math.abs(dx) < 4.5) return y === 13 ? light(kindOf('cobble').color, 0.15) : dark(kindOf('cobble').color, 0.2);
    if (y >= 7 && y <= 12 && Math.abs(dx) < 0.9) return dark(kindOf('rail').color, 0.2);
    if (y >= 2 && y <= 6 && Math.abs(dx) < 3.5) {
      if (Math.abs(dx) > 2.5 || y === 2 || y === 6) return dark(a, 0.2);
      return y < 4 ? light(c, 0.55) : c;
    }
    return ground[y][x];
  });
}

// ---- walls: a top, and a face ------------------------------------------------------------------------------

/** The roof of a brick house, seen from above: tiles in overlapping rows. */
function brick({ color: c, accent: a }) {
  return grid((x, y) => {
    const row = Math.floor(y / 4);
    if (y % 4 === 3) return dark(c, 0.4);
    if ((x + row * 4) % 8 === 7) return dark(c, 0.25);
    return scale(c, 0.9 + h(Math.floor((x + row * 4) / 8), row, 13) * 0.2);
  });
}

/** The face of a brick house: courses of bricks, a pale lime seam, a darker sill at the foot. */
function brickFace({ color: c, accent: a }) {
  return grid((x, y) => {
    if (y >= 14) return dark(c, 0.45);
    if (y % 4 === 3) return mix(c, a, 0.6);
    const row = Math.floor(y / 4);
    if ((x + (row % 2) * 4) % 8 === 7) return mix(c, a, 0.6);
    return scale(c, 0.88 + h(Math.floor((x + (row % 2) * 4) / 8), row, 14) * 0.24);
  });
}

/** A rail: a top of two pale bars. */
function rail({ color: c, accent: a }) {
  return grid((x, y) => {
    if (y === 0 || y === SIZE - 1) return dark(c, 0.3);
    if (y >= 5 && y <= 10) return y === 5 || y === 10 ? a : light(c, 0.15);
    return scale(c, 0.9 + h(x, y, 15) * 0.1);
  });
}

/** The face of a rail: posts every four pixels and two bars between them. */
function railFace({ color: c, accent: a }) {
  return grid((x, y) => {
    if (x % 5 === 0) return a;
    if (y === 3 || y === 4 || y === 10 || y === 11) return light(c, 0.2);
    return scale(c, 0.55 + h(x, y, 16) * 0.12);
  });
}

/** The top of a mast: dark slate with a brass cap in the middle. */
function mast({ color: c, accent: a }) {
  return grid((x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d < 2.5) return a;
    if (d < 3.5) return dark(a, 0.5);
    return scale(c, 0.95 + h(x, y, 17) * 0.1);
  });
}

/**
 * The face of a mast: a tablet of dark slate with one to three brass pips in a row near the top. The masts stand two tiles tall and
 * the chase camera sees their faces over a low rail and above the figure it draws on the player, so the pips sit in the top third.
 */
const mastFace = pips => ({ color: c, accent: a }) => {
  const centers = pips === 1 ? [7.5] : pips === 2 ? [5, 10] : [3.5, 7.5, 11.5];
  return grid((x, y) => {
    if (x === 0 || x === SIZE - 1) return dark(c, 0.3);
    for (const cx of centers) if (Math.abs(x - cx) < 1.6 && Math.abs(y - 3) < 1.6) return Math.abs(x - cx) + Math.abs(y - 3) < 2.2 ? a : dark(a, 0.4);
    if (y === 7) return dark(c, 0.25);
    return scale(c, 0.9 + h(x, Math.floor(y / 2), 18) * 0.16);
  });
};

/** The top of a dial wall: plain plaster with a darker edge. */
function dial({ color: c }) {
  return grid((x, y) => {
    if (x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1) return scale(c, 0.78);
    return scale(c, 0.97 + h(x, y, 19) * 0.06);
  });
}

/**
 * The face of a dial wall: a round gauge with three bands (the low band red, the middle band green, the high band blue) and a dark needle
 * that points into one of them: `where` is -1 (low), 0 (middle) or 1 (high). A reading in the middle band is the one that is just right.
 */
const dialFace = where => ({ color: c }) => {
  const bands = [[0.8, 0.3, 0.26], [0.3, 0.6, 0.38], [0.28, 0.4, 0.74]];
  const theta = where * 0.95; // from straight up, toward the low (left) or high (right) side
  const dir = [Math.sin(theta), -Math.cos(theta)];
  const ink = [0.12, 0.1, 0.14];
  return grid((x, y) => {
    const dx = x - 7.5;
    const dy = y - 11;
    const r = Math.hypot(dx, dy);
    const along = dx * dir[0] + dy * dir[1];
    const across = Math.abs(dx * dir[1] - dy * dir[0]);
    if (r < 1.7) return ink;
    if (along > 0 && along < 8 && across < 0.75) return ink;
    if (dy < 0.5 && r >= 6 && r < 8.5) {
      const phi = Math.atan2(dx, -dy); // from straight up: left is negative
      return bands[phi < -Math.PI / 6 ? 0 : phi > Math.PI / 6 ? 2 : 1];
    }
    if (dy < 0.5 && r >= 8.5 && r < 9.6) return dark(c, 0.55);
    if (y === 0 || x === 0 || x === SIZE - 1) return scale(c, 0.8);
    return scale(c, 0.93 + h(x, y, 20) * 0.1);
  });
};

// ---- figures ----------------------------------------------------------------------------------------------------

/** Turn rows of letters into pixels: a palette maps a letter to a color, anything else is see-through. */
const letters = (rows, palette) => grid((x, y) => {
  const ch = (rows[y] ?? '')[x];
  return ch !== undefined && ch in palette ? palette[ch] : null;
});

const pad = (rows, left = 2, top = 16 - rows.length) => [...Array.from({ length: top }, () => ''), ...rows.map(r => ' '.repeat(left) + r)];

const OUT = [0.1, 0.09, 0.14];
const SKIN = [0.86, 0.68, 0.54];
const BOOT = [0.2, 0.15, 0.12];
const GLOW = [1, 0.88, 0.45];

/** A person from the front, behind and the side. `legs` is three rows, so a walk can alternate them. `lamp` puts a small lit lantern in one hand. */
function person(side, { coat, hood, trim }, legs, lamp = false) {
  const palette = { o: OUT, s: SKIN, c: coat, h: hood, t: trim, b: BOOT, l: GLOW };
  const south = ['...hhhhhh...', '..hhhhhhhh..', '..hssssssh..', '..hsosossh..', '...ssssss...', '.cccttttccc.', 'cccccttccccc', `${lamp ? 'l' : 's'}ccccttccccs`, 'sccccccccccs', '.cccccccccc.'];
  const north = ['...hhhhhh...', '..hhhhhhhh..', '..hhhhhhhh..', '..hhhhhhhh..', '...hhhhhh...', '.cccccccccc.', 'cccccttccccc', 'sccccttccccs', 'sccccccccccs', '.cccccccccc.'];
  const east = ['...hhhhh....', '..hhhhhhh...', '..hhhhssss..', '..hhhssosss.', '...hhssssss.', '...cccttcc..', '..ccccttccc.', `..ccccttcc${lamp ? 'l' : 's'}.`, '..cccccccc..', '...cccccc...'];
  const body = { south, north, east }[side];
  return letters(pad([...body, ...legs], 2), palette);
}

const LEGS = [['..cc....cc..', '..cc....cc..', '.bbb....bbb.'], ['..cc....cc..', '...cc..cc...', '..bbb..bbb..']];
const EAST_LEGS = [['....cccc....', '....cccc....', '...bbbbb....'], ['....cc.cc...', '...cc...cc..', '..bbb...bbb.']];

const WALKER = { coat: [0.2, 0.26, 0.5], hood: [0.14, 0.18, 0.36], trim: [0.94, 0.78, 0.36] };
const NEIGHBOR = { coat: [0.6, 0.38, 0.3], hood: [0.78, 0.7, 0.58], trim: [0.92, 0.9, 0.74] };
const BROKER = { coat: [0.86, 0.66, 0.2], hood: [0.5, 0.18, 0.34], trim: [0.98, 0.92, 0.7] };

const BOARD = ['..oooooooooooo..', '..obbbbbbbbbbo..', '..obttttttttbo..', '..obbbbbbbbbbo..', '..obttttttbbbo..', '..obbbbbbbbbbo..', '..oooooooooooo..', '......obbo......', '......obbo......', '......obbo......', '......obbo......', '.....oooooo.....'];
const LEVER = ['.......rr.......', '.......rr.......', '.......ss.......', '.......ss.......', '.......ss.......', '.......ss.......', '....oooooooo....', '...oxxxxxxxxo...', '...oxddddddxo...', '...oxxxxxxxxo...', '....oooooooo....'];
const PLATE = ['................', '................', '................', '....oooooooo....', '...oxxxxxxxxo...', '..oxxddddddxxo..', '..oxxdxxxxdxxo..', '..oxxddddddxxo..', '...oxxxxxxxxo...', '....oooooooo....'];
const GATE = ['oo............oo', 'obo..........obo', 'obbbbbbbbbbbbbbo', 'obBBBBBBBBBBBBbo', 'obbbbbbbbbbbbbbo', 'obBBBBBBBBBBBBbo', 'obo..........obo', 'obo..........obo', 'obo..........obo', 'oooo........oooo'];
const DOOR = ['..oooooooooooo..', '.obbbbbbbbbbbbo.', '.obBBBBBBBBBBbo.', '.obBbbbbbbbbBbo.', '.obBbbbbbbbbBbo.', '.obBbbbbbbbbBbo.', '.obBbbbbbbbkBbo.', '.obBbbbbbbbbBbo.', '.obBbbbbbbbbBbo.', '.obBBBBBBBBBBbo.', '.obbbbbbbbbbbbo.', '.oooooooooooooo.'];
const SCRAP = ['................', '................', '................', '....ooooooo.....', '...opppppppo....', '...opllllllo....', '...opppppppo....', '...oplllllpo....', '...opppppppo....', '....ooooooo.....'];
const DESK = ['................', '................', '.ooooooooooooooo', 'oxxxxxxxxxxxxxxo', 'oxddddddddddddxo', 'oxxxxxxxxxxxxxxo', 'obo..........obo', 'obo..........obo', 'obo..........obo', 'ooo..........ooo'];

const BOARD_PAL = { o: OUT, b: [0.46, 0.36, 0.28], t: [0.92, 0.9, 0.78] };
const LEVER_PAL = { o: OUT, r: [0.9, 0.4, 0.3], s: [0.7, 0.72, 0.76], x: [0.5, 0.52, 0.58], d: [0.34, 0.36, 0.42] };
const PLATE_PAL = { o: OUT, x: [0.66, 0.66, 0.62], d: [0.44, 0.46, 0.5] };
const GATE_PAL = { o: OUT, b: [0.46, 0.4, 0.32], B: [0.62, 0.54, 0.4] };
const DOOR_PAL = { o: OUT, b: [0.52, 0.38, 0.24], B: [0.66, 0.5, 0.3], k: [0.96, 0.8, 0.36] };
const SCRAP_PAL = { o: OUT, p: [0.94, 0.9, 0.78], l: [0.5, 0.46, 0.42] };
const DESK_PAL = { o: OUT, x: [0.64, 0.5, 0.34], d: [0.46, 0.34, 0.22], b: [0.5, 0.38, 0.26] };

const FIGURE_CELLS = [
  ['walker-south-0', () => person('south', WALKER, LEGS[0], true)],
  ['walker-south-1', () => person('south', WALKER, LEGS[1], true)],
  ['walker-north-0', () => person('north', WALKER, LEGS[0])],
  ['walker-north-1', () => person('north', WALKER, LEGS[1])],
  ['walker-east-0', () => person('east', WALKER, EAST_LEGS[0], true)],
  ['walker-east-1', () => person('east', WALKER, EAST_LEGS[1], true)],
  ['neighbor-south', () => person('south', NEIGHBOR, LEGS[0])],
  ['neighbor-north', () => person('north', NEIGHBOR, LEGS[0])],
  ['neighbor-east', () => person('east', NEIGHBOR, EAST_LEGS[0])],
  ['broker-south', () => person('south', BROKER, LEGS[0])],
  ['broker-north', () => person('north', BROKER, LEGS[0])],
  ['broker-east', () => person('east', BROKER, EAST_LEGS[0])],
  ['board', () => letters(pad(BOARD, 0), BOARD_PAL)],
  ['lever', () => letters(pad(LEVER, 0), LEVER_PAL)],
  ['plate', () => letters(pad(PLATE, 0), PLATE_PAL)],
  ['gate', () => letters(pad(GATE, 0), GATE_PAL)],
  ['door', () => letters(pad(DOOR, 0), DOOR_PAL)],
  ['scrap', () => letters(pad(SCRAP, 0), SCRAP_PAL)],
  ['desk', () => letters(pad(DESK, 0), DESK_PAL)],
];

// ---- the atlas ---------------------------------------------------------------------------------------------

/** The cells, in atlas order: [name, drawing function, the kind it takes its colors from]. */
const CELLS = [
  ['lane', lane, 'lane'], ['cobble', cobble, 'cobble'], ['floor', floor, 'floor'], ['grass', grass, 'grass'], ['plan', plan, 'plan'], ['wire', wire, 'wire'],
  ['deck', deck, 'deck'], ['canal', canal, 'canal'], ['beacon', beacon, 'beacon'],
  ['brick', brick, 'brick'], ['brick-face', brickFace, 'brick'], ['rail', rail, 'rail'], ['rail-face', railFace, 'rail'],
  ['mast', mast, 'mast-i'], ['mast-i-face', mastFace(1), 'mast-i'], ['mast-ii-face', mastFace(2), 'mast-ii'], ['mast-iii-face', mastFace(3), 'mast-iii'],
  ['dial', dial, 'dial-low'], ['dial-low-face', dialFace(-1), 'dial-low'], ['dial-mid-face', dialFace(0), 'dial-mid'], ['dial-high-face', dialFace(1), 'dial-high'],
];

/** Which cells draw each kind: its top, and its face when it stands up. */
const KIND_CELLS = {
  lane: ['lane'], cobble: ['cobble'], floor: ['floor'], grass: ['grass'], plan: ['plan'], wire: ['wire'], deck: ['deck'], canal: ['canal'], beacon: ['beacon'],
  brick: ['brick', 'brick-face'], rail: ['rail', 'rail-face'],
  'mast-i': ['mast', 'mast-i-face'], 'mast-ii': ['mast', 'mast-ii-face'], 'mast-iii': ['mast', 'mast-iii-face'],
  'dial-low': ['dial', 'dial-low-face'], 'dial-mid': ['dial', 'dial-mid-face'], 'dial-high': ['dial', 'dial-high-face'],
};

/** The figures the atlas holds: `[id, [south cells], [north cells], [east cells]]`, each with its west side mirrored from the east. */
const SPRITES = [
  ['walker', ['walker-south-0', 'walker-south-1'], ['walker-north-0', 'walker-north-1'], ['walker-east-0', 'walker-east-1']],
  ['neighbor', ['neighbor-south'], ['neighbor-north'], ['neighbor-east']],
  ['broker', ['broker-south'], ['broker-north'], ['broker-east']],
  ...['board', 'lever', 'plate', 'gate', 'door', 'scrap', 'desk'].map(id => [id, [id], [id], [id]]),
];

/** The atlas: its pixels, and the `atlas` block the tileset in project.json carries. */
export function drawAtlas(kinds = KINDS) {
  const byKey = Object.fromEntries(kinds.map(k => [k.key, k]));
  const rows = Math.ceil((CELLS.length + FIGURE_CELLS.length) / COLS);
  const width = COLS * SIZE;
  const height = rows * SIZE;
  const data = new Uint8ClampedArray(width * height * 4);
  const cells = [];
  const place = (name, index, px) => {
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    cells.push({ name, col, row });
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (px[y][x] === null) continue;
        const i = ((row * SIZE + y) * width + col * SIZE + x) * 4;
        for (let k = 0; k < 3; k++) data[i + k] = Math.round(Math.min(1, Math.max(0, px[y][x][k])) * 255);
        data[i + 3] = 255;
      }
    }
  };
  CELLS.forEach(([name, draw, kind], i) => place(name, i, draw(byKey[kind])));
  FIGURE_CELLS.forEach(([name, make], i) => place(name, CELLS.length + i, make()));
  const spec = {
    file: FILE,
    size: SIZE,
    cells,
    kinds: kinds.map(k => {
      const [cell, face] = KIND_CELLS[k.key];
      return { key: k.key, cell, ...(face ? { face } : {}) };
    }),
    sprites: SPRITES.map(([id, south, north, east]) => ({ id, south, north, east, mirrorWest: true })),
  };
  return { image: { width, height, data }, spec };
}

/** The PNG bytes of the drawing. */
export const drawnPng = () => encodePng(drawAtlas().image);

if (isMain(import.meta.url)) {
  requireNode();
  const png = drawnPng();
  const file = join(GAME, 'art', FILE);
  if (process.argv.includes('--check')) {
    if (!existsSync(file) || !readFileSync(file).equals(png)) {
      console.log(`FAIL games/goldilocks/art/${FILE} differs from a fresh drawing; run node games/goldilocks/build/draw-tiles.mjs`);
      process.exit(1);
    }
    console.log('ok the tileset matches its drawing');
  } else {
    mkdirSync(join(GAME, 'art'), { recursive: true });
    writeFileSync(file, png);
    const { image } = drawAtlas();
    console.log(`wrote games/goldilocks/art/${FILE} (${image.width}x${image.height})`);
  }
}
