// Geometry for the reactor, shared by the live demo and the link-preview image.
// Everything is drawn in an 800 x 800 box centred on 400,400. Angles are degrees, 0 at three o'clock.

const point = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(400 + r * Math.cos(a)).toFixed(1)} ${(400 + r * Math.sin(a)).toFixed(1)}`;
};

/** An arc along a circle. Runs clockwise, or anticlockwise when `to` is less than `from`. */
export const arc = (r: number, from: number, to: number) =>
  `M${point(r, from)}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${point(r, to)}`;

const sector = (r0: number, r1: number, from: number, to: number) => `${arc(r1, from, to)}L${arc(r0, to, from).slice(1)}Z`;

const repeat = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");

/** Inner and outer radius of the two rings that show requests. */
export const rings = { plain: [320, 370], guarded: [208, 258] } as const;

/** Request n of 12 as a ring segment, clockwise from the top, where a gap leaves room for the ring's label. A broken one is cut short. */
export const segment = (lane: keyof typeof rings, n: number, broken = false) => {
  const [r0, r1] = rings[lane];
  const from = -65 + n * 26;
  return sector(r0, broken ? r0 + 24 : r1, from, from + 23.5);
};

export const glow =
  `<defs><radialGradient id="glow"><stop offset=".40" stop-color="#0b6fd6" stop-opacity="0"/><stop offset=".58" stop-color="#1c9dff" stop-opacity=".55"/><stop offset=".72" stop-color="#5fd6ff" stop-opacity=".8"/><stop offset=".80" stop-color="#1c9dff" stop-opacity=".32"/><stop offset="1" stop-color="#0b6fd6" stop-opacity="0"/></radialGradient></defs>` +
  `<circle cx="400" cy="400" r="400" fill="url(#glow)"/>`;

/** The dark beds under the two rings, and the rim of the core. */
export const beds =
  `<circle cx="400" cy="400" r="345" fill="none" stroke="#020b18" stroke-width="66"/><circle cx="400" cy="400" r="264" fill="#020b18"/>` +
  `<circle cx="400" cy="400" r="198" fill="none" stroke="#7fe0ff" stroke-width="3"/><circle cx="400" cy="400" r="187" fill="none" stroke="#1c7fd0" stroke-width="1.5" stroke-dasharray="3 9"/>`;

/** The bright toothed ring between the two. */
export const teeth =
  repeat(90, (i) => `<path d="${sector(i % 5 ? 276 : 270, 298, i * 4, i * 4 + 2.5)}" fill="${i % 5 ? "#c9f1ff" : "#fff"}"/>`) +
  `<circle cx="400" cy="400" r="302" fill="none" stroke="#eafaff" stroke-width="3"/>`;

/** Fine outer scale with a few bright arcs. */
export const scale =
  repeat(120, (i) => `<path d="M${point(i % 10 ? 386 : 381, i * 3)}L${point(392, i * 3)}" stroke="${i % 10 ? "#1f6fb0" : "#8fe3ff"}" stroke-width="${i % 10 ? 1.5 : 3}"/>`) +
  [[-20, 34], [100, 128], [196, 262]].map(([a, b]) => `<path d="${arc(397, a, b)}" fill="none" stroke="#4cc6ff" stroke-width="5"/>`).join("");
