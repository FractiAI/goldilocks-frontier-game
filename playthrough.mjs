// The plan for the scripted playthrough of Goldilocks (tools/playthrough/index.mjs). It is a list of goals in the order a player
// would meet them; the studio's player walks and talks to reach each one. There is nothing to fight and nothing to rest for, so the
// plan has no challenge and no rest point, and it takes none of the five brokers' offers. Every coordinate below is a tile of the map
// named beside it. Run it with
//   node tools/frontier.mjs playthrough goldilocks

import { getFlag } from '../../src/sim/flags.ts';

/** The recording each view's playthrough is written to, under recordings/. */
export const recordings = { topdown: 'playthrough.json', chase: 'playthrough-chase.json', firstperson: 'playthrough-firstperson.json' };

/** No place to rest: nobody in this game has anything to heal. */
export const rest = {};

/** A goal that holds when a counter or an item count has reached `value`. */
const reaches = (id, value) => d => getFlag(d.state, id) >= value;
const holds = item => d => getFlag(d.state, `item:${item}`) >= 1;

/** The reading each dial gives: how far its lever must be turned (1 LESS, 2 AS IS, 3 MORE). */
const DIALS = [['lever-a', 3], ['lever-b', 1], ['lever-c', 2], ['lever-d', 3]];

export function goals(ctx) {
  const { flagSet, go, talk } = ctx;
  return [
    // 1. Reconstruct the shared world.
    talk('quarter', 'sheet-a', holds('sheet-a')),
    talk('quarter', 'sheet-b', holds('sheet-b')),
    talk('quarter', 'sheet-c', holds('sheet-c')),
    talk('quarter', 'chart-table', flagSet('world-charted')),
    // 2. Predict how the new intelligence behaves: listen, share, act.
    go('works', [3, 13]),
    talk('works', 'plate-listen', reaches('habit', 1)),
    talk('works', 'plate-share', reaches('habit', 2)),
    talk('works', 'plate-act', reaches('habit', 3)),
    // 3. Discover the reusable architecture: the keystone under the heart of the empty bay, then the socket.
    go('works', [20, 11]),
    talk('works', 'socket', flagSet('template-set')),
    // 4. Coordinate the whole stack, from the ground up, and light the lamp at the top.
    talk('works', 'stack-board', flagSet('board-ready')),
    talk('works', 'lever-energy', reaches('stack', 1)),
    talk('works', 'lever-materials', reaches('stack', 2)),
    talk('works', 'lever-machines', reaches('stack', 3)),
    talk('works', 'lever-roads', reaches('stack', 4)),
    talk('works', 'lever-network', reaches('stack', 5)),
    go('works', [31, 8]),
    // 5. Prosperity for everyone: three shares, one for each household.
    talk('commons', 'share-stall', flagSet('tokens-given')),
    talk('commons', 'home-a', flagSet('fed-home-a')),
    talk('commons', 'home-b', flagSet('fed-home-b')),
    talk('commons', 'home-c', flagSet('fed-home-c')),
    // 6. The separate branch: a reading of harm, a notice, a hearing and a review.
    talk('commons', 'cistern', flagSet('evidence-taken')),
    talk('commons', 'notice-board', reaches('process', 1)),
    talk('commons', 'bench', reaches('process', 2)),
    talk('commons', 'appeal-desk', reaches('process', 3)),
    // 7. Verify: each lever to what its gauge asks, then the seal.
    ...DIALS.map(([lever, value]) => talk('commons', lever, d => getFlag(d.state, lever) === value)),
    talk('commons', 'seal', flagSet('verified')),
    // 8. Bring everyone across, in the order the masts give, and light the far lamp.
    talk('crossing', 'bank-sign'), // the sign lights the masts, so their pips can be read from behind the rail
    talk('crossing', 'kin-c', reaches('crossed', 1)),
    talk('crossing', 'kin-a', reaches('crossed', 2)),
    talk('crossing', 'kin-b', reaches('crossed', 3)),
    go('crossing', [15, 4]),
    // 9. Keep improving: the summit lamp, then the open ledger, and the morning.
    go('crossing', [27, 7]),
    talk('crossing', 'ledger', flagSet('morning')),
  ];
}
