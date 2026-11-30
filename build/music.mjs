// The music of Goldilocks's regions: loops of a few voices of notes in beats, a tempo and the scale the notes keep to (the format
// is in docs/PROJECT_FORMAT.md, "Music for a region"). The voices are listed in the order they join as the player explores: the
// first is the foundation and always plays. Written for this game; it borrows from no other. A region with no music here
// plays the engine's own tune for its place in the list, on purpose.

/** The Bedside Lane: a sleeper's slow walk in E minor, a low breath, a far bell, a thin line that joins last. Sixteen beats. */
export const LANE_MUSIC = {
  tempo: 66,
  beats: 16,
  scale: 'E minor-pentatonic',
  voices: [
    { name: 'breath', wave: 'triangle', volume: 0.4, envelope: { attack: 0.5, decay: 0.3, sustain: 0.85, release: 0.7 }, sequence: [['E2', 8], ['A2', 8]] },
    { name: 'far-bell', wave: 'triangle', volume: 0.28, envelope: { attack: 0.004, decay: 0.7, sustain: 0.1, release: 0.6 }, sequence: [[null, 2], ['B4', 2], [null, 4], ['G4', 2], [null, 6]] },
    { name: 'thread', wave: 'saw', volume: 0.1, envelope: { attack: 0.2, decay: 0.2, sustain: 0.6, release: 0.5 }, sequence: [['E4', 4], ['G4', 4], ['A4', 4], ['G4', 4]] },
  ],
};

/** The Switchyard: a steady machine pulse in A dorian, a bass that climbs a stair, a ticking noise and a bright arpeggio. Sixteen beats. */
export const YARD_MUSIC = {
  tempo: 108,
  beats: 16,
  scale: 'A dorian',
  voices: [
    { name: 'pulse', wave: 'square', volume: 0.22, envelope: { attack: 0.005, decay: 0.08, sustain: 0.4, release: 0.05 }, sequence: [['A2', 1], ['A2', 1], ['C3', 1], ['A2', 1], ['D3', 1], ['A2', 1], ['E3', 1], ['A2', 1], ['A2', 1], ['A2', 1], ['C3', 1], ['A2', 1], ['G2', 1], ['A2', 1], ['E3', 1], ['D3', 1]] },
    { name: 'ticks', wave: 'noise', volume: 0.08, envelope: { attack: 0.002, decay: 0.01, sustain: 0.2, release: 0.02 }, notes: Array.from({ length: 16 }, (_, k) => ({ at: k, length: 0.03, volume: k % 4 === 0 ? 1 : 0.4 })) },
    { name: 'arpeggio', wave: 'triangle', volume: 0.2, envelope: { attack: 0.01, decay: 0.15, sustain: 0.3, release: 0.15 }, sequence: [['A4', 1], ['C5', 1], ['E5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['C5', 1], ['A4', 1], ['D5', 1], ['F#5', 1], ['A5', 1], ['D6', 1], ['C6', 1], ['A5', 1], ['F#5', 1], ['D5', 1]] },
  ],
};

/** The Morning Hill: an open, rising tune in D major pentatonic, a warm drone, a walking bass and a clear melody that joins last. Sixteen beats. */
export const MORNING_MUSIC = {
  tempo: 84,
  beats: 16,
  scale: 'D pentatonic',
  voices: [
    { name: 'warmth', wave: 'triangle', volume: 0.38, envelope: { attack: 0.4, decay: 0.3, sustain: 0.85, release: 0.6 }, sequence: [['D3', 8], ['A2', 8]] },
    { name: 'steps', wave: 'triangle', volume: 0.3, envelope: { attack: 0.01, decay: 0.12, sustain: 0.6, release: 0.1 }, sequence: [['D3', 2], ['E3', 2], ['F#3', 2], ['A3', 2], ['B3', 2], ['A3', 2], ['F#3', 2], ['E3', 2]] },
    { name: 'sunrise', wave: 'triangle', volume: 0.26, envelope: { attack: 0.03, decay: 0.12, sustain: 0.6, release: 0.3 }, sequence: [['A4', 2], ['B4', 1], ['D5', 1], ['F#5', 4], ['E5', 2], ['D5', 2], ['B4', 2], ['A4', 2]] },
  ],
};
