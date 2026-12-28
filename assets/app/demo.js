// The demo card (kumback.ch/demo): type a shop's name, add its logo, and its loyalty card is there, alive.
// Everything stays on this phone. The Kumback team and its partners can turn a card into a link to send to the shop
// (kumback.ch/demo/CODE); the shop opens its own card, and can start its trial from it.
import { html, render, useEffect, useRef, useState, api, ApiError, auth, say, Icon, Card, Gifts, PALETTE, contrastFor, accentFor, Sheet, Spinner, toast, qrSvg, initial, draft, LOGO, useInvitation } from "./lib.js";
import { backgroundFor, canvasOf, emblemOf, loadLogo, logoData, photoData } from "./card-images.js";
import { A_CHOICE, ChoiceFields, behindOf, logoFits, optionsOf, optionsWrong, patternOf, useArt, useHand } from "./look.js";
import { iconFor } from "./stamps.js";
import { applied, giftOf, isReady, modelFor } from "./templates.js";
import Studio from "./studio.js";
import { tidyStyle } from "./style.js";
import { t, tn, lang, LANGS, setLang, page, nth } from "./i18n.js";

// stamp_icon: null while it follows the name ("Pizza Bella": a slice of pizza), until someone picks another
const NEW = { name: "", reward_text: t("1 café offert"), reward_options: null, stamps_required: 10, show_title: true, stamp_icon: null, behind: "plain", pattern: null, photo_y: 50, style: {},
              background_color: PALETTE[0].bg, foreground_color: PALETTE[0].fg, label_color: PALETTE[0].label, accent_color: null };
const paint = (d, c) => ({ ...d, background_color: c.bg, foreground_color: c.fg, label_color: c.label, accent_color: accentFor(d.accent_color, c.bg), template: null });
// What the name decides, until someone decides otherwise
const LOOK = ["background_color", "foreground_color", "label_color", "accent_color", "stamp_icon", "behind", "pattern", "stamps_required"], dress = (d) => JSON.stringify(tidyStyle(d.style, { pattern: patternOf(d) }));
const alike = (a, b) => LOOK.every((k) => (a[k] ?? null) === (b[k] ?? null)) && dress(a) === dress(b);
const pictures = (cv) => ({ canvas: cv, url: cv.toDataURL("image/png"), mark: (emblemOf(cv) ?? cv).toDataURL("image/png") });

// The card being drawn survives a change of language or a page reloaded by mistake; a new visit starts a new card.
const kept = {
  save(s) { try { sessionStorage.setItem("kb_demo_page", JSON.stringify({ ...s, logo: s.logo ? logoData(s.logo.canvas, 900_000) : null, photo: s.photo ? photoData(s.photo, 700_000) : null })); } catch { /* private mode */ } },
  read(code) {
    try {
      const s = performance.getEntriesByType("navigation")[0]?.type === "reload" ? JSON.parse(sessionStorage.getItem("kb_demo_page")) : null;
      return s?.code === code ? s : null;
    } catch { return null; }
  },
};

/** A card dressed on the home page of the website (assets/js/atelier.js): it goes on here, once. */
const started = () => { try { const s = JSON.parse(sessionStorage.getItem("kb_start")); sessionStorage.removeItem("kb_start"); return /^#[0-9A-F]{6}$/i.test(s?.background_color ?? "") ? s : null; } catch { return null; } };

function Demo() {
  const code = "";
  const [before] = useState(() => kept.read(code)), [given] = useState(() => (code || before ? null : started()));
  const [phase, setPhase] = useState(code || before ? "loading" : "draw");      // loading | draw | show
  const [d, setD] = useState(() => (given ? { ...NEW, ...given, behind: behindOf(given, null) } : NEW));
  const [logo, setLogo] = useState(null);                              // { canvas, url, mark }
  const [photo, setPhoto] = useState(null);                            // the photo behind the stamps, on a canvas
  const [me, setMe] = useState(null);                                  // signed in: { team, partner, merchants }
  const auto = useRef(NEW);                                            // the look the card took by itself
  useEffect(() => {
    const open = async ({ logo: picture, photo: back, ...design }, then) => {
      if (picture) await canvasOf(picture).then((cv) => setLogo(pictures(cv))).catch(() => null);
      if (back) await canvasOf(back).then(setPhoto).catch(() => null);
      setD({ ...NEW, behind: behindOf(design, back), ...design }); setPhase(then);
    };
    // the reward it starts with follows the language, unless someone wrote their own
    if (before) open({ ...before.d, reward_text: Object.values(A_CHOICE).includes(before.d.reward_text) ? A_CHOICE[lang] : before.own ? before.d.reward_text : NEW.reward_text,
                       logo: before.logo, photo: before.photo }, before.phase);
    else if (code) {
      api("GET", `/public/demo/${encodeURIComponent(code)}`, undefined, { auth: false }).then((design) => open(design, "show")).catch((e) => { toast(e.status === 404 ? t("Ce lien n’est plus valable. Dessinez votre carte ici.") : say(e), "err"); setPhase("draw"); });
    }
    auth.token().then((tok) => tok && api("GET", "/merchant/me").then(setMe)).catch(() => null);
  }, []);
  const save = () => phase !== "loading" && kept.save({ code, d, logo, photo, phase, own: !isReady(d.reward_text) });
  useEffect(() => { const later = setTimeout(save, 400); return () => clearTimeout(later); }, [d, logo, photo, phase]);
  const p = { ...d, card_title: d.name.trim() || t("Votre commerce"), stamp_icon: d.stamp_icon ?? iconFor(d.name), pattern: patternOf(d), style: tidyStyle(d.style, { pattern: patternOf(d), photo: d.behind === "photo" }) };
  const hand = useHand(p.card_title, logo ? null : p.style.hand, d.foreground_color), mark = logo ?? hand;          // its logo, or its name written by a hand
  const card = { ...p, ...useArt(p, mark?.letter ?? mark?.canvas ?? null, photo), show_title: d.show_title !== false || (!!p.style.hand && !mark) };          // the card as it is drawn: with its logo in the stamps, its photo
  const show = (p) => { setPhase(p); scrollTo(0, 0); };
  if (phase === "loading") return html`<${Spinner} />`;
  return phase === "draw" ? html`<${Draw} d=${d} setD=${setD} auto=${auto} card=${card} logo=${logo} mark=${mark} setLogo=${setLogo} photo=${photo} setPhoto=${setPhoto} me=${me} onLang=${save} onShow=${() => show("show")} />`
    : html`<${Show} p=${card} logo=${mark} own=${logo} photo=${d.behind === "photo" ? photo : null} me=${me} onLang=${save} onEdit=${() => show("draw")} />`;
}

const Header = ({ me, onLang }) => html`<div class="between" style="min-height:44px">
  <a href=${me ? (me.partner && !me.merchants.length ? "/app/partenaire" : "/app/") : page("home")} aria-label=${me ? t("Retour au tableau de bord") : t("Kumback, retour au site")} style="width:max-content">${LOGO(false, 28)}</a>
  <label class="small"><span class="sr">${t("Langue")}</span>
    <select class="in" style="height:36px;width:auto;padding:0 32px 0 10px;font-size:14px;background-position:right 8px center" value=${lang} onChange=${(e) => { onLang(); setLang(e.target.value); }}>
      ${Object.entries(LANGS).map(([k, v]) => html`<option value=${k}>${v}</option>`)}</select></label></div>`;

// ------------------------------------------------------------------ drawing the card
function Draw({ d, setD, auto, card, logo, mark, setLogo, photo, setPhoto, me, onLang, onShow }) {
  const [painted, setPainted] = useState(!alike(d, auto.current));          // a colour chosen by hand: the logo no longer changes it
  const [err, setErr] = useState("");
  const set = (k, v) => { setErr(""); setD({ ...d, [k]: v }); };
  // The card dresses after the name ("Barbier Marcel": stripes, moustaches, a free cut). What was chosen by hand stays; so does a gift someone wrote.
  const follow = () => setD((x) => {
    const own = !isReady(x.reward_text) || !!x.reward_options, gift = own ? { reward_text: x.reward_text, reward_options: x.reward_options } : {};
    if (logo || painted || !alike(x, auto.current)) { const m = modelFor(x.name, x.template); return own || !m ? x : { ...x, reward_text: giftOf(m, lang) }; }
    const m = modelFor(x.name);
    return (auto.current = m ? { ...applied(m, x, lang, true), stamp_icon: null, ...gift } : { ...NEW, template: null, mid_stamps: null, mid_reward_text: null, name: x.name, show_title: x.show_title, ...gift });
  });
  useEffect(() => { const later = setTimeout(follow, 300); return () => clearTimeout(later); }, [d.name]);
  const pick = async (f) => {
    if (f.size > 12e6) return toast(t("Image trop lourde (12 Mo au plus)."), "err");
    try {
      const cv = await loadLogo(f), bg = backgroundFor(cv);
      setLogo(pictures(cv));
      setD((x) => {
        // a wide logo usually shows the name already; one that is too wide leaves the stamps
        const next = { ...x, show_title: cv.width / cv.height < 2, style: { ...x.style, hand: undefined }, stamp_icon: x.stamp_icon === "logo" && !logoFits(cv) ? null : x.stamp_icon };
        return painted ? next : paint(next, bg === "light" ? PALETTE[4] : bg === "dark" ? PALETTE[0] : { bg, ...contrastFor(bg) });
      });
    } catch { toast(t("Cette image ne s’ouvre pas. Essayez un PNG ou un JPG."), "err"); }
  };
  const go = (e) => {
    e.preventDefault();
    if (!d.name.trim()) { setErr("name"); return document.getElementById("nom")?.focus(); }
    if (!d.reward_text.trim()) { setErr("reward"); return document.getElementById("cadeau")?.focus(); }
    const wrong = optionsWrong(optionsOf(d));
    if (wrong) return toast(say(new ApiError(400, wrong)), "err");
    follow(); onShow();                                                      // someone fast: the card did not have the time to dress
  };
  return html`<div class="shell nonav"><main class="main" style="max-width:480px;padding-top:16px">
    <form class="stack" style="gap:16px" onSubmit=${go} noValidate>
      <${Header} me=${me} onLang=${onLang} />
      <div class="stack" style="gap:6px"><h1>${t("Votre carte en une minute")}</h1>
        <p class="muted">${t("Tapez le nom du commerce et ajoutez son logo : la carte de fidélité se dessine toute seule.")}</p></div>
      <div class="pin">
        <${Card} program=${card} merchantName=${card.card_title} count=${3} logoUrl=${mark?.url} holder=${t("Carte d’Ana")} /></div>
      <section class="panel stack" style="gap:18px">
        <label class="field">${t("Nom du commerce")}<input id="nom" class="in" maxlength="40" autocomplete="organization" value=${d.name}
          aria-invalid=${err === "name" ? "true" : undefined} onInput=${(e) => set("name", e.target.value)} />
          ${err === "name" ? html`<span class="hint" role="alert" style="color:var(--red-dark)">${t("Indiquez le nom du commerce.")}</span>` : null}</label>
      </section>
      <${Studio} d=${{ ...d, stamp_icon: card.stamp_icon }} setD=${(f) => { setPainted(true); setD((x) => { const y = f({ ...x, stamp_icon: x.stamp_icon ?? iconFor(x.name) }); return x.stamp_icon === null && y.stamp_icon === iconFor(x.name) ? { ...y, stamp_icon: null } : y; }); }}
        card=${card} logo=${mark} own=${logo} onLogo=${pick} offLogo=${() => { setLogo(null); setD((x) => ({ ...x, show_title: true, stamp_icon: x.stamp_icon === "logo" ? null : x.stamp_icon })); }}
        photo=${photo} onPhoto=${setPhoto} suggested=${iconFor(d.name)} name=${card.card_title} cards=${lang} full=${true} />
      <section class="panel stack" style="gap:16px">
        <label class="field">${d.reward_options ? t("Texte sur la carte") : t("Cadeau")}<input id="cadeau" class="in" maxlength="60" value=${d.reward_text} placeholder=${d.reward_options ? t("1 cadeau au choix") : t("1 café offert")}
          aria-invalid=${err === "reward" ? "true" : undefined} onInput=${(e) => set("reward_text", e.target.value)} />
          <span class="hint">${t("Ce que le client reçoit au {nth} passage.", { nth: nth(d.stamps_required) })}</span></label>
        <${ChoiceFields} d=${d} setD=${setD} cards=${lang} />
        <fieldset class="set"><legend class="field">${t("Nombre de tampons")}</legend>
          <div class="seg">${[6, 8, 10, 12].map((n) => html`<button type="button" aria-pressed=${d.stamps_required === n} onClick=${() => set("stamps_required", n)}>${n}</button>`)}</div></fieldset>
      </section>
      <button class="btn big block p">${t("Essayer la carte")}</button>
      <p class="tiny muted" style="text-align:center;margin-top:-4px">${t("Rien n’est envoyé : la carte et ses images restent sur cet appareil.")}</p>
    </form></main></div>`;
}

// ------------------------------------------------------------------ the card alive, as its customers will have it
function Show({ p, logo, own, photo, me, onLang, onEdit }) {
  const from = useInvitation();                          // brought by another shop: a longer trial
  const [count, setCount] = useState(0);
  const [note, setNote] = useState(null);                 // the notification on the phone: { id, text }
  const [won, setWon] = useState(false);
  const [gift, setGift] = useState(null);                 // the gift picked, when the card leaves the choice
  const [link, setLink] = useState(null);
  const timer = useRef(0);
  const team = !!me?.team || !!me?.partner, shop = !!me?.merchants?.length, options = optionsOf(p);
  useEffect(() => () => clearTimeout(timer.current), []);
  const stamp = () => {
    const n = count + 1, left = p.stamps_required - n, full = left <= 0;
    setCount(n);
    // the notifications a customer called Ana would get
    setNote({ id: Date.now(), text: full ? t("Ana, votre récompense est prête : {r}. Montrez votre carte en caisse.", { r: p.reward_text })
      : tn(left, "Ana, encore {n} passage avant votre récompense : {r}.", "Ana, plus que {n} passages avant votre récompense : {r}.", { r: p.reward_text }) });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setNote(null); if (full) setWon(true); }, full ? 1900 : 3200);
  };
  const create = () => {
    draft.save({ name: p.card_title, logo: own ? logoData(own.canvas, 900_000) : null, photo: photo ? photoData(photo, 700_000) : null,
      program: { background_color: p.background_color, foreground_color: p.foreground_color, label_color: p.label_color, accent_color: p.accent_color,
                 stamps_required: p.stamps_required, reward_text: p.reward_text.trim(), reward_options: options, show_title: p.show_title !== false,
                 mid_stamps: p.mid_stamps ?? null, mid_reward_text: p.mid_reward_text ?? null, stamp_icon: p.stamp_icon, pattern: p.pattern, photo_y: p.photo_y, style: p.style } });
    window.bientot();
  };
  if (won) {
    const again = () => { setWon(false); setCount(0); setGift(null); };
    return html`<div class="client red"><main style="justify-content:center;text-align:center;gap:22px">
      <div class="between"><b>${p.card_title}</b><span class="lbl">${t("Récompense")}</span></div>
      <div class="gift" aria-hidden="true"><span class="pulse"></span><span class="pulse b"></span><span class="disc"><${Icon} name="gift" size=${56} sw=${2.2} /></span></div>
      <div class="stack" style="gap:6px"><p style="font-weight:800">${t("Carte complète !")}</p>
        <h1 style="font-size:38px;line-height:42px">${gift ?? p.reward_text}</h1>
        <p style="font-size:17px;font-weight:600">${options && !gift ? t("Le client choisit son cadeau.") : t("Le client montre cet écran en caisse.")}</p></div>
      ${options ? html`<${Gifts} options=${options} value=${gift} onPick=${setGift} />` : null}
      <button class="btn big block ink" onClick=${again} autofocus>${t("Retour à la carte")}</button>
    </main></div>`;
  }
  const full = count >= p.stamps_required;
  return html`<div class="client">
    <div class="notif-zone" role="status">${note ? html`<div class="notif" key=${note.id}>
      <span class="avatar" style=${`background:${p.background_color};color:${p.foreground_color}`}>${logo ? html`<img src=${logo.mark} alt="" />` : initial(p.card_title)}</span>
      <span class="txt"><b>${p.card_title}</b><span>${note.text}</span></span><span class="when">${t("maintenant")}</span></div>` : null}</div>
    <main>
      <${Header} me=${me} onLang=${onLang} />
      <div class="stack" style="gap:6px"><h1>${t("Essayez votre carte")}</h1>
        <p class="muted">${t("Voici ce que vos clients auront dans leur téléphone. Touchez le bouton pour tamponner.")}</p></div>
      <${Card} program=${p} merchantName=${p.card_title} count=${count} popLast=${count > 0} logoUrl=${logo?.url} holder=${t("Carte d’Ana")} />
      <button class="btn big block ink" disabled=${full} onClick=${stamp}><${Icon} name="plus" />${t("Ajouter un tampon")}</button>
      <ul class="perks">
        <li><${Icon} name="wallet" size=${20} /><span>${t("Dans Apple Wallet ou Google Wallet, sans application à installer.")}</span></li>
        <li><${Icon} name="tampon" size=${20} /><span>${t("Vous scannez la carte, ou le client pose son téléphone sur le Tampon Kumback.")}</span></li>
        <li><${Icon} name="message" size=${20} /><span>${t("Un client ne vient plus ? Sa carte peut l’inviter à revenir, toute seule.")}</span></li></ul>
      <div class="stack" style="gap:8px;margin-top:auto;padding-top:8px">
        ${team ? html`<${Send} p=${p} options=${options} logo=${own} photo=${photo} link=${link} setLink=${setLink} />`
          : shop ? html`<a class="btn big block p" href="/app/">${t("Retour au tableau de bord")}</a>`
          : html`<button class="btn big block p" onClick=${create}>${t("Créer cette carte")}</button>
            <p class="tiny muted" style="text-align:center">${t("{n} jours gratuits, sans carte bancaire. Ensuite CHF 29 par mois, sans engagement.", { n: from?.trial_days ?? 30 })}</p>`}
        <button class="btn block g" onClick=${onEdit}><${Icon} name="edit" size=${18} />${t("Modifier la carte")}</button></div>
    </main></div>`;
}

// ------------------------------------------------------------------ for the Kumback team and partners: a link to give to the shop
function Send({ p, options, logo, photo, link, setLink }) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState("");
  const make = async () => {
    if (link) return setOpen(true);
    setBusy(true);
    try {
      const { url } = await api("POST", "/atelier/demos", { name: p.card_title, reward_text: p.reward_text.trim(), reward_options: options, stamps_required: p.stamps_required, show_title: p.show_title,
        background_color: p.background_color, foreground_color: p.foreground_color, label_color: p.label_color, accent_color: p.accent_color, stamp_icon: p.stamp_icon, pattern: p.pattern, photo_y: p.photo_y, style: p.style,
        logo: logo ? logoData(logo.canvas, 170_000) : null, photo: photo ? photoData(photo, 250_000) : null });
      setQr(await qrSvg(url, { size: 208 }));
      setLink(url); setOpen(true);
    } catch (e) { toast(say(e), "err"); } finally { setBusy(false); }
  };
  const share = async () => {
    const text = t("Voici votre carte de fidélité, à essayer sur votre téléphone :");
    if (navigator.share) { try { await navigator.share({ text, url: link }); } catch { /* closed */ } return; }
    copy();
  };
  const copy = () => navigator.clipboard?.writeText(link).then(() => toast(t("Lien copié")));
  return html`<button class="btn big block p" disabled=${busy} onClick=${make}><${Icon} name="send" />${busy ? t("Création du lien…") : t("Envoyer au commerçant")}</button>
    ${open ? html`<${Sheet} title=${t("La carte sur son téléphone")} onClose=${() => setOpen(false)}>
      <p class="muted">${t("Le commerçant scanne ce code, ou vous lui envoyez le lien. Il retrouve sa carte et peut la créer pour de vrai.")}</p>
      <div class="qr" style="align-self:center;box-shadow:inset 0 0 0 1px var(--line)" dangerouslySetInnerHTML=${{ __html: qr }}></div>
      <p class="small num" style="text-align:center;font-weight:700;word-break:break-all">${link.replace(/^https?:\/\//, "")}</p>
      <div class="stack" style="gap:8px"><button class="btn big block p" onClick=${share}><${Icon} name="share" />${t("Envoyer le lien")}</button>
        <button class="btn block g" onClick=${copy}><${Icon} name="copy" size=${18} />${t("Copier le lien")}</button></div>
      <p class="tiny muted" style="text-align:center">${t("Le lien marche pendant 60 jours.")}</p>
    <//>` : null}`;
}

render(html`<${Demo} />`, document.getElementById("app"));
