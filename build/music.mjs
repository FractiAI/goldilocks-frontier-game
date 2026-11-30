// The music of Goldilocks's regions: loops of a few voices of notes in beats, a tempo and the scale the notes keep to (the format
// is in docs/PROJECT_FORMAT.md, "Music for a region"). The voices are listed in the order they join as the player explores: the
// first is the foundation and always plays. Written for this game; it borrows from no other. Every one of the ten regions has its own.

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

const SLOW = { attack: 0.4, decay: 0.3, sustain: 0.85, release: 0.6 };
const PLUCK = { attack: 0.005, decay: 0.2, sustain: 0.25, release: 0.2 };
const SOFT = { attack: 0.03, decay: 0.15, sustain: 0.6, release: 0.3 };
const tick = (beats, strong) => Array.from({ length: beats }, (_, k) => ({ at: k, length: 0.03, volume: k % strong === 0 ? 1 : 0.4 }));

/** The Chart House: three lines in D dorian that begin apart and end on one note, as the three sheets do. Sixteen beats. */
export const CHART_MUSIC = {
  tempo: 76,
  beats: 16,
  scale: 'D dorian',
  voices: [
    { name: 'table', wave: 'triangle', volume: 0.38, envelope: SLOW, sequence: [['D2', 8], ['G2', 4], ['A2', 4]] },
    { name: 'north-sheet', wave: 'triangle', volume: 0.24, envelope: SOFT, sequence: [['A4', 2], ['G4', 2], ['F4', 2], ['E4', 2], ['F4', 2], ['E4', 2], ['D4', 4]] },
    { name: 'south-sheet', wave: 'square', volume: 0.1, envelope: SOFT, sequence: [[null, 4], ['C5', 2], ['B4', 2], ['A4', 2], ['G4', 2], ['D5', 4]] },
  ],
};

/** The Mirror Hall: a phrase in E minor and its own echo two beats behind, quieter, as a glass gives a thing back. Sixteen beats. */
export const MIRROR_MUSIC = {
  tempo: 72,
  beats: 16,
  scale: 'E minor',
  voices: [
    { name: 'floor', wave: 'triangle', volume: 0.36, envelope: SLOW, sequence: [['E2', 8], ['C3', 4], ['B2', 4]] },
    { name: 'said', wave: 'triangle', volume: 0.26, envelope: PLUCK, sequence: [['E4', 1], ['G4', 1], ['B4', 2], [null, 4], ['D5', 1], ['B4', 1], ['G4', 2], [null, 4]] },
    { name: 'given-back', wave: 'triangle', volume: 0.13, envelope: PLUCK, sequence: [[null, 2], ['E5', 1], ['G5', 1], ['B5', 2], [null, 4], ['D6', 1], ['B5', 1], ['G5', 2], [null, 2]] },
  ],
};

/** The Pattern Yard: one four-note shape in G major played three times, and a fourth bar left empty for the bay that is. Sixteen beats. */
export const PATTERN_MUSIC = {
  tempo: 92,
  beats: 16,
  scale: 'G major',
  voices: [
    { name: 'ground', wave: 'triangle', volume: 0.36, envelope: SLOW, sequence: [['G2', 4], ['G2', 4], ['G2', 4], ['D2', 4]] },
    { name: 'bay', wave: 'triangle', volume: 0.26, envelope: PLUCK, sequence: [['G4', 1], ['B4', 1], ['D5', 1], ['B4', 1], ['G4', 1], ['B4', 1], ['D5', 1], ['B4', 1], ['G4', 1], ['B4', 1], ['D5', 1], ['B4', 1], [null, 4]] },
    { name: 'keystone', wave: 'square', volume: 0.1, envelope: SOFT, sequence: [[null, 12], ['G5', 1], ['B5', 1], ['D6', 2]] },
  ],
};

/** The Commons Market: a walking tune in C major with a hand drum, and an answer that joins when the stalls have something on them. Sixteen beats. */
export const MARKET_MUSIC = {
  tempo: 112,
  beats: 16,
  scale: 'C major',
  voices: [
    { name: 'walk', wave: 'triangle', volume: 0.34, envelope: PLUCK, sequence: [['C3', 2], ['G2', 2], ['A2', 2], ['E2', 2], ['F2', 2], ['C3', 2], ['G2', 2], ['G2', 2]] },
    { name: 'hand-drum', wave: 'noise', volume: 0.07, envelope: { attack: 0.002, decay: 0.01, sustain: 0.2, release: 0.02 }, notes: tick(16, 2) },
    { name: 'call', wave: 'triangle', volume: 0.24, envelope: SOFT, sequence: [['E4', 1], ['G4', 1], ['C5', 2], ['B4', 1], ['A4', 1], ['G4', 2], ['A4', 1], ['C5', 1], ['E5', 2], ['D5', 2], ['C5', 2]] },
    { name: 'answer', wave: 'square', volume: 0.09, envelope: SOFT, sequence: [[null, 4], ['E5', 2], ['D5', 2], [null, 4], ['G5', 2], ['E5', 2]] },
  ],
};

/** The Hearing Room: a slow A minor in two even halves, one for each side of the case, over a bass that does not hurry. Sixteen beats. */
export const HEARING_MUSIC = {
  tempo: 66,
  beats: 16,
  scale: 'A minor',
  voices: [
    { name: 'bench', wave: 'triangle', volume: 0.4, envelope: SLOW, sequence: [['A2', 4], ['F2', 4], ['G2', 4], ['E2', 4]] },
    { name: 'one-side', wave: 'triangle', volume: 0.24, envelope: SOFT, sequence: [['A4', 2], ['C5', 2], ['B4', 2], ['A4', 2], [null, 8]] },
    { name: 'other-side', wave: 'triangle', volume: 0.24, envelope: SOFT, sequence: [[null, 8], ['E5', 2], ['D5', 2], ['C5', 2], ['B4', 2]] },
  ],
};

/** The Gauge Garden: a bright F lydian with a needle's tick, a low note, a high note and one held in the middle. Twelve beats. */
export const GARDEN_MUSIC = {
  tempo: 88,
  beats: 12,
  scale: 'F lydian',
  voices: [
    { name: 'bed', wave: 'triangle', volume: 0.36, envelope: SLOW, sequence: [['F2', 6], ['C3', 6]] },
    { name: 'needle', wave: 'noise', volume: 0.06, envelope: { attack: 0.002, decay: 0.01, sustain: 0.2, release: 0.02 }, notes: tick(12, 3) },
    { name: 'reading', wave: 'triangle', volume: 0.25, envelope: PLUCK, sequence: [['C4', 1], ['C6', 1], ['A4', 4], ['B4', 1], ['G4', 1], ['A4', 4]] },
  ],
};

/** The Footbridge: three steps and a rest in D mixolydian, three times over for three households, then the far bank. Sixteen beats. */
export const BRIDGE_MUSIC = {
  tempo: 96,
  beats: 16,
  scale: 'D mixolydian',
  voices: [
    { name: 'river', wave: 'triangle', volume: 0.36, envelope: SLOW, sequence: [['D2', 8], ['C3', 4], ['G2', 4]] },
    { name: 'planks', wave: 'triangle', volume: 0.26, envelope: PLUCK, sequence: [['D4', 1], ['E4', 1], ['F#4', 1], [null, 1], ['E4', 1], ['F#4', 1], ['A4', 1], [null, 1], ['F#4', 1], ['A4', 1], ['B4', 1], [null, 1], ['D5', 4]] },
    { name: 'far-bank', wave: 'square', volume: 0.09, envelope: SOFT, sequence: [[null, 12], ['A5', 2], ['D6', 2]] },
  ],
};
