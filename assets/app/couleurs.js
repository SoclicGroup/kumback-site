// The colours of a card: what reads on them, and what the reward takes. Shared by the app and by the website (assets/js/atelier.js).
/** The text colours that read well on any background. */
export function contrastFor(hex) {
  const n = parseInt(hex.slice(1), 16), lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? { fg: "#141418", label: "#5B5B66" } : { fg: "#FFFFFF", label: "#C9C9D1" };
}
/** Too close to the card's colour, the reward stamp would vanish: it goes back to the usual one. */
export const accentFor = (accent, bg) => {
  if (!accent) return null;
  const v = (hex) => [16, 8, 0].map((k) => (parseInt(hex.slice(1), 16) >> k) & 255), a = v(accent), b = v(bg);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 70 ? accent : null;
};

const RED = "#E8402A";
export function cardColors(p) {
  const bg = p.background_color ?? "#141418", fg = p.foreground_color ?? "#FFFFFF";
  // the reward is red, except on a card that is red itself: there it takes the colour of the text
  const [r, g, b] = [16, 8, 0].map((k) => ((parseInt(bg.slice(1), 16) >> k) & 255) - ((parseInt(RED.slice(1), 16) >> k) & 255));
  const red = Math.hypot(r, g, b) > 90, own = p.accent_color || null;
  return { bg, fg, label: p.label_color ?? "#B9B9C3", reward: own ?? (red ? RED : fg), onReward: own ? contrastFor(own).fg : red ? "#FFFFFF" : bg, empty: withAlpha(fg, 0.45) };
}
export function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
