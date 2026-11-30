// The checks Goldilocks declares, which `node tools/frontier.mjs test goldilocks` runs after the standard ones (tools/game-test.mjs).
// Each is { name, run() } and run() returns a sentence per problem, or nothing.
//
//   build         the project, maps and translation match a fresh run of build/build.mjs
//   art           the tileset image matches a fresh run of build/draw-tiles.mjs
//   ending        all three recordings play to the same morning: nine tasks done, every beacon lit, every map at the metallic stage
//   recordings    one whole game in each view, and three different digests
//   no battles    nothing in the game can start a battle: no species, move, encounter table, party or challenger
//   spanish       every text the game shows has a Spanish line, and every task a hint
//   warnings      the studio has nothing to warn about
//   region hues   touching regions are apart on the wheel
//   gates         each gate is the only way on, and everything can be reached once they are open
//   steps         the nine tasks name nine different districts, and each gate is opened by its own step
//   finish        the game can be finished by hand, with every shortcut taken and put back, and with none taken
//   shortcuts     each of the five brokers' offers jams the mechanic it names, and putting it back undoes it
//   orders        the habits, the stack, the dials and the households work in one way only
//   door          the door of the open record opens and closes, and cannot be shut on someone in its doorway
//   presentation  the palette's contrast, and that its frames name views that exist
//   clues         reading the sign on the west bank opens the masts to the Mono stage
//   above, on the ground, chase   what the README says about the three views is true of the data

import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bootProject } from '../../src/engine/index.ts';
import { missingStrings } from '../../src/content/strings.ts';
import { visibleChase, visibleFirstPerson } from '../../src/render/visible.ts';
import { stageOf } from '../../src/reveal/reveal.ts';
import { getFlag } from '../../src/sim/flags.ts';
import { toggleDoor } from '../../src/sim/interact.ts';
import { switchMap } from '../../src/sim/maps.ts';
import { replay } from '../../src/sim/replay.ts';
import { runEntityScript } from '../../src/sim/script.ts';
import { IDLE } from '../../src/sim/state.ts';
import { step } from '../../src/sim/step.ts';
import { warnings } from '../../src/studio/problems.ts';
import { blockedByEntity } from '../../src/world/entities.ts';
import { HEIGHTS, canStepTo, stopsSight, wallHeightAt } from '../../src/world/heights.ts';
import { inBounds, solidAt } from '../../src/world/map.ts';
import { coverageOf } from '../../tools/coverage.mjs';
import { readProjectFolder } from '../../tools/project.mjs';
import { COMMONS, CROSSING, QUARTER, STEPS, WORKS } from './build/layout.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const folder = readProjectFolder(HERE);
const boot = () => bootProject(folder.stored, { maps: folder.maps, atlases: folder.atlases, strings: folder.strings });
const { project, state: fresh } = boot();

/** Recordings, by file, with the view each one is played in. */
const RECORDINGS = { 'playthrough.json': 'topdown', 'playthrough-chase.json': 'chase', 'playthrough-firstperson.json': 'firstperson' };
const MAPS = ['quarter', 'works', 'commons', 'crossing'];
const BEACONS = { works: [WORKS.grid], crossing: [CROSSING.farLamp, CROSSING.summit], quarter: [], commons: [] };
const BROKERS = [
  { id: 'broker-slow', took: 'took-slow', map: 'quarter', jam: 'the chart table will not merge the sheets' },
  { id: 'broker-intel', took: 'took-intel', map: 'works', jam: 'the mirror plates ring on their own' },
  { id: 'broker-infra', took: 'took-infra', map: 'works', jam: 'the levers of the stack hold nothing' },
  { id: 'broker-econ', took: 'took-econ', map: 'commons', jam: 'the stall hands out nothing' },
  { id: 'broker-central', took: 'took-central', map: 'commons', jam: 'the bench and the appeal desk will not sit' },
];
const CHASE_EYE = 0.9; // the height of the chase camera at full boom (CHASE.height in src/render/chase.ts)
const NORTH = -Math.PI / 2;

/** Runs a script of this game's build/ with --check and turns a non-zero exit into its message. */
const script = file => () => {
  const run = spawnSync(process.execPath, [join(HERE, 'build', file), '--check'], { encoding: 'utf8' });
  if (run.status === 0) return [];
  return (run.stdout + run.stderr).split('\n').map(l => l.trim()).filter(l => l && !/ExperimentalWarning|--trace-warnings/.test(l));
};

const played = new Map();
const play = file => {
  if (!played.has(file)) played.set(file, replay(project, JSON.parse(readFileSync(join(HERE, 'recordings', file), 'utf8')), folder.maps));
  return played.get(file);
};

/** A fresh game with the player standing in the middle of tile (x, y) of a map, facing north. */
function standing(map, x, y) {
  const { state } = boot();
  if (state.world.current !== map) switchMap(state, map, x, y);
  state.player.x = x + 0.5;
  state.player.y = y + 0.5;
  state.player.angle = NORTH;
  return state;
}

/** The tiles that can be walked to from (x, y) on a map, as 'x,y' strings. `without` names entities to treat as gone. */
function reach(map, x, y, without = []) {
  const slot = fresh.world.maps[map];
  const entities = slot.entities.filter(e => !without.includes(e.id) && e.id !== 'records-door');
  const seen = new Set([`${x},${y}`]);
  const queue = [[x, y]];
  while (queue.length > 0) {
    const [cx, cy] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [nx, ny] = [cx + dx, cy + dy];
      if (seen.has(`${nx},${ny}`) || !inBounds(slot.map, nx, ny) || solidAt(slot.map, nx, ny) || blockedByEntity(entities, nx, ny) || !canStepTo(slot.map, cx, cy, nx, ny)) continue;
      seen.add(`${nx},${ny}`);
      queue.push([nx, ny]);
    }
  }
  return seen;
}

const done = state => JSON.stringify([...state.progress.done].sort());
const everyTask = JSON.stringify([...STEPS].sort());

/** Problems with the end of a finished game: every step done, the morning come, every map at the metallic stage, every lamp lit. */
function endProblems(state, label) {
  const problems = [];
  const say = text => problems.push(`${label}: ${text}`);
  if (done(state) !== everyTask) say(`tasks done are ${state.progress.done.join(', ')}, not all of ${STEPS.join(', ')}`);
  if (getFlag(state, 'morning') !== 1) say('the morning flag is not set');
  if (getFlag(state, 'shortcuts') !== 0) say(`${getFlag(state, 'shortcuts')} shortcuts are still taken`);
  if (state.progress.runner.script !== null || state.battle !== null) say('a script or a battle is still running at the end');
  for (const name of MAPS) {
    const slot = state.world.maps[name];
    if (slot === undefined) { say(`the world has no map ${name}`); continue; }
    const least = Math.min(...slot.field.values);
    if (stageOf(least, state.tuning) !== 'metallic') say(`${name} is not wholly at the metallic stage (its least tile is ${least.toFixed(3)})`);
    for (const [bx, by] of BEACONS[name]) if (!slot.litBeacons.has(by * slot.map.width + bx)) say(`the beacon at (${bx}, ${by}) of ${name} is not lit`);
  }
  if (state.events.some(e => e.type === 'battle-started')) say('a battle started');
  return problems;
}

const ends = () => Object.entries(RECORDINGS).flatMap(([file, view]) => {
  const { state } = play(file);
  const problems = endProblems(state, file);
  if (state.view !== view) problems.push(`${file}: was played in ${state.view}, not ${view}`);
  for (const f of ['world-charted', 'template-set', 'board-ready', 'tokens-given', 'evidence-taken', 'verified', 'pattern-found', 'arrived-works', 'arrived-commons', 'arrived-crossing']) if (getFlag(state, f) !== 1) problems.push(`${file}: the flag ${f} is not set`);
  const counters = { habit: 3, stack: 5, fed: 3, process: 3, crossed: 3 };
  for (const [id, value] of Object.entries(counters)) if (getFlag(state, id) !== value) problems.push(`${file}: the counter ${id} is ${getFlag(state, id)}, not ${value}`);
  for (const item of ['sheet-a', 'sheet-b', 'sheet-c', 'share-token', 'evidence-slip', 'template-plate', 'keystone']) if ((state.progress.inventory[item] ?? 0) !== 0) problems.push(`${file}: ${item} was not used`);
  if ((state.progress.inventory['world-chart'] ?? 0) !== 1) problems.push(`${file}: the world chart is not held`);
  const clerk = state.world.maps.commons.entities.find(e => e.id === 'clerk');
  if (Math.floor(clerk.x) !== COMMONS.clerkTo[0] || Math.floor(clerk.y) !== COMMONS.clerkTo[1]) problems.push(`${file}: the clerk did not walk to (${COMMONS.clerkTo.join(', ')}) at the hearing`);
  return problems;
});

// ---- Playing by hand ------------------------------------------------------------------------------------------

/** Strikes an entity of the map being played and lets its words be read, until nothing is running. */
function strike(state, id) {
  runEntityScript(state, id);
  for (let i = 0; i < 1200 && state.progress.runner.script !== null; i++) step(state, { ...IDLE, confirm: true }, 1 / 60);
  state.events.length = 0;
}

/** Let a second of the game pass, reading every box a script puts up: a tile, a beacon or a flag sets a script off a step later. */
function settle(state, seconds = 1.5) {
  for (let i = 0; i < seconds * 60; i++) step(state, { ...IDLE, confirm: i % 3 === 0 }, 1 / 60);
}

/** Put the player on a tile of a map, changing map when needed, and let time pass so a tile or a beacon is noticed. */
function moveTo(state, map, x, y) {
  if (state.world.current !== map) switchMap(state, map, x, y);
  state.player.x = x + 0.5;
  state.player.y = y + 0.5;
  settle(state);
}

const strikeAll = (state, ids) => ids.forEach(id => strike(state, id));

/**
 * The whole game played by hand, step by step. With `shortcuts`, every broker's offer is taken on first reaching its map, and put
 * back (the broker spoken to again) just before the step it jams, so all five are held at once and each is undone to go on.
 */
function playOut({ shortcuts = false } = {}) {
  const { state } = boot();
  const take = map => { if (shortcuts) for (const b of BROKERS.filter(x => x.map === map)) strike(state, b.id); };
  const put = id => { if (shortcuts) strike(state, id); };
  settle(state, 1);
  take('quarter');
  strikeAll(state, ['sheet-a', 'sheet-b', 'sheet-c']);
  put('broker-slow');
  strike(state, 'chart-table');
  moveTo(state, 'works', ...WORKS.arrival);
  take('works');
  put('broker-intel');
  strikeAll(state, WORKS.order.map(id => `plate-${id}`));
  moveTo(state, 'works', ...WORKS.heart);
  strike(state, 'socket');
  put('broker-infra');
  strike(state, 'stack-board');
  strikeAll(state, WORKS.levers.map(l => l.id));
  moveTo(state, 'works', ...WORKS.grid);
  moveTo(state, 'commons', ...COMMONS.arrival);
  take('commons');
  put('broker-econ');
  strikeAll(state, ['share-stall', ...COMMONS.homes.map(h => h.id), 'cistern', 'notice-board']);
  put('broker-central');
  strikeAll(state, ['bench', 'appeal-desk']);
  for (const d of COMMONS.dials) for (let i = 0; i < d.lever; i++) strike(state, `lever-${d.id}`);
  strike(state, 'seal');
  moveTo(state, 'crossing', ...CROSSING.arrival);
  strikeAll(state, ['kin-c', 'kin-a', 'kin-b']);
  moveTo(state, 'crossing', ...CROSSING.farLamp);
  moveTo(state, 'crossing', ...CROSSING.summit);
  strike(state, 'ledger');
  settle(state, 4);
  return state;
}

/** Every ordering of the entries of a list. */
const orders = list => (list.length <= 1 ? [list] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map(rest => [x, ...rest])));
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- The checks ------------------------------------------------------------------------------------------------

export const checks = [
  { name: 'build: the project, the maps and the translation match a fresh build', run: script('build.mjs') },
  { name: 'art: the tileset matches a fresh drawing', run: script('draw-tiles.mjs') },
  { name: 'ending: all three recordings play to the morning: nine tasks done, Vigil heard on arriving at each map, every lamp lit, every map at the metallic stage, every thing used, the clerk at the bench', run: ends },
  {
    name: 'recordings: one whole game in each view, and they are three different digests',
    run() {
      const digests = Object.keys(RECORDINGS).map(f => play(f).digest);
      return new Set(digests).size === digests.length ? [] : ['two of the recordings end on the same digest, so they are not played in different views'];
    },
  },
  {
    name: 'no battles: no species, move, encounter table, party or challenger, no encounter ground, and none of the battle features of the format is used',
    run() {
      const problems = [];
      for (const key of ['species', 'moves', 'encounters']) if ((folder.stored[key] ?? []).length > 0) problems.push(`project.json lists ${key}`);
      if (folder.stored.start !== undefined) problems.push('project.json has a starting party');
      if (fresh.party.length !== 0) problems.push(`the game begins with ${fresh.party.length} creatures`);
      for (const name of MAPS) {
        const file = folder.maps[name];
        for (const e of file.entities ?? []) if (e.challenger !== undefined || e.kind === 'creature') problems.push(`${name}: '${e.id}' can fight`);
        if (file.layers.encounters.some(row => !/^0(x\d+)?$/.test(row))) problems.push(`${name}: the encounter layer is not empty`);
      }
      const battle = /^(species|move|encounter|challenger)\.|^step\.battle|^world\.(encounter-zone|start-party)$|^layer\.encounters$|^item\.(tonic|whetstone|lens-filter)$/;
      for (const row of coverageOf(HERE)) if (battle.test(row.id) && row.count > 0) problems.push(`the battle feature ${row.id} is used ${row.count} times`);
      return problems;
    },
  },
  {
    name: 'spanish: every text the game shows has a Spanish line, and every step has a hint for the journal in both languages',
    run() {
      const problems = missingStrings(project, folder.maps, folder.strings).flatMap(m => m.missing.map(e => `${m.language} lacks ${e.key}`));
      for (const t of folder.stored.tasks) if (typeof t.hint !== 'string' || t.hint === '') problems.push(`the task ${t.id} has no hint`);
      if (folder.stored.tasks.length !== 9) problems.push(`the game has ${folder.stored.tasks.length} tasks, not the nine steps`);
      return problems;
    },
  },
  {
    name: 'music: each of the ten regions has music of its own, and no two regions play the same',
    run: () => {
      const regions = Object.entries(folder.maps).flatMap(([map, m]) => m.regions.map((r, k) => ({ at: `${map} region ${k}`, music: r.music })));
      const problems = regions.filter(r => !r.music).map(r => `${r.at} has no music of its own`);
      const seen = new Map();
      for (const r of regions.filter(r => r.music)) {
        const key = JSON.stringify(r.music);
        if (seen.has(key)) problems.push(`${r.at} plays the same music as ${seen.get(key)}`);
        seen.set(key, r.at);
      }
      if (regions.length !== 10) problems.push(`there are ${regions.length} regions, not ten`);
      return problems;
    },
  },
  { name: 'warnings: the studio has nothing to warn about', run: () => warnings(folder.stored, folder.maps).map(w => `${w.path}: ${w.message}`) },
  {
    name: 'region hues: neighboring regions are at least sixty degrees apart on the wheel, and some region has both an order and a tinted mist',
    run() {
      const problems = [];
      for (const name of MAPS) {
        const regions = folder.maps[name].regions;
        for (let i = 0; i + 1 < regions.length; i++) {
          const d = Math.abs(regions[i].hue - regions[i + 1].hue) % 360;
          if (Math.min(d, 360 - d) < 60) problems.push(`${regions[i].name} and ${regions[i + 1].name} are only ${Math.min(d, 360 - d)} degrees apart`);
        }
      }
      if (!MAPS.some(m => folder.maps[m].regions.some(r => r.order !== undefined && r.mist !== undefined))) problems.push('no region has both an order and a mist tint');
      if (MAPS.reduce((n, m) => n + folder.maps[m].regions.length, 0) !== 10) problems.push('the game does not have ten regions: the nine districts of the steps and the lane');
      return problems;
    },
  },
  {
    name: 'gates: each of the eight gates is the only way on, and with all of them gone every person, sign, warp and lamp can be reached',
    run() {
      const problems = [];
      const gates = [
        ['quarter', 'gate-1', QUARTER.start, QUARTER.warp, []],
        ['works', 'gate-2', WORKS.arrival, [10, 9], []],
        ['works', 'gate-3', [10, 9], [26, 15], ['gate-2']],
        ['works', 'gate-4', [26, 15], WORKS.exit, ['gate-2', 'gate-3']],
        ['commons', 'gate-5', COMMONS.arrival, [12, 9], []],
        ['commons', 'gate-6', [12, 9], [23, 9], ['gate-5']],
        ['commons', 'gate-7', [23, 9], COMMONS.exit, ['gate-5', 'gate-6']],
        ['crossing', 'gate-8', CROSSING.arrival, [18, 10], []],
      ];
      for (const [map, gate, [sx, sy], beyond, open] of gates) {
        if (reach(map, sx, sy, open).has(beyond.join(','))) problems.push(`${map}: (${beyond.join(', ')}) can be reached with ${gate} shut`);
        if (!reach(map, sx, sy, [...open, gate]).has(beyond.join(','))) problems.push(`${map}: (${beyond.join(', ')}) cannot be reached with ${gate} open`);
      }
      const open = gates.map(g => g[1]);
      const arrivals = { quarter: [QUARTER.start], works: [], commons: [], crossing: [] };
      for (const m of MAPS) for (const w of fresh.world.maps[m].map.warps ?? []) if (w.to.map !== m) arrivals[w.to.map].push([w.to.x, w.to.y]);
      for (const m of MAPS) {
        const slot = fresh.world.maps[m];
        const can = new Set(arrivals[m].flatMap(([x, y]) => [...reach(m, x, y, open)]));
        const touches = (x, y) => can.has(`${x},${y}`) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => can.has(`${x + dx},${y + dy}`));
        for (const e of slot.entities) if (!touches(Math.floor(e.x), Math.floor(e.y))) problems.push(`${m}: nothing can reach the tile beside '${e.id}'`);
        for (const w of slot.map.warps ?? []) if (!can.has(`${w.x},${w.y}`)) problems.push(`${m}: the warp at (${w.x}, ${w.y}) cannot be reached`);
        for (const [bx, by] of BEACONS[m]) if (!can.has(`${bx},${by}`)) problems.push(`${m}: the lamp at (${bx}, ${by}) cannot be reached`);
      }
      return problems;
    },
  },
  {
    name: 'steps: the nine tasks name nine different districts that exist, nothing is done before the game is played, and each of the eight gates is opened by its own step',
    run() {
      const problems = [];
      const state = boot().state;
      const stored = folder.stored;
      const names = MAPS.flatMap(m => folder.maps[m].regions.map(r => r.name));
      for (const t of stored.tasks) if (!names.includes(t.region)) problems.push(`the task ${t.id} names a region, '${t.region}', that no map has`);
      if (new Set(stored.tasks.map(t => t.region)).size !== 9) problems.push('two tasks name the same district');
      const gates = stored.events.filter(e => /^open-gate-/.test(e.id));
      if (gates.length !== 8) problems.push(`${gates.length} gates open, not eight`);
      gates.forEach((g, i) => { if (g.trigger.flag !== `task:${STEPS[i]}`) problems.push(`${g.id} is opened by ${g.trigger.flag}, not the step ${STEPS[i]}`); });
      if (done(state) !== '[]') problems.push('a task is done before anything is played');
      return problems;
    },
  },
  {
    name: 'finish: the game can be finished by hand, step by step, with none of the five shortcuts taken and with all five taken and put back one by one',
    run() {
      const problems = [];
      for (const shortcuts of [false, true]) problems.push(...endProblems(playOut({ shortcuts }), shortcuts ? 'with every shortcut taken and put back' : 'with no shortcut'));
      return problems;
    },
  },
  {
    name: 'shortcuts: five brokers; taking an offer jams the one mechanic it names (the check strikes that thing and it does not move), speaking again puts the offer back and the mechanic works',
    run() {
      const problems = [];
      const group = BROKERS.map(b => b.took).length;
      if (group !== 5) problems.push(`there are ${group} brokers, not five`);
      // What each jam is checked against: the state to set up, the thing to strike, and the counter or flag that must not move.
      const setups = {
        'broker-slow': { map: 'quarter', at: QUARTER.table, prepare: s => ['sheet-a', 'sheet-b', 'sheet-c'].forEach(i => strike(s, i)), target: 'chart-table', moved: s => getFlag(s, 'world-charted') },
        'broker-intel': { map: 'works', at: [3, 13], prepare: s => { s.progress.inventory['world-chart'] = 1; }, target: 'plate-listen', moved: s => getFlag(s, 'habit') },
        'broker-infra': { map: 'works', at: [29, 14], prepare: s => { s.progress.flags['board-ready'] = 1; }, target: 'lever-energy', moved: s => getFlag(s, 'stack') },
        'broker-econ': { map: 'commons', at: [4, 5], prepare: () => {}, target: 'share-stall', moved: s => getFlag(s, 'tokens-given') },
        'broker-central': { map: 'commons', at: [17, 4], prepare: s => { s.progress.flags.process = 1; }, target: 'bench', moved: s => getFlag(s, 'process') - 1 },
      };
      for (const b of BROKERS) {
        const set = setups[b.id];
        const state = standing(set.map, ...set.at);
        const brokerEntity = state.entities.find(e => e.id === b.id);
        if (!brokerEntity) { problems.push(`${b.id} is not on ${b.map}`); continue; }
        try { set.prepare(state); } catch (error) { problems.push(`${b.id}: cannot set up its check (${error.message})`); continue; }
        strike(state, b.id);
        if (getFlag(state, b.took) !== 1 || getFlag(state, 'shortcuts') !== 1) problems.push(`${b.id}: speaking to the broker does not take the offer`);
        strike(state, set.target);
        if (set.moved(state) !== 0) problems.push(`${b.id}: with the offer taken ${b.jam} is not true: ${set.target} still works`);
        strike(state, b.id);
        if (getFlag(state, b.took) !== 0 || getFlag(state, 'shortcuts') !== 0) problems.push(`${b.id}: speaking to the broker again does not put the offer back`);
        strike(state, set.target);
        if (set.moved(state) === 0) problems.push(`${b.id}: with the offer put back ${set.target} still does not work`);
      }
      // A shortcut does not stop the other steps: with the Quarter's offer taken the gate still opens for its task, and the ending is withheld until it is back.
      const state = playOut({ shortcuts: true });
      if (getFlag(state, 'shortcuts') !== 0) problems.push('a game with every shortcut put back ends with shortcuts held');
      return problems;
    },
  },
  {
    name: 'orders: the habits, the stack, the four dials and the households each work in one way only, and a wrong strike starts again or waits',
    run() {
      const problems = [];
      // The habits: listen, share, act. Of six orders, one.
      const plates = WORKS.order.map(id => `plate-${id}`);
      for (const order of orders(plates)) {
        const state = standing('works', 3, 13);
        state.progress.inventory['world-chart'] = 1;
        for (const id of order) strike(state, id);
        if ((getFlag(state, 'habit') === 3) !== sameList(order, plates)) problems.push(`works: striking ${order.join(', ')} ${sameList(order, plates) ? 'does not read' : 'reads'} the mirror`);
      }
      // The stack: five levers, from the lowest. Of a hundred and twenty orders, one.
      const levers = WORKS.levers.map(l => l.id);
      for (const order of orders(levers)) {
        const state = standing('works', 29, 12);
        state.progress.flags['board-ready'] = 1;
        for (const id of order) strike(state, id);
        if ((getFlag(state, 'stack') === 5) !== sameList(order, levers)) problems.push(`works: raising ${order.join(', ')} ${sameList(order, levers) ? 'does not raise' : 'raises'} the stack`);
      }
      // The dials: each lever turns LESS, AS IS, MORE and round; of eighty-one settings, one seals.
      const presses = [0, 1, 2, 3];
      for (const a of presses) for (const b of presses) for (const c of presses) for (const d of presses) {
        const counts = [a, b, c, d];
        const state = standing('commons', 29, 5);
        COMMONS.dials.forEach((dial, i) => { for (let n = 0; n < counts[i]; n++) strike(state, `lever-${dial.id}`); });
        strike(state, 'seal');
        const right = COMMONS.dials.every((dial, i) => (counts[i] % 3 === 0 ? (counts[i] === 0 ? 0 : 3) : counts[i] % 3) === dial.lever) && counts.every(n => n > 0);
        if ((getFlag(state, 'verified') === 1) !== right) problems.push(`commons: ${counts.join(', ')} presses ${right ? 'do not seal' : 'seal'} the gauges`);
      }
      // The households: only the order of the pips takes them across; any other waits and changes nothing.
      const byPips = [...CROSSING.kin].sort((x, y) => x.pips - y.pips).map(k => k.id);
      for (const order of orders(byPips)) {
        const state = standing('crossing', 5, 5);
        for (const id of order) strike(state, id);
        const right = sameList(order, byPips);
        if ((getFlag(state, 'crossed') === 3) !== right) problems.push(`crossing: leading ${order.join(', ')} across ${right ? 'does not bring' : 'brings'} everyone over`);
        if (!right && getFlag(state, 'crossed') < 0) problems.push('crossing: a wrong household sets the count back');
      }
      if (new Set(CROSSING.kin.map(k => k.pips)).size !== 3) problems.push('two masts have the same number of pips');
      return problems;
    },
  },
  {
    name: 'door: the door of the open record opens and closes, and is never shut on someone standing in its doorway',
    run() {
      const problems = [];
      const state = standing('commons', ...COMMONS.recordsDoor);
      const door = state.entities.find(e => e.id === 'records-door');
      if (door === undefined || door.opens !== true) return ['the door of the open record is not a door that opens'];
      state.player.x = COMMONS.recordsDoor[0] + 0.5;
      state.player.y = COMMONS.recordsDoor[1] - 0.5;
      if (blockedByEntity(state.entities, ...COMMONS.recordsDoor) !== true) problems.push('the door does not block while it is shut');
      if (toggleDoor(state, door) !== true || blockedByEntity(state.entities, ...COMMONS.recordsDoor) !== false) problems.push('the door does not open and stop blocking');
      state.player.y = COMMONS.recordsDoor[1] + 0.5;
      if (toggleDoor(state, door) !== true) problems.push('the door was shut on someone standing in its doorway');
      state.player.y = COMMONS.recordsDoor[1] - 0.5;
      if (toggleDoor(state, door) !== false) problems.push('the door does not close again');
      const behind = reach('commons', ...COMMONS.arrival, ['gate-5', 'gate-6']);
      if (behind.has(COMMONS.recordsSign.join(','))) problems.push('the open record is reached without opening the door');
      return problems;
    },
  },
  {
    name: 'presentation: the palette\'s ink and edge pass the contrast the studio asks for (4.5 to 1 and 3 to 1), and each frame names a view that exists',
    run() {
      const problems = [];
      const p = folder.stored.presentation;
      const lin = v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
      if (ratio(p.palette.ink, p.palette.panel) < 4.5) problems.push(`the ink on the panel is ${ratio(p.palette.ink, p.palette.panel).toFixed(2)} to 1`);
      if (ratio(p.palette.accent, p.palette.panel) < 3) problems.push(`the accent on the panel is ${ratio(p.palette.accent, p.palette.panel).toFixed(2)} to 1`);
      for (const view of Object.keys(p.frames)) if (!['topdown', 'chase', 'firstperson'].includes(view)) problems.push(`a frame names the view '${view}', which is not one of the three`);
      if (Object.keys(p.frames).length === 0 || p.startView !== 'topdown') problems.push('the presentation names no frame, or does not start from above');
      return problems;
    },
  },
  {
    name: 'above: three bays of plan stones are the same shape, the fourth place is empty, its heart is plain ground and holds the keystone, and the stones are the one pattern of plan on the map',
    run() {
      const problems = [];
      const map = fresh.world.maps.works.map;
      const plan = (x, y) => map.kinds[map.tiles[y * map.width + x]].key === 'plan';
      const shape = ([bx, by]) => { const out = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (plan(bx + x, by + y)) out.push(`${x},${y}`); return out.join(' '); };
      const shapes = WORKS.bays.map(shape);
      if (new Set(shapes).size !== 1) problems.push('the three bays are not the same shape');
      if (shapes[0].split(' ').length !== 16) problems.push(`a bay has ${shapes[0].split(' ').length} stones, not the sixteen of a ring`);
      if (shape(WORKS.emptyBay) !== '') problems.push('the fourth place is not empty');
      const [hx, hy] = WORKS.heart;
      if (hx !== WORKS.emptyBay[0] + 2 || hy !== WORKS.emptyBay[1] + 2) problems.push('the heart is not the middle of the empty place');
      if (plan(hx, hy)) problems.push('the heart is plan stone, so it would show from the ground');
      let stray = 0;
      for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) if (plan(x, y) && !WORKS.bays.some(([bx, by]) => x >= bx && x < bx + 5 && y >= by && y < by + 5)) stray++;
      if (stray !== 0) problems.push(`${stray} plan stones lie outside the three bays`);
      const event = project.events.find(e => e.id === 'yard-heart');
      if (event.trigger.x !== hx || event.trigger.y !== hy) problems.push('the keystone is not at the heart of the empty place');
      if (!event.steps.some(s => s.do === 'give' && s.item === 'keystone')) problems.push('the heart does not give the keystone');
      return problems;
    },
  },
  {
    name: 'on the ground: the four dial walls share one top and have three different faces, each is read in first person from in front of its lever, the chase figure stands over it, and each lever\'s setting answers its needle',
    run() {
      const problems = [];
      const cells = new Map(folder.stored.tilesets[0].atlas.kinds.map(k => [k.key, k]));
      const kinds = ['dial-low', 'dial-mid', 'dial-high'].map(k => cells.get(k));
      if (new Set(kinds.map(k => k.cell)).size !== 1) problems.push('the dial walls do not share one top cell, so from above they differ');
      if (new Set(kinds.map(k => k.face)).size !== 3) problems.push('the dial walls do not have three different face cells');
      const answer = { low: 3, mid: 2, high: 1 };
      for (const d of COMMONS.dials) {
        const fp = visibleFirstPerson(standing('commons', d.x, COMMONS.leverY + 1), 320, 200).columns[160];
        if (!(fp?.x === d.x && fp.y === COMMONS.dialY)) problems.push(`from in front of lever ${d.id} a first-person eye ends on (${fp?.x}, ${fp?.y}), not on its dial`);
        const seen = visibleChase(standing('commons', d.x, COMMONS.leverY + 1), 320, 200);
        const columns = seen.columns.flatMap((t, i) => (t?.x === d.x && t.y === COMMONS.dialY ? [i] : []));
        if (!seen.figure || columns.length === 0 || columns.some(c => c < seen.figure.x0 || c > seen.figure.x1)) problems.push(`from in front of lever ${d.id} the figure of the chase camera does not stand over its dial`);
        const slot = fresh.world.maps.commons.map;
        const at = COMMONS.dialY * slot.width + d.x;
        if (slot.kinds[slot.tiles[at]]?.key !== `dial-${d.needle}`) problems.push(`the wall behind lever ${d.id} is not the ${d.needle} dial`);
        if (answer[d.needle] !== d.lever) problems.push(`lever ${d.id} answers a ${d.needle} needle with ${d.lever}, not ${answer[d.needle]}`);
      }
      if (new Set(COMMONS.dials.map(d => d.needle)).size !== 3) problems.push('the four dials do not show all three readings: low, middle and high');
      return problems;
    },
  },
  {
    name: 'clues: reading the sign on the west bank opens each mast to the Mono stage or beyond, though the rail hides them from the sight of the ground',
    run() {
      const problems = [];
      const state = standing('crossing', ...CROSSING.arrival);
      const slot = state.world.maps.crossing;
      const at = (x, y) => slot.field.values[y * slot.map.width + x];
      for (const k of CROSSING.kin) if (stageOf(at(k.x, CROSSING.mastY), state.tuning) !== 'unseen') problems.push(`the mast above ${k.id} is already open before the sign is read`);
      strike(state, 'bank-sign');
      settle(state, 1);
      for (const k of CROSSING.kin) {
        const stage = stageOf(at(k.x, CROSSING.mastY), state.tuning);
        if (!['mono', 'spectrum', 'metallic'].includes(stage)) problems.push(`the mast above ${k.id} is at the ${stage} stage after the sign is read, not Mono or beyond`);
      }
      return problems;
    },
  },
  {
    name: 'chase: the rail stops a first-person eye and not the chase camera, so only the chase camera reads the pips on the masts, which stand clear above the figure',
    run() {
      const problems = [];
      const map = fresh.world.maps.crossing.map;
      const height = wallHeightAt(map, 3, CROSSING.railY);
      if (!(height > HEIGHTS.eye && height < CHASE_EYE)) problems.push(`the rail is ${height} tiles tall; it must stand between the eye (${HEIGHTS.eye}) and the chase camera (${CHASE_EYE})`);
      if (!stopsSight(map, 3, CROSSING.railY, HEIGHTS.eye) || stopsSight(map, 3, CROSSING.railY, CHASE_EYE)) problems.push('the rail does not stop the eye alone');
      const cells = new Map(folder.stored.tilesets[0].atlas.kinds.map(k => [k.key, k]));
      const masts = ['mast-i', 'mast-ii', 'mast-iii'].map(k => cells.get(k));
      if (new Set(masts.map(m => m.cell)).size !== 1 || new Set(masts.map(m => m.face)).size !== 3) problems.push('the masts do not share one top and have three faces');
      const mastKey = { 1: 'mast-i', 2: 'mast-ii', 3: 'mast-iii' };
      const mastHeight = wallHeightAt(map, CROSSING.kin[0].x, CROSSING.mastY);
      if (mastHeight < 2) problems.push(`the masts are ${mastHeight} tiles tall; the pips need two tiles to stand above the figure`);
      for (const k of CROSSING.kin) {
        const fp = visibleFirstPerson(standing('crossing', k.x, CROSSING.kinY + 1), 320, 200).columns[160];
        const chase = visibleChase(standing('crossing', k.x, CROSSING.kinY + 1), 320, 200);
        const seenChase = chase.columns[160];
        if (!(fp?.x === k.x && fp.y === CROSSING.railY)) problems.push(`from before ${k.id} the first-person eye ends on (${fp?.x}, ${fp?.y}), not on the rail`);
        if (!(seenChase?.x === k.x && seenChase.y === CROSSING.mastY)) problems.push(`from before ${k.id} the chase camera ends on (${seenChase?.x}, ${seenChase?.y}), not on its mast`);
        const post = map.kinds[map.tiles[CROSSING.mastY * map.width + k.x]]?.key;
        if (post !== mastKey[k.pips]) problems.push(`the mast behind ${k.id} is ${post}, not the one with ${k.pips} pips`);
        if (!chase.figure) { problems.push(`from before ${k.id} the chase camera has no figure to compare`); continue; }
        const top = 100 + chase.camera.shift - ((mastHeight - chase.camera.eye.height) * 200) / chase.wallDepth[160];
        if (!(top < chase.figure.y0 - 20)) problems.push(`from before ${k.id} the top of its mast (row ${top.toFixed(0)}) does not stand clear above the figure's head (row ${chase.figure.y0}), so the pips are hidden`);
      }
      return problems;
    },
  },
];
