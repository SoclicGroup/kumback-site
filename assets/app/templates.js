// Kumback — the ready cards (modeles.js) as the app shows them: small, on the name of the shop, the nearest to its trade first.
import { html, useEffect, useMemo, useRef, useState, Card } from "./lib.js";
import { applied, templatesFor } from "./modeles.js";
import { useHand } from "./look.js";
import { iconFor } from "./stamps.js";
import { t } from "./i18n.js";
export { applied, giftOf, isReady, modelFor } from "./modeles.js";

const NAMES = {
  espresso: t("Espresso"), creme: t("Tea-room"), fournil: t("Fournil"), brasserie: t("Brasserie"), trattoria: t("Trattoria"), streetfood: t("Street food"),
  matcha: t("Matcha"), salon: t("Salon"), barbier: t("Barbier"), lotus: t("Institut"), marche: t("Marché"), vitrine: t("Vitrine"), fleuriste: t("Fleuriste"),
  glacier: t("Glacier"), cave: t("Bar à vin"), studio: t("Studio"), librairie: t("Librairie"), toilettage: t("Toilettage"), parts: t("Part après part"),
  barista: t("Barista"), encrier: t("Vrai tampon"), mousse: t("La chope"), nuitblanche: t("Nuit blanche"), guinguette: t("Guinguette"), sushibar: t("Sushi bar"),
  zeste: t("Zeste"), bougies: t("Bougies"), miedore: t("Mie dorée"), orfevre: t("Orfèvre"), petales: t("Pétales"), jardin: t("Jardin"), rayon: t("Rayonnages"),
  postale: t("Carte postale"), aurore: t("Aurore"), vernis: t("Bar à ongles"), ciseaux: t("Coup de ciseaux"), enseigne: t("Enseigne"), matou: t("Bon chien"),
  seance: t("Grande séance"), arcade: t("Arcade"), sommet: t("Sommet"), station: t("Station de lavage"),
};

/** One of them, small: the real card, scaled down, with the logo of the shop, or its name written by the hand of the model. */
function Small({ x, name, cards, on, onPick, logo }) {
  const p = { ...applied(x, {}, cards, true, !!logo), card_title: name, small: true }, hand = useHand(name, p.style.hand, p.foreground_color);
  return html`<button type="button" class="tpl" aria-pressed=${on} aria-label=${t("Modèle {name}", { name: NAMES[x.key] })} onClick=${() => onPick(x)}>
    <span class="tplbox" aria-hidden="true"><${Card} program=${{ ...p, show_title: !hand && !logo }} merchantName=${name} count=${Math.min(4, x.n - 2)} logoUrl=${logo?.url ?? hand?.url} /></span><b>${NAMES[x.key]}</b></button>`;
}
/** The first ones, then all of them. */
const FIRST = 8;
export function Templates({ trade, name, cards, chosen, onPick, hint, logo = null }) {
  const [all, setAll] = useState(false), list = useMemo(() => templatesFor(trade, name), [trade, iconFor(name, trade)]), grid = useRef();
  useEffect(() => {                                              // as many as fit, two at least
    const el = grid.current, fit = () => { const w = el.clientWidth, n = Math.max(2, Math.floor(w / 200)); el.style.setProperty("--n", n); el.style.setProperty("--s", ((w - 12 * (n - 1)) / n / 328).toFixed(4)); };
    fit(); const watch = new ResizeObserver(fit); watch.observe(el); return () => watch.disconnect();
  }, []);
  const first = list.slice(0, FIRST), other = list.find((x) => x.key === chosen && !first.includes(x)), row = all ? list : other ? [other, ...first.slice(0, FIRST - 1)] : first;          // the chosen one is always in sight
  return html`<div class="stack" style="gap:14px"><p class="small muted">${hint}</p>
    <div class="tplgrid" ref=${grid}>${row.map((x) => html`<${Small} key=${x.key} x=${x} name=${name} cards=${cards} on=${chosen === x.key} onPick=${onPick} logo=${logo} />`)}</div>
    <button type="button" class="btn g block" aria-expanded=${all} onClick=${() => setAll(!all)}>${all ? t("Moins de modèles") : t("Voir les {n} modèles", { n: list.length })}</button></div>`;
}
