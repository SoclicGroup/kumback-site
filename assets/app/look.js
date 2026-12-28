// The look of a card while it is being drawn, for the card editor and the demo card (kumback.ch/demo): the pictures of the shop on it, its name
// written by a hand, and the gifts to pick from. What can be chosen is in studio.js, the drawings in stamps.js and style.js.
import { html, useEffect, useRef, useState, Card } from "./lib.js";
import { artOf, artUrls, canvasOf, logoStamp, pictureFor } from "./card-images.js";
import { isStyled } from "./style.js";
import { letterMark, wordmark } from "./lettering.js";
import { t, tn } from "./i18n.js";

/** The logo cannot be in the stamps when there is none, or when it is too wide. */
export const logoFits = (canvas) => !!canvas && !!logoStamp(canvas);

// ------------------------------------------------------------------ behind the stamps
/** d.behind: "plain", "pattern" or "photo". What was chosen under another heading is kept, in case of a change of mind. */
export const behindOf = (p, photo) => (photo ? "photo" : p.pattern ? "pattern" : "plain");
export const patternOf = (d) => (d.behind === "pattern" ? d.pattern : null);

/** The shop's own pictures on the card being drawn, for its preview: redrawn when a colour, the framing or a picture changes. art: those of a dressed card. */
const NOTHING = { backdrop: null, picture: null };
export function useArt(d, logo, photo) {
  const [urls, setUrls] = useState({ backdrop_url: null, stamp_marks: null, art: null });
  const behind = photo && d.behind === "photo" ? photo : null, own = d.stamp_icon === "logo" ? logo : null, styled = isStyled(d);
  useEffect(() => {
    let on = true;
    const next = requestAnimationFrame(async () => {
      const p = { ...d, pattern: patternOf(d) }, art = artOf(p, own, behind);
      if (!styled) return setUrls({ ...artUrls(art), art: null });
      const picture = await pictureFor(p, own).catch(() => null);
      if (on) setUrls({ backdrop_url: null, stamp_marks: null, art: { ...art, picture } });
    });
    return () => { on = false; cancelAnimationFrame(next); };
  }, [behind, own, behind && d.photo_y, patternOf(d), d.background_color, d.foreground_color, styled, d.style?.art, d.style?.layout]);
  return styled ? { ...urls, art: urls.art ?? NOTHING, strip_url: null, season_strip_url: null } : urls;
}
/** The name of the shop written by a hand, which stands for its logo: { canvas, letter, url, mark }. */
export async function writeName(name, hand, color) {
  const [canvas, letter] = await Promise.all([wordmark(name, hand, color), letterMark(name, hand, color)]);
  return { canvas, letter, url: canvas.toDataURL("image/png"), mark: letter.toDataURL("image/png") };
}
/** The same for a card being drawn (style.hand), or null. While the next one is written, the one before stays: only for the eye, never to be saved. */
export function useHand(name, hand, color) {
  const [made, setMade] = useState(null);
  useEffect(() => {
    if (!hand) return setMade(null);
    let on = true;
    const later = setTimeout(async () => {
      try {
        const next = await writeName(name, hand, color);
        if (on) setMade(next);
      } catch { /* no connection: the name as usual */ }
    }, made ? 120 : 0);
    return () => { on = false; clearTimeout(later); };
  }, [name, hand, color]);
  return hand ? made : null;
}

/** The card drawn at kumback.ch/demo, as it was: its pictures were kept on this phone (see draft in lib.js). */
export function KeptCard({ kept }) {
  const [logo, setLogo] = useState(null), [photo, setPhoto] = useState(null), p = kept.program, hand = useHand(kept.name, p.style?.hand, p.foreground_color);
  useEffect(() => {
    if (kept.logo) canvasOf(kept.logo).then(setLogo).catch(() => null);
    if (kept.photo) canvasOf(kept.photo).then(setPhoto).catch(() => null);
  }, []);
  const d = { ...p, card_title: kept.name, behind: behindOf(p, kept.photo) };
  return html`<${Card} program=${{ ...d, ...useArt(d, hand?.letter ?? logo, photo) }} merchantName=${kept.name} logoUrl=${hand?.url ?? kept.logo} count=${3} holder=${t("Carte d’Ana")} />`;
}

// ------------------------------------------------------------------ the gifts to choose from
/** What the card says when its reward is a choice, in the language of the cards. */
export const A_CHOICE = { fr: "1 cadeau au choix", de: "1 Geschenk nach Wahl", it: "1 regalo a scelta", en: "1 gift of your choice" };
/** The gifts as they are saved: two or three, or null. */
export const optionsOf = (d) => (d.reward_options ? d.reward_options.map((x) => x.trim()).filter(Boolean) : null);
/** An error code when the choice is not complete (the texts are in lib.js), else null. */
export const optionsWrong = (list) => (!list ? null : list.length < 2 ? "reward_options" : new Set(list.map((x) => x.toLowerCase())).size < list.length ? "reward_options_same" : null);

export function ChoiceFields({ d, setD, cards, picked = {} }) {
  const before = useRef(null);                                    // switched off and on again: the gifts are still there
  const list = d.reward_options;
  const toggle = (on) => setD((x) => {
    if (on) return { ...x, reward_options: before.current ?? [x.reward_text.trim(), "", ""], reward_text: A_CHOICE[cards] ?? A_CHOICE.fr };
    before.current = x.reward_options;
    return { ...x, reward_options: null, reward_text: x.reward_options.find((o) => o.trim())?.trim() ?? "" };
  });
  const write = (i, v) => setD((x) => ({ ...x, reward_options: [0, 1, 2].map((j) => (j === i ? v : x.reward_options[j] ?? "")) }));
  const count = (label) => picked[(label ?? "").trim()] ?? 0;
  return html`<label class="check"><input type="checkbox" checked=${!!list} onChange=${(e) => toggle(e.target.checked)} />
      <span>${t("Laisser le choix au client")}<br /><span class="small muted" style="font-weight:500">${t("Carte complète, il choisit entre 2 ou 3 cadeaux, sur son téléphone ou en caisse.")}</span></span></label>
    ${list ? html`<div class="stack" style="gap:12px">${[t("Cadeau 1"), t("Cadeau 2"), t("Cadeau 3 (facultatif)")].map((label, i) => html`<label class="field">${label}
      <input class="in" maxlength="40" value=${list[i] ?? ""} placeholder=${[t("Ex. : 1 café offert"), t("Ex. : 1 croissant offert"), t("Ex. : 1 jus offert")][i]} onInput=${(e) => write(i, e.target.value)} />
      ${count(list[i]) ? html`<span class="hint">${tn(count(list[i]), "Choisi une fois ces 90 derniers jours.", "Choisi {n} fois ces 90 derniers jours.")}</span>` : null}</label>`)}</div>` : null}`;
}
