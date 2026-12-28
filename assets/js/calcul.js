/* The calculator: what a card may bring in a month, with the figures of the shop. Everything it assumes can be changed on the page. */
(() => {
  const W = {
    fr: { chf: (n) => `CHF\u00a0${n}`, pc: (n) => `${n}\u00a0%`, days: (n) => (n === 1 ? "1 jour" : `${n} jours`), left: "Il vous reste", short: "Il vous manque",
          even: (n) => `La carte se paie dès ${n} passages en plus par mois, récompenses comprises.`, loss: "Avec ces chiffres, la carte coûte plus qu’elle ne rapporte. Essayez une récompense moins chère, ou plus de passages pour la gagner." },
    de: { chf: (n) => `CHF\u00a0${n}`, pc: (n) => `${n}\u00a0%`, days: (n) => (n === 1 ? "1 Tag" : `${n} Tage`), left: "Es bleiben Ihnen", short: "Es fehlen Ihnen",
          even: (n) => `Die Karte rechnet sich ab ${n} zusätzlichen Besuchen im Monat, Belohnungen eingerechnet.`, loss: "Mit diesen Zahlen kostet die Karte mehr, als sie bringt. Versuchen Sie es mit einer günstigeren Belohnung oder mit mehr Besuchen bis dahin." },
    it: { chf: (n) => `CHF\u00a0${n}`, pc: (n) => `${n}%`, days: (n) => (n === 1 ? "1 giorno" : `${n} giorni`), left: "Le restano", short: "Le mancano",
          even: (n) => `La carta si ripaga da ${n} visite in più al mese, premi compresi.`, loss: "Con queste cifre la carta costa più di quanto rende. Provi un premio meno caro, o più visite per ottenerlo." },
    en: { chf: (n) => `CHF\u00a0${n}`, pc: (n) => `${n}%`, days: (n) => (n === 1 ? "1 day" : `${n} days`), left: "You keep", short: "You’re short by",
          even: (n) => `The card pays for itself from ${n} extra visits a month, rewards included.`, loss: "With these figures the card costs more than it brings in. Try a cheaper reward, or more visits to earn it." },
  }, w = W[document.documentElement.lang.slice(0, 2)] || W.fr;
  const whole = (n) => Math.round(n).toLocaleString("de-CH"), money = (n) => w.chf(Number.isInteger(n) ? whole(n) : n.toFixed(2));
  const SHOW = { c: whole, b: money, d: w.days, a: w.pc, x: (n) => `+${w.pc(n)}`, n: whole, r: money, m: w.pc }, MONTH = 52 / 12, PRICE = 29;

  document.querySelectorAll("[data-calc]").forEach((root) => {
    const inputs = [...root.querySelectorAll("[data-i]")], put = (k, v) => { const e = root.querySelector(`[data-r="${k}"]`); if (e.textContent !== v) e.textContent = v; };
    function draw() {
      const v = Object.fromEntries(inputs.map((i) => [i.dataset.i, Number(i.value)]));
      inputs.forEach((i) => {
        const text = SHOW[i.dataset.i](Number(i.value));
        root.querySelector(`[data-o="${i.dataset.i}"]`).textContent = text; i.setAttribute("aria-valuetext", text);
        i.style.setProperty("--at", `${((i.value - i.min) / (i.max - i.min)) * 100}%`);
      });
      // the visits with the card, those that come on top, the rewards that all these visits earn
      const holders = v.c * v.d * MONTH * (v.a / 100), extra = Math.round(holders * (v.x / 100)), sales = extra * v.b, margin = sales * (v.m / 100), cost = ((holders + extra) / v.n) * v.r, net = Math.round(margin) - Math.round(cost) - PRICE;
      put("sales", w.chf(whole(sales))); put("extra", whole(extra)); put("margin", w.chf(whole(margin))); put("cost", `−\u00a0${w.chf(whole(cost))}`); put("sub", `−\u00a0${w.chf(PRICE)}`);
      put("word", net < 0 ? w.short : w.left); put("net", w.chf(whole(Math.abs(net)))); root.classList.toggle("minus", net < 0);
      // from how many extra visits the card pays for itself: each brings its margin and costs its part of a reward
      const each = v.b * (v.m / 100) - v.r / v.n, need = Math.ceil((PRICE + (holders / v.n) * v.r) / each);
      put("even", net < 0 || each <= 0 ? w.loss : w.even(whole(need)));
    }
    inputs.forEach((i) => i.addEventListener("input", draw)); draw();
  });
})();
