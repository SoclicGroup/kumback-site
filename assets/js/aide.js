// The search of the help centre. It reads one small file, the first time someone types (assets/aide/<language>.json, written by make_aide.py).
(() => {
  const HERE = document.currentScript.src;
  const W = {
    fr: { none: (q) => "Rien sur « " + q + " ». Essayez un autre mot, ou écrivez-nous.", some: (n) => (n === 1 ? "1 réponse" : n + " réponses"), error: "La recherche ne répond pas. Toutes les questions sont juste en dessous." },
    de: { none: (q) => "Nichts zu «" + q + "». Versuchen Sie ein anderes Wort, oder schreiben Sie uns.", some: (n) => (n === 1 ? "1 Antwort" : n + " Antworten"), error: "Die Suche antwortet nicht. Alle Fragen stehen gleich darunter." },
    it: { none: (q) => "Niente su «" + q + "». Provi un’altra parola, o ci scriva.", some: (n) => (n === 1 ? "1 risposta" : n + " risposte"), error: "La ricerca non risponde. Tutte le domande sono qui sotto." },
    en: { none: (q) => "Nothing about “" + q + "”. Try another word, or write to us.", some: (n) => (n === 1 ? "1 answer" : n + " answers"), error: "The search isn’t answering. All the questions are just below." },
  };
  const lang = (document.documentElement.lang || "fr").slice(0, 2), w = W[lang] || W.fr, box = document.getElementById("q"), found = document.getElementById("trouve"), all = document.getElementById("tout");
  const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").toLowerCase();
  let rows = null, asked = null;
  const load = () => (asked ??= fetch(new URL("../aide/" + lang + ".json", HERE)).then((r) => { if (!r.ok) throw r; return r.json(); })
    .then((x) => { rows = x.map(([title, url, answer, words, more]) => ({ title, url, answer, a: " " + plain(title), b: " " + plain(answer + " " + words), c: " " + plain(more) })); }).catch((e) => { asked = null; throw e; }));
  // every word typed must start a word of the page; the title counts most, then the answer
  const search = (q) => {
    const words = plain(q).split(/[^\p{L}\p{N}]+/u).filter((x) => x.length > 1), at = (text, x) => new RegExp("[^\\p{L}\\p{N}]" + x, "u").test(text);
    if (!words.length) return null;
    return rows.map((r) => ({ r, score: words.reduce((s, x) => (s < 0 ? s : at(r.a, x) ? s + 4 : at(r.b, x) ? s + 2 : at(r.c, x) ? s + 1 : -1), 0) })).filter((x) => x.score > 0).sort((x, y) => y.score - x.score).slice(0, 8).map((x) => x.r);
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const say = (text) => { found.hidden = false; all.hidden = true; found.replaceChildren(el("p", "", text)); };
  const show = async () => {
    const q = box.value.trim();
    if (q.length < 2) { found.hidden = true; all.hidden = false; return; }
    try { await load(); } catch { say(w.error); all.hidden = false; return; }
    if (q !== box.value.trim()) return;                       // typed on in the meantime
    const list = search(q);
    if (!list?.length) return say(w.none(q));
    say(w.some(list.length));
    const ul = el("ul");
    for (const r of list) { const a = el("a"); a.href = r.url; a.append(el("b", "", r.title), el("span", "", r.answer)); const li = el("li"); li.append(a); ul.append(li); }
    found.append(ul);
  };
  box.addEventListener("input", show); box.addEventListener("focus", () => load().catch(() => null), { once: true });
  document.getElementById("chercher").addEventListener("submit", (e) => { e.preventDefault(); const first = found.querySelector("a"); if (first && !found.hidden) location.href = first.href; else show(); });
  // a search in the address: /aide/?q=tampon
  const q = new URLSearchParams(location.search).get("q"); if (q) { box.value = q; show(); }
})();
