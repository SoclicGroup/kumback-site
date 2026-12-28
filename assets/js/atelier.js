// The small studio of the home page: a card that visitors dress as they like, drawn by the very code of the app (assets/app). Until someone touches it,
// it shows one shop after another. Its files come when the section is near; before that, and without JavaScript, a picture stands there.
// "Continuer" opens the demo card with the same look, through the memory of the browser tab.
const box = document.querySelector("[data-atelier]"), lang = document.documentElement.lang.slice(0, 2), $ = (s) => box.querySelector(s);
const WORDS = {
  fr: { tap: "Toucher pour la tamponner", stamps: "Tampons", reward: "Récompense", none: "Uni", gift: "1 cadeau offert", names: ["Pizza Bella", "Café du Lac", "Fleurs de Rosa", "Barbier Marcel", "Nuit Blanche", "Bijoux Colette", "Toutou Net", "Au Fil des Pages"] },
  de: { tap: "Antippen, um sie zu stempeln", stamps: "Stempel", reward: "Belohnung", none: "Einfarbig", gift: "1 Geschenk", names: ["Pizza Bella", "Café am See", "Blumen Rosa", "Barbier Marcel", "Lange Nacht", "Schmuck Colette", "Struppi & Co.", "Seite für Seite"] },
  it: { tap: "Tocchi per timbrarla", stamps: "Timbri", reward: "Premio", none: "Tinta unita", gift: "1 regalo", names: ["Pizza Bella", "Caffè del Lago", "I fiori di Rosa", "Barbiere Marcello", "Notte Bianca", "Gioielli Colette", "Bau Bau", "Tra le righe"] },
  en: { tap: "Tap to stamp it", stamps: "Stamps", reward: "Reward", none: "Plain", gift: "1 free gift", names: ["Pizza Bella", "Lakeside Café", "Rosa’s Flowers", "Marcel the Barber", "Late Night", "Colette Jewels", "Waggy Tails", "Page Turner"] },
};
const SHOPS = [["parts", 5], ["barista", 6], ["petales", 5], ["enseigne", 4], ["nuitblanche", 5], ["orfevre", 4], ["matou", 5], ["rayon", 6]];

async function start() {
  const [S, Y, L, H, M, T, C, G, N] = await Promise.all(["../app/stamps.js", "../app/style.js", "../app/lettering.js", "../app/hasard.js", "../app/modeles.js", "../app/metiers.js", "../app/couleurs.js", "../app/gammes.js", `./noms/${lang}.js`].map((f) => import(f)));
  const w = WORDS[lang], names = N.default, still = matchMedia("(prefers-reduced-motion: reduce)"), input = $("input"), shades = G.SHADES.flat();
  let d = {}, shop = 0, mine = false, timer = 0, count = 5, n = 0;                                       // d: the look, as in the app; mine: someone has touched it
  const model = (key, name) => { const x = M.TEMPLATES.find((t) => t.key === key); d = { ...M.applied(x, {}, lang, true), name, icon: x.icon }; };
  const card = $(".at-card"), pick = (list, now) => list[(list.indexOf(now) + 1) % list.length];
  card.innerHTML = `<button type="button" class="at-k"><span class="at-h"><canvas></canvas><span><i>${w.stamps}</i><b></b></span></span><canvas class="at-s"></canvas><span class="at-f"><i>${w.reward}</i><b></b></span></button>`;
  const [sign, strip] = card.querySelectorAll("canvas"), k = Math.min(3, Math.max(2, devicePixelRatio));
  const sheet = (cv, W, Hh, z = k) => { cv.width = Math.round(W * z); cv.height = Math.round(Hh * z); const g = cv.getContext("2d"); g.scale(z, z); g.imageSmoothingQuality = "high"; return g; };
  const put = (g, from, W, Hh, left = false) => { const z = Math.min(W / from.width, Hh / from.height); g.drawImage(from, left ? 0 : (W - from.width * z) / 2, (Hh - from.height * z) / 2, from.width * z, from.height * z); };

  // what each button shows, and what it does: the next choice of its kind
  const tiles = Object.fromEntries([...box.querySelectorAll("[data-d]")].map((b) => [b.dataset.d, b]));
  const backs = () => [{}, { grad: "doux", to: 1 }, { pattern: "vichy" }, { grad: "aurore", to: 2 }, { pattern: "points", frame: "filet" }, { grad: "rayons", to: 0 }, { pattern: "terrazzo" }, { grad: "collines", to: 2 }, { pattern: "ecossais" }, { frame: "deco" }, { grad: "duo", to: 1 }, { pattern: "agrumes" }, { grad: "couchant", to: 2 }, { pattern: "leopard" }, { frame: "perfore" }, { pattern: "topo" }];
  let back = 0; const solid = (style) => (Y.isFill(style) ? { ...style, layout: undefined } : style), dress = (patch) => { d = { ...d, style: { ...solid(d.style), ...patch } }; };
  const NEXT = {
    couleur() { const list = shades.filter((x) => x[0] !== d.background_color), [bg, fg, label] = list[(n * 7 + 3) % list.length]; d = { ...d, background_color: bg, foreground_color: fg, label_color: label, accent_color: C.accentFor(d.accent_color, bg), style: { ...d.style, ...(d.style.grad ? { to: H.matches(bg)[2] } : {}) } }; },
    tampon() { const list = [...T.DRAWING_FOR(d.icon), null, ...T.drawingsNear(d.icon).slice(5, 12), "coeurs", "etoile", "cadeau", "cool"], next = pick([...new Set(list)], d.style.art ?? null); dress({ art: next ?? undefined }); },
    forme() { dress({ shape: pick(Y.SHAPES, d.style.shape ?? "rond"), ...(d.style.finish === "nu" ? { finish: undefined } : {}) }); },
    finition() { dress({ finish: pick(Y.FINISHES, d.style.finish ?? "plein") }); },
    fond() { const list = backs(), x = list[(back = (back + 1) % list.length)]; d = { ...d, pattern: x.pattern ?? null, style: { ...d.style, grad: x.grad, to: x.grad ? H.matches(d.background_color)[x.to] : undefined, frame: x.frame } }; },
    place() { const fill = T.FILL_FOR(d.icon), list = ["grille", fill[0], "vague", "arc", "cadeau", "zigzag", ...fill.slice(1), "jauge", "escalier", "ligne", ...Y.FILLS.filter((x) => !fill.includes(x))]; d = { ...d, style: { ...d.style, layout: pick(list, d.style.layout ?? "grille") } }; },
    nom() { d = { ...d, style: { ...d.style, hand: pick(Object.keys(L.HANDS), d.style.hand) } }; },
    hasard() { d = { ...d, ...H.surprise({ icon: d.icon, before: d.background_color }) }; },
  };
  const at = (hex) => { const [l, c, h] = H.lchOf(hex); return [l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]; };
  const nearest = (hex) => { const a = at(hex), far = shades.map((x) => { const b = at(x[0]); return Math.hypot(a[0] - b[0], 1.6 * (a[1] - b[1]), 1.6 * (a[2] - b[2])); }); return far.indexOf(Math.min(...far)); };
  const said = { couleur: () => names.shade.flat()[nearest(d.background_color)], tampon: (one) => (one.art ? names.art[one.art] : names.icon[d.stamp_icon]), forme: (one) => names.shape[one.shape ?? "rond"],
                 finition: (one) => names.finish[one.finish ?? "plein"], fond: () => (d.style.grad ? names.grad[d.style.grad] : d.pattern ? names.pattern[d.pattern] : d.style.frame ? names.frame[d.style.frame] : w.none), place: () => names.layout[d.style.layout ?? "grille"], nom: () => names.hand[d.style.hand], hasard: () => "" };

  let turn = 0;
  const look = () => ({ ...d, style: Y.tidyStyle(d.style, { pattern: d.pattern }) });
  async function draw(pop = true) {
    const me = ++turn, p = look(), c = C.cardColors(p), size = 46;
    const [picture, name] = await Promise.all([p.style.art ? Y.drawing(p.style.art) : null, L.wordmark(d.name, d.style.hand ?? "moderne", c.fg)]);
    if (me !== turn) return;                                     // someone was faster
    const [L0, C0, h0] = H.lchOf(c.bg), full = p.stamps_required, face = card.firstElementChild;
    box.style.setProperty("--tint", H.hexFrom(0.945, Math.min(0.05, 0.012 + C0 * 0.32), h0));
    face.style.background = c.bg; face.style.color = c.fg; face.style.setProperty("--l", c.label);
    put(sheet(sign, 170, 46), name, 170, 46, true);
    Y.paintStyled(sheet(strip, 375, 123), p, count, { c, k, art: { backdrop: null, picture } });
    const [a, b] = face.querySelectorAll("b"); a.textContent = `${count}/${full}`; b.textContent = p.reward_text; face.setAttribute("aria-label", `${d.name}, ${count}/${full}. ${w.tap}`);
    if (pop && !still.matches) face.animate([{ transform: "scale(.975)" }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
    // the buttons
    const one = (key, style, more = {}) => { const cv = tiles[key].querySelector("canvas"), g = sheet(cv, 76, size); g.fillStyle = c.bg; g.fillRect(0, 0, 76, size); g.translate(15, 0); Y.paintOne(g, { ...p, style }, size, { c, k, picture, d: 32, ...more }); };
    const plain = Y.isFill(p.style) ? { hand: p.style.hand } : p.style;
    { const g = sheet(tiles.couleur.querySelector("canvas"), 76, size); [[c.bg, 0], [c.fg, 24], [c.reward, 48]].forEach(([col, x]) => { g.fillStyle = col; g.beginPath(); g.arc(14 + x, size / 2, 13, 0, 7); g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(20,20,24,.16)"; g.stroke(); }); }
    one("tampon", { ...plain, finish: "nu", shape: "rond", empty: undefined }); one("forme", { shape: plain.shape, color: plain.color ?? undefined }, { picture: null }); one("finition", { ...plain, art: undefined }, { picture: null });
    for (const [key, only] of [["fond", true], ["place", false]]) { const g = sheet(tiles[key].querySelector("canvas"), 76, size, k); g.scale(size / 123, size / 123); g.translate(-(375 - (76 * 123) / size) / 2, 0); if (!only) { g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = c.bg; g.fillRect(0, 0, 76, size); g.scale(70 / 375, 70 / 375); g.translate(16, (size * 375) / 140 - 61.5); } Y.paintStyled(g, only ? p : { ...p, pattern: null, style: { ...p.style, grad: undefined, frame: undefined } }, Math.round(full * 0.5), { c, k: k * 0.4, art: { backdrop: null, picture }, back: only }); }
    { const g = sheet(tiles.nom.querySelector("canvas"), 76, size); g.fillStyle = c.bg; g.fillRect(0, 0, 76, size); const word = await L.wordmark("Abc", d.style.hand ?? "moderne", c.fg, 80); g.translate(12, 11); put(g, word, 52, 24); }
    for (const [key, b2] of Object.entries(tiles)) { const v = b2.querySelector("i"); if (v) v.textContent = said[key](plain); }
  }
  const example = () => { model(SHOPS[shop][0], w.names[shop]); count = SHOPS[shop][1]; };
  const stop = () => { mine = true; clearInterval(timer); };
  // someone types: the card dresses for that name, unless it was already dressed by hand
  let later = 0, byHand = false;
  const named = () => {
    clearTimeout(later); later = 0;
    const name = input.value.trim(), x = M.modelFor(name), icon = S.iconFor(name);
    if (!name) { example(); byHand = false; return draw(); }
    if (byHand) d = { ...d, name, icon: icon === "coche" ? d.icon : icon };
    else if (x) { model(x.key, name); count = Math.round(d.stamps_required * 0.55); }
    else d = { ...d, name, icon: "etoile", stamp_icon: "etoile", reward_text: w.gift, style: { ...solid(d.style), art: undefined } };
    return draw();
  };
  input.addEventListener("input", () => { stop(); clearTimeout(later); later = setTimeout(named, 260); });
  // the demo card takes over what stands there, the last letters typed included
  $("[data-go]").addEventListener("click", () => { if (later) named(); try { const { name, icon: _i, ...rest } = look(); sessionStorage.setItem("kb_start", JSON.stringify({ ...rest, name })); } catch { /* private mode: the demo starts from scratch */ } });
  for (const [key, b] of Object.entries(tiles)) b.addEventListener("click", () => { stop(); byHand = true; n++; NEXT[key](); draw().then(() => { const v = b.querySelector("i")?.textContent; $("[role=status]").textContent = `${b.querySelector("b").textContent}${v ? ` : ${v}` : ""}`; }); });
  card.firstElementChild.addEventListener("click", () => { stop(); count = count >= d.stamps_required ? 0 : count + 1; draw(); });
  example(); await draw(false); box.classList.add("on");
  if (input.value.trim()) { stop(); named(); }                 // typed before the studio was there, or put back by the browser
  // one shop after another, while it is in sight and nobody has touched it
  if (still.matches) return;
  new IntersectionObserver((e) => { clearInterval(timer); if (e.at(-1).isIntersecting && !mine) timer = setInterval(() => { shop = (shop + 1) % SHOPS.length; example(); draw(); }, 2600); }, { threshold: 0.35 }).observe(card);
}
if (box) {
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { near.disconnect(); start().catch(() => null); } }, { rootMargin: "600px" });
  near.observe(box);
}
