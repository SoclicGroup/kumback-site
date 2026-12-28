// Seasonal cards: six themes, drawn as small vector motifs around the stamps. The shop's colours stay.
// The same motifs and the same placement rules serve the Wallet strips (canvas) and the cards of the web pages (SVG).

/** The themes, in the order the dashboard shows them, with their usual period (month-day). */
export const SEASONS = [
  { key: "noel", from: "12-01", to: "12-31" },
  { key: "hiver", from: "01-01", to: "02-28" },
  { key: "valentin", from: "02-01", to: "02-14" },
  { key: "printemps", from: "03-20", to: "05-31" },
  { key: "ete", from: "06-21", to: "08-31" },
  { key: "automne", from: "09-22", to: "11-30" },
];

// The counter screen: the motifs around the words. Hundredths of the width and of the height, size (the screen is 44 high), which accent, turn.
const AROUND = [[-1.5, -1, 9, 0, -14], [15, -3, 8, 1, 18], [30, 1, 4.4, 2, 0], [47, -4, 10, 3, 24], [66, 2, 5, 4, -10], [84, -2, 9, 5, 12], [101, 10, 13, 6, -22], [100, 44, 5.4, 7, 30], [102, 88, 17, 8, 16],
  [82, 102, 8.4, 9, -18], [64, 98, 4.6, 10, 8], [50, 103, 9.6, 11, -26], [31, 101, 6.4, 12, 20], [13, 104, 10.4, 13, 6], [-2, 90, 7, 14, -30], [-2, 48, 4.4, 15, 14]];
// and those that come down slowly behind them
const FALLS = { noel: ["flake", "flake", "spark"], hiver: ["flake"], valentin: ["heart"], printemps: ["petal", "petal", "flower"], ete: ["sun", "citrus"], automne: ["leaf"] };
/** What the old tablets need of this file (site/build-ecran.ts writes it into one plain script). */
export const drawings = () => ({ motifs: MOTIFS, themes: THEMES, around: AROUND, falls: FALLS });
/** The season as it lies on the counter screen, small, for the dashboard. */
export function screenSvg(key, colors, w, h) {
  const sc = seasonColors(key, colors), T = THEMES[key], seen = {}, u = h / 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${AROUND.map(([x, y, size, i, turn]) => {
    const kind = T.accents[i % T.accents.length], m = { kind, accent: true, index: (seen[kind] = (seen[kind] ?? -1) + 1) };
    return `<g transform="translate(${f(x * w / 100)} ${f(y * h / 100)}) rotate(${turn}) scale(${f(size * u / 24)}) translate(-12 -12)">${MOTIFS[kind].map((p) => {
      const col = colourOf(m, p, sc), dim = p.role === "shine" ? ' opacity=".5"' : "";
      return p.stroke ? `<path d="${p.d}"${dim} fill="none" stroke="${col}" stroke-width="${p.stroke}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${p.d}"${dim} fill="${col}"/>`;
    }).join("")}</g>`;
  }).join("")}</svg>`;
}

/** The usual period of a theme, from today on: this year's if not over yet, else next year's. Dates as YYYY-MM-DD. */
export function defaultDates(key, today) {
  const s = SEASONS.find((x) => x.key === key);
  let y = Number(today.slice(0, 4));
  if (`${y}-${s.to}` < today) y += 1;
  const from = `${y}-${s.from}`, to = `${y}-${s.to}`;
  return { from: from < today ? today : from, to };
}

// ------------------------------------------------------------------ motifs, in a 24 x 24 box
const f = (v) => Math.round(v * 100) / 100;
const rad = (deg) => (deg * Math.PI) / 180;
const polar = (r, deg) => [12 + r * Math.cos(rad(deg)), 12 + r * Math.sin(rad(deg))];
const circle = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
const seg = (a, b) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
function starPath(points, outer, inner) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const p = polar(i % 2 ? inner : outer, -90 + (i * 180) / points);
    d += `${i ? "L" : "M"}${f(p[0])} ${f(p[1] + 0.6)}`;
  }
  return `${d}Z`;
}
function flakePath() {
  let d = "";
  for (let k = 0; k < 6; k++) {
    const a = k * 60 - 90, base = polar(6, a);
    d += seg(polar(0, a), polar(10.4, a));
    for (const s of [-1, 1]) d += seg(base, [base[0] + 3.6 * Math.cos(rad(a + s * 42)), base[1] + 3.6 * Math.sin(rad(a + s * 42))]);
  }
  return d;
}
const rays = (n, r0, r1, start = 0) => Array.from({ length: n }, (_, k) => seg(polar(r0, start + (k * 360) / n), polar(r1, start + (k * 360) / n))).join("");

// Each part: a path, filled or stroked, in the motif's colour ("main"), its second colour, or cut out in the card's colour.
const MOTIFS = {
  flake: [{ d: flakePath(), stroke: 1.7 }],
  star: [{ d: starPath(5, 10.6, 4.5) }],
  spark: [{ d: "M12 1.6C12.9 8.3 15.7 11.1 22.4 12C15.7 12.9 12.9 15.7 12 22.4C11.1 15.7 8.3 12.9 1.6 12C8.3 11.1 11.1 8.3 12 1.6Z" }],
  bauble: [
    { d: circle(12, 14.4, 7.4) },
    { d: "M9.7 4.9h4.6a.6.6 0 0 1 .6.6v2.3H9.1V5.5a.6.6 0 0 1 .6-.6Z", role: "second" },
    { d: "M12 4.9V2.2", stroke: 1.2, role: "second" },
    { d: "M7.9 13.2a4.4 4.4 0 0 1 2.6-3.1", stroke: 1.3, role: "shine" },
  ],
  heart: [{ d: "M12 20.6C12 20.6 3.2 15.3 3.2 9.2C3.2 6.4 5.3 4.3 8 4.3C9.7 4.3 11.2 5.2 12 6.6C12.8 5.2 14.3 4.3 16 4.3C18.7 4.3 20.8 6.4 20.8 9.2C20.8 15.3 12 20.6 12 20.6Z" }],
  flower: [
    { d: Array.from({ length: 5 }, (_, k) => { const p = polar(5.7, -90 + k * 72); return circle(p[0], p[1], 4.1); }).join("") },
    { d: circle(12, 12, 2.7), role: "second" },
  ],
  petal: [{ d: "M12 3C15.6 7.2 15.6 16.8 12 21C8.4 16.8 8.4 7.2 12 3Z" }],
  leaf: [
    { d: "M12 2.2C17.9 6.7 18.7 14.6 12 21.8C5.3 14.6 6.1 6.7 12 2.2Z" },
    { d: "M12 20.4V6.8M12 14.6L15 11.8M12 14.6L9 11.8", stroke: 1.15, role: "cut" },
  ],
  sun: [{ d: circle(12, 12, 4.6) }, { d: rays(8, 7.2, 10.6, 22.5), stroke: 1.9 }],
  citrus: [
    { d: circle(12, 12, 9.6) },
    { d: circle(12, 12, 7.7), stroke: 0.95, role: "cut" },
    { d: rays(6, 1.3, 7.2, 30), stroke: 1.15, role: "cut" },
  ],
  wave: [{ d: "M2.5 13.6C4.8 10.4 7.1 10.4 9.4 13.6S14 16.8 16.3 13.6S20.3 10.4 21.6 12", stroke: 1.9 }],
  dot: [{ d: circle(12, 12, 9) }],
};
// How much a motif may turn (degrees), so the decoration feels drawn by hand but never upside down where it matters.
const TURN = { flake: 60, star: 24, spark: 16, bauble: 14, heart: 34, flower: 72, petal: 360, leaf: 360, sun: 45, citrus: 60, wave: 18, dot: 0 };

// Accents are the coloured motifs, each kind with its own colours (dark cards, light cards); the texture is drawn
// in the card's text colour, see-through.
const THEMES = {
  noel: { accents: ["star", "bauble", "spark", "bauble", "star", "spark"], texture: ["flake", "dot", "spark", "dot"],
          dark: { star: ["#F4C752"], bauble: ["#EF4B3A", "#F4C752"], spark: ["#FFFFFF", "#F4C752"] },
          light: { star: ["#C8941A"], bauble: ["#C9311E", "#C8941A"], spark: ["#C8941A", "#C9311E"] },
          second: { dark: "#F4C752", light: "#B4840F" } },
  hiver: { accents: ["spark", "flake", "spark", "flake"], texture: ["flake", "dot", "flake", "dot"],
           dark: { spark: ["#FFFFFF", "#BFE7FB"], flake: ["#BFE7FB", "#FFFFFF"] },
           light: { spark: ["#2F7CC0", "#1F5C93"], flake: ["#5E9FD6", "#2F7CC0"] } },
  valentin: { accents: ["heart", "heart", "spark"], texture: ["heart"],
              dark: { heart: ["#FF7FA2", "#FFC4D4", "#EF4B3A"], spark: ["#FFC4D4", "#FFFFFF"] },
              light: { heart: ["#E0456B", "#EE88A6", "#C9311E"], spark: ["#E0456B", "#EE88A6"] } },
  printemps: { accents: ["flower", "flower", "petal"], texture: ["petal", "flower"],
               dark: { flower: ["#F8B9CE", "#FFFFFF", "#C9B3F2"], petal: ["#F8B9CE", "#FFFFFF"] },
               light: { flower: ["#E5779F", "#9A78D6", "#F09A6A"], petal: ["#E5779F", "#9A78D6"] },
               second: { dark: "#FFD54A", light: "#E7B524" } },
  ete: { accents: ["sun", "citrus", "sun", "citrus"], texture: ["wave"],
         dark: { sun: ["#FFC93C", "#FFE27F"], citrus: ["#FF8A3D", "#FFC93C"] },
         light: { sun: ["#E5A000", "#CF8E00"], citrus: ["#E8661A", "#E5A000"] } },
  automne: { accents: ["leaf", "leaf", "leaf"], texture: ["leaf"],
             dark: { leaf: ["#F2903F", "#E6B43F", "#E2604A"] }, light: { leaf: ["#D0661E", "#B98A1A", "#A9432C"] } },
};

// ------------------------------------------------------------------ colours
const rgbOf = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const luminance = (hex) => {
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = rgbOf(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** The colours of a theme on a given card: accents that stand out from the card, the see-through texture, the cut. */
export function seasonColors(key, colors) {
  const T = THEMES[key], dark = luminance(colors.bg) < 0.4;
  const pick = (list) => (list ?? []).filter((x) => contrast(x, colors.bg) >= 1.8);
  const accents = {};
  for (const kind of new Set(T.accents)) {
    accents[kind] = pick(T[dark ? "dark" : "light"][kind]);
    if (!accents[kind].length) accents[kind] = pick(T[dark ? "light" : "dark"][kind]);
    if (!accents[kind].length) accents[kind] = [colors.fg];
  }
  const second = T.second ? pick([T.second[dark ? "dark" : "light"]])[0] ?? colors.fg : colors.fg;
  return { accents, second, texture: colors.fg, textureAlpha: dark ? 0.15 : 0.12, bg: colors.bg, shine: "#FFFFFF" };
}

// ------------------------------------------------------------------ placement
function random(seedText) {
  let a = 2166136261;
  for (const ch of seedText) { a ^= ch.charCodeAt(0); a = Math.imul(a, 16777619); }
  return () => {            // mulberry32
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Where the motifs go in a w x h area. The texture is a staggered pattern over the whole area, like wrapping paper,
 * kept off the stamps; the coloured accents sit in the free spaces between the stamps, away from each other.
 * `holes`: the stamps, circles to keep clear. Same seed, same drawing (every strip of a card looks the same).
 */
export function seasonLayout(key, w, h, holes, seed, scale = 1) {
  const T = THEMES[key], rnd = random(`${key}:${seed}`);
  const texture = [], accents = [];
  const sx = 29 * scale, sy = 24 * scale;
  let i = 0;
  for (let row = 0, y = sy * 0.45; y < h + sy * 0.5; row++, y += sy) {
    for (let x = (row % 2 ? sx * 0.75 : sx * 0.25); x < w + sx * 0.5; x += sx, i++) {
      const kind = T.texture[(i + row) % T.texture.length];
      const size = (kind === "dot" ? 3.4 + rnd() * 1.6 : 9 + rnd() * 2.4) * scale;
      texture.push({ kind, x: x + (rnd() - 0.5) * 5 * scale, y: y + (rnd() - 0.5) * 4 * scale, size, accent: false, index: i, turn: (rnd() - 0.5) * TURN[kind] });
    }
  }
  const free = (x, y, r) => x - r >= 1 && y - r >= 1 && x + r <= w - 1 && y + r <= h - 1
    && holes.every((o) => Math.hypot(x - o.x, y - o.y) >= o.r + r + 3 * scale)
    && accents.every((p) => Math.hypot(x - p.x, y - p.y) >= p.r + r + 8 * scale);
  const seen = {};
  for (let k = 0; k < 9; k++) {
    const kind = T.accents[k % T.accents.length], size = (14.5 + rnd() * 5) * scale, r = size * 0.47;
    let best = null, bestGap = -1;
    for (let tries = 0, found = 0; tries < 500 && found < 30; tries++) {
      const x = rnd() * w, y = rnd() * h;
      if (!free(x, y, r)) continue;
      found++;
      const gap = accents.reduce((g, p) => Math.min(g, Math.hypot(x - p.x, y - p.y)), Infinity);
      if (gap > bestGap) { best = { x, y }; bestGap = gap; }
    }
    if (!best) continue;
    seen[kind] = (seen[kind] ?? -1) + 1;
    accents.push({ kind, x: best.x, y: best.y, r, size, accent: true, index: seen[kind], turn: (rnd() - 0.5) * TURN[kind] });
  }
  return { texture, accents, holes };
}

const colourOf = (m, part, sc) => part.role === "cut" ? sc.bg : part.role === "shine" ? sc.shine
  : part.role === "second" ? (m.accent ? sc.second : sc.bg) : m.accent ? sc.accents[m.kind][m.index % sc.accents[m.kind].length] : sc.texture;
const alphaOf = (m, part, sc) => part.role === "cut" || (part.role === "second" && !m.accent) ? 1
  : part.role === "shine" ? 0.5 : m.accent ? 1 : sc.textureAlpha;

/** Draws the decoration on a canvas (the Wallet strips), under the stamps. photo: the shop has its own behind them; it stays visible,
 *  with only the coloured motifs on it. clear: the canvas has nothing behind (see drawStrip in card-images.js). */
export function paintSeason(g, key, colors, w, h, holes, seed, photo = false, clear = false) {
  const sc = seasonColors(key, colors), L = seasonLayout(key, w, h, holes, seed);
  const paths = new Map();
  const path = (d) => paths.get(d) ?? paths.set(d, new Path2D(d)).get(d);
  const motif = (m) => {
    g.save();
    g.translate(m.x, m.y); g.rotate(rad(m.turn));
    const k = m.size / 24; g.scale(k, k); g.translate(-12, -12);
    g.lineCap = "round"; g.lineJoin = "round";
    for (const part of MOTIFS[m.kind]) {
      if (part.role === "shine" && !m.accent) continue;
      g.globalAlpha = alphaOf(m, part, sc);
      const col = colourOf(m, part, sc);
      if (part.stroke) { g.lineWidth = part.stroke; g.strokeStyle = col; g.stroke(path(part.d)); }
      else { g.fillStyle = col; g.fill(path(part.d)); }
    }
    g.restore();
  };
  if (photo) return L.accents.forEach(motif);
  // the texture, kept off the stamps
  g.save();
  const clip = new Path2D();
  clip.rect(0, 0, w, h);
  for (const o of L.holes) { clip.moveTo(o.x + o.r + 3, o.y); clip.arc(o.x, o.y, o.r + 3, 0, Math.PI * 2); }
  g.clip(clip, "evenodd");
  L.texture.forEach(motif);
  g.restore();
  // each accent on a patch of the card's colour; when that colour is left out (clear), the texture under it is rubbed out
  for (const m of L.accents) {
    g.save(); g.globalAlpha = 1; g.fillStyle = sc.bg; if (clear) g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(m.x, m.y, m.r + 3.5, 0, Math.PI * 2); g.fill(); g.restore();
    motif(m);
  }
}

/** The same decoration as an SVG picture (the cards of the web pages), to lay under the stamps. */
export function seasonSvg(key, colors, w, h, holes, seed, scale, photo = false) {
  const sc = seasonColors(key, colors), L = seasonLayout(key, w, h, holes, seed, scale);
  const motif = (m) => {
    const tr = `translate(${f(m.x)} ${f(m.y)}) rotate(${f(m.turn)}) scale(${f(m.size / 24)}) translate(-12 -12)`;
    const draw = (p) => {
      const col = colourOf(m, p, sc);
      return p.stroke ? `<path d="${p.d}" fill="none" stroke="${col}" stroke-width="${p.stroke}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${p.d}" fill="${col}"/>`;
    };
    const list = MOTIFS[m.kind].filter((p) => !(p.role === "shine" && !m.accent));
    const main = list.filter((p) => !p.role), rest = list.filter((p) => p.role);
    const a = alphaOf(m, {}, sc);
    return `<g transform="${tr}"><g${a < 1 ? ` opacity="${a}"` : ""}>${main.map(draw).join("")}</g>`
      + rest.map((p) => { const pa = alphaOf(m, p, sc); return pa < 1 ? `<g opacity="${pa}">${draw(p)}</g>` : draw(p); }).join("") + "</g>";
  };
  const mask = `<mask id="k" maskUnits="userSpaceOnUse" x="0" y="0" width="${f(w)}" height="${f(h)}"><rect width="${f(w)}" height="${f(h)}" fill="#fff"/>`
    + L.holes.map((o) => `<circle cx="${f(o.x)}" cy="${f(o.y)}" r="${f(o.r + 3 * scale)}" fill="#000"/>`).join("") + "</mask>";
  const accents = L.accents.map((m) => `${photo ? "" : `<circle cx="${f(m.x)}" cy="${f(m.y)}" r="${f(m.r + 3.5 * scale)}" fill="${sc.bg}"/>`}${motif(m)}`).join("");
  const texture = photo ? "" : `<defs>${mask}</defs><g mask="url(#k)">${L.texture.map(motif).join("")}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(w)} ${f(h)}">${texture}${accents}</svg>`;
}
