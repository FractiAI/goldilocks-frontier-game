// Goldilocks's tile kinds, once: the project lists them in this order (a kind's number is its position), the art is
// drawn from their colors, and the maps paint with the numbers in KIND.

/** The kinds, in order. Colors are red, green, blue from 0 to 1. */
export const KINDS = [
  { key: 'lane', solid: false, wall: false, color: [0.55, 0.47, 0.38], accent: [0.72, 0.62, 0.46] },
  { key: 'cobble', solid: false, wall: false, color: [0.5, 0.5, 0.52], accent: [0.34, 0.34, 0.38] },
  { key: 'floor', solid: false, wall: false, color: [0.74, 0.7, 0.62], accent: [0.52, 0.48, 0.42] },
  { key: 'grass', solid: false, wall: false, color: [0.36, 0.56, 0.3], accent: [0.56, 0.74, 0.4] },
  { key: 'plan', solid: false, wall: false, color: [0.3, 0.38, 0.52], accent: [0.9, 0.76, 0.4] },
  { key: 'wire', solid: false, wall: false, color: [0.36, 0.38, 0.42], accent: [0.94, 0.62, 0.22] },
  { key: 'deck', solid: false, wall: false, color: [0.6, 0.44, 0.28], accent: [0.4, 0.28, 0.18] },
  { key: 'canal', solid: true, wall: false, color: [0.16, 0.34, 0.56], accent: [0.6, 0.82, 0.92] },
  { key: 'beacon', solid: false, wall: false, color: [0.98, 0.82, 0.34], accent: [0.92, 0.46, 0.24] },
  { key: 'brick', solid: true, wall: true, color: [0.56, 0.36, 0.3], accent: [0.78, 0.62, 0.5] },
  { key: 'rail', solid: true, wall: true, color: [0.46, 0.5, 0.56], accent: [0.76, 0.8, 0.84] },
  { key: 'mast-i', solid: true, wall: true, color: [0.24, 0.28, 0.38], accent: [0.96, 0.78, 0.34] },
  { key: 'mast-ii', solid: true, wall: true, color: [0.24, 0.28, 0.38], accent: [0.96, 0.78, 0.34] },
  { key: 'mast-iii', solid: true, wall: true, color: [0.24, 0.28, 0.38], accent: [0.96, 0.78, 0.34] },
  { key: 'dial-low', solid: true, wall: true, color: [0.8, 0.76, 0.66], accent: [0.8, 0.3, 0.26] },
  { key: 'dial-mid', solid: true, wall: true, color: [0.8, 0.76, 0.66], accent: [0.3, 0.6, 0.38] },
  { key: 'dial-high', solid: true, wall: true, color: [0.8, 0.76, 0.66], accent: [0.28, 0.4, 0.74] },
];

/** The number a map cell holds for each kind. */
export const KIND = Object.fromEntries(KINDS.map((k, i) => [k.key, i]));
