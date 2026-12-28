// How a card is dressed beyond its colours: the shape and the finish of its stamps, the way they stand, a second colour, a frame, and the
// drawings that fill up with the card. One drawing on a canvas serves the Wallet pictures, the editor and the demo card; the pages of the
// customers show the pictures that the Wallet has. No words here: see choix.js. The server knows the same lists (lib/look.ts); a test compares them.
import { ICONS, SOLID, paintMark, paintPattern, stampMark } from "./stamps.js";
import { paintSeason } from "./seasons.js";

export const SHAPES = ["rond", "doux", "carre", "losange", "hexagone", "feston", "soleil", "fleur", "timbre", "ticket", "ecusson", "coeur", "goutte", "etoile"];
export const FINISHES = ["plein", "contour", "nu", "encre", "relief", "autocollant", "degrade", "or", "argent", "cuivre", "neon"];
export const EMPTIES = ["contour", "pointille", "numero", "pale", "vide", "point"];
export const LAYOUTS = ["grille", "ligne", "vague", "zigzag", "escalier", "arc", "cadeau", "jauge"];
/** Drawings that fill up, a part for each stamp. They take the place of the stamps: no shape, no finish. */
export const FILLS = ["pizza", "agrume", "fleur", "tasse", "chope", "coeur", "goutte", "bougies", "guirlande", "livres", "jardin"];
export const GRADS = ["doux", "horizon", "diagonale", "halo", "coin", "duo", "bandes", "collines", "vagues", "aurore", "rayons", "couchant"];
export const FRAMES = ["filet", "double", "pointille", "coins", "deco", "perfore"];
/** What can stand for the reward, in the last stamp. */
export const GOALS = ["cadeau", "couronne", "trophee", "etoile", "coeur", "bijou", "fete", "offre", "sourire", "eclair"];
/** hand (see lettering.js) only writes the name, in the logo: the stamps stay as they were. */
export const isStyled = (p) => Object.keys(p?.style ?? {}).some((k) => k !== "hand");
/** Without what is the usual, or has no effect: {} is the card as it always was. behind: the pattern or the photo of the card. */
const USUAL = { shape: "rond", finish: "plein", empty: "contour", layout: "grille", psize: 2, pforce: 2 };
export function tidyStyle(style, { pattern = null, photo = false } = {}) {
  const s = Object.fromEntries(Object.entries(style ?? {}).filter(([k, v]) => v !== null && v !== undefined && v !== "" && USUAL[k] !== v));
  if (!pattern || photo) { delete s.psize; delete s.pforce; }
  if (photo) delete s.grad;
  if (!s.grad) delete s.to;
  if (isFill(s)) for (const k of ["shape", "finish", "empty", "art", "goal"]) delete s[k];
  return s;
}
export const isFill = (style) => FILLS.includes(style?.layout);

const W = 375, H = 123, TAU = Math.PI * 2;                       // the strip of a Wallet card, in points
// ------------------------------------------------------------------ colours
export const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hexOf = (v) => "#" + v.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("").toUpperCase();
export const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hexOf(x.map((v, i) => v + (y[i] - v) * k)); };
const veil = (hex, a) => `rgba(${rgb(hex).join(",")},${a})`;
export const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** What is drawn on a stamp: the first colour if it reads there, else black or white. */
const inkOn = (base, first) => (ratio(base, first) >= 2.6 ? first : lum(base) > 0.34 ? "#16161A" : "#FFFFFF");
/** The second colour, brought back towards the first until the words of the card would read on it: what is on the card must stay clear. */
export function calmTo(to, bg, fg) { let k = 0, c = to; while (k < 0.9 && ratio(c, fg) < 2.6) { k += 0.1; c = mix(to, bg, k); } return c; }
const dice = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ------------------------------------------------------------------ the shapes of a stamp, round 0,0
const around = (p, r, f, n = 144) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU - Math.PI / 2, q = f(a) * r; p[i ? "lineTo" : "moveTo"](q * Math.cos(a), q * Math.sin(a)); } p.closePath(); };
function corners(p, pts, q) {                                    // straight sides, corners of radius q
  const half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  pts.forEach((b, i) => { const a = pts.at(i - 1), c = pts[(i + 1) % pts.length]; if (!i) p.moveTo(...half(a, b)); p.arcTo(b[0], b[1], ...half(b, c), q); });
  p.closePath();
}
const curve = (p, r, x0, y0, ...cs) => { p.moveTo(x0 * r, y0 * r); for (const c of cs) c.length === 2 ? p.lineTo(c[0] * r, c[1] * r) : p.bezierCurveTo(...c.map((v) => v * r)); p.closePath(); };
const DRAW = {
  rond: (p, r) => { p.arc(0, 0, r, 0, TAU); p.closePath(); },
  doux: (p, r) => around(p, r * 0.98, (a) => 1 / (Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4) ** 0.25),
  carre: (p, r) => corners(p, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * r * 0.9, y * r * 0.9]), r * 0.22),
  losange: (p, r) => corners(p, [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => [x * r * 1.16, y * r * 1.16]), r * 0.26),
  hexagone: (p, r) => corners(p, Array.from({ length: 6 }, (_, i) => [Math.sin((i * TAU) / 6) * r * 1.08, -Math.cos((i * TAU) / 6) * r * 1.08]), r * 0.22),
  feston: (p, r) => around(p, r, (a) => 0.95 + 0.06 * Math.cos(12 * (a + Math.PI / 2)), 216),
  soleil: (p, r) => corners(p, Array.from({ length: 32 }, (_, i) => { const q = r * (i % 2 ? 0.88 : 1.08), a = (i / 32) * TAU; return [q * Math.sin(a), -q * Math.cos(a)]; }), r * 0.04),
  fleur: (p, r) => around(p, r, (a) => 0.8 + 0.25 * Math.abs(Math.cos(3 * (a + Math.PI / 2))) ** 0.9, 216),
  timbre: (p, r) => {                                            // a postage stamp: teeth on its four sides
    const a = r * 0.94, m = 5, step = (2 * a) / m, q = step * 0.27, side = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    let x = -a, y = -a; p.moveTo(x, y);
    side.forEach(([dx, dy], s) => { for (let i = 0; i < m; i++) { const cx = x + dx * step * (i + 0.5), cy = y + dy * step * (i + 0.5), t = (s * Math.PI) / 2; p.lineTo(cx - dx * q, cy - dy * q); p.arc(cx, cy, q, t + Math.PI, t, true); } x += dx * 2 * a; y += dy * 2 * a; p.lineTo(x, y); });
    p.closePath();
  },
  ticket: (p, r) => {
    const x = r * 1.12, y = r * 0.84, q = r * 0.2, k = r * 0.24;
    p.moveTo(-x + q, -y); p.lineTo(x - q, -y); p.arcTo(x, -y, x, -y + q, q); p.lineTo(x, -k); p.arc(x, 0, k, -Math.PI / 2, Math.PI / 2, true); p.lineTo(x, y - q); p.arcTo(x, y, x - q, y, q);
    p.lineTo(-x + q, y); p.arcTo(-x, y, -x, y - q, q); p.lineTo(-x, k); p.arc(-x, 0, k, Math.PI / 2, -Math.PI / 2, true); p.lineTo(-x, -y + q); p.arcTo(-x, -y, -x + q, -y, q); p.closePath();
  },
  ecusson: (p, r) => curve(p, r, 0, -1.06, [0.3, -0.86, 0.62, -0.8, 0.94, -0.8], [0.94, 0.02], [0.94, 0.58, 0.52, 0.92, 0, 1.12], [-0.52, 0.92, -0.94, 0.58, -0.94, 0.02], [-0.94, -0.8], [-0.62, -0.8, -0.3, -0.86, 0, -1.06]),
  coeur: (p, r) => curve(p, r, 0, 1.04, [-0.5, 0.64, -1.12, 0.22, -1.12, -0.36], [-1.12, -0.76, -0.82, -1, -0.52, -1], [-0.28, -1, -0.1, -0.88, 0, -0.7], [0.1, -0.88, 0.28, -1, 0.52, -1], [0.82, -1, 1.12, -0.76, 1.12, -0.36], [1.12, 0.22, 0.5, 0.64, 0, 1.04]),
  goutte: (p, r) => curve(p, r, 0, -1.18, [0.14, -0.82, 0.9, -0.22, 0.9, 0.28], [0.9, 0.78, 0.5, 1.12, 0, 1.12], [-0.5, 1.12, -0.9, 0.78, -0.9, 0.28], [-0.9, -0.22, -0.14, -0.82, 0, -1.18]),
  etoile: (p, r) => corners(p, Array.from({ length: 10 }, (_, i) => { const q = r * (i % 2 ? 0.66 : 1.2), a = (i / 10) * TAU; return [q * Math.sin(a), -q * Math.cos(a) + r * 0.06]; }), r * 0.16),
};
/** How large what is in the shape can be, and how far below its middle. */
const ROOM = { losange: [0.84, 0], hexagone: [0.96, 0], soleil: [0.96, 0], fleur: [0.92, 0], timbre: [0.94, 0], ticket: [0.94, 0], ecusson: [0.92, -0.05], coeur: [0.8, -0.1], goutte: [0.82, 0.18], etoile: [0.68, 0.06] };
export const shapePath = (key, r) => { const p = new Path2D(); (DRAW[key] ?? DRAW.rond)(p, r); return p; };

// ------------------------------------------------------------------ where the stamps stand
/** The middle and the width of each stamp on the strip, in order; the last one is the reward's. path: the line that joins them. */
export function spotsOf(layout, n) {
  const at = (x, y, d) => ({ x, y, d }), mid = H / 2, spots = [];
  if (layout === "ligne") {
    const cell = (W - 36) / (n + 0.5), d = Math.min(cell * 0.86, 42);
    for (let i = 0; i < n - 1; i++) spots.push(at(18 + cell * (i + 0.5), mid, d));
    spots.push(at(W - 18 - cell * 0.75, mid, Math.min(cell * 1.42, 64)));
    return { spots, path: spots.map((s) => [s.x, s.y]) };
  }
  if (layout === "vague") {
    const step = (W - 56) / (n - 1), d = Math.min(step * 0.94, 40), y = (k) => mid - 26 * Math.sin(k * TAU * 1.5);
    for (let i = 0; i < n; i++) spots.push(at(28 + i * step, y(i / (n - 1)), i === n - 1 ? Math.min(d * 1.12, 44) : d));
    return { spots, path: Array.from({ length: 121 }, (_, i) => [28 + (i / 120) * (W - 56), y(i / 120)]) };
  }
  if (layout === "zigzag") {
    const step = (W - 64) / (n - 1), d = Math.min(step * 1.7, 44);
    for (let i = 0; i < n; i++) spots.push(at(32 + i * step, i % 2 ? 36 : 87, d));
    return { spots, path: spots.map((s) => [s.x, s.y]) };
  }
  if (layout === "escalier") {
    const step = (W - 44) / n, d = Math.min(step * 0.92, 40);
    for (let i = 0; i < n; i++) spots.push(at(22 + step * (i + 0.5), 92 - (i * (68 - d * 0.3)) / (n - 1), d));
    return { spots, stairs: step };
  }
  if (layout === "arc") {
    const cx = W / 2, cy = 126, rx = 156, ry = 92, pts = Array.from({ length: 241 }, (_, i) => { const a = Math.PI * (0.905 - (i / 240) * 0.81); return [cx + rx * Math.cos(a), cy - ry * Math.sin(a)]; });
    const far = pts.reduce((s, p, i) => [...s, i ? s[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0], []), m = n - 1, gap = far[240] / (m - 1 || 1), d = Math.min(gap * 0.9, 34);
    for (let i = 0; i < m; i++) { const p = pts[far.findIndex((v) => v >= gap * i - 0.01)] ?? pts[240]; spots.push(at(p[0], p[1], d)); }
    return { spots: [...spots, at(cx, 88, 56)], path: pts };
  }
  if (layout === "cadeau") {
    const m = n - 1, rows = m <= 5 ? 1 : 2, cols = Math.ceil(m / rows), cell = 222 / cols, d = Math.min(cell * 0.82, 44, rows > 1 ? 40 : 46);
    for (let i = 0; i < m; i++) { const r = Math.floor(i / cols), left = r === rows - 1 ? (cols * rows - m) / 2 : 0; spots.push(at(20 + cell * ((i % cols) + 0.5 + left), rows > 1 ? (r ? 87 : 36) : mid, d)); }
    return { spots: [...spots, at(W - 72, mid, 88)] };
  }
  const rows = n <= 6 ? 1 : 2, cols = Math.ceil(n / rows), cw = (W - 48) / cols, ch = (H - 28) / rows, d = Math.min(cw * 0.74, ch * 0.82, 46);
  for (let i = 0; i < n; i++) spots.push(at(24 + cw * ((i % cols) + 0.5), 14 + ch * (Math.floor(i / cols) + 0.5), d));
  return { spots };
}

// ------------------------------------------------------------------ behind the stamps: a second colour, a pattern, a frame
function paintGrad(g, key, bg, to) {
  const flat = (c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); }, line = (x0, y0, x1, y1, ...stops) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => f.addColorStop(k, c)); return f; };
  const round = (x, y, r, ...stops) => { const f = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([k, c]) => f.addColorStop(k, c)); return f; };
  flat(bg);
  if (key === "doux") flat(line(0, 0, 0, H, [0, bg], [1, to]));
  else if (key === "horizon") flat(line(0, 0, W, 0, [0, bg], [1, to]));
  else if (key === "diagonale") flat(line(40, -60, W - 40, H + 60, [0, bg], [1, to]));
  else if (key === "halo") flat(round(W / 2, H / 2, 200, [0, to], [1, bg]));
  else if (key === "coin") flat(round(W, H, 330, [0, to], [1, bg]));
  else if (key === "duo") { g.fillStyle = to; g.beginPath(); g.moveTo(W * 0.6, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W * 0.4, H); g.closePath(); g.fill(); }
  else if (key === "bandes") for (let i = 1; i < 6; i++) { const x = (i * (W + 74)) / 6 - 37; g.fillStyle = mix(bg, to, i / 5); g.beginPath(); g.moveTo(x + 37, 0); g.lineTo(W + 40, 0); g.lineTo(W + 40, H); g.lineTo(x - 37, H); g.closePath(); g.fill(); }
  else if (key === "collines" || key === "vagues") {
    for (let k = 1; k <= 3; k++) {
      const y0 = key === "vagues" ? 14 + k * 26 : 24 + k * 24, amp = key === "vagues" ? 8 : 17 - k * 2, turns = key === "vagues" ? 2.2 + k * 0.35 : 0.8 + k * 0.42;
      g.fillStyle = mix(bg, to, 0.12 + k * 0.29); g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 3) g.lineTo(x, y0 + amp * Math.sin((x / W) * TAU * turns + k * 2.1));
      g.lineTo(W, H); g.closePath(); g.fill();
    }
  } else if (key === "aurore") {
    for (const [x, y, r, c, a] of [[60, 10, 150, to, 0.95], [215, 118, 150, mix(to, "#FFFFFF", 0.22), 0.75], [350, 20, 140, mix(to, bg, 0.25), 0.9], [130, 130, 100, mix(to, "#000000", 0.18), 0.55]]) flat(round(x, y, r, [0, veil(c, a)], [1, veil(c, 0)]));
  } else if (key === "rayons") {
    g.fillStyle = to; g.beginPath();
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, b = a + TAU / 36; g.moveTo(W / 2, H * 0.62); g.lineTo(W / 2 + 420 * Math.cos(a), H * 0.62 + 420 * Math.sin(a)); g.lineTo(W / 2 + 420 * Math.cos(b), H * 0.62 + 420 * Math.sin(b)); g.closePath(); }
    g.fill();
  } else if (key === "couchant") for (let i = 0; i < 5; i++) { g.fillStyle = mix(bg, to, (i + 1) / 5); g.beginPath(); g.arc(W / 2, H + 22, 196 - i * 33, 0, TAU); g.fill(); }
}
function paintFrame(g, key, color, bg) {
  g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineCap = "round"; g.lineJoin = "round";
  const box = (m, r, w, dash = []) => { g.lineWidth = w; g.setLineDash(dash); g.beginPath(); g.moveTo(m + r, m); g.arcTo(W - m, m, W - m, H - m, r); g.arcTo(W - m, H - m, m, H - m, r); g.arcTo(m, H - m, m, m, r); g.arcTo(m, m, W - m, m, r); g.closePath(); g.stroke(); g.setLineDash([]); };
  const each = (f) => { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.save(); g.translate(x * W, y * H); g.scale(x ? -1 : 1, y ? -1 : 1); f(); g.restore(); } };
  if (key === "filet") box(5.5, 9, 1.5);
  else if (key === "double") { box(4.5, 9, 1.8); box(8.5, 6, 0.8); }
  else if (key === "pointille") box(5.5, 9, 2.2, [0.01, 5.6]);
  else if (key === "coins") each(() => { g.lineWidth = 2.2; g.beginPath(); g.moveTo(6, 24); g.lineTo(6, 12); g.arcTo(6, 6, 12, 6, 6); g.lineTo(24, 6); g.stroke(); });
  else if (key === "deco") each(() => {
    g.lineCap = "butt"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(W / 2, 5); g.lineTo(24, 5); g.lineTo(24, 11); g.lineTo(17, 11); g.lineTo(17, 17); g.lineTo(11, 17); g.lineTo(11, 24); g.lineTo(5, 24); g.lineTo(5, H / 2); g.stroke();
    g.beginPath(); g.arc(5.5, 5.5, 2.4, 0, TAU); g.fill();
  });
  else if (key === "perfore") {
    g.fillStyle = bg; for (let i = 0; i < 9; i++) for (const x of [0, W]) { g.beginPath(); g.arc(x, 7.2 + i * 13.6, 4.2, 0, TAU); g.fill(); }
    g.lineWidth = 1.4; g.setLineDash([3, 4]); for (const x of [11, W - 11]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, H - 6); g.stroke(); }
  }
  g.restore();
}

// ------------------------------------------------------------------ one stamp
const METAL = { or: [["#FFF7D0", "#F0CD5C", "#B67F1D", "#FAE491", "#9A6812"], "#573805"], argent: [["#FFFFFF", "#D8DDE5", "#8C96A5", "#F4F6F9", "#727C8A"], "#39414C"], cuivre: [["#FFE6D3", "#E7A57D", "#A0522B", "#F5C5A4", "#7C3A1B"], "#4B200C"] };
/** What a stamp shows in colours: a drawing ("colour"), or the logo of the shop ("drawing", "round" or "box": see logoStamp in card-images.js).
 *  reads(colour): whether most of it can be seen on that colour. */
export function pictureOf(cv, lay, edge = null) {
  const s = document.createElement("canvas"); s.width = s.height = 40; const g = s.getContext("2d", { willReadFrequently: true }); g.drawImage(cv, 0, 0, 40, 40);
  const p = g.getImageData(0, 0, 40, 40).data, tones = []; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 128) tones.push(lum(hexOf([p[i], p[i + 1], p[i + 2]])));
  return { cv, lay, edge, reads: (hex) => { const b = lum(hex); return tones.filter((a) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 1.5).length < tones.length * 0.42; } };
}
/** A drawing apart, laid afterwards: what is rubbed out of it leaves the card whole. */
function apart(g, k, x, y, d, f) {
  const s = Math.ceil(d * 1.7 * k), cv = document.createElement("canvas"); cv.width = cv.height = s;
  const q = cv.getContext("2d"); q.imageSmoothingQuality = "high"; q.translate(s / 2, s / 2); q.scale(k, k); f(q, s);
  g.drawImage(cv, x - s / 2 / k, y - s / 2 / k, s / k, s / k);
}
function tinted(g, pic, size, dy, ink) {                         // a logo that would not read in its own colours: in one
  const cv = document.createElement("canvas"); cv.width = pic.cv.width; cv.height = pic.cv.height; const q = cv.getContext("2d"); q.drawImage(pic.cv, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = ink; q.fillRect(0, 0, cv.width, cv.height);
  lay(g, { cv }, size, dy);
}
function lay(g, pic, size, dy, path) {                            // a coloured drawing, or the logo of the shop
  if (pic.lay === "round" || pic.lay === "box") {
    g.save(); g.clip(path); if (pic.lay === "box") { g.fillStyle = pic.edge; g.fillRect(-size, -size, size * 2, size * 2); }
    const f = pic.cv.width / pic.cv.height, h = pic.lay === "box" ? (size * 0.8) / Math.hypot(f, 1) : f >= 1 ? size * 1.14 : (size * 1.14) / f; g.drawImage(pic.cv, (-h * f) / 2, -h / 2 + dy, h * f, h); g.restore(); return;
  }
  const f = pic.cv.width / pic.cv.height, h = f >= 1 ? size / f : size; g.drawImage(pic.cv, (-h * f) / 2, -h / 2 + dy, h * f, h);
}
function paintStamp(g, s, S) {
  const { x, y, d, i } = s, { c, style, k } = S, on = i < S.count, goal = s.goal, shape = style.shape ?? "rond", finish = style.finish ?? "plein", empty = style.empty ?? "contour";
  const [room, down] = ROOM[shape] ?? [1, 0], r = d / 2, path = shapePath(shape, r), dy = down * r, chance = dice(i * 977 + 41);
  const prize = goal && style.goal ? { d: ICONS[style.goal], size: 0.56, stroke: SOLID.has(style.goal) ? 0 : 2.2 } : null, own = prize ? null : S.picture;
  // a coloured drawing that would melt into its disc gets a white one, or a dark one; the reward then keeps a ring of its colour
  const first = goal ? c.reward : S.stamp, melts = own?.lay === "colour" && (goal || !style.color) && !own.reads(first), base = melts ? (own.reads("#FFFFFF") ? "#FFFFFF" : "#17171B") : first;
  const mark = prize ?? stampMark(S.icon, { on, goal }), sign = (q, ink, grow = 1, alpha = 1) => mark && paintMark(q, { ...mark, size: mark.size * room * grow }, 0, dy, d, ink, alpha);
  const inside = (q, ink, big = 0.74, pathToo = path) => (own?.lay === "drawing" && !own.reads(base) ? tinted(q, own, d * 0.74 * room, dy, ink) : own ? lay(q, own, d * (own.lay === "round" || own.lay === "box" ? 1 : big * room), dy, pathToo) : sign(q, ink));
  g.save(); g.translate(x, y);
  if (!on) {
    // still to win: pale, clear enough to be counted; the reward keeps its colour
    const dark = S.behind === "photo" ? 0.88 : S.behind ? 0.62 : 0.46, tone = goal ? c.reward : veil(c.fg, dark), lw = Math.max(1.6, d * 0.055), wide = empty === "point" ? 0 : 1;
    if (finish === "nu" && empty === "contour") {
      if (goal && !own) sign(g, c.reward, 1.42); else ghost(g, S, s, own, sign, d, room, dy);
      if (goal && own) starAt(g, r * 0.7, -r * 0.62, r * 0.3, c.reward);
      g.restore(); return;
    }
    if (wide) {
      if (S.behind || goal || empty === "pale") { g.fillStyle = goal ? (S.behind ? veil(c.bg, S.busy ? 0.92 : 0.72) : mix(c.bg, c.reward, 0.18)) : empty === "pale" ? veil(c.fg, S.behind ? 0.26 : 0.17) : veil(c.bg, S.busy ? 0.9 : S.behind === "photo" ? 0.45 : 0.4); g.fill(path); }
      if (empty !== "pale" || goal) { g.save(); g.clip(path); g.lineWidth = lw * 2; g.strokeStyle = tone; if (empty === "pointille" && !goal) { g.lineCap = "round"; g.setLineDash([d * 0.075, d * 0.125]); } g.stroke(path); g.restore(); }
    } else { g.fillStyle = tone; g.beginPath(); g.arc(0, dy, goal ? r * 0.42 : Math.max(2.6, r * 0.2), 0, TAU); g.fill(); }
    if (empty === "numero" && !goal) { g.fillStyle = tone; g.font = `800 ${d * 0.42}px 'Plus Jakarta Sans', system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), 0, dy + d * 0.025); }
    else if (empty === "vide" && !goal) { /* the ring alone */ } else if (empty !== "point" || goal) { if (empty === "point") sign(g, inkOn(c.reward, c.bg), 0.5); else if (own) ghost(g, S, s, own, sign, d, room, dy); else sign(g, tone); }
    g.restore(); return;
  }
  const ink = inkOn(base, goal ? c.onReward : c.bg), shade = (blur, off, a = 0.34) => { g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur * d * k; g.shadowOffsetY = off * d * k; }, clear = () => { g.shadowColor = "transparent"; g.shadowBlur = g.shadowOffsetY = 0; };
  if (finish === "contour") {
    if (S.behind) { g.fillStyle = veil(c.bg, 0.55); g.fill(path); }
    g.save(); g.clip(path); g.lineWidth = d * 0.17; g.strokeStyle = first; g.stroke(path); g.restore(); inside(g, first, 0.66);
  } else if (finish === "nu") {
    if (own) { shade(0.07, 0.03, 0.22); lay(g, own, d * 1.06 * room, 0, path); clear(); if (goal) starAt(g, r * 0.7, -r * 0.62, r * 0.32, c.reward); } else sign(g, first, 1.42);
  } else if (finish === "encre") {
    // a rubber stamp: two rings, never quite straight, the ink a little worn
    apart(g, k, 0, 0, d, (q, size) => {
      q.rotate((chance() - 0.5) * 0.42); q.strokeStyle = first; q.save(); q.clip(path); q.lineWidth = d * 0.17; q.stroke(path); q.restore();
      const small = shapePath(shape, r * 0.77); q.lineWidth = d * 0.028; q.stroke(small); if (own) { lay(q, own, d * 0.56 * room, dy, small); if (own.lay === "colour") { q.globalCompositeOperation = "source-atop"; q.fillStyle = veil(first, 0.94); q.fillRect(-d, -d, d * 2, d * 2); } } else sign(q, first, 0.82);
      q.globalCompositeOperation = "destination-out"; q.fillStyle = "#000";
      for (let j = 0; j < 46; j++) { const a = chance() * TAU, m = Math.sqrt(chance()) * r * 1.06, w = d * (0.006 + chance() ** 3 * 0.034); q.globalAlpha = 0.35 + chance() * 0.6; q.beginPath(); q.arc(m * Math.cos(a), m * Math.sin(a), w, 0, TAU); q.fill(); }
      const f = q.createLinearGradient(-r, -r, r, r), turn = chance() < 0.5; f.addColorStop(0, `rgba(0,0,0,${turn ? 0.34 : 0})`); f.addColorStop(0.5, "rgba(0,0,0,0)"); f.addColorStop(1, `rgba(0,0,0,${turn ? 0 : 0.34})`); q.globalAlpha = 1; q.fillStyle = f; q.fillRect(-size, -size, size * 2, size * 2);
    });
  } else if (finish === "relief") {
    shade(0.16, 0.08); const f = g.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.25); f.addColorStop(0, mix(base, "#FFFFFF", 0.42)); f.addColorStop(0.5, base); f.addColorStop(1, mix(base, "#000000", 0.3)); g.fillStyle = f; g.fill(path); clear();
    g.save(); g.clip(path); g.lineWidth = d * 0.05; g.strokeStyle = "rgba(255,255,255,.34)"; g.translate(0, d * 0.03); g.stroke(path); g.restore();
    if (own) inside(g, ink); else { sign(g, ink === "#FFFFFF" || lum(ink) > 0.5 ? "rgba(0,0,0,.28)" : "rgba(255,255,255,.5)", 1, 1); g.translate(0, -d * 0.022); sign(g, ink); }
  } else if (finish === "autocollant") {
    g.rotate((chance() - 0.5) * 0.3); shade(0.13, 0.05, 0.36); g.lineJoin = "round"; g.lineWidth = d * 0.17; g.strokeStyle = "#FFFFFF"; const less = shapePath(shape, r * 0.9); g.stroke(less); clear(); g.fillStyle = base; g.fill(less);
    if (own) lay(g, own, d * (own.lay === "round" || own.lay === "box" ? 0.9 : 0.72 * room), dy, less); else sign(g, ink, 0.94);
  } else if (METAL[finish]) {
    const [[a, b, e, h, l], deep] = METAL[finish], f = g.createLinearGradient(-r, -r, r, r); [[0, a], [0.28, b], [0.52, e], [0.72, h], [1, l]].forEach(([p, v]) => f.addColorStop(p, v));
    shade(0.1, 0.05, 0.3); g.fillStyle = f; g.fill(path); clear();
    g.save(); g.clip(path); g.lineWidth = d * (goal ? 0.15 : 0.05); g.strokeStyle = goal ? c.reward : veil(deep, 0.55); g.stroke(path); g.restore(); g.lineWidth = d * 0.022; g.strokeStyle = veil("#FFFFFF", 0.62); g.stroke(shapePath(shape, r * 0.83));
    if (own) inside(g, deep, 0.62); else { g.translate(d * 0.012, d * 0.02); sign(g, "rgba(255,255,255,.62)", 0.92); g.translate(-d * 0.012, -d * 0.02); sign(g, deep, 0.92); }
  } else if (finish === "neon") {
    const less = shapePath(shape, r * 0.9), core = mix(first, "#FFFFFF", 0.72), glow = (w, f) => { for (const [b, a] of lum(first) > 0.7 ? [[0.3, 0.5], [0.12, 0.6]] : [[0.36, 0.95], [0.16, 0.9]]) { g.shadowColor = first; g.shadowBlur = b * d * k; g.shadowOffsetY = 0; g.globalAlpha = a; f(first, w); } clear(); g.globalAlpha = 1; f(core, w * 0.5); };
    g.lineJoin = "round"; glow(d * 0.075, (col, w) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(less); });
    if (own) lay(g, own, d * 0.6 * room, dy, less); else if (mark) glow(mark.stroke, (col, w) => paintMark(g, { ...mark, size: mark.size * room * 0.92, stroke: mark.stroke ? w : 0 }, 0, dy, d, col));
  } else {
    if (finish === "degrade") { const f = g.createLinearGradient(-r, -r, r, r), pale = !goal && lum(base) > 0.5; f.addColorStop(0, mix(base, "#FFFFFF", pale ? 0.12 : 0.4)); f.addColorStop(1, pale ? mix(base, c.reward, 0.8) : mix(base, "#000000", 0.16)); g.fillStyle = f; } else g.fillStyle = base;
    g.fill(path); inside(g, finish === "degrade" && !goal && lum(base) > 0.5 ? inkOn(mix(base, c.reward, 0.4), c.bg) : ink);
  }
  if (goal && melts && !["contour", "nu", "encre", "neon"].includes(finish) && !METAL[finish]) { g.save(); g.clip(path); g.lineWidth = d * 0.16; g.strokeStyle = c.reward; g.stroke(path); g.restore(); }
  g.restore();
}
/** A drawing that is not won yet: its shadow, or itself without its colours. */
function ghost(g, S, s, own, sign, d, room, dy) {
  if (!own) return sign(g, veil(S.c.fg, S.behind ? 0.6 : 0.42), (S.style.finish ?? "plein") === "nu" ? 1.42 : 1);
  apart(g, S.k, 0, 0, d, (q, size) => {
    const nu = (S.style.finish ?? "plein") === "nu", path = shapePath(S.style.shape ?? "rond", d / 2), draw = () => lay(q, own, d * (own.lay === "round" || own.lay === "box" ? 0.92 : (nu ? 1.06 : 0.74) * room), nu ? 0 : dy, path);
    draw(); q.globalCompositeOperation = "saturation"; q.fillStyle = "#808080"; q.fillRect(-size, -size, size * 2, size * 2);          // grey, and paler on a dark card
    if (lum(S.c.bg) < 0.22) { q.globalCompositeOperation = "source-over"; q.fillStyle = "rgba(255,255,255,.42)"; q.fillRect(-size, -size, size * 2, size * 2); }
    q.globalCompositeOperation = "destination-in"; draw(); q.fillStyle = `rgba(0,0,0,${S.behind === "photo" ? 0.62 : 0.4})`; q.fillRect(-size, -size, size * 2, size * 2);
  });
}

// ------------------------------------------------------------------ the bar that goes up
function paintGauge(g, S) {
  const { c, n, count } = S, x0 = 24, x1 = W - 92, h = 26, y = H / 2, m = n - 1, gap = 3.2, w = (x1 - x0 - gap * (m - 1)) / m, full = Math.min(count, m);
  for (let i = 0; i < m; i++) {
    const x = x0 + i * (w + gap), a = i === 0 ? h / 2 : 3, b = i === m - 1 ? h / 2 : 3, done = i < full, mid = S.mids.includes(i);
    g.beginPath(); g.moveTo(x + a, y - h / 2); g.arcTo(x + w, y - h / 2, x + w, y + h / 2, b); g.arcTo(x + w, y + h / 2, x, y + h / 2, b); g.arcTo(x, y + h / 2, x, y - h / 2, a); g.arcTo(x, y - h / 2, x + w, y - h / 2, a); g.closePath();
    g.fillStyle = done ? (mid ? c.reward : S.stamp) : veil(c.fg, S.behind ? 0.3 : 0.18); g.fill(); if (mid && !done) { g.lineWidth = 2; g.strokeStyle = c.reward; g.stroke(); }
  }
  const spot = { x: W - 48, y, d: 64, i: n - 1, goal: true }, head = x0 + (full ? full * (w + gap) - gap : 0);
  paintStamp(g, spot, S);
  if (full < m || count < n) paintStamp(g, { x: Math.max(x0 + 14, Math.min(head, x1 - 6)), y, d: 44, i: -1, goal: false }, S.style.finish === "nu" ? { ...S, style: { ...S.style, finish: "plein" } } : S);
}

// ------------------------------------------------------------------ the drawings that fill up
const wedge = (g, x, y, r0, r1, a, b) => { g.beginPath(); g.moveTo(x + r0 * Math.cos(a), y + r0 * Math.sin(a)); g.arc(x, y, r1, a, b); g.lineTo(x + r0 * Math.cos(b), y + r0 * Math.sin(b)); if (r0 > 0.5) g.arc(x, y, r0, b, a, true); g.closePath(); };
const starAt = (g, x, y, r, color) => { g.save(); g.translate(x, y); g.fillStyle = color; g.fill(shapePath("etoile", r)); g.restore(); };
const level = (S) => S.count / S.n;
function liquid(g, S, path, box, color, top = null) {            // fills a closed shape up to the count, with a soft wave on top
  const [x0, y0, x1, y1] = box, y = y1 - (y1 - y0) * level(S);
  if (!S.count) return y;
  g.save(); g.clip(path); g.beginPath(); g.moveTo(x0 - 4, y1 + 4);
  for (let x = x0 - 4; x <= x1 + 4; x += 2) g.lineTo(x, S.count >= S.n ? y0 - 6 : y + 2.6 * Math.sin((x - x0) / 9 + S.count));
  g.lineTo(x1 + 4, y1 + 4); g.closePath(); g.fillStyle = color; g.fill(); if (top) top(y); g.restore();
  return y;
}
const PAINT = {
  pizza(g, S) {
    const { c, n, count } = S, x = W / 2, y = H / 2, R = 55, st = TAU / n, a0 = -Math.PI / 2, gap = count < n ? 1.3 : 0;
    g.fillStyle = veil(c.fg, S.behind ? 0.2 : 0.09); g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
    g.strokeStyle = veil(c.fg, 0.4); g.lineWidth = 1.3; for (let i = count; i < n; i++) { wedge(g, x, y, 0, R - 0.7, a0 + i * st, a0 + (i + 1) * st); g.stroke(); }
    for (let i = 0; i < count; i++) {
      const a = a0 + i * st, b = a + st, m = (a + b) / 2, q = dice(i * 53 + 7), cx = x + gap * Math.cos(m), cy = y + gap * Math.sin(m), put = (r, t, w, col) => { g.fillStyle = col; g.beginPath(); g.arc(cx + r * Math.cos(t), cy + r * Math.sin(t), w, 0, TAU); g.fill(); };
      g.fillStyle = "#C97A2E"; wedge(g, cx, cy, 0, R, a, b); g.fill(); g.fillStyle = "#E9A548"; wedge(g, cx, cy, 0, R * 0.95, a, b); g.fill(); g.fillStyle = "#D8452B"; wedge(g, cx, cy, 0, R * 0.86, a, b); g.fill(); g.fillStyle = "#FFCF56"; wedge(g, cx, cy, 0, R * 0.81, a, b); g.fill();
      g.save(); wedge(g, cx, cy, 0, R * 0.81, a, b); g.clip(); put(R * 0.6, m + (q() - 0.5) * st * 0.3, R * 0.115, "#B8301F"); put(R * 0.6, m + (q() - 0.5) * st * 0.1, R * 0.08, "#D64A33"); if (i % 2) put(R * 0.33, m, R * 0.08, "#B8301F");
      put(R * (0.42 + q() * 0.1), a + st * 0.24, R * 0.045, "#4F8B3B"); put(R * 0.72, b - st * 0.2, R * 0.04, "#2E2A25"); g.restore();
    }
    prize(g, S, x + R * 0.66 * Math.cos(a0 - st / 2), y + R * 0.66 * Math.sin(a0 - st / 2), 9); for (const i of S.mids) if (i >= count) starAt(g, x + R * 0.66 * Math.cos(a0 + (i + 0.5) * st), y + R * 0.66 * Math.sin(a0 + (i + 0.5) * st), 6, c.reward);
  },
  agrume(g, S) {
    const { c, n, count } = S, x = W / 2, y = H / 2, R = 55, st = TAU / n, a0 = -Math.PI / 2, [peel, pulp, light] = S.style.color ? [S.stamp, mix(S.stamp, "#FFFFFF", 0.18), mix(S.stamp, "#FFFFFF", 0.5)] : ["#F28C1C", "#FFA62B", "#FFC771"];
    g.fillStyle = peel; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.fillStyle = "#FFF3DA"; g.beginPath(); g.arc(x, y, R * 0.9, 0, TAU); g.fill();
    for (let i = 0; i < n; i++) {
      const a = a0 + i * st, b = a + st, m = (a + b) / 2, cx = x + 3.4 * Math.cos(m), cy = y + 3.4 * Math.sin(m), t = Math.min(0.05, st * 0.1), goal = i === n - 1 || S.mids.includes(i);
      g.lineJoin = "round"; wedge(g, cx, cy, 0, R * 0.78, a + t, b - t); g.lineWidth = 3; g.fillStyle = g.strokeStyle = i < count ? (goal ? c.reward : pulp) : goal ? mix("#FFF3DA", c.reward, 0.28) : "#F3E3C1"; g.fill(); g.stroke();
      if (i < count) { g.strokeStyle = goal ? veil("#FFFFFF", 0.4) : light; g.lineWidth = 1.5; g.lineCap = "round"; for (const k of [-0.22, 0.05, 0.27]) { g.beginPath(); g.moveTo(cx + R * 0.36 * Math.cos(m + k * st), cy + R * 0.36 * Math.sin(m + k * st)); g.lineTo(cx + R * (0.62 - Math.abs(k) * 0.3) * Math.cos(m + k * st), cy + R * (0.62 - Math.abs(k) * 0.3) * Math.sin(m + k * st)); g.stroke(); } }
    }
  },
  fleur(g, S) {
    const { c, n, count } = S, x = W / 2, y = H / 2, R = 55, st = TAU / n, far = R * 0.6, long = R * 0.42, wide = Math.min(long * 0.62, far * Math.tan(st / 2) * 1.06);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * st, goal = i === n - 1 || S.mids.includes(i), on = i < count, color = goal ? c.reward : S.stamp; g.save(); g.translate(x + far * Math.cos(a), y + far * Math.sin(a)); g.rotate(a); g.beginPath(); g.ellipse(0, 0, long, wide, 0, 0, TAU);
      if (on) { const f = g.createLinearGradient(-long, 0, long, 0); f.addColorStop(0, mix(color, c.bg, 0.34)); f.addColorStop(1, color); g.fillStyle = f; g.fill(); } else { if (S.behind) { g.fillStyle = veil(c.bg, 0.4); g.fill(); } g.setLineDash([3, 3.4]); g.lineWidth = 1.5; g.strokeStyle = goal ? c.reward : veil(c.fg, 0.55); g.stroke(); }
      g.restore();
    }
    g.fillStyle = "#F4BE3F"; g.beginPath(); g.arc(x, y, R * 0.25, 0, TAU); g.fill(); g.fillStyle = "#C98A1B"; for (let j = 0; j < 9; j++) { const a = j * 2.4, m = R * 0.055 * Math.sqrt(j); g.beginPath(); g.arc(x + m * 1.25 * Math.cos(a), y + m * 1.25 * Math.sin(a), 1.35, 0, TAU); g.fill(); }
  },
  tasse(g, S) {
    const { c } = S, x = W / 2 - 6, y = H / 2 + 9, p = new Path2D(), line = 3.2; p.moveTo(x - 45, y - 34); p.lineTo(x + 45, y - 34); p.bezierCurveTo(x + 45, y + 6, x + 36, y + 34, x + 14, y + 34); p.lineTo(x - 14, y + 34); p.bezierCurveTo(x - 36, y + 34, x - 45, y + 6, x - 45, y - 34); p.closePath();
    g.lineCap = g.lineJoin = "round"; g.strokeStyle = c.fg; g.lineWidth = 6.4; g.beginPath(); g.moveTo(x + 44, y - 20); g.bezierCurveTo(x + 70, y - 24, x + 68, y + 14, x + 37, y + 13); g.stroke();
    g.fillStyle = mix(c.bg, c.fg, 0.14); g.fill(p); const box = [x - 45, y - 33, x + 45, y + 33];
    liquid(g, S, p, box, "#6B3B1C", (top) => { if (S.count < S.n) { g.strokeStyle = "#C98D50"; g.lineWidth = 3.4; g.beginPath(); for (let q = -48; q <= 48; q += 3) g.lineTo(x + q, top + 2.6 * Math.sin((q + 45) / 9 + S.count) + 1.6); g.stroke(); } else { g.fillStyle = "#C98D50"; g.fillRect(x - 50, y - 36, 100, 8); } });
    ticks(g, S, x + 25, box, 9); g.strokeStyle = c.fg; g.lineWidth = line; g.stroke(p); g.lineWidth = 4; g.beginPath(); g.moveTo(x - 50, y + 45); g.lineTo(x + 50, y + 45); g.stroke();
    if (S.count) { g.globalAlpha = 0.25 + 0.75 * level(S); g.lineWidth = 3; g.strokeStyle = S.count >= S.n ? c.reward : c.fg; for (const q of [-20, 0, 20]) { g.beginPath(); g.moveTo(x + q, y - 42); g.bezierCurveTo(x + q - 7, y - 48, x + q + 7, y - 54, x + q, y - 62); g.stroke(); } g.globalAlpha = 1; }
  },
  chope(g, S) {
    const { c } = S, x = W / 2 - 8, y = H / 2 + 6, p = new Path2D(), l = x - 32, r = x + 32, t = y - 38, b = y + 48; p.moveTo(l, t); p.lineTo(r, t); p.lineTo(r, b - 9); p.arcTo(r, b, r - 9, b, 9); p.lineTo(l + 9, b); p.arcTo(l, b, l, b - 9, 9); p.closePath();
    g.lineCap = g.lineJoin = "round"; g.strokeStyle = c.fg; g.lineWidth = 6.4; g.beginPath(); g.moveTo(r, t + 18); g.bezierCurveTo(r + 28, t + 16, r + 28, b - 20, r, b - 22); g.stroke(); g.fillStyle = mix(c.bg, c.fg, 0.14); g.fill(p);
    const y0 = liquid(g, S, p, [l, t + 6, r, b], "#F0A823"); g.save(); g.clip(p); g.fillStyle = veil("#FFFFFF", 0.22); if (S.count) for (const q of [l + 12, x, r - 16]) g.fillRect(q, y0 + 14, 5, b - y0 - 24);
    if (S.count) { const q = dice(5); g.fillStyle = veil("#FFFFFF", 0.7); for (let j = 0; j < 12; j++) { const by = b - q() * (b - y0) * 0.86, bx = l + 8 + q() * 48; if (by > y0 + 10) { g.beginPath(); g.arc(bx, by, 1 + q() * 1.2, 0, TAU); g.fill(); } } } g.restore();
    ticks(g, S, r - 13, [l, t + 6, r, b], 8); g.strokeStyle = c.fg; g.lineWidth = 3.2; g.stroke(p);
    if (S.count) { const f = S.count >= S.n, fy = f ? t - 1 : y0 + 1; g.fillStyle = "#FFFDF6"; g.beginPath(); for (const [q, w] of f ? [[-29, 9], [-15, 12], [2, 13], [18, 11], [30, 9]] : [[-23, 7], [-9, 8.5], [7, 8], [22, 7]]) { g.moveTo(x + q + w, fy); g.arc(x + q, fy, w, 0, TAU); } g.fill(); if (f) { g.beginPath(); g.moveTo(l + 6, fy); g.lineTo(l + 6, fy + 22); g.arc(l + 10.5, fy + 22, 4.5, Math.PI, 0, true); g.lineTo(l + 15, fy); g.fill(); } }
  },
  coeur(g, S) { jar(g, S, "coeur", 50, S.style.color ? S.stamp : S.c.reward, 2); },
  goutte(g, S) { jar(g, S, "goutte", 46, S.style.color ? S.stamp : "#3EA6EE", 1); },
  bougies(g, S) {
    const { c, n, count } = S, l = 46, r = W - 46, top = 82, step = (r - l - 26) / (n - 1), w = Math.min(10, step * 0.42), cake = S.style.color ? S.stamp : "#F6D9B8", icing = "#FFFFFF";
    for (let i = 0; i < n; i++) {
      const x = l + 13 + i * step, goal = i === n - 1 || S.mids.includes(i), h = goal ? 38 : 31, on = i < count, q = goal ? c.reward : S.style.color ? mix(S.stamp, "#FFFFFF", 0.35) : ["#F26B8A", "#5AB6E8", "#F5B63F", "#6CC08B"][i % 4];
      if (on) { const f = g.createRadialGradient(x, top - h - 9, 1, x, top - h - 9, 19); f.addColorStop(0, "rgba(255,206,84,.75)"); f.addColorStop(1, "rgba(255,206,84,0)"); g.fillStyle = f; g.fillRect(x - 20, top - h - 30, 40, 40); }
      g.save(); g.beginPath(); g.moveTo(x - w / 2, top + 6); g.lineTo(x - w / 2, top - h + 2); g.arcTo(x - w / 2, top - h, x, top - h, 2); g.arcTo(x + w / 2, top - h, x + w / 2, top - h + 2, 2); g.lineTo(x + w / 2, top + 6); g.closePath(); g.fillStyle = on ? q : mix(c.bg, c.fg, 0.3); g.fill(); g.clip(); g.strokeStyle = veil("#FFFFFF", on ? 0.55 : 0.2); g.lineWidth = 2.6; for (let j = 0; j < 6; j++) { g.beginPath(); g.moveTo(x - w, top - h + j * 9 + 7); g.lineTo(x + w, top - h + j * 9); g.stroke(); } g.restore();
      g.strokeStyle = on ? "#4A3420" : veil(c.fg, 0.6); g.lineWidth = 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, top - h); g.lineTo(x, top - h - 4); g.stroke();
      if (on) { const z = 7.2; g.save(); g.translate(x, top - h - 10.5); g.fillStyle = "#FF8A1E"; g.fill(shapePath("goutte", z)); g.translate(0, 1.8); g.fillStyle = "#FFE27A"; g.fill(shapePath("goutte", z * 0.55)); g.restore(); }
      if (goal && !on) starAt(g, x, top - h - 12, 6.5, c.reward);
    }
    const b = H - 6; g.fillStyle = mix(cake, "#5A3416", 0.12); g.beginPath(); g.moveTo(l - 12, top + 6); g.lineTo(r + 12, top + 6); g.lineTo(r + 12, b - 5); g.arcTo(r + 12, b, r + 7, b, 5); g.lineTo(l - 7, b); g.arcTo(l - 12, b, l - 12, b - 5, 5); g.closePath(); g.fill();
    g.fillStyle = icing; g.beginPath(); g.moveTo(l - 16, top + 3); g.arcTo(l - 16, top - 3, l, top - 3, 6); g.lineTo(r + 10, top - 3); g.arcTo(r + 16, top - 3, r + 16, top + 3, 6); const m = 13, s = (r - l + 32) / m; for (let j = 0; j < m; j++) { const x = r + 16 - j * s; g.lineTo(x, top + 7); g.quadraticCurveTo(x, top + 13 + (j % 3) * 4, x - s / 2, top + 13 + (j % 3) * 4); g.quadraticCurveTo(x - s, top + 13 + (j % 3) * 4, x - s, top + 7); } g.closePath(); g.fill();
    g.strokeStyle = veil("#5A3416", 0.18); g.lineWidth = 2; g.beginPath(); g.moveTo(l - 12, b - 8); g.lineTo(r + 12, b - 8); g.stroke();
  },
  guirlande(g, S) {
    const { c, n, count } = S, dip = (x) => { const k = ((x / W) * 2) % 1; return 10 + 44 * 4 * k * (1 - k) * (1 - 0.12 * (1 - k)); }, step = W / n, z = Math.min(step * 0.42, 15);
    g.strokeStyle = veil(c.fg, 0.75); g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 3) g[x ? "lineTo" : "moveTo"](x, dip(x)); g.stroke();
    const tones = S.style.color ? [S.stamp, mix(S.stamp, "#FFFFFF", 0.4)] : ["#FFD257", "#FF8A5B", "#7ED0C0", "#F78FB3"];
    for (let i = 0; i < n; i++) {
      const x = step * (i + 0.5), y = dip(x), goal = i === n - 1 || S.mids.includes(i), on = i < count, col = goal ? c.reward : tones[i % tones.length], r = goal ? z * 1.12 : z;
      g.fillStyle = veil(c.fg, 0.9); g.fillRect(x - r * 0.34, y - 1, r * 0.68, r * 0.62); g.save(); g.translate(x, y + r * 0.5 + r * 1.12); g.rotate(Math.PI); const p = shapePath("goutte", r);
      if (on) { g.shadowColor = col; g.shadowBlur = 16 * S.k; g.fillStyle = col; g.fill(p); g.fill(p); g.shadowColor = "transparent"; g.shadowBlur = 0; g.fillStyle = veil("#FFFFFF", 0.55); g.beginPath(); g.ellipse(r * 0.32, r * 0.42, r * 0.17, r * 0.34, -0.5, 0, TAU); g.fill(); }
      else { g.fillStyle = veil(S.behind ? c.bg : c.fg, S.behind ? 0.45 : 0.1); g.fill(p); g.lineWidth = 1.7; g.strokeStyle = goal ? c.reward : veil(c.fg, 0.55); g.stroke(p); }
      g.restore(); if (goal && !on) starAt(g, x, y + r * 1.4, r * 0.42, c.reward);
    }
  },
  livres(g, S) {
    const { c, n, count } = S, q = dice(n * 7 + 3), floor = 106, cell = Math.min((W - 56) / n, 36), x0 = (W - cell * n) / 2, tones = S.style.color ? [S.stamp, mix(S.stamp, "#FFFFFF", 0.35), mix(S.stamp, "#000000", 0.28)] : ["#E4572E", "#F3A712", "#2E86AB", "#6BA368", "#A23B72", "#E8D7B9"];
    for (let i = 0; i < n; i++) {
      const w = cell - 4 - q() * 4, h = 62 + q() * 28, x = x0 + i * cell + (cell - w) / 2, y = floor - h, goal = i === n - 1 || S.mids.includes(i), on = i < count, col = goal ? c.reward : tones[i % tones.length];
      g.beginPath(); g.moveTo(x, floor); g.lineTo(x, y + 3); g.arcTo(x, y, x + 3, y, 3); g.lineTo(x + w - 3, y); g.arcTo(x + w, y, x + w, y + 3, 3); g.lineTo(x + w, floor); g.closePath();
      if (on) { g.fillStyle = col; g.fill(); g.fillStyle = veil(lum(col) > 0.5 ? "#000000" : "#FFFFFF", 0.42); g.fillRect(x, y + 9, w, 2.6); g.fillRect(x, y + 14, w, 1.4); g.fillRect(x, floor - 13, w, 2.6); g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(x + w - 3, y + 1, 3, h - 1); if (goal) starAt(g, x + w / 2, y + h * 0.5, w * 0.27, c.onReward); }
      else { if (S.behind) { g.fillStyle = veil(c.bg, 0.4); g.fill(); } g.setLineDash([3, 3.6]); g.lineWidth = 1.5; g.strokeStyle = goal ? c.reward : veil(c.fg, 0.5); g.stroke(); g.setLineDash([]); if (goal) starAt(g, x + w / 2, y + h * 0.5, w * 0.25, c.reward); }
    }
    g.fillStyle = "#B07A48"; g.fillRect(x0 - 16, floor, cell * n + 32, 6); g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(x0 - 16, floor + 4.5, cell * n + 32, 1.5);
  },
  jardin(g, S) {
    const { c, n, count } = S, q = dice(n * 11 + 5), step = (W - 34) / n, ground = (x) => 104 + 5 * Math.sin(x / 48 + 1), z = Math.min(step * 0.46, 15), tones = S.style.color ? [S.stamp, mix(S.stamp, "#FFFFFF", 0.35)] : ["#F26B8A", "#F5B63F", "#8E7CE0", "#FF8A5B", "#FFFFFF"], stem = "#4F9A57";
    for (let i = 0; i < n; i++) {
      const x = 17 + step * (i + 0.5), h = 44 + q() * 30 + (i === n - 1 ? 8 : 0), base = ground(x) + 3, y = base - h, goal = i === n - 1 || S.mids.includes(i), on = i < count, col = goal ? c.reward : tones[i % tones.length], bend = (q() - 0.5) * 12, r = goal ? z * 1.1 : z; g.lineCap = "round";
      if (on) {
        g.strokeStyle = stem; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + bend, base - h * 0.5, x, y); g.stroke(); g.fillStyle = stem; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(x + bend * 0.4 + m * 6, base - h * (m > 0 ? 0.3 : 0.42), 6.4, 2.8, m * -0.6, 0, TAU); g.fill(); }
        const kind = i % 3; g.save(); g.translate(x, y); g.fillStyle = col; if (kind === 0) g.fill(shapePath("fleur", r)); else if (kind === 1) { for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(r * 0.52 * Math.sin((j * TAU) / 5), -r * 0.52 * Math.cos((j * TAU) / 5), r * 0.46, 0, TAU); g.fill(); } } else g.fill(shapePath("soleil", r * 0.94));
        g.fillStyle = lum(col) > 0.8 ? "#F4BE3F" : "#FFF1B8"; g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.fill(); g.restore();
      } else {
        g.strokeStyle = veil(c.fg, 0.5); g.lineWidth = 2; g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - 15); g.stroke(); g.beginPath(); g.moveTo(x, base - 12); g.quadraticCurveTo(x - 8, base - 13, x - 8, base - 21); g.quadraticCurveTo(x - 1, base - 20, x, base - 12); g.quadraticCurveTo(x + 8, base - 15, x + 8, base - 24); g.quadraticCurveTo(x + 1, base - 23, x, base - 12); g.fillStyle = veil(c.fg, 0.5); g.fill();
        if (goal) starAt(g, x, base - 34, 7.5, c.reward);
      }
    }
    g.fillStyle = mix(c.bg, "#3F7D48", 0.72); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 5) g.lineTo(x, ground(x)); g.lineTo(W, H); g.closePath(); g.fill();
  },
};
function jar(g, S, shape, r, color, drop) {
  const { c } = S; g.save(); g.translate(W / 2, H / 2 + drop); const p = shapePath(shape, r); g.fillStyle = mix(c.bg, c.fg, 0.13); g.fill(p); const box = [-r * 1.15, -r * (shape === "goutte" ? 1.02 : 0.94), r * 1.15, r * 1.02];
  liquid(g, S, p, box, color, () => { g.fillStyle = veil("#FFFFFF", 0.22); g.beginPath(); g.ellipse(-r * 0.5, -r * (shape === "goutte" ? -0.3 : 0.42), r * 0.13, r * 0.3, shape === "goutte" ? 0.2 : 0.6, 0, TAU); g.fill(); }); g.save(); g.clip(p); ticks(g, S, r * 0.4, box, 10); g.restore(); g.lineJoin = "round"; g.lineWidth = 3.4; g.strokeStyle = c.fg; g.stroke(p); g.restore();
}
/** A mark for every stamp on what fills up, and a star where a reward waits on the way. */
function ticks(g, S, x, [, y0, , y1], w) {
  g.save(); g.lineCap = "round"; g.lineWidth = 1.6;
  for (let i = 1; i < S.n; i++) { const y = y1 - ((y1 - y0) * i) / S.n, mid = S.mids.includes(i - 1); if (mid && i > S.count) { starAt(g, x + w / 2, y, 5.5, S.c.reward); continue; } g.strokeStyle = i <= S.count ? "rgba(255,255,255,.5)" : veil(S.c.fg, 0.42); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); }
  g.restore();
}
function prize(g, S, x, y, r) { if (S.count < S.n) starAt(g, x, y, r, S.c.reward); }

// ------------------------------------------------------------------ the whole strip
/**
 * The strip of a dressed card. c: cardColors(program). k: how many pixels a point has. art: { backdrop, picture }, the photo of the shop under
 * its veil and what its stamps show in colours ({ cv, lay }: see artOf in card-images.js).
 * back: only what lies behind the stamps. clear: without the plain colour of the card (see drawStrip in card-images.js).
 */
export function paintStyled(g, program, count, { c, k = 1, season = null, art = null, back = false, clear = false }) {
  const style = program.style ?? {}, n = program.stamps_required, photo = art?.backdrop ?? null, mid = program.mid_stamps && program.mid_reward_text ? program.mid_stamps - 1 : -1;
  const to = style.to ? calmTo(style.to, c.bg, c.fg) : mix(c.bg, c.fg, 0.22), stamp = style.color ?? c.fg, pattern = photo || season ? null : program.pattern;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.lineCap = "butt"; if (!clear) { g.fillStyle = c.bg; g.fillRect(0, 0, W, H); }
  if (photo) g.drawImage(photo, 0, 0, W, H); else if (style.grad) paintGrad(g, style.grad, c.bg, to);
  if (pattern) { const z = [0.7, 1, 1.6][(style.psize ?? 2) - 1]; g.save(); g.scale(z, z); paintPattern(g, pattern, c.fg, W / z, H / z, { force: [0.55, 1, 1.9][(style.pforce ?? 2) - 1], icon: program.stamp_icon }); g.restore(); }
  if (style.frame) paintFrame(g, style.frame, veil(c.fg, 0.62), c.bg);
  if (back) return g.restore();
  const behind = photo ? "photo" : style.grad ? "grad" : pattern ? "pattern" : null;
  const S = { c, k, n, count, style, stamp, behind, busy: !!pattern, icon: program.stamp_icon, picture: art?.picture ?? null, mids: mid >= 0 ? [mid] : [] }, plan = spotsOf(style.layout, n), fill = PAINT[style.layout];
  const holes = fill ? (["pizza", "agrume", "fleur", "tasse", "chope", "coeur", "goutte"].includes(style.layout) ? [{ x: W / 2, y: H / 2, r: 60 }] : plan.spots.map((s) => ({ x: s.x, y: s.y, r: 26 }))) : plan.spots.map((s) => ({ x: s.x, y: s.y, r: s.d / 2 }));
  if (season) paintSeason(g, season, c, W, H, holes, `strip:${n}`, !!photo, clear && !style.grad);
  if (fill) fill(g, S);
  else if (style.layout === "jauge") paintGauge(g, S);
  else {
    if (plan.path) {                                            // on a sheet apart: the line stops at the edge of each stamp
      const cv = document.createElement("canvas"); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
      const q = cv.getContext("2d"), last = plan.spots[Math.min(count, n) - 1], shape = style.finish === "nu" ? "rond" : style.shape, metal = METAL[style.finish]?.[0][1];
      const line = (pts, color) => { if (pts.length < 2) return; q.beginPath(); pts.forEach((p, i) => q[i ? "lineTo" : "moveTo"](...p)); q.strokeStyle = color; q.lineWidth = 3; q.lineCap = q.lineJoin = "round"; q.stroke(); };
      q.scale(k, k); line(plan.path, veil(c.fg, behind ? 0.45 : 0.3));
      if (count > 1) { const near = plan.path.reduce((b, p, i) => { const d = Math.hypot(p[0] - last.x, p[1] - last.y); return d < b[0] ? [d, i] : b; }, [Infinity, 0])[1]; line(count >= n && style.layout === "arc" ? plan.path : plan.path.slice(0, near + 1), metal ?? stamp); }
      q.globalCompositeOperation = "destination-out"; q.fillStyle = "#000"; for (const s of plan.spots) { q.save(); q.translate(s.x, s.y); q.fill(shapePath(shape, s.d / 2)); q.restore(); }
      g.drawImage(cv, 0, 0, W, H);
    }
    if (plan.stairs) { g.fillStyle = veil(c.fg, 0.12); g.beginPath(); g.moveTo(22, H); for (const s of plan.spots) { g.lineTo(s.x - plan.stairs / 2, s.y + s.d / 2 + 4); g.lineTo(s.x + plan.stairs / 2, s.y + s.d / 2 + 4); } g.lineTo(W - 22, H); g.closePath(); g.fill(); }
    plan.spots.forEach((s, i) => paintStamp(g, { ...s, i, goal: i === n - 1 || i === mid }, S));
  }
  g.restore();
}
/** One stamp in the middle of a square of that size: what a button of the editor shows. */
export function paintOne(g, program, size, { c, k = 1, on = true, goal = false, picture = null, d = size * 0.7 }) {
  const style = program.style ?? {};
  paintStamp(g, { x: size / 2, y: size / 2, d, i: on ? 0 : 6, goal }, { c, k, n: 10, count: 1, style, stamp: style.color ?? c.fg, behind: null, icon: program.stamp_icon, picture, mids: [] });
}
/** Where the last stamp fell, in hundredths of the strip: for the ring that flashes there. */
export function lastSpot(program, count) {
  const style = program.style ?? {}, n = program.stamps_required;
  if (isFill(style) || style.layout === "jauge" || !count) return null;
  const s = spotsOf(style.layout, n).spots[Math.min(count, n) - 1]; return { x: (s.x / W) * 100, y: (s.y / H) * 100, w: (s.d / W) * 100 };
}

// ------------------------------------------------------------------ the coloured drawings, loaded when a card needs one
let library = null;
const drawn = new Map();
export const loadDrawings = () => (library ??= import("./dessins.js").then((m) => m.ART).catch((e) => { library = null; throw e; }));
export const drawingSvg = (body, size = 32) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none">${body}</svg>`;
/** One of them, large enough for the largest stamp. null when there is none by that name. */
export function drawing(key) {
  if (!key) return Promise.resolve(null);
  if (!drawn.has(key)) drawn.set(key, loadDrawings().then(async (all) => {
    if (!all[key]) return null;
    const img = new Image(), cv = document.createElement("canvas"); img.src = `data:image/svg+xml,${encodeURIComponent(drawingSvg(all[key], 288))}`; await img.decode();
    cv.width = cv.height = 288; cv.getContext("2d").drawImage(img, 0, 0, 288, 288); return pictureOf(cv, "colour");
  }).catch((e) => { drawn.delete(key); throw e; }));
  return drawn.get(key);
}
