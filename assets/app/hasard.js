// "Surprise": a card drawn at random for this trade. Only the choices that go well together are drawn from, so that every one could go online.
import { ICONS, PATTERN_KEYS } from "./stamps.js";
import { DRAWING_FOR, FILL_FOR } from "./metiers.js";
import { SHADES } from "./gammes.js";
import { lum, ratio, rgb } from "./style.js";

const pick = (list) => list[Math.floor(Math.random() * list.length)], often = (p) => Math.random() < p;
const ALL = SHADES.flat().map(([bg, fg, label]) => ({ bg, fg, label })), far = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const REWARDS = ["#E8402A", "#F2B33D", "#E8833A", "#2FA36B", "#3F86E8", "#E76A9B", "#C9EE3F", "#12B5A6"], NEONS = ["#FF4FD8", "#35E0D0", "#C9EE3F", "#FFB02E", "#6CA8FF", "#FF5A4A"];
const HANDS = ["moderne", "elegante", "couture", "antique", "affiche", "enseigne", "gourmande", "plume", "signature", "retro", "disco", "ronde", "neon", "western", "machine", "marqueur"];
// Oklch: lightness, strength and hue as the eye sees them, so that a neighbour of a pale pink stays pale.
const line = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), bent = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), hold = (v, a, b) => Math.max(a, Math.min(b, v));
export function lchOf(hex) {
  const [r, g, b] = rgb(hex).map((v) => line(v / 255)), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s; return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI];
}
export function hexFrom(L, C, h) {
  for (; ; C *= 0.92) {                                           // less strong until a screen can show it
    const A = C * Math.cos((h * Math.PI) / 180), B = C * Math.sin((h * Math.PI) / 180), l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const v = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (C < 0.002 || v.every((x) => x > -0.002 && x < 1.002)) return "#" + v.map((x) => Math.round(255 * hold(bent(hold(x, 0, 1)), 0, 1)).toString(16).padStart(2, "0")).join("").toUpperCase();
  }
}
/** Second colours that suit a card: its own, lighter or darker, then its neighbours, then one from across. */
export function matches(bg) {
  const [L, C, h] = lchOf(bg), k = L < 0.6 ? 1 : -1, soft = hold(C * 1.15, 0.035, 0.13), way = h > 95 && h < 200 ? 1 : -1;          // the prettier side first: warm for a cream, blue for a green
  return [[0, 0.07, C * 1.35], [0, 0.13, hold(C * 1.7, C, 0.15)], [28 * way, 0.09, soft], [55 * way, 0.1, soft], [-28 * way, 0.09, soft], [-55 * way, 0.1, soft], [150, 0.08, soft * 0.8], [210, 0.08, soft * 0.8]].map(([turn, step, c]) => hexFrom(hold(L + k * step, 0.12, 0.97), c, h + turn));
}

/** The look of a card, to lay over the one being drawn. icon: the drawing of this trade; own: the shop has its logo, which stays where it is. */
export function surprise({ icon, own = false, logoIn = false, before = null }) {
  const c = pick(ALL.filter((x) => x.bg !== before)), dark = lum(c.bg) < 0.13, style = {};
  const accent = pick(REWARDS.filter((x) => ratio(x, c.bg) >= 2.6 && far(x, c.fg) > 110 && far(x, c.bg) > 120)) ?? null;
  const drawn = !logoIn && often(0.45) ? pick(DRAWING_FOR(icon).slice(0, 4)) : null;
  // the stamps
  const finish = pick(drawn ? ["nu", "nu", "plein", "autocollant", "relief", "contour"] : dark ? ["plein", "plein", "neon", "or", "relief", "contour", "degrade", "autocollant", "cuivre", "argent"] : ["plein", "plein", "plein", "encre", "autocollant", "relief", "contour", "degrade"]);
  style.finish = finish; if (drawn) style.art = drawn;
  style.shape = pick(["or", "argent", "cuivre"].includes(finish) ? ["rond", "feston", "hexagone", "losange"] : finish === "encre" ? ["rond", "rond", "ticket", "timbre", "ecusson"] : finish === "neon" ? ["rond", "doux", "hexagone", "coeur"]
    : ["rond", "rond", "doux", "feston", "hexagone", "fleur", "timbre", "ticket", "ecusson", "soleil", "losange", "carre"]);
  if (finish === "neon") style.color = pick(NEONS.filter((x) => far(x, accent ?? "#000000") > 100));
  else if (!drawn && often(0.25)) style.color = pick(REWARDS.filter((x) => x !== accent && ratio(x, c.bg) >= 3 && far(x, accent ?? "#000000") > 130)) ?? undefined;
  style.empty = finish === "nu" ? "contour" : often(0.55) ? "contour" : pick(["pointille", "pale", "numero"]);
  if (often(0.3)) style.goal = pick(["cadeau", "couronne", "trophee", "coeur", "etoile"]);
  // where they stand, and what lies behind
  const fill = often(0.2) && !logoIn, back = Math.random(); let pattern = null;
  style.layout = fill ? pick(FILL_FOR(icon)) : often(0.5) ? "grille" : pick(["ligne", "vague", "zigzag", "escalier", "arc", "cadeau", "jauge"]);
  if (back < 0.42) { style.grad = pick(fill ? ["doux", "horizon", "diagonale", "halo", "coin"] : ["doux", "horizon", "diagonale", "halo", "coin", "duo", "bandes", "collines", "vagues", "aurore", "rayons", "couchant"]); style.to = pick(matches(c.bg).slice(0, ["rayons", "duo", "bandes"].includes(style.grad) ? 2 : 6)); }
  else if (back < 0.72 && !fill) { pattern = pick(PATTERN_KEYS.filter((k) => k !== "icone" || (icon in ICONS && icon !== "coche"))); style.pforce = pick([1, 1, 2]); style.psize = pick([1, 2, 2, 3]); }
  if (!fill && !["duo", "bandes", "rayons"].includes(style.grad) && often(0.2)) style.frame = pick(["filet", "double", "pointille", "coins", "deco", "perfore"]);
  if (!own) style.hand = pick(HANDS);
  return { background_color: c.bg, foreground_color: c.fg, label_color: c.label, accent_color: accent, behind: pattern ? "pattern" : "plain", pattern, style, template: null };
}
