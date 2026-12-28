(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const set = (k, v) => $$('[data-k="' + k + '"]').forEach((e) => { e.textContent = v; });
  const chf = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "’");
  // The page's language decides the words below.
  const W = {
    fr: { status: "Statut", toGo: "Encore", ready: "À utiliser", visits: (k) => (k === 1 ? "1 passage" : k + " passages"),
          notif: (k) => (k === 0 ? "Ana, votre café est offert. Montrez la carte en caisse." : k === 1 ? "Ana, plus qu’un passage avant votre café offert." : "Ana, plus que " + k + " passages avant votre café offert."),
          again: "Recommencer", stamp: "Tamponner", reset: "La carte repart à zéro", hint: "Touchez le tampon pour essayer",
          ariaAgain: "Recommencer la démonstration", ariaStamp: "Ajouter un tampon à la carte",
          sent: "<strong>Merci, votre demande est bien arrivée.</strong><br>Nous vous contactons très vite pour ouvrir votre essai.",
          failed: "L’envoi n’a pas marché. Réessayez, ou écrivez-nous à contact@kumback.ch.",
          invited: (who, d, u) => who + " vous invite : votre essai gratuit dure " + d + " jours au lieu de " + u + ".",
          tryIt: (d) => "Essayer " + d + " jours gratuitement",
          free: (d) => d + " jours gratuits, sans carte bancaire", full: (d) => "Carte pleine.<br>" + d + " jours offerts." },
    de: { status: "Status", toGo: "Noch", ready: "Einzulösen", visits: (k) => (k === 1 ? "1 Besuch" : k + " Besuche"),
          notif: (k) => (k === 0 ? "Ana, Ihr Kaffee geht aufs Haus. Zeigen Sie die Karte an der Kasse." : k === 1 ? "Ana, nur noch ein Besuch bis zu Ihrem Gratis-Kaffee." : "Ana, nur noch " + k + " Besuche bis zu Ihrem Gratis-Kaffee."),
          again: "Neu starten", stamp: "Stempeln", reset: "Die Karte beginnt von vorn", hint: "Tippen Sie auf den Stempel",
          ariaAgain: "Demo neu starten", ariaStamp: "Einen Stempel auf die Karte setzen",
          sent: "<strong>Danke, Ihre Anfrage ist angekommen.</strong><br>Wir melden uns sehr bald, um Ihren Test zu starten.",
          failed: "Das Senden hat nicht geklappt. Versuchen Sie es nochmals oder schreiben Sie uns an contact@kumback.ch.",
          invited: (who, d, u) => who + " lädt Sie ein: Sie testen " + d + " Tage gratis statt " + u + ".",
          tryIt: (d) => d + " Tage gratis testen",
          free: (d) => d + " Tage gratis, ohne Kreditkarte", full: (d) => "Karte voll.<br>" + d + " Tage geschenkt." },
    it: { status: "Stato", toGo: "Ancora", ready: "Da usare", visits: (k) => (k === 1 ? "1 visita" : k + " visite"),
          notif: (k) => (k === 0 ? "Ana, il suo caffè è offerto. Mostri la carta alla cassa." : k === 1 ? "Ana, manca una sola visita al suo caffè offerto." : "Ana, ancora " + k + " visite prima del suo caffè offerto."),
          again: "Ricomincia", stamp: "Timbra", reset: "La carta riparte da zero", hint: "Tocchi il timbro per provare",
          ariaAgain: "Ricomincia la dimostrazione", ariaStamp: "Aggiungi un timbro alla carta",
          sent: "<strong>Grazie, la sua richiesta è arrivata.</strong><br>La contatteremo molto presto per avviare la prova.",
          failed: "L’invio non è riuscito. Riprovi oppure ci scriva a contact@kumback.ch.",
          invited: (who, d, u) => who + " la invita: la sua prova gratuita dura " + d + " giorni invece di " + u + ".",
          tryIt: (d) => "Provi gratis per " + d + " giorni",
          free: (d) => d + " giorni gratis, senza carta di credito", full: (d) => "Carta completa.<br>" + d + " giorni offerti." },
    en: { status: "Status", toGo: "To go", ready: "Ready", visits: (k) => (k === 1 ? "1 visit" : k + " visits"),
          notif: (k) => (k === 0 ? "Ana, your coffee is on us. Show the card at the counter." : k === 1 ? "Ana, one more visit until your free coffee." : "Ana, " + k + " more visits until your free coffee."),
          again: "Start again", stamp: "Stamp", reset: "The card starts over", hint: "Tap the stamp to try it",
          ariaAgain: "Restart the demo", ariaStamp: "Add a stamp to the card",
          sent: "<strong>Thank you, your request has arrived.</strong><br>We’ll be in touch very soon to start your trial.",
          failed: "Sending didn’t work. Try again, or email us at contact@kumback.ch.",
          invited: (who, d, u) => who + " invites you: your free trial lasts " + d + " days instead of " + u + ".",
          tryIt: (d) => "Try it free for " + d + " days",
          free: (d) => d + " days free, no credit card needed", full: (d) => "Card full.<br>" + d + " days free." },
  };
  const w = W[(document.documentElement.lang || "fr").slice(0, 2)] || W.fr;

  // The language menu closes when you click elsewhere or press Escape.
  const MENUS = "details.langs-pick[open], details.hd-menu[open]";
  document.addEventListener("click", (ev) => { $$(MENUS).forEach((d) => { if (!d.contains(ev.target) || ev.target.closest("a")) d.open = false; }); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") $$(MENUS).forEach((d) => { d.open = false; d.querySelector("summary").focus(); }); });

  // La page suivante est demandée dès que le doigt touche le lien, ou que la souris s’y arrête : elle s’ouvre aussitôt. Chrome et Edge font mieux tout
  // seuls (<script type="speculationrules">, build.py). Rien si le visiteur économise ses données.
  if (!(HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) && !(navigator.connection && navigator.connection.saveData)) {
    const asked = new Set([location.pathname]);
    const ahead = (ev) => {
      const a = ev.target.closest && ev.target.closest("a[href]");
      if (!a || a.origin !== location.origin || a.hreflang || asked.has(a.pathname) || /^\/(app|demo|api|kit|ecran|c|carte)(\/|$)|^\/@/.test(a.pathname)) return;
      asked.add(a.pathname); fetch(a.pathname + a.search).catch(() => asked.delete(a.pathname));
    };
    for (const e of ["touchstart", "mouseover"]) document.addEventListener(e, ahead, { passive: true });
  }

  // En haut d’une page qui commence par une image, l’en-tête est transparent ; il devient blanc dès qu’on descend.
  // Page d’accueil : le k du logo est une carte de dix tampons. Chaque section atteinte en pose un ; le dixième, rouge, arrive à la fin.
  const head = $(".over .hd"), parts = $$(".home main > section:not(.hero):not(.extra)");
  if (head) {
    const dots = $$("circle", $(".hd-k", head)), bar = $('meta[name="theme-color"]'), sky = bar.content; let had = 0, wait = false;
    const look = () => {
      wait = false; head.classList.toggle("on", scrollY > 24); bar.content = scrollY > 24 ? "#FFFFFF" : sky;
      if (!parts.length) return;
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      const n = end ? dots.length : Math.min(dots.length, parts.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.55).length);
      if (n) head.dataset.n = n; else delete head.dataset.n;
      dots.forEach((d, i) => { d.classList.toggle("in", i < n); d.classList.toggle("pop", i < n && i >= had && n > had); });
      had = n;
    };
    addEventListener("scroll", () => { if (!wait) { wait = true; requestAnimationFrame(look); } }, { passive: true });
    addEventListener("resize", look); look();
  }
  // « Nous contacter » mène au formulaire, déjà ouvert.
  const call = $("details.call"), openCall = () => { if (call && location.hash === "#essai") call.open = true; };
  addEventListener("hashchange", openCall); openCall();

  // Arrivé par le lien d’un commerçant ou d’un partenaire (?invite=CODE) : qui l’invite, et 60 jours d’essai au lieu de 30.
  // Le code reste sur ce téléphone pour l’application, qui le lit au moment d’ouvrir le compte. Le premier lien ouvert compte ;
  // un autre ne le remplace que s’il ne marche plus (même règle dans assets/app/lib.js).
  const bar = $("#invite");
  if (bar) (async () => {
    const asked = (new URLSearchParams(location.search).get("invite") || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 8);
    const keep = (code) => { try { if (code) localStorage.setItem("kb_invite", JSON.stringify({ code, at: Date.now() })); else localStorage.removeItem("kb_invite"); } catch { /* navigation privée */ } };
    let code = "";
    try { const k = JSON.parse(localStorage.getItem("kb_invite")); if (k && Date.now() - k.at < 60 * 864e5) code = k.code; } catch { /* navigation privée */ }
    const look = (c) => fetch("/api/public/invite/" + c, { headers: { Accept: "application/json" } });
    let res = code ? await look(code) : null;
    if (asked.length === 8 && asked !== code && (!res || res.status === 404)) { keep(asked); res = await look(asked); }
    else if (res && res.status === 404) keep("");
    if (!res || !res.ok) return;
    const from = await res.json();
    set("invited", w.invited(from.name, from.trial_days, from.usual_days));
    set("try", w.tryIt(from.trial_days)); set("free", w.free(from.trial_days)); $$('[data-k="full"]').forEach((e) => { e.innerHTML = w.full(from.trial_days); });
    bar.hidden = false;
  })().catch(() => { /* sans réseau, la page reste comme elle est */ });

  // Démo de la carte : un tampon par clic, la récompense au dixième.
  const stamps = $$("[data-stamp]");
  const tap = $('[data-act="tap"]');
  let n = 7;
  function drawCard(pop) {
    const full = n >= 10, left = 10 - n;
    stamps.forEach((el, i) => {
      const on = i < n;
      el.classList.toggle("on", on);
      el.classList.toggle("pop", !!pop && on && i === n - 1);
    });
    set("count", n + "/10");
    set("leftLbl", full ? w.status : w.toGo);
    set("left", full ? w.ready : w.visits(left));
    set("notif", w.notif(left));
    set("tapTitle", full ? w.again : w.stamp);
    set("tapHint", full ? w.reset : w.hint);
    if (tap) tap.setAttribute("aria-label", full ? w.ariaAgain : w.ariaStamp);
  }
  if (tap) tap.addEventListener("click", () => { n = n >= 10 ? 0 : n + 1; drawCard(true); });

  // A page by trade: the demo starts with the card shown there, dressed as it is.
  $$("a[data-carte]").forEach((a) => a.addEventListener("click", () => {
    try {
      const card = JSON.parse(a.dataset.carte), l = document.documentElement.lang.slice(0, 2);
      for (const k of ["reward_text", "mid_reward_text"]) card[k] = card[k] ? card[k][l] : null;
      sessionStorage.setItem("kb_start", JSON.stringify(Object.assign(card, { name: "" })));
    } catch (e) { /* private mode: the demo starts from scratch */ }
  }));

  // Formulaire « Appelez-moi ».
  const form = $("#form-essai");
  if (!form) return;
  const msg = $("[data-form-msg]", form), fields = $("[data-form-fields]", form), btn = $('button[type="submit"]', form);
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    btn.disabled = true; msg.textContent = "";
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const res = await fetch(form.action, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || "erreur");
      fields.hidden = true;
      msg.innerHTML = w.sent;
      msg.setAttribute("tabindex", "-1"); msg.focus();
    } catch (e) {
      msg.textContent = w.failed;
      btn.disabled = false;
    }
  });
})();
