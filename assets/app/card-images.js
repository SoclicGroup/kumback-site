// Draws the Wallet card images in the browser, then sends them to storage:
// the stamp strip for every count (0 to N) at 3 sizes, the same on its own background for Google (hero), the logo, the small icon, a square
// badge for Google, and what the web pages lay on their own cards (the shop's logo as a stamp, its photo).
import { api, ApiError, cardColors, stampInk, withAlpha } from "./lib.js";
import { paintSeason } from "./seasons.js";
import { paintMark, paintPattern, stampMark } from "./stamps.js";
import { drawing, isFill, isStyled, paintStyled, pictureOf } from "./style.js";
import { letterMark } from "./lettering.js";

const STRIP = { w: 375, h: 123 };          // Apple "storeCard" strip, in points
const SCALES = [["", 1], ["@2x", 2], ["@3x", 3]];

function canvas(w, h, read = false) {            // read: its pixels are read several times
  const c = document.createElement("canvas");
  c.width = Math.round(w); c.height = Math.round(h);
  return [c, c.getContext("2d", { willReadFrequently: read })];
}
const blobOf = (c, type = "image/png", quality = undefined) => new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko(new Error("picture"))), type, quality));
const png = (c) => blobOf(c);

/** One stamp strip. season: a theme key, to draw the seasonal decoration around the stamps; art: the shop's own pictures (artOf).
 *  clear: the plain colour of the card is left out. An iPhone shades the card from top to bottom: painted, the strip would show as a paler band. */
export function drawStrip(program, count, scale, { season = null, art = null, clear = false } = {}) {
  const [cv, g] = canvas(STRIP.w * scale, STRIP.h * scale);
  g.scale(scale, scale);
  g.imageSmoothingQuality = "high";
  const c = cardColors(program), photo = art?.backdrop ?? null, own = art?.marks ?? null;
  if (isStyled(program)) { paintStyled(g, program, count, { c, k: scale, season, art, clear }); return cv; }
  if (!clear) { g.fillStyle = c.bg; g.fillRect(0, 0, STRIP.w, STRIP.h); }
  if (photo) g.drawImage(photo, 0, 0, STRIP.w, STRIP.h);
  else if (program.pattern && !season) paintPattern(g, program.pattern, c.fg, STRIP.w, STRIP.h);
  const behind = photo ? "photo" : program.pattern && !season ? "pattern" : null;
  const n = program.stamps_required, rows = n <= 6 ? 1 : 2, cols = Math.ceil(n / rows);
  const mid = program.mid_stamps && program.mid_reward_text ? program.mid_stamps - 1 : -1;   // the reward on the way
  const padX = 24, padY = 14;
  const cw = (STRIP.w - padX * 2) / cols, ch = (STRIP.h - padY * 2) / rows;
  const d = Math.min(cw * 0.74, ch * 0.82, 46), r = d / 2, lw = Math.max(2, d * 0.06);
  const at = (i) => [padX + cw * ((i % cols) + 0.5), padY + ch * (Math.floor(i / cols) + 0.5)];
  // the same decoration on every strip of the card (only the stamps change from one count to the next)
  if (season) paintSeason(g, season, c, STRIP.w, STRIP.h, Array.from({ length: n }, (_, i) => ({ x: at(i)[0], y: at(i)[1], r })), `strip:${n}`, !!photo, clear);
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i), on = i < count, goal = i === n - 1 || i === mid;
    if (own) { g.drawImage(own[on ? (goal ? "won" : "on") : goal ? "goal" : "off"], x - r, y - r, d, d); continue; }
    const ink = stampInk(c, { on, goal, behind }), mark = stampMark(program.stamp_icon, { on, goal });
    disc(g, x, y, r, lw, ink);
    if (mark) paintMark(g, mark, x, y, d, ink.ink);
  }
  return cv;
}
function disc(g, x, y, r, lw, k) {
  g.beginPath(); g.arc(x, y, r - lw / 2, 0, Math.PI * 2);
  if (k.fill) { g.fillStyle = k.fill; g.fill(); }
  g.lineWidth = lw; g.strokeStyle = k.ring; g.stroke();
}

// ------------------------------------------------------------------ the shop's own pictures on the card
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const rgbOf = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const pixels = (cv) => ({ w: cv.width, h: cv.height, p: cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data });
const small = (src, max) => {
  const k = Math.min(1, max / Math.max(src.width, src.height)), [cv, g] = canvas(Math.max(1, src.width * k), Math.max(1, src.height * k));
  g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, cv.width, cv.height);
  return pixels(cv);
};

/** How a logo fits in a stamp: its mark (the emblem when it has one) and how to lay it; null when it is too wide to read in a small circle. */
export function logoStamp(logo) {
  let mark = emblemOf(logo) ?? logo;
  const readable = () => mark.width / mark.height <= 3.6 && mark.height / mark.width <= 3.6;
  const { w, h, p } = small(mark, 90);
  let inside = 0, full = 0;                                     // of the ellipse in its box, the part that is not see-through
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (((x + 0.5) / w - 0.5) ** 2 + ((y + 0.5) / h - 0.5) ** 2 > 0.235) continue;
    inside++; if (p[(y * w + x) * 4 + 3] > 200) full++;
  }
  if (full < inside * 0.96) return readable() ? { mark, lay: "drawing" } : null;       // a drawing on a clear background
  const edge = backgroundFor(mark);
  if (!edge.startsWith("#")) return readable() ? { mark, lay: "round" } : null;         // a round badge, or a picture
  mark = trim(mark, rgbOf(edge));                                                        // a plain coloured box: what it holds, on a disc of its colour
  return readable() ? { mark, lay: "box", edge } : null;
}

const SIDE = 138;                                                 // 46 points at the largest scale
/** The four faces of the logo as a stamp: "on", "off", and those of a reward, "won" and "goal". */
function logoFaces(logo, program, behind) {
  const fit = logoStamp(logo);
  if (!fit) return null;
  const c = cardColors(program), { mark } = fit, shape = mark.width / mark.height, out = {};
  const draw = (g, h) => g.drawImage(mark, (SIDE - h * shape) / 2, (SIDE - h) / 2, h * shape, h);
  const within = (SIDE * 0.8) / Math.hypot(shape, 1);               // its height when the corners of its box stay inside the circle
  let own = true;                                                 // its own colours show on a stamped disc
  if (fit.lay === "drawing") {
    const { p } = small(mark, 60), back = lum(...rgbOf(c.fg));
    let ink = 0, lost = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 128) { ink++; if (ratio(lum(p[i], p[i + 1], p[i + 2]), back) < 1.7) lost++; }
    own = lost < ink * 0.25;
  }
  // A logo of the card's own colour (the card often takes it from the logo) would melt into it: once stamped, it lies on a wider ring.
  let melts = false;
  if (fit.lay !== "drawing") {
    const [a, q] = canvas(48, 48), side = shape >= 1 ? 48 : 48 / shape, bg = rgbOf(c.bg);
    if (fit.lay === "box") { q.fillStyle = fit.edge; q.fillRect(0, 0, 48, 48); } else q.drawImage(mark, (48 - side * shape) / 2, (48 - side) / 2, side * shape, side);
    const { p } = pixels(a);
    let rim = 0, close = 0;
    for (let i = 0; i < 48 * 48; i++) {
      const far = Math.hypot((i % 48) - 23.5, Math.floor(i / 48) - 23.5);
      if (far < 18 || far > 23) continue;
      rim++; if (p[i * 4 + 3] < 128 || Math.hypot(...bg.map((b, j) => b - p[i * 4 + j])) < 80) close++;
    }
    melts = close > rim * 0.5;
  }
  for (const [face, on, goal] of [["on", true, false], ["off", false, false], ["won", true, true], ["goal", false, true]]) {
    const [cv, g] = canvas(SIDE, SIDE), k = stampInk(c, { on, goal, behind }), lw = SIDE * 0.06, r = SIDE / 2;
    g.imageSmoothingQuality = "high";
    if (fit.lay === "drawing") {
      disc(g, r, r, r, lw, k);
      if (on && !goal && own) draw(g, within);
      else {
        const [tint, q] = canvas(SIDE, SIDE);
        q.imageSmoothingQuality = "high"; draw(q, within);
        q.globalCompositeOperation = "source-in"; q.fillStyle = k.ink; q.fillRect(0, 0, SIDE, SIDE);
        g.drawImage(tint, 0, 0);
      }
    } else {
      const [whole, q] = canvas(SIDE, SIDE), ring = on && melts ? SIDE * 0.11 : goal || !on ? lw : 0;      // the logo as a disc of its own
      q.imageSmoothingQuality = "high";
      q.beginPath(); q.arc(r, r, r - ring, 0, Math.PI * 2); q.clip();
      if (fit.lay === "box") { q.fillStyle = fit.edge; q.fillRect(0, 0, SIDE, SIDE); }
      draw(q, (fit.lay === "box" ? within : shape >= 1 ? SIDE : SIDE / shape) * (on && melts ? 1 - ring / r : 1));
      if (!on || melts) disc(g, r, r, r, lw, k);
      if (!on) g.globalAlpha = behind === "photo" ? 0.6 : 0.42;
      g.drawImage(whole, 0, 0);
      if (on && goal && !melts) disc(g, r, r, r, lw, { ring: c.reward });
    }
    out[face] = cv;
  }
  return out;
}

/** The photo as it lies behind the stamps: cut to the strip, under a veil of the card's colour just thick enough for the stamps to read. */
function backdropOf(photo, program) {
  const W = STRIP.w * 3, H = STRIP.h * 3, [cv, g] = canvas(W, H), c = cardColors(program);
  const k = Math.max(W / photo.width, H / photo.height), w = photo.width * k, h = photo.height * k, y = (program.photo_y ?? 50) / 100;
  g.imageSmoothingQuality = "high";
  g.drawImage(photo, (W - w) * (w > W + 1 ? y : 0.5), (H - h) * y, w, h);
  const { p } = small(cv, 96), bg = rgbOf(c.bg), ink = lum(...rgbOf(c.fg)), n = p.length / 4;
  let veil = 0.48;
  for (; veil < 0.86; veil += 0.04) {
    let poor = 0;
    for (let i = 0; i < p.length; i += 4) if (ratio(lum(...bg.map((b, j) => p[i + j] * (1 - veil) + b * veil)), ink) < 3.2) poor++;
    if (poor < n * 0.04) break;
  }
  g.fillStyle = withAlpha(c.bg, veil); g.fillRect(0, 0, W, H);
  return cv;
}

/** What the shop adds to its card: its logo in the stamps, its photo behind them. Canvases, or null for what it does not use. */
export function artOf(program, logo, photo) {
  const backdrop = photo ? backdropOf(photo, program) : null;
  return { backdrop, marks: program.stamp_icon === "logo" && logo ? logoFaces(logo, program, photo ? "photo" : program.pattern ? "pattern" : null) : null };
}
/** What the stamps of a dressed card show in colours: a drawing, or the logo of the shop (its first letter, when a hand writes its name). */
export async function pictureFor(program, logo) {
  if (!isStyled(program) || isFill(program.style)) return null;
  if (program.style.art) return drawing(program.style.art);
  const fit = program.stamp_icon === "logo" && logo ? logoStamp(logo) : null;
  return fit && pictureOf(fit.mark, fit.lay, fit.edge);
}
/** The strip of a card on a canvas of a page. program.art: its pictures, when they are at hand; else they come back from storage. still: whether it is still wanted. */
const online = new Map();
export async function paintOn(cv, program, count, scale, still = () => true) {
  let art = program.art ?? null;
  if (!art) {
    const key = [program.backdrop_url, program.stamp_icon === "logo" ? program.logo_url : "", program.style?.art].join(" ");
    if (!online.has(key)) online.set(key, artOnline(program).catch((e) => { online.delete(key); throw e; }));
    art = await online.get(key);
  }
  if (!cv || !still()) return;
  const from = drawStrip(program, count, scale, { season: program.season || null, art });
  cv.width = from.width; cv.height = from.height; cv.getContext("2d").drawImage(from, 0, 0);
}
/** The same for a card drawn on this page before anything is sent: see Card in lib.js. */
export const artUrls = (art) => ({
  backdrop_url: art?.backdrop ? art.backdrop.toDataURL("image/jpeg", 0.8) : null,
  stamp_marks: art?.marks ? Object.fromEntries(Object.entries(art.marks).map(([k, cv]) => [k, cv.toDataURL("image/png")])) : null,
});
/** The pictures of a card that is online, back from storage, to draw it again with a season around it. */
export async function artOnline(program) {
  const [backdrop, ...marks] = await Promise.all([program.backdrop_url, ...["on", "off", "won", "goal"].map((k) => program.stamp_icon === "logo" && program.stamp_marks?.[k])]
    .map((url) => (url ? canvasOf(url) : null)));
  // a dressed card draws the logo itself: the shop's first letter when a hand writes its name, else the logo it sent
  const { style, logo_url: url } = program, logo = () => (style.hand ? letterMark(program.card_title, style.hand, program.foreground_color) : loadLogo(url.replace(/@2x\.png$/, "@3x.png")));
  if (isStyled(program)) return { backdrop, marks: null, picture: await pictureFor(program, program.stamp_icon === "logo" && !style.art && url ? await logo() : null) };
  return { backdrop, marks: marks.every(Boolean) ? { on: marks[0], off: marks[1], won: marks[2], goal: marks[3] } : null };
}

/** The photo chosen by the shop, no larger than needed. */
export async function loadPhoto(file) {
  const url = typeof file === "string" ? file : URL.createObjectURL(file);
  try { return await canvasOf(url, 1800); } finally { if (url !== file) URL.revokeObjectURL(url); }
}
/** The photo as a JPEG data: address no longer than max characters: as large as it can be. */
export function photoData(photo, max) {
  for (const [side, quality] of [[1800, 0.82], [1500, 0.8], [1200, 0.76], [900, 0.72], [700, 0.66], [500, 0.6]]) {
    const k = Math.min(1, side / Math.max(photo.width, photo.height)), [cv, g] = canvas(photo.width * k, photo.height * k);
    g.imageSmoothingQuality = "high"; g.drawImage(photo, 0, 0, cv.width, cv.height);
    const url = cv.toDataURL("image/jpeg", quality);
    if (url.length <= max) return url;
  }
  return null;
}

// ------------------------------------------------------------------ light PNG files
// Wallet wants PNG files, and a photo in a PNG weighs a megabyte, sent again to the phone at each stamp. With 255 colours chosen
// for the picture it weighs a third of that, and the eye does not see it under the veil.
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function chunk(type, data) {
  const out = new Uint8Array(data.length + 12), v = new DataView(out.buffer);
  v.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  let c = 0xFFFFFFFF;
  for (let i = 4; i < data.length + 8; i++) c = CRC[(c ^ out[i]) & 255] ^ (c >>> 8);
  v.setUint32(data.length + 8, (c ^ 0xFFFFFFFF) >>> 0);
  return out;
}
/** 255 colours for a picture: those of its flat parts as they are (the card's own must meet the rest of the pass without a seam), then the best
 *  ones for what is left (median cut). find: the one for a pixel; between two of them, a fine grain keeps a soft light soft. */
const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v - 7.5) / 3.4);
function paletteOf(cv) {
  const { p } = pixels(cv), count = new Uint32Array(1 << 18), bin = (r, g, b) => ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2), exact = new Map(), key = (i) => (p[i] << 16) | (p[i + 1] << 8) | p[i + 2];
  for (let i = 0; i < p.length; i += 4) { const k = key(i); exact.set(k, (exact.get(k) ?? 0) + 1); }
  const flat = [...exact].filter(([, n]) => n > p.length / 4 / 400).sort((a, b) => b[1] - a[1]).slice(0, 120).map(([k]) => k), pin = new Map(flat.map((k, i) => [k, i]));
  for (let i = 0; i < p.length; i += 4) if (!pin.has(key(i))) count[bin(p[i], p[i + 1], p[i + 2])]++;
  const used = [];
  for (let i = 0; i < count.length; i++) if (count[i]) used.push([(i >> 12) * 4 + 2, ((i >> 6) & 63) * 4 + 2, (i & 63) * 4 + 2, count[i]]);
  const box = (list) => {
    let axis = 0, span = -1;
    for (let k = 0; k < 3; k++) { let a = 255, z = 0; for (const x of list) { if (x[k] < a) a = x[k]; if (x[k] > z) z = x[k]; } if (z - a > span) { span = z - a; axis = k; } }
    return { list, axis, weight: list.length < 2 ? -1 : span * Math.sqrt(list.reduce((s, x) => s + x[3], 0)) };
  };
  const boxes = used.length ? [box(used)] : [];
  while (boxes.length && boxes.length < 255 - flat.length) {
    const b = boxes.reduce((m, x) => (x.weight > m.weight ? x : m));
    if (b.weight < 0) break;
    b.list.sort((x, y) => x[b.axis] - y[b.axis]);
    const half = b.list.reduce((s, x) => s + x[3], 0) / 2;
    let i = 0, sum = 0;
    while (i < b.list.length - 1 && (sum += b.list[i][3]) < half) i++;
    const cut = Math.min(b.list.length - 1, Math.max(1, i + (sum <= half ? 1 : 0)));
    boxes.splice(boxes.indexOf(b), 1, box(b.list.slice(0, cut)), box(b.list.slice(cut)));
  }
  const colours = flat.map((k) => [k >> 16, (k >> 8) & 255, k & 255]).concat(boxes.map(({ list }) => { const s = [0, 0, 0, 0]; for (const x of list) { for (let k = 0; k < 3; k++) s[k] += x[k] * x[3]; s[3] += x[3]; } return [0, 1, 2].map((k) => Math.round(s[k] / s[3])); }));
  const near = new Int16Array(1 << 18).fill(-1), byte = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
  let seen = -1, was = 0;                                        // many pixels are like the one before
  const find = (r, g, b, x, y) => {
    const k = (r << 16) | (g << 8) | b;
    if (k !== seen) { seen = k; was = pin.get(k) ?? -1; }
    if (was >= 0) return was;
    const d = GRAIN[(y & 3) * 4 + (x & 3)], i = bin(byte(r + d), byte(g + d), byte(b + d));
    if (near[i] >= 0) return near[i];
    r = (i >> 12) * 4 + 2; g = ((i >> 6) & 63) * 4 + 2; b = (i & 63) * 4 + 2;
    let best = 0, gap = Infinity;
    for (let k = 0; k < colours.length; k++) { const q = colours[k], d = 2 * (q[0] - r) ** 2 + 4 * (q[1] - g) ** 2 + 3 * (q[2] - b) ** 2; if (d < gap) { gap = d; best = k; } }
    return (near[i] = best);
  };
  return { colours, find };
}
/** hole: the colour of the palette that lets the card show through. */
async function lightPng(cv, palette, hole = -1) {
  const { w, h, p } = pixels(cv), rows = new Uint8Array((w + 1) * h);
  for (let y = 0, i = 0, o = 0; y < h; y++) { o++; for (let x = 0; x < w; x++, i += 4) rows[o++] = palette.find(p[i], p[i + 1], p[i + 2], x, y); }
  const head = new Uint8Array(13), v = new DataView(head.buffer);
  v.setUint32(0, w); v.setUint32(4, h); head.set([8, 3, 0, 0, 0], 8);                    // 8 bits, a palette
  const packed = new Uint8Array(await new Response(new Blob([rows]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  return new Blob([Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), chunk("IHDR", head), chunk("PLTE", Uint8Array.from(palette.colours.flat())),
    ...(hole < 0 ? [] : [chunk("tRNS", new Uint8Array(hole + 1).fill(255).fill(0, hole))]), chunk("IDAT", packed), chunk("IEND", new Uint8Array(0))], { type: "image/png" });
}
/** Every strip of a card, as files: for the iPhone without the plain colour of the card, for Google with it (hero). */
export async function stripFiles(program, options) {
  const n = program.stamps_required, files = [], bg = rgbOf(cardColors(program).bg);
  // a photo, a glow or a soft light weighs too much as it is: its colours are counted on two of its strips, half full and full
  let palette = null;
  if ("CompressionStream" in globalThis && (options.art?.backdrop || (await png(drawStrip(program, Math.ceil(n / 2), 3, options))).size > 150_000)) {
    const [both, g] = canvas(STRIP.w, STRIP.h * 2); [Math.ceil(n / 2), n].forEach((i, k) => g.drawImage(drawStrip(program, i, 1, options), 0, k * STRIP.h)); palette = paletteOf(both);
  }
  const hole = !palette || options.art?.backdrop ? -1 : palette.colours.findIndex((q) => q.every((v, k) => v === bg[k]));
  const add = async (name, i, s, clear) => {
    const cv = drawStrip(program, i, s, { ...options, clear: clear && !palette });
    files.push({ name, blob: palette ? await lightPng(cv, palette, clear ? hole : -1) : await png(cv) });
  };
  for (let i = 0; i <= n; i++) {
    for (const [suffix, s] of SCALES) await add(`strip-${i}${suffix}.png`, i, s, true);
    await add(`hero-${i}.png`, i, 3, false);
  }
  return files;
}

/** Reads the chosen picture; returns an image with a white background removed when it is plainly a white box. */
export async function loadLogo(src) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.decoding = "async";
  img.src = typeof src === "string" ? src : URL.createObjectURL(src);
  await img.decode();
  const max = 1200, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const [cv, g] = canvas(img.naturalWidth * k || 600, img.naturalHeight * k || 600, true);
  g.drawImage(img, 0, 0, cv.width, cv.height);
  removeWhiteBackground(cv, g);
  return trim(cv);
}

/** A picture (a file, a data: address, or one of ours in storage) on a canvas, as it is, or no larger than max. */
export async function canvasOf(url, max = Infinity) {
  const img = new Image();
  // read back from a canvas: asked for apart from the copy the page may already show, which came without that permission
  if (/^https?:/.test(url)) { img.crossOrigin = "anonymous"; url += `${url.includes("?") ? "&" : "?"}canvas`; }
  img.decoding = "async";
  img.src = url;
  await img.decode();
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), [cv, g] = canvas(img.naturalWidth * k, img.naturalHeight * k);
  g.imageSmoothingQuality = "high";
  g.drawImage(img, 0, 0, cv.width, cv.height);
  return cv;
}
/** The logo as a PNG data: address no longer than `max` characters: as large as it can be. */
export function logoData(logo, max) {
  for (const side of [1000, 800, 640, 480, 360, 260, 180, 120]) {
    const k = Math.min(1, side / Math.max(logo.width, logo.height));
    const [cv, g] = canvas(logo.width * k, logo.height * k);
    g.imageSmoothingQuality = "high";
    g.drawImage(logo, 0, 0, cv.width, cv.height);
    const url = cv.toDataURL("image/png");
    if (url.length <= max) return url;
  }
  return null;
}
/** The card colour that suits a logo: its own background when it is a plain coloured box, "light" for a dark logo, else "dark". */
export function backgroundFor(logo) {
  const k = Math.min(1, 80 / Math.max(logo.width, logo.height));
  const [cv, g] = canvas(logo.width * k, logo.height * k);
  g.drawImage(logo, 0, 0, cv.width, cv.height);
  const { width: w, height: h } = cv, p = g.getImageData(0, 0, w, h).data;
  // a plain box: nearly every pixel around the edge is opaque and of the same colour (a letter can fill the corners alone)
  const edge = [];
  for (let x = 1; x < w - 1; x++) edge.push((w + x) * 4, ((h - 2) * w + x) * 4);
  for (let y = 1; y < h - 1; y++) edge.push((y * w + 1) * 4, (y * w + w - 2) * 4);
  const mid = [0, 1, 2].map((k) => edge.map((i) => p[i + k]).sort((x, y) => x - y)[edge.length >> 1]);
  const same = edge.filter((i) => p[i + 3] > 250 && mid.every((m, k) => Math.abs(p[i + k] - m) < 16)).length;
  if (edge.length && same > edge.length * 0.96) return "#" + mid.map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
  let light = 0, ink = 0;
  for (let i = 0; i < p.length; i += 4) { const a = p[i + 3]; ink += a; light += a * (0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]); }
  return ink && light / ink < 90 ? "light" : "dark";
}

function removeWhiteBackground(cv, g) {
  const { width: w, height: h } = cv;
  const im = g.getImageData(0, 0, w, h), p = im.data;
  const white = (i) => p[i + 3] > 250 && p[i] > 240 && p[i + 1] > 240 && p[i + 2] > 240;
  const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4];
  if (!corners.every(white)) return;           // transparent or coloured background: keep it as it is
  const seen = new Uint8Array(w * h), stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const j = stack.pop();
    if (seen[j]) continue;
    seen[j] = 1;
    if (!white(j * 4)) continue;
    p[j * 4 + 3] = 0;
    const x = j % w, y = (j - x) / w;
    if (x > 0) stack.push(j - 1); if (x < w - 1) stack.push(j + 1);
    if (y > 0) stack.push(j - w); if (y < h - 1) stack.push(j + w);
  }
  g.putImageData(im, 0, 0);
}

/** Without the empty margins: the see-through ones, or those of a plain colour. */
function trim(cv, plain = null) {
  const { w, h, p } = pixels(cv);
  const seen = plain ? (i) => Math.abs(p[i] - plain[0]) + Math.abs(p[i + 1] - plain[1]) + Math.abs(p[i + 2] - plain[2]) > 48 : (i) => p[i + 3] > 8;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (seen((y * w + x) * 4)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return cv;
  const [out, o] = canvas(x1 - x0 + 1, y1 - y0 + 1, true);
  o.drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

/**
 * Wide logos often show an emblem (a round or square mark) before the name. That emblem makes a far better square
 * icon than the whole logo shrunk: it is used for the Wallet icon, Google's round logo and the avatars. Returns null
 * when there is no such emblem (a square logo, or a name alone): then the whole logo is used, as before.
 */
export function emblemOf(logo) {
  const w = logo.width, h = logo.height;
  if (w / h < 1.6) return null;
  const p = logo.getContext("2d").getImageData(0, 0, w, h).data;
  const ink = (x, y) => p[(y * w + x) * 4 + 3] > 24;
  const colInk = (x) => { for (let y = 0; y < h; y++) if (ink(x, y)) return true; return false; };
  const rows = (x0, x1) => {               // first and last row with ink between two columns
    let a = -1, b = -1;
    for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) if (ink(x, y)) { if (a < 0) a = y; b = y; break; }
    return [a, b];
  };
  let x = 0;
  while (x < w && !colInk(x)) x++;
  const start = x;
  while (x < w && colInk(x)) x++;
  const end = x;
  while (x < w && !colInk(x)) x++;
  if (x >= w || x - end < h * 0.04) return null;           // nothing after it, or no clear gap: one piece, not emblem + name
  const [e0, e1] = rows(start, end), [r0, r1] = rows(x, w);
  const ew = end - start, eh = e1 - e0 + 1;
  // an emblem: roughly square, and clearly taller than the name next to it
  if (ew / eh < 0.6 || ew / eh > 1.6 || eh < (r1 - r0 + 1) * 1.35) return null;
  const [out, o] = canvas(ew, eh);
  o.drawImage(logo, start, e0, ew, eh, 0, 0, ew, eh);
  return out;
}

/** The logo fitted inside a box (points), optionally on a coloured square. */
function fit(logo, boxW, boxH, scale, { bg = null, pad = 0, w = null, h = null } = {}) {
  const ratio = logo.width / logo.height;
  let lw = boxW - pad * 2, lh = lw / ratio;
  if (lh > boxH - pad * 2) { lh = boxH - pad * 2; lw = lh * ratio; }
  const W = w ?? (bg ? boxW : lw), H = h ?? (bg ? boxH : lh);
  const [cv, g] = canvas(W * scale, H * scale);
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); }
  g.imageSmoothingQuality = "high";
  g.drawImage(logo, ((W - lw) / 2) * scale, ((H - lh) / 2) * scale, lw * scale, lh * scale);
  return cv;
}

async function send(kind, files) {
  const { path, uploads } = await api("POST", "/merchant/uploads", { kind, files: files.map((f) => f.name) });
  await Promise.all(uploads.map(async (u) => {
    const f = files.find((x) => x.name === u.name);
    let res;
    try {
      res = await fetch(u.url, { method: "PUT", headers: { "content-type": f.blob.type, "cache-control": "max-age=31536000" }, body: f.blob });
    } catch { throw new ApiError(0, "network"); }
    if (!res.ok) throw new ApiError(502, "storage");
  }));
  return path;
}

/** The photo at the top of the shop's page. */
export async function uploadPagePhoto(photo) {
  const k = Math.min(1, 1600 / Math.max(photo.width, photo.height)), [cv, g] = canvas(photo.width * k, photo.height * k);
  g.imageSmoothingQuality = "high"; g.drawImage(photo, 0, 0, cv.width, cv.height);
  return send("page", [{ name: "page.jpg", blob: await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.8)) }]);
}
/** The photo of the shop behind the words of its counter screen. Returns where it is stored. */
export async function uploadScreenPhoto(photo) {
  const k = Math.min(1, 1600 / Math.max(photo.width, photo.height)), [cv, g] = canvas(photo.width * k, photo.height * k);
  g.imageSmoothingQuality = "high"; g.drawImage(photo, 0, 0, cv.width, cv.height);
  return send("screen", [{ name: "screen.jpg", blob: await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.8)) }]);
}

/** Makes and stores the decorated strips of a seasonal card for this design. Returns their storage folder.
 *  art: the shop's own pictures when they were just drawn; else they come back from storage. */
export async function buildSeasonStrips(program, season, onStep = () => {}, art = null) {
  onStep("Dessin de la carte de saison…");
  const strips = await stripFiles(program, { season, art: art ?? await artOnline(program) });
  onStep("Envoi des images…");
  return send("strip", strips);
}

/**
 * Makes and stores every image for this design. `logo` is the canvas from loadLogo, `photo` the one from loadPhoto, or null.
 * `letter`: the first letter of the shop, when a hand writes its name (lettering.js): it stands for the logo wherever a square is needed.
 * Returns the storage paths to save with the program, and `art`, to draw a season on the same card.
 */
export async function buildImages(program, logo, photo, onStep = () => {}, letter = null) {
  const c = cardColors(program), art = { ...artOf(program, letter ?? logo, photo), picture: await pictureFor(program, letter ?? logo) };
  onStep("Dessin de la carte…");
  const strips = await stripFiles(program, { art });
  // for the web pages: the photo under its veil, the logo as a stamp
  if (art.backdrop) strips.push({ name: "fond.jpg", blob: await blobOf(art.backdrop, "image/jpeg", 0.82) });
  for (const [face, cv] of Object.entries(art.marks ?? {})) strips.push({ name: `stamp-${face}.png`, blob: await png(cv) });
  const mark = letter ?? (logo ? emblemOf(logo) ?? logo : null);          // the square-ish part, for icon and Google's round logo
  const badge = mark ? fit(mark, 220, 220, 3, { bg: c.bg, pad: 46 }) : (() => {
    const [cv, g] = canvas(660, 660);
    g.fillStyle = c.bg; g.fillRect(0, 0, 660, 660);
    g.fillStyle = c.fg; g.font = "800 300px 'Plus Jakarta Sans', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText((program.card_title || "?").trim().charAt(0).toUpperCase(), 330, 345);
    return cv;
  })();
  strips.push({ name: "badge.png", blob: await png(badge) });
  onStep("Envoi des images…");
  const out = { strip_prefix: await send("strip", strips) };
  if (logo) {
    const logos = [], icons = [];
    for (const [suffix, s] of SCALES) {
      logos.push({ name: `logo${suffix}.png`, blob: await png(fit(logo, 160, 50, s)) });
      icons.push({ name: `icon${suffix}.png`, blob: await png(fit(mark, 29, 29, s, { bg: c.bg, pad: 3 })) });
    }
    out.logo_path = await send("logo", logos);
    out.icon_path = await send("icon", icons);
  }
  return { paths: out, art };
}
/** Keeps the photo as the shop chose it, to draw the card again later. Returns its place in storage. */
export const sendPhoto = async (photo) => send("photo", [{ name: "photo.jpg", blob: await blobOf(photo, "image/jpeg", 0.82) }]);
