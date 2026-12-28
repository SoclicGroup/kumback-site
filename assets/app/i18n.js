// Interface language. The code is written in French; each French text is looked up in the dictionary
// of the chosen language (lang/de.js, lang/it.js, lang/en.js). Missing words simply stay in French.
export const LANGS = { fr: "Français", de: "Deutsch", it: "Italiano", en: "English" };
/** The customers' pages speak three more; the dashboard does not. */
export const CARD_LANGS = { ...LANGS, pt: "Português", es: "Español", sq: "Shqip" };
export const LOCALES = { fr: "fr-CH", de: "de-CH", it: "it-CH", en: "en-GB", pt: "pt-PT", es: "es-ES", sq: "sq-AL" };
const SPOKEN = /^\/(carte|c|t)(\/|$)|^\/@/.test(location.pathname) ? CARD_LANGS : LANGS;

function detect() {
  // a link from the website in another language: /app/?lang=de
  const asked = new URLSearchParams(location.search).get("lang");
  if (SPOKEN[asked]) {
    try { localStorage.setItem("kb_lang", asked); } catch { /* private mode */ }
    const url = new URL(location.href); url.searchParams.delete("lang");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    return asked;
  }
  try { const saved = localStorage.getItem("kb_lang"); if (SPOKEN[saved]) return saved; } catch { /* private mode */ }
  for (const l of navigator.languages ?? [navigator.language]) {
    const k = String(l).slice(0, 2).toLowerCase();
    if (SPOKEN[k]) return k;
  }
  return "fr";
}

export const lang = detect();
export const locale = LOCALES[lang];
document.documentElement.lang = locale;
/** The words of the customers' pages in Portuguese, Spanish or Albanian, one file each; null in the other languages. */
export const more = LANGS[lang] ? null : await import(`./words/${lang}.js`);

// Spaces before French punctuation, typographic apostrophes and ellipses never decide a match.
const norm = (s) => String(s).replace(/[\u202f\u00a0]/g, " ").replace(/[’‘]/g, "'").replace(/…/g, "...");
const words = {};
export function addWords(d) { for (const [k, v] of Object.entries(d)) words[norm(k)] = v; }
// The dictionary of the dashboard and the demo card is loaded before any screen is drawn (modules wait for this one).
if (lang !== "fr" && true) {
  try { addWords((await import(`./lang/${lang}.js`)).default); } catch { /* stays in French */ }
}

// Never cut at the end of a line: "CHF 29", and "e-mail" in a sentence (a word joiner after its hyphen).
const whole = (s) => { const x = s.replace(/\bCHF (?=\d)/g, "CHF\u00a0"); return x.length > 45 ? x.replace(/\b([Ee])-([Mm]ail)/g, "$1-\u2060$2") : x; };
export function t(text, vars) {
  let out = lang === "fr" ? text : words[norm(text)] ?? text;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return whole(out);
}
/** Picks the singular or plural sentence for n ({n} inside is replaced). French counts 0 and 1 as singular. */
export function tn(n, one, many, vars = {}) {
  const single = lang === "fr" ? Math.abs(n) < 2 : n === 1;
  return t(single ? one : many, { n, ...vars });
}
/** Ordinal number as written before a noun: 10e passage, 10. Besuch, 10ª visita, 10th visit. */
export function nth(n, l = lang) {
  if (l === "de") return `${n}.`;
  if (l === "it") return `${n}ª`;
  if (l === "en") {
    const k = n % 100, j = n % 10;
    return `${n}${k >= 11 && k <= 13 ? "th" : j === 1 ? "st" : j === 2 ? "nd" : j === 3 ? "rd" : "th"}`;
  }
  return n === 1 ? "1er" : `${n}e`;
}
export function setLang(l) {
  try { localStorage.setItem("kb_lang", l); } catch { /* private mode */ }
  location.reload();
}

// The site's legal pages, in each language.
const PAGES = {
  terms: { fr: "/conditions-generales/", de: "/de/agb/", it: "/it/condizioni-generali/", en: "/en/terms/" },
  contract: { fr: "/contrat-donnees/", de: "/de/auftragsbearbeitung/", it: "/it/contratto-dati/", en: "/en/data-agreement/" },
  privacy: { fr: "/confidentialite/", de: "/de/datenschutz/", it: "/it/protezione-dati/", en: "/en/privacy/" },
  partner: { fr: "/conditions-partenaires/", de: "/de/partnerbedingungen/", it: "/it/condizioni-partner/", en: "/en/partner-terms/" },
  legal: { fr: "/mentions-legales/", de: "/de/impressum/", it: "/it/note-legali/", en: "/en/legal-notice/" },
  status: { fr: "/etat/", de: "/de/status/", it: "/it/stato/", en: "/en/status/" },
  home: { fr: "/", de: "/de/", it: "/it/", en: "/en/" },
};
export const page = (kind, l = lang) => PAGES[kind][l] ?? PAGES[kind].fr;
