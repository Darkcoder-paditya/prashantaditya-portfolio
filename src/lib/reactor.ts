// Geometry for the reactor, as SVG markup, shared by the page and the link-preview image.
// Everything is drawn in an 800 x 800 box centred on 400,400. Angles are degrees, 0 at three o'clock.

const point = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(400 + r * Math.cos(a)).toFixed(1)} ${(400 + r * Math.sin(a)).toFixed(1)}`;
};

/** An arc along a circle. Runs clockwise, or anticlockwise when `to` is less than `from`. */
export const arc = (r: number, from: number, to: number) =>
  `M${point(r, from)}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${point(r, to)}`;

/** A ring segment. `skew` turns its inner edge, which gives the coils their swirl. */
export const sector = (r0: number, r1: number, from: number, to: number, skew = 0) =>
  `${arc(r1, from, to)}L${arc(r0, to + skew, from + skew).slice(1)}Z`;

const repeat = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");

export const glow =
  `<defs><radialGradient id="glow"><stop offset=".40" stop-color="#0b6fd6" stop-opacity="0"/><stop offset=".58" stop-color="#1c9dff" stop-opacity=".55"/><stop offset=".72" stop-color="#5fd6ff" stop-opacity=".8"/><stop offset=".80" stop-color="#1c9dff" stop-opacity=".32"/><stop offset="1" stop-color="#0b6fd6" stop-opacity="0"/></radialGradient></defs>` +
  `<circle cx="400" cy="400" r="400" fill="url(#glow)"/>`;

/** The bright toothed ring. */
export const teeth =
  repeat(90, (i) => `<path d="${sector(i % 5 ? 276 : 268, 298, i * 4, i * 4 + 2.5)}" fill="${i % 5 ? "#c9f1ff" : "#fff"}"/>`) +
  `<circle cx="400" cy="400" r="302" fill="none" stroke="#eafaff" stroke-width="3"/>`;

/** Nine swirled coils around the core. */
export const coils =
  `<defs><radialGradient id="coil" gradientUnits="userSpaceOnUse" cx="400" cy="400" r="262"><stop offset=".78" stop-color="#0a4fae"/><stop offset=".9" stop-color="#2aa4ff"/><stop offset="1" stop-color="#d8f5ff"/></radialGradient></defs>` +
  `<circle cx="400" cy="400" r="264" fill="#020b18"/>` +
  repeat(9, (i) => `<path d="${sector(206, 258, i * 40, i * 40 + 31, 9)}" fill="url(#coil)"/>`);

/** The still, dark disc that holds the name. */
export const core =
  `<circle cx="400" cy="400" r="200" fill="#020b18"/><circle cx="400" cy="400" r="199" fill="none" stroke="#7fe0ff" stroke-width="3"/>` +
  `<circle cx="400" cy="400" r="187" fill="none" stroke="#1c7fd0" stroke-width="1.5" stroke-dasharray="3 9"/>`;

/** Fine outer scale with a few bright arcs. */
export const scale =
  repeat(120, (i) => `<path d="M${point(i % 10 ? 384 : 376, i * 3)}L${point(391, i * 3)}" stroke="${i % 10 ? "#1f6fb0" : "#8fe3ff"}" stroke-width="${i % 10 ? 1.5 : 3}"/>`) +
  [[-20, 34], [100, 128], [196, 262]].map(([a, b]) => `<path d="${arc(396, a, b)}" fill="none" stroke="#4cc6ff" stroke-width="5"/>`).join("");
