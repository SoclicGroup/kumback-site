// The name of a shop as a logo, for the shops that have none: seventeen ways to write it. A way of writing is loaded when it is asked for
// (fonts and their licences: /assets/fonts/ecritures). No words here: see choix.js.
export const HANDS = {
  moderne: { family: "Plus Jakarta Sans", weight: 800, space: -0.045 }, elegante: { weight: 700, space: -0.01 }, couture: {}, antique: { weight: 700, caps: true, space: 0.03 }, affiche: { caps: true, space: 0.02 },
  enseigne: {}, gourmande: {}, plume: { weight: 700 }, signature: {}, retro: {}, disco: {}, ronde: { weight: 600, space: -0.01 }, neon: { space: 0.01 }, western: {}, machine: {}, marqueur: {}, gothique: { weight: 700 },
};
const loaded = new Map();
const familyOf = (key) => HANDS[key].family ?? `kb-${key}`;
export function loadHand(key) {
  if (!HANDS[key]) return Promise.resolve();
  if (!loaded.has(key)) loaded.set(key, (async () => {
    const h = HANDS[key];
    if (h.family) return document.fonts.load(`${h.weight} 40px '${h.family}'`);
    const f = new FontFace(familyOf(key), `url(${new URL(`../fonts/ecritures/${key}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(h.weight ?? 400) });
    document.fonts.add(await f.load());
  })().catch((e) => { loaded.delete(key); throw e; }));
  return loaded.get(key);
}
const cssFont = (key, size) => `${HANDS[key].weight ?? 400} ${size}px '${familyOf(key)}', 'Plus Jakarta Sans', sans-serif`;
const said = (key, text) => (HANDS[key].caps ? text.toLocaleUpperCase() : text);

/** What is drawn, without the empty room around it. */
function tight(cv) {
  const { width: w, height: h } = cv, p = cv.getContext("2d").getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return cv;
  const out = document.createElement("canvas"); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1; out.getContext("2d", { willReadFrequently: true }).drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height); return out;
}
function write(lines, key, color, size) {
  const cv = document.createElement("canvas"), g = cv.getContext("2d", { willReadFrequently: true }), set = () => { g.font = cssFont(key, size); if ("letterSpacing" in g) g.letterSpacing = `${(HANDS[key].space ?? 0) * size}px`; g.textBaseline = "alphabetic"; };
  set(); const wide = Math.max(...lines.map((l) => g.measureText(l).width)); cv.width = Math.ceil(wide + size * 1.4); cv.height = Math.ceil(size * (1.9 + (lines.length - 1) * 1.02));
  set(); g.fillStyle = color; lines.forEach((l, i) => g.fillText(l, size * 0.7, size * (1.25 + i * 1.02))); return tight(cv);
}
/** The name on one line, or on two when it would be too long to read on a card. */
export async function wordmark(name, key, color, size = 150) {
  await loadHand(key);
  const text = said(key, name.trim().replace(/\s+/g, " ") || "K"), one = write([text], key, color, size), words = text.split(" ");
  if (one.width / one.height < 7.6 || words.length < 2) return one;
  const cut = words.slice(1).map((_, i) => [Math.abs(words.slice(0, i + 1).join(" ").length - words.slice(i + 1).join(" ").length), i + 1]).sort((a, b) => a[0] - b[0])[0][1];
  return write([words.slice(0, cut).join(" "), words.slice(cut).join(" ")], key, color, size);
}
/** Its first letter, for the small square: the notifications, the round logo of Google. */
export async function letterMark(name, key, color) { await loadHand(key); return write([said(key, name.trim().charAt(0) || "K")], key, color, 200); }
