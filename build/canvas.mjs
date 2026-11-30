// A painted map: a grid of cells, each holding a ground kind and maybe an object (a wall, the beacon), plus the layers a map file
// carries. Nothing is random: the few scatters come from `hash`. Every map of Goldilocks is painted on one of these.

import { encodeMap } from '../../../src/content/map.ts';
import { hash } from '../../../src/core/rng.ts';
import { KIND } from './tileset.mjs';

export const NONE = 255;
export { hash };

export const say = (pages, speaker) => ({ do: 'say', pages, ...(speaker ? { speaker } : {}) });
export const sign = (id, [x, y], text, facing = 'south') => ({ id, kind: 'sign', sprite: 'board', x, y, facing, interact: { text } });
export const person = (id, sprite, [x, y], facing, script) => ({ id, kind: 'person', sprite, x, y, facing, script });
export const flag = (id, value) => (value === undefined ? { flag: id } : { flag: id, value });
export const cmp = (id, op, value) => ({ flag: id, op, value });
export const has = (item, n = 1) => cmp(`item:${item}`, '>=', n);

export class Canvas {
  constructor(name, width, height, regions) {
    Object.assign(this, { name, width, height, regions });
    const n = width * height;
    this.ground = new Uint8Array(n);
    this.objects = new Uint8Array(n).fill(NONE);
    this.collision = new Uint8Array(n);
    this.regionIds = new Uint8Array(n);
    this.encounters = new Uint8Array(n);
    this.wallHeights = new Uint8Array(n);
    this.groundLevels = new Uint8Array(n);
    this.entities = [];
    this.warps = [];
  }

  at(x, y) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) throw new Error(`${this.name}: (${x}, ${y}) is outside the map`);
    return y * this.width + x;
  }

  rect(x0, y0, x1, y1, kind) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.ground[this.at(x, y)] = KIND[kind]; }
  /** The region id of every cell of a rectangle. */
  region(x0, y0, x1, y1, id) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.regionIds[this.at(x, y)] = id; }
  wall(x, y, kind, quarters) {
    this.objects[this.at(x, y)] = KIND[kind];
    if (quarters !== undefined) this.wallHeights[this.at(x, y)] = quarters;
  }
  walls(x0, y0, x1, y1, kind, quarters) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.wall(x, y, kind, quarters); }
  clear(x, y) { this.objects[this.at(x, y)] = NONE; }
  /** An outline of walls round a rectangle. */
  outline(x0, y0, x1, y1, kind) {
    this.walls(x0, y0, x1, y0, kind);
    this.walls(x0, y1, x1, y1, kind);
    this.walls(x0, y0, x0, y1, kind);
    this.walls(x1, y0, x1, y1, kind);
  }
  /** A gap in a wall, floored with `ground`, where a gate, a door or a warp stands. */
  opening(x, y, ground = 'cobble') {
    this.clear(x, y);
    this.ground[this.at(x, y)] = KIND[ground];
  }
  level(x0, y0, x1, y1, n) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.groundLevels[this.at(x, y)] = n; }
  border() { this.outline(0, 0, this.width - 1, this.height - 1, 'brick'); }

  /** Grass tufts on `lane` at a density from 0 to 1, where `ok(x, y)` allows. */
  tufts(density, seed, ok = () => true) {
    for (let y = 1; y < this.height - 1; y++) for (let x = 1; x < this.width - 1; x++) {
      const i = this.at(x, y);
      if (this.objects[i] === NONE && this.ground[i] === KIND.lane && hash(x, y, seed) < density && ok(x, y)) this.ground[i] = KIND.grass;
    }
  }

  entity(def) {
    if (this.entities.some(e => e.id === def.id)) throw new Error(`${this.name}: two entities are called '${def.id}'`);
    this.entities.push(def);
    return def;
  }

  warp(x, y, to) { this.warps.push({ x, y, to }); }

  file() {
    const levels = this.groundLevels.some(v => v !== 0) ? this.groundLevels : undefined;
    return encodeMap({
      name: this.name, width: this.width, height: this.height, tileset: 'goldilocks', regions: this.regions,
      ground: this.ground, objects: this.objects, collision: this.collision, regionIds: this.regionIds, encounters: this.encounters,
      entities: this.entities, warps: this.warps, wallHeights: this.wallHeights, ...(levels ? { groundLevels: levels } : {}),
    });
  }
}
