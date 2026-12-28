// The studio of the card: everything a shop can choose for its look, in six tabs, each choice drawn on the shop's own card. Shared by "Ma carte"
// and the demo card (kumback.ch/demo). The drawings are in style.js and stamps.js, the names in choix.js, the ready cards in templates.js.
import { html, useEffect, useMemo, useRef, useState, Icon, Accents, accentFor, cardColors, contrastFor, toast } from "./lib.js";
import { ICONS, PATTERN_KEYS, PLAIN, SOLID, markSvg, patternCss } from "./stamps.js";
import { EMPTIES, FILLS, FINISHES, FRAMES, GOALS, GRADS, LAYOUTS, SHAPES, drawing, drawingSvg, isFill, loadDrawings, paintOne, paintStyled } from "./style.js";
import { ART_NAMES, COLOURS, EMPTY_NAMES, FAMILIES, FILL_NAMES, FINISH_NAMES, FRAME_NAMES, GRAD_NAMES, HAND_NAMES, ICON_NAMES, LAYOUT_NAMES, PATTERN_NAMES, SHAPE_NAMES } from "./choix.js";
import { HANDS, wordmark } from "./lettering.js";
import { drawingsNear } from "./metiers.js";
import { matches, surprise } from "./hasard.js";
import { loadPhoto } from "./card-images.js";
import { logoFits } from "./look.js";
import { Templates, applied, isReady } from "./templates.js";
import { t } from "./i18n.js";

const TABS = [["modeles", t("Modèles")], ["couleurs", t("Couleurs")], ["tampons", t("Tampons")], ["fond", t("Fond")], ["place", t("Disposition")], ["nom", t("Nom et logo")]];
// what a card looks like: what "Annuler" brings back
const LOOK = ["background_color", "foreground_color", "label_color", "accent_color", "stamp_icon", "behind", "pattern", "photo_y", "style", "show_title", "template", "stamps_required", "reward_text", "reward_options", "mid_stamps", "mid_reward_text"];
const lookOf = (d) => Object.fromEntries(LOOK.map((k) => [k, d[k]]));

/** d, setD: the card being drawn. card: the same, with its pictures, as the preview shows it. logo: what stands for its logo now, { canvas, letter, mark }, or null;
 *  own: the picture the shop gave, when it gave one, { url }. full: a ready card sets the reward too, unless the shop wrote its own. name: what is written on the card. children: above the logo. */
export default function Studio({ d, setD, card, logo, own, onLogo, offLogo, photo, onPhoto, suggested, trade, name, cards, full = false, templates = true, children }) {
  const [tab, setTab] = useState(templates ? "modeles" : "couleurs"), past = useRef([]), last = useRef({ key: "", at: 0 }), [, tick] = useState(0), top = useRef();
  const S = d.style ?? {}, c = cardColors(d);
  // every change can be taken back; a colour being dragged counts once
  const change = (patch, key = "") => {
    const now = Date.now(), same = key && last.current.key === key && now - last.current.at < 1200;
    if (!same) { past.current = [...past.current.slice(-39), lookOf(d)]; tick((n) => n + 1); }
    last.current = { key, at: now };
    setD((x) => ({ ...x, template: null, ...(typeof patch === "function" ? patch(x) : patch) }));
  };
  const style = (patch, key) => change((x) => ({ style: { ...x.style, ...patch } }), key);
  const undo = () => { const was = past.current.pop(); if (!was) return; last.current = { key: "", at: 0 }; tick((n) => n + 1); setD((x) => ({ ...x, ...was, behind: was.behind === "photo" && !photo ? "plain" : was.behind })); };
  const dice = () => change(surprise({ icon: suggested, own: !!own, logoIn: !!own && d.stamp_icon === "logo", before: d.background_color }));
  const open = (k) => {
    setTab(k);
    const el = top.current, pin = parseFloat(el.style.getPropertyValue("--pin")) || 0, y = el.getBoundingClientRect().top - pin - 12;
    if (y < 0) scrollBy({ top: y, behavior: "instant" });          // from the top of the new tab
  };
  const sheet = { d, S, c, card, change, style, photo };
  // the tabs stay in sight, under the card that stays in sight too
  useEffect(() => {
    const pin = document.querySelector(".pin"), set = () => top.current?.style.setProperty("--pin", `${pin.offsetHeight}px`);
    if (!pin) return undefined;
    set(); const watch = new ResizeObserver(set); watch.observe(pin); return () => watch.disconnect();
  }, []);
  return html`<section class="panel studio" aria-labelledby="look" ref=${top}>
    <div class="between"><h2 id="look">${t("Apparence")}</h2><span class="row" style="gap:8px">
      <button type="button" class="iconbtn" disabled=${!past.current.length} aria-label=${t("Annuler le dernier changement")} onClick=${undo}><${Icon} name="undo" size=${20} /></button>
      <button type="button" class="btn sm g" onClick=${dice}><${Icon} name="dice" size=${18} />${t("Surprise")}</button></span></div>
    <div class="tabs" role="tablist" aria-label=${t("Apparence")}>${TABS.filter(([k]) => templates || k !== "modeles").map(([k, label]) => html`<button type="button" role="tab" id=${`tab-${k}`} aria-selected=${tab === k} aria-controls="studio" onClick=${() => open(k)}>${label}</button>`)}</div>
    <div class="stack" id="studio" role="tabpanel" aria-labelledby=${`tab-${tab}`} style="gap:22px">
      ${tab === "modeles" ? html`<${Templates} trade=${trade} name=${name} cards=${cards} chosen=${d.template} logo=${own} onPick=${(x) => change((y) => applied(x, y, cards, full && isReady(y.reward_text), !!own))}
          hint=${full ? t("Un modèle règle tout : les couleurs, les tampons, le fond et la récompense. Vous changez ensuite ce que vous voulez.") : t("Un modèle change tout sauf votre récompense. Vous changez ensuite ce que vous voulez.")} />`
        : tab === "couleurs" ? html`<${Colours} ...${sheet} />`
        : tab === "tampons" ? html`<${StampSheet} ...${sheet} logo=${logo} suggested=${suggested} />`
        : tab === "fond" ? html`<${BackSheet} ...${sheet} onPhoto=${onPhoto} />`
        : tab === "place" ? html`<${PlaceSheet} ...${sheet} />`
        : html`<${NameSheet} ...${sheet} name=${name} own=${own} onLogo=${onLogo} offLogo=${offLogo}>${children}<//>`}
    </div>
  </section>`;
}

// ------------------------------------------------------------------ the pieces
const Part = ({ title, hint, children }) => html`<fieldset class="set"><legend class="field">${title}</legend>${hint ? html`<p class="small muted" style="margin:-4px 0 10px">${hint}</p>` : null}${children}</fieldset>`;
/** A choice, drawn on a small canvas in points. wide: a whole strip; else one stamp. */
function Tile({ name, on, onPick, paint, look, wide = false, bg }) {
  const ref = useRef(), [w, h] = wide ? [375, 123] : [64, 64];
  useEffect(() => {
    const cv = ref.current, k = (wide ? 0.5 : 1.15) * Math.min(3, Math.max(2, devicePixelRatio || 1)); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    const g = cv.getContext("2d"); g.scale(k, k); g.imageSmoothingQuality = "high"; paint(g, k);
  }, [look]);
  return html`<button type="button" class=${wide ? "tile wide" : "tile"} aria-pressed=${on} onClick=${onPick}><canvas ref=${ref} width=${w} height=${h} style=${`background:${bg}`} aria-hidden="true"></canvas><b>${name}</b></button>`;
}
/** What the small drawings depend on: they are drawn again when it changes. */
const lookKey = (card) => JSON.stringify([card.background_color, card.foreground_color, card.accent_color, card.stamp_icon, card.pattern, card.stamps_required, card.mid_stamps, card.style]) + (card.art?.picture ? "p" : "") + (card.art?.backdrop ? "b" : "");
const stampTile = (card, c, patch, more) => (g, k) => paintOne(g, { ...card, style: { ...card.style, ...patch } }, 64, { c, k, picture: card.art?.picture ?? null, d: 44, ...more });
const stripTile = (card, c, patch, back = false) => (g, k) => paintStyled(g, { ...card, style: { ...card.style, ...patch } }, Math.round(card.stamps_required * 0.4), { c, k, art: card.art, back });

const NAMED = [["#FFFFFF", t("Blanc")], ["#141418", t("Noir")], ["#E8402A", t("Rouge")], ["#F2B33D", t("Or")], ["#E8833A", t("Orange")], ["#2FA36B", t("Vert")], ["#12B5A6", t("Turquoise")], ["#3F86E8", t("Bleu")], ["#8B3FD1", t("Violet")], ["#E76A9B", t("Rose")], ["#FF4FD8", t("Rose vif")], ["#C9EE3F", t("Citron vert")]];
/** A row of colours. auto: [colour, name] of the usual one, which is saved as nothing. */
function Pots({ value, auto = null, list, onPick }) {
  const custom = value && !list.some(([hex]) => hex === value);
  return html`<div class="row pots">
    ${auto ? html`<button type="button" class="swatch" style=${`background:${auto[0]}`} aria-label=${auto[1]} title=${auto[1]} aria-pressed=${!value} onClick=${() => onPick(null)}></button>` : null}
    ${list.map(([hex, label]) => html`<button type="button" class="swatch" style=${`background:${hex}`} aria-label=${label} title=${label} aria-pressed=${value === hex} onClick=${() => onPick(hex)}></button>`)}
    <${Free} value=${value ?? auto?.[0] ?? list[0][0]} on=${custom} onPick=${onPick} /></div>`;
}
const Free = ({ value, on, onPick }) => html`<label class="swatch free" style=${`background:${on ? `${value};box-shadow:0 0 0 2px var(--paper),0 0 0 4px var(--ink)` : "conic-gradient(#E8402A,#F3C623,#1E9E6B,#1F6FD6,#8B3FD1,#E8402A)"}`}>
  <span class="sr">${t("Autre couleur")}</span><input type="color" value=${value.toLowerCase()} onInput=${(e) => onPick(e.target.value.toUpperCase())} /></label>`;
const Seg = ({ value, list, onPick, label }) => html`<div class="seg" role="group" aria-label=${label}>${list.map(([k, name]) => html`<button type="button" aria-pressed=${value === k} onClick=${() => onPick(k)}>${name}</button>`)}</div>`;

// ------------------------------------------------------------------ colours
function Colours({ d, S, c, change, style }) {
  const all = COLOURS.flatMap(([, list]) => list), paint = (x, key) => change((y) => ({ background_color: x.bg, foreground_color: x.fg, label_color: x.label, accent_color: accentFor(y.accent_color, x.bg) }), key);
  return html`<${Part} title=${t("Couleur de la carte")}><div class="stack" style="gap:12px">${COLOURS.map(([group, list]) => html`<div class="family"><span>${group}</span><div class="row pots">
      ${list.map((x) => html`<button type="button" class="swatch" style=${`background:${x.bg}`} aria-label=${x.name} title=${x.name} aria-pressed=${d.background_color === x.bg} onClick=${() => paint(x)}></button>`)}</div></div>`)}
      <div class="family"><span>${t("La vôtre")}</span><div class="row pots"><${Free} value=${d.background_color} on=${!all.some((x) => x.bg === d.background_color)} onPick=${(bg) => paint({ bg, ...contrastFor(bg) }, "bg")} /></div></div></div><//>
    <${Part} title=${t("Couleur des tampons")}><${Pots} value=${S.color ?? null} auto=${[c.fg, t("Celle du texte")]} list=${NAMED} onPick=${(v) => style({ color: v }, "ink")} /><//>
    <${Part} title=${t("Couleur de la récompense")}><${Accents} value=${d.accent_color} bg=${d.background_color} onPick=${(v) => change({ accent_color: v }, "accent")} /><//>`;
}

// ------------------------------------------------------------------ stamps
const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/Œ/g, "OE").toLowerCase();
/** The icons for this trade first, then the first ones of every family. */
function nearest(first, chosen, size) {
  const family = FAMILIES.find((f) => f.icons.includes(first))?.icons ?? [], list = [...new Set([PLAIN, first, ...family, "etoile", "coeur", "cadeau", ...FAMILIES.map((f) => f.icons[0]), ...FAMILIES.map((f) => f.icons[1])])].slice(0, size);
  if (chosen !== "logo" && !list.includes(chosen)) list[size - 1] = chosen;
  return list;
}
function StampSheet({ d, S, c, card, change, style, logo, suggested }) {
  const stands = logo?.letter ?? logo?.canvas ?? null, fits = useMemo(() => logoFits(stands), [stands]), kind = S.art ? "art" : d.stamp_icon === "logo" ? "logo" : "icon";
  const [show, setShow] = useState(kind), [look, setLook] = useState(""), [family, setFamily] = useState("near"), [art, setArt] = useState(null), key = lookKey(card), filled = isFill(S);
  useEffect(() => { if (show === "art" && !art) loadDrawings().then(setArt).catch(() => toast(t("Pas de connexion. Vérifiez internet et réessayez."), "err")); }, [show]);
  useEffect(() => setShow(kind), [kind]);                         // a template, "Surprise" or the arrow back may have changed it
  const names = show === "art" ? ART_NAMES : ICON_NAMES, keys = show === "art" ? Object.keys(ART_NAMES) : Object.keys(ICONS), q = fold(look.trim());
  const near = show === "art" ? [...new Set([...(S.art ? [S.art] : []), ...drawingsNear(suggested)])].slice(0, 18) : nearest(suggested, d.stamp_icon, 18);
  const list = q ? keys.filter((k) => fold(names[k]).includes(q) || FAMILIES.some((f) => fold(f.name).includes(q) && f[show === "art" ? "art" : "icons"].includes(k)))
    : family === "near" ? near : family === "all" ? keys : FAMILIES.find((f) => f.name === family)[show === "art" ? "art" : "icons"];
  const icon = (k) => change((x) => ({ stamp_icon: k, style: { ...x.style, art: undefined } })), draw = (k) => change((x) => ({ stamp_icon: k in ICONS ? k : x.stamp_icon === "logo" ? suggested : x.stamp_icon, style: { ...x.style, art: k } }));
  const chip = (k, label) => html`<button type="button" class="chip" aria-pressed=${family === k} onClick=${() => { setLook(""); setFamily(k); }}>${label}</button>`;
  if (filled) return html`<div class="stack" style="gap:12px"><p>${t("Votre carte est un dessin qui se remplit : il remplace les tampons.")}</p>
    <div><button type="button" class="btn sm g" onClick=${() => style({ layout: undefined })}>${t("Revenir aux tampons")}</button></div></div>`;
  return html`<${Part} title=${t("Dans chaque tampon")}><div class="stack" style="gap:12px">
      <${Seg} label=${t("Dans chaque tampon")} value=${show} list=${[["icon", t("Icônes")], ["art", t("Dessins")], ...(fits ? [["logo", logo.letter ? t("Initiale") : t("Votre logo")]] : [])]}
        onPick=${(k) => { setShow(k); setLook(""); setFamily("near"); if (k === "logo") change((x) => ({ stamp_icon: "logo", style: { ...x.style, art: undefined } })); }} />
      ${stands && !fits ? html`<p class="tiny muted">${t("Votre logo est trop large pour se lire dans un tampon.")}</p>` : null}
      ${show === "logo" ? null : html`<label class="find"><span class="sr">${t("Chercher")}</span><${Icon} name="search" size=${18} /><input class="in" type="search" placeholder=${show === "art" ? t("Chercher parmi {n} dessins", { n: keys.length }) : t("Chercher parmi {n} icônes", { n: keys.length })} value=${look} onInput=${(e) => setLook(e.target.value)} /></label>
        ${q ? null : html`<div class="chips slim">${chip("near", t("Pour vous"))}${chip("all", t("Tout"))}${FAMILIES.map((f) => chip(f.name, f.name))}</div>`}
        <div class=${show === "art" ? "marks art" : "marks"}>${list.map((k) => html`<button type="button" key=${show + k} aria-label=${names[k]} title=${names[k]} aria-pressed=${show === "art" ? S.art === k : !S.art && d.stamp_icon === k} onClick=${() => (show === "art" ? draw(k) : icon(k))}>
          <span dangerouslySetInnerHTML=${{ __html: show === "art" ? (art ? drawingSvg(art[k], 30) : "") : markSvg({ d: ICONS[k], size: 1, stroke: SOLID.has(k) ? 0 : 2 }) }}></span></button>`)}</div>
        ${q && !list.length ? html`<p class="small muted">${t("Rien à ce nom. Essayez un autre mot.")}</p>` : null}`}</div><//>
    <${Part} title=${t("Forme")}><div class="tiles">${SHAPES.map((k) => html`<${Tile} key=${k} name=${SHAPE_NAMES[k]} on=${(S.shape ?? "rond") === k} onPick=${() => style({ shape: k, ...(S.finish === "nu" ? { finish: undefined } : {}) })} bg=${c.bg} look=${key} paint=${stampTile(card, c, { shape: k, ...(S.finish === "nu" ? { finish: "plein" } : {}) })} />`)}</div><//>
    <${Part} title=${t("Finition")}><div class="tiles">${FINISHES.map((k) => html`<${Tile} key=${k} name=${FINISH_NAMES[k]} on=${(S.finish ?? "plein") === k} onPick=${() => style({ finish: k })} bg=${c.bg} look=${key} paint=${stampTile(card, c, { finish: k })} />`)}</div><//>
    <${Part} title=${t("Cases encore vides")}><div class="tiles">${EMPTIES.map((k) => html`<${Tile} key=${k} name=${EMPTY_NAMES[k]} on=${(S.empty ?? "contour") === k} onPick=${() => style({ empty: k })} bg=${c.bg} look=${key} paint=${stampTile(card, c, { empty: k }, { on: false })} />`)}</div><//>
    <${Part} title=${t("Tampon de la récompense")}><div class="tiles">${[null, ...GOALS].map((k) => html`<${Tile} key=${k} name=${k ? ICON_NAMES[k] : t("Comme les autres")} on=${(S.goal ?? null) === k} onPick=${() => style({ goal: k })} bg=${c.bg} look=${key} paint=${stampTile(card, c, { goal: k }, { goal: true })} />`)}</div><//>`;
}

// ------------------------------------------------------------------ behind the stamps
function BackSheet({ d, S, c, card, change, style, photo, onPhoto }) {
  const file = useRef(), [busy, setBusy] = useState(false), [wants, setWants] = useState(d.behind === "photo"), key = lookKey(card), pattern = d.behind === "pattern" ? d.pattern : null;
  const pick = async (e) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    if (f.size > 30e6) return toast(t("Image trop lourde (30 Mo au plus)."), "err");
    setBusy(true);
    try { onPhoto(await loadPhoto(f)); change({ behind: "photo", photo_y: 50 }); setWants(true); }
    catch { toast(t("Cette image ne s’ouvre pas. Essayez un PNG ou un JPG."), "err"); } finally { setBusy(false); }
  };
  const openFile = () => file.current.click(), suits = matches(c.bg);
  const frames = html`<${Part} title=${t("Cadre")}><div class="tiles strips">${[null, ...FRAMES].map((k) => html`<${Tile} key=${k} wide name=${k ? FRAME_NAMES[k] : t("Aucun")} on=${(S.frame ?? null) === k} onPick=${() => style({ frame: k })} bg=${c.bg} look=${key} paint=${stripTile(card, c, { frame: k }, true)} />`)}</div><//>`;
  const motif = (k) => change({ behind: k ? "pattern" : "plain", ...(k ? { pattern: k } : {}) });
  return html`<${Seg} label=${t("Derrière les tampons")} value=${wants ? "photo" : "colour"} list=${[["colour", t("Couleurs et motifs")], ["photo", t("Votre photo")]]}
      onPick=${(k) => { setWants(k === "photo"); if (k === "photo") { if (photo) change({ behind: "photo" }); else openFile(); } else if (d.behind === "photo") change((x) => ({ behind: x.pattern ? "pattern" : "plain" })); }} />
    ${wants ? html`<${Part} title=${t("Photo")}><div class="stack" style="gap:12px">
      ${photo && d.behind === "photo" ? html`<label class="field">${t("Cadrage")}<input class="range" type="range" min="0" max="100" step="2" value=${d.photo_y ?? 50} onInput=${(e) => change({ photo_y: Number(e.target.value) }, "photo_y")} /></label>`
        : html`<p class="small muted">${t("Votre salle, votre vitrine, un plat. La photo prend un voile de la couleur de la carte, pour que les tampons restent lisibles.")}</p>`}
      <div class="row" style="gap:8px"><button type="button" class="btn sm g" disabled=${busy} onClick=${openFile}><${Icon} name="camera" size=${18} />${busy ? t("Un instant…") : photo ? t("Changer la photo") : t("Choisir une photo")}</button>
        ${photo ? html`<button type="button" class="btn sm g" onClick=${() => { onPhoto(null); change({ behind: "plain" }); setWants(false); }}><${Icon} name="trash" size=${18} />${t("Retirer")}</button>` : null}</div></div><//>${frames}`
    : html`<${Part} title=${t("Couleurs")}><div class="tiles strips">${[null, ...GRADS].map((k) => html`<${Tile} key=${k} wide name=${k ? GRAD_NAMES[k] : t("Uni")} on=${(S.grad ?? null) === k} onPick=${() => style({ grad: k, to: k ? S.to ?? suits[k === "doux" ? 1 : 2] : undefined })} bg=${c.bg} look=${key}
          paint=${stripTile({ ...card, pattern: null }, c, { grad: k, to: S.to ?? suits[2], frame: null }, true)} />`)}</div><//>
      ${S.grad ? html`<${Part} title=${t("Deuxième couleur")}><${Pots} value=${S.to} list=${suits.map((x, i) => [x, t("Couleur assortie {n}", { n: i + 1 })])} onPick=${(v) => style({ to: v }, "to")} /><//>` : null}
      ${frames}
      <${Part} title=${t("Motif")}><div class="tiles">${[null, ...PATTERN_KEYS].map((k) => html`<button type="button" class="tile" key=${k} aria-pressed=${pattern === k} onClick=${() => motif(k)}>
          <span class="swatchwide" aria-hidden="true" style=${`background-color:${c.bg};${k ? patternCss(k, c.fg, 1, d.stamp_icon) : ""}`}></span><b>${k ? PATTERN_NAMES[k] : t("Aucun")}</b></button>`)}</div><//>
      ${pattern ? html`<${Part} title=${t("Taille du motif")}><${Seg} label=${t("Taille du motif")} value=${S.psize ?? 2} list=${[[1, t("Petit")], [2, t("Moyen")], [3, t("Grand")]]} onPick=${(v) => style({ psize: v })} /><//>
        <${Part} title=${t("Force du motif")}><${Seg} label=${t("Force du motif")} value=${S.pforce ?? 2} list=${[[1, t("Discret")], [2, t("Normal")], [3, t("Marqué")]]} onPick=${(v) => style({ pforce: v })} /><//>` : null}`}
    <input ref=${file} type="file" accept="image/jpeg,image/png,image/webp" class="sr photofile" tabindex="-1" aria-hidden="true" onChange=${pick} />`;
}

// ------------------------------------------------------------------ where the stamps stand, or what fills up
function PlaceSheet({ S, c, card, style }) {
  const key = lookKey(card), now = S.layout ?? "grille", tile = (k, name) => html`<${Tile} key=${k + name} wide name=${name} on=${now === k} onPick=${() => style({ layout: k })} bg=${c.bg} look=${key} paint=${stripTile(card, c, { layout: k })} />`;
  return html`<${Part} title=${t("Place des tampons")}><div class="tiles two">${LAYOUTS.map((k) => tile(k, LAYOUT_NAMES[k]))}</div><//>
    <${Part} title=${t("Un dessin qui se remplit")} hint=${t("À chaque passage, il se remplit un peu plus.")}><div class="tiles two">${FILLS.map((k) => tile(k, FILL_NAMES[k]))}</div><//>`;
}

// ------------------------------------------------------------------ the name and the logo
function HandTile({ k, name, c, on, onPick }) {
  const ref = useRef();
  useEffect(() => {
    let live = true;
    const later = setTimeout(() => wordmark(name, k, c.fg, 90).then((from) => {
      const cv = ref.current; if (!live || !cv) return;
      const g = cv.getContext("2d"), z = Math.min(272 / from.width, 72 / from.height); cv.width = 320; cv.height = 112; g.imageSmoothingQuality = "high"; g.drawImage(from, (320 - from.width * z) / 2, (112 - from.height * z) / 2, from.width * z, from.height * z);
    }).catch(() => null), 150);
    return () => { live = false; clearTimeout(later); };
  }, [name, c.fg]);
  return html`<button type="button" class="tile hand" aria-pressed=${on} onClick=${onPick}><canvas ref=${ref} width="320" height="112" style=${`background:${c.bg}`} aria-hidden="true"></canvas><b>${HAND_NAMES[k]}</b></button>`;
}
function NameSheet({ d, S, c, change, name, own, onLogo, offLogo, children }) {
  const file = useRef(), pick = (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onLogo(f); };
  const hand = (k) => change((x) => ({ style: { ...x.style, hand: k ?? undefined }, show_title: !k, stamp_icon: x.stamp_icon }));
  return html`${children}
    <${Part} title=${t("Logo")} hint=${own ? null : t("PNG ou JPG. Un fond blanc est retiré tout seul.")}>
      <div class="stack" style="gap:12px">${own ? html`<div class="row"><span class="avatar" style=${`width:52px;height:52px;border-radius:12px;background:${c.bg};color:${c.fg};overflow:hidden`}><img src=${own.mark ?? own.url} alt="" style=${own.whole ? "width:100%;height:100%;object-fit:cover" : "max-width:44px;max-height:44px;object-fit:contain"} /></span>
          <span class="small muted" style="flex:1;min-width:0">${t("Le carré sert d’icône dans les notifications et sur Google Wallet.")}</span></div>` : null}
        <div class="row" style="gap:8px"><button type="button" class="btn sm g" onClick=${() => file.current.click()}><${Icon} name="image" size=${18} />${own ? t("Changer le logo") : t("Ajouter un logo")}</button>
          ${own ? html`<button type="button" class="btn sm g" onClick=${() => { change((x) => ({ show_title: true })); offLogo(); }}><${Icon} name="trash" size=${18} />${t("Retirer")}</button>` : null}</div>
        ${own ? html`<label class="check"><input type="checkbox" checked=${d.show_title !== false} onChange=${(e) => change({ show_title: e.target.checked })} />
          <span>${t("Afficher le titre à côté du logo")}<br /><span class="small muted" style="font-weight:500">${t("À décocher si votre logo montre déjà votre nom.")}</span></span></label>` : null}
        <input ref=${file} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="sr logofile" tabindex="-1" aria-hidden="true" onChange=${pick} /></div><//>
    ${own ? null : html`<${Part} title=${t("Pas de logo ? Votre nom, bien écrit")}><div class="tiles two">
      <button type="button" class="tile hand" aria-pressed=${!S.hand} onClick=${() => hand(null)}><span class="plainname" style=${`background:${c.bg};color:${c.fg}`} aria-hidden="true">${name}</span><b>${t("Simple")}</b></button>
      ${Object.keys(HANDS).map((k) => html`<${HandTile} key=${k} k=${k} name=${name} c=${c} on=${S.hand === k} onPick=${() => hand(k)} />`)}</div><//>`}`;
}
