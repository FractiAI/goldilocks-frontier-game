// How Goldilocks looks around its world, and the two numbers of its rules it sets. The palette is a night-blue panel with warm
// paper ink and a brass edge, checked for contrast (the ink on the panel reaches 4.5 to 1, the brass edge 3 to 1; `warnings`
// says nothing, and checks.mjs holds the ratios). The frames are a little wider than the engine's own so the lamps of a district
// fit in one picture. The game begins from above, as the chart does.

export const PRESENTATION = {
  frames: { topdown: { width: 288, height: 192 }, chase: { width: 336, height: 210 } },
  palette: { panel: [0.07, 0.09, 0.18], ink: [0.96, 0.93, 0.84], accent: [0.92, 0.74, 0.34] },
  startView: 'topdown',
};

/** The rules it tunes: a little more sight than the engine gives, and a lamp that opens a wider ground. */
export const RULES = { sightRadius: 5, beaconRadius: 7 };
