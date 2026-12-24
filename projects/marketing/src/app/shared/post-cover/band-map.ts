import { BAND_COLORS, BandColor } from "../bands/bands.component";

/** Subway bands seeded by the post's route, so each post keeps its own map. */
export interface CoverBand {
  d: string;
  color: string;
}

export const MAP_WIDTH = 600;
export const MAP_HEIGHT = 340;
const R = 40; // corner radius, as on the home hero

export function bandMap(seed: string): CoverBand[] {
  const next = random(hash(seed));
  const pick = (min: number, max: number) =>
    Math.round(min + next() * (max - min));

  // Ranges keep the crossings apart and the red turn near the middle, in view on any crop.
  const redX = pick(110, 190);
  const redY = pick(180, 220);
  const greyY = pick(80, 120);
  const greyX = pick(280, 360);
  const lineX = pick(450, 520);
  const lineY = pick(265, 295);

  const band = (color: BandColor, d: string) => ({
    d,
    color: BAND_COLORS[color],
  });
  // Lightest first, so the red crosses over everything.
  return [
    band("light", `M${lineX} -20 V${MAP_HEIGHT + 20}`),
    band("light", `M-20 ${lineY} H${MAP_WIDTH + 20}`),
    band(
      "grey",
      `M-20 ${greyY} H${greyX - R} a${R} ${R} 0 0 1 ${R} ${R} V${MAP_HEIGHT + 20}`,
    ),
    band(
      "red",
      `M${redX} -20 V${redY - R} a${R} ${R} 0 0 0 ${R} ${R} H${MAP_WIDTH + 20}`,
    ),
  ];
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

// mulberry32: small, fast and the same on server and browser.
function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
