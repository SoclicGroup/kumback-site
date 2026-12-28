// Cards that are ready: a look and a reward for each kind of shop. One is chosen, then changed at will. No words here but the rewards, which are
// written in the language of the cards: the names of the ready cards are in templates.js. The website uses them too (assets/js/atelier.js).
import { iconFor, PLAIN } from "./stamps.js";
import { isFill } from "./style.js";

const say7 = (fr, de, it, en, pt, es, sq) => ({ fr, de, it, en, pt, es, sq });
const COFFEE = say7("1 café offert", "1 Kaffee gratis", "1 caffè offerto", "1 free coffee", "1 café oferecido", "1 café gratis", "1 kafe falas");
// trades: whom it is for, the first ones first ("" fits everyone); icons: the drawings of a name that call for it (see iconFor).
export const TEMPLATES = [
  { key: "espresso", trades: ["Café"], icons: ["cafe"], bg: "#2A1C15", fg: "#F7EBDD", label: "#C6A88E", accent: "#D98B4A", icon: "cafe", pattern: null, hand: "signature", n: 10, gift: COFFEE },
  { key: "creme", trades: ["Café", "Boulangerie"], icons: ["gateau"], bg: "#F4E8D8", fg: "#45291B", label: "#81604B", accent: "#C9553D", icon: "gateau", pattern: "points", hand: "elegante", n: 8,
    gift: say7("1 part de gâteau offerte", "1 Stück Kuchen gratis", "1 fetta di torta offerta", "1 free slice of cake", "1 fatia de bolo oferecida", "1 porción de tarta gratis", "1 fetë tortë falas") },
  { key: "fournil", trades: ["Boulangerie"], icons: ["croissant", "ble"], bg: "#EBC98B", fg: "#432B12", label: "#6E4F29", accent: "#B5472B", icon: "croissant", pattern: "vichy", hand: "gourmande", n: 10,
    gift: say7("1 croissant offert", "1 Gipfeli gratis", "1 cornetto offerto", "1 free croissant", "1 croissant oferecido", "1 cruasán gratis", "1 kroasan falas") },
  { key: "brasserie", trades: ["Restaurant"], icons: ["couverts", "biere", "soupe"], bg: "#113C3A", fg: "#F6EEDF", label: "#A5C6BF", accent: "#E9B44C", icon: "couverts", pattern: "ecailles", hand: "couture", n: 10, mid: [5, COFFEE],
    gift: say7("1 plat du jour offert", "1 Tagesteller gratis", "1 piatto del giorno offerto", "1 free dish of the day", "1 prato do dia oferecido", "1 plato del día gratis", "1 pjatë e ditës falas") },
  { key: "trattoria", trades: ["Restaurant"], icons: ["pizza"], bg: "#A92A20", fg: "#FFF4E3", label: "#F4CCBC", accent: "#F2B33D", icon: "pizza", pattern: "vichy", hand: "enseigne", n: 10,
    gift: say7("1 pizza offerte", "1 Pizza gratis", "1 pizza offerta", "1 free pizza", "1 pizza oferecida", "1 pizza gratis", "1 pica falas") },
  { key: "streetfood", trades: ["Restaurant"], icons: ["burger", "poulet", "kebab", "sandwich"], bg: "#FFC72E", fg: "#17120A", label: "#6E5300", accent: null, icon: "burger", pattern: "rayures", hand: "affiche", n: 8,
    gift: say7("1 menu offert", "1 Menü gratis", "1 menù offerto", "1 free meal", "1 menu oferecido", "1 menú gratis", "1 meny falas") },
  { key: "matcha", trades: ["Café", "Épicerie"], icons: ["bubble", "salade"], bg: "#D5E6CC", fg: "#1F3D2B", label: "#486851", accent: "#2A905F", icon: "bubble", pattern: "feuilles", hand: "ronde", n: 8,
    gift: say7("1 boisson offerte", "1 Getränk gratis", "1 bevanda offerta", "1 free drink", "1 bebida oferecida", "1 bebida gratis", "1 pije falas") },
  { key: "salon", trades: ["Salon de coiffure"], icons: ["ciseaux", "seche"], bg: "#EBDAD3", fg: "#472A2B", label: "#7A5756", accent: "#B4563F", icon: "ciseaux", pattern: "vagues", hand: "elegante", n: 6,
    gift: say7("1 soin offert", "1 Pflege gratis", "1 trattamento offerto", "1 free treatment", "1 tratamento oferecido", "1 tratamiento gratis", "1 trajtim falas") },
  { key: "barbier", trades: ["Barbier", "Salon de coiffure"], icons: ["moustache"], bg: "#15202F", fg: "#FBF3E4", label: "#A9BBD2", accent: "#E2A84B", icon: "moustache", pattern: "rayures", hand: "western", n: 8,
    gift: say7("1 coupe offerte", "1 Haarschnitt gratis", "1 taglio offerto", "1 free haircut", "1 corte oferecido", "1 corte gratis", "1 prerje falas") },
  { key: "lotus", trades: ["Institut de beauté"], icons: ["lotus", "eclat"], bg: "#E3E8DC", fg: "#27433A", label: "#526A5E", accent: "#C16C50", icon: "lotus", pattern: "ecailles", hand: "plume", n: 6,
    gift: say7("1 manucure offerte", "1 Maniküre gratis", "1 manicure offerta", "1 free manicure", "1 manicure oferecida", "1 manicura gratis", "1 manikyr falas") },
  { key: "marche", trades: ["Épicerie"], icons: ["panier", "pomme"], bg: "#1F4D38", fg: "#FFF8EA", label: "#B4D2C2", accent: "#F2B33D", icon: "panier", pattern: "vichy", hand: "marqueur", n: 10,
    gift: say7("1 panier de saison offert", "1 Saisonkorb gratis", "1 cesto di stagione offerto", "1 free seasonal basket", "1 cabaz da época oferecido", "1 cesta de temporada gratis", "1 shportë sezoni falas") },
  { key: "vitrine", trades: ["Boutique"], icons: ["cintre", "sac", "bijou"], bg: "#121214", fg: "#F4EBDF", label: "#B3A797", accent: "#D9B26A", icon: "cintre", pattern: null, hand: "antique", n: 6,
    gift: say7("20 % sur 1 article", "20 % auf 1 Artikel", "20 % su 1 articolo", "20 % off 1 item", "20 % em 1 artigo", "20 % en 1 artículo", "20 % për 1 artikull") },
  { key: "fleuriste", trades: ["Boutique"], icons: ["fleur"], bg: "#F6DADD", fg: "#571D33", label: "#8C4F62", accent: "#C93C63", icon: "fleur", pattern: "feuilles", hand: "plume", n: 8,
    gift: say7("1 petit bouquet offert", "1 kleiner Strauss gratis", "1 piccolo bouquet offerto", "1 free small bouquet", "1 pequeno ramo oferecido", "1 ramo pequeño gratis", "1 buqetë e vogël falas") },
  { key: "glacier", trades: ["Café"], icons: ["glace"], bg: "#C5E5F2", fg: "#113B54", label: "#3F667D", accent: "#E83961", icon: "glace", pattern: "confettis", hand: "retro", n: 8,
    gift: say7("1 glace offerte", "1 Glace gratis", "1 gelato offerto", "1 free ice cream", "1 gelado oferecido", "1 helado gratis", "1 akullore falas") },
  { key: "cave", trades: ["Restaurant"], icons: ["vin"], bg: "#471327", fg: "#FAEBDF", label: "#D2A2AE", accent: "#E9B44C", icon: "vin", pattern: null, hand: "elegante", n: 8,
    gift: say7("1 planche offerte", "1 Apéroplatte gratis", "1 tagliere offerto", "1 free sharing board", "1 tábua oferecida", "1 tabla gratis", "1 pjatancë falas") },
  { key: "studio", trades: ["Autre"], icons: ["haltere"], bg: "#D9F24B", fg: "#15160F", label: "#59641B", accent: "#15160F", icon: "haltere", pattern: "rayures", hand: "affiche", n: 10,
    gift: say7("1 séance offerte", "1 Lektion gratis", "1 lezione offerta", "1 free class", "1 sessão oferecida", "1 sesión gratis", "1 seancë falas") },
  { key: "librairie", trades: ["Boutique"], icons: ["livre"], bg: "#223A69", fg: "#FDF5E6", label: "#B5C3E2", accent: "#F0876A", icon: "livre", pattern: "carrelage", hand: "machine", n: 10,
    gift: say7("1 livre de poche offert", "1 Taschenbuch gratis", "1 tascabile offerto", "1 free paperback", "1 livro de bolso oferecido", "1 libro de bolsillo gratis", "1 libër xhepi falas") },
  { key: "toilettage", trades: ["Autre"], icons: ["patte"], bg: "#F2C9A8", fg: "#3C2415", label: "#754F34", accent: "#2C7A7B", icon: "patte", pattern: "points", hand: "ronde", n: 6,
    gift: say7("1 bain offert", "1 Bad gratis", "1 bagno offerto", "1 free bath", "1 banho oferecido", "1 baño gratis", "1 larje falas") },
  // ---- dressed ones: a shape, a finish, a drawing that fills up (see style.js)
  { key: "parts", trades: ["Restaurant"], icons: ["pizza"], bg: "#FFF1D6", fg: "#3A1A10", label: "#7D5A44", accent: "#C8321F", icon: "pizza", pattern: null, style: { layout: "pizza" }, hand: "enseigne", n: 8,
    gift: say7("1 pizza offerte", "1 Pizza gratis", "1 pizza offerta", "1 free pizza", "1 pizza oferecida", "1 pizza gratis", "1 pica falas") },
  { key: "barista", trades: ["Café"], icons: ["cafe"], bg: "#EFE0CC", fg: "#3B2418", label: "#765C48", accent: "#B8432B", icon: "cafe", pattern: null, style: { layout: "tasse" }, hand: "gourmande", n: 10, gift: COFFEE },
  { key: "encrier", trades: ["Café", "Boutique"], icons: ["cafe", "plume"], bg: "#F5EEE2", fg: "#1D2A52", label: "#5E6784", accent: "#C8321F", icon: "cafe", pattern: null, style: { finish: "encre", empty: "numero" }, hand: "machine", n: 8, gift: COFFEE },
  { key: "mousse", trades: ["Restaurant"], icons: ["biere"], bg: "#0F3B2E", fg: "#FFF7E6", label: "#A9C7B8", accent: "#F2B33D", icon: "biere", pattern: null, style: { layout: "chope" }, hand: "retro", n: 10,
    gift: say7("1 planche offerte", "1 Apéroplatte gratis", "1 tagliere offerto", "1 free sharing board", "1 tábua oferecida", "1 tabla gratis", "1 pjatancë falas") },
  { key: "nuitblanche", trades: ["Restaurant"], icons: ["cocktail"], bg: "#150C26", fg: "#FFFFFF", label: "#B7A6D6", accent: "#35E0D0", icon: "cocktail", pattern: null, style: { finish: "neon", color: "#FF4FD8", layout: "vague" }, hand: "neon", n: 8,
    gift: say7("1 mocktail offert", "1 Mocktail gratis", "1 mocktail offerto", "1 free mocktail", "1 mocktail oferecido", "1 mocktail gratis", "1 mocktail falas") },
  { key: "guinguette", trades: ["Restaurant"], icons: ["couverts", "marmite", "flamme"], bg: "#14213D", fg: "#FFFFFF", label: "#B4C0DC", accent: "#FF5A4A", icon: "couverts", pattern: null, style: { layout: "guirlande" }, hand: "signature", n: 10,
    gift: say7("1 plat du jour offert", "1 Tagesteller gratis", "1 piatto del giorno offerto", "1 free dish of the day", "1 prato do dia oferecido", "1 plato del día gratis", "1 pjatë e ditës falas") },
  { key: "sushibar", trades: ["Restaurant"], icons: ["sushi"], bg: "#17171B", fg: "#FFFFFF", label: "#B9B9C3", accent: "#E8402A", icon: "sushi", pattern: "ecailles", style: { art: "sushi", finish: "nu", pforce: 1 }, hand: "moderne", n: 10,
    gift: say7("6 sushis offerts", "6 Sushi gratis", "6 sushi offerti", "6 free sushi", "6 sushis oferecidos", "6 sushis gratis", "6 sushi falas") },
  { key: "zeste", trades: ["Café", "Épicerie"], icons: ["agrume"], bg: "#FFE9A8", fg: "#3F2A06", label: "#76602A", accent: "#D8432B", icon: "agrume", pattern: null, style: { layout: "agrume" }, hand: "retro", n: 8,
    gift: say7("1 jus offert", "1 Saft gratis", "1 succo offerto", "1 free juice", "1 sumo oferecido", "1 zumo gratis", "1 lëng frutash falas") },
  { key: "bougies", trades: ["Boulangerie"], icons: ["gateau", "gateaufete", "bonbon"], bg: "#5A2233", fg: "#FFF1E8", label: "#E3B7B5", accent: "#FFC72E", icon: "gateau", pattern: null, style: { layout: "bougies" }, hand: "gourmande", n: 10,
    gift: say7("1 gâteau offert", "1 Torte gratis", "1 torta offerta", "1 free cake", "1 bolo oferecido", "1 pastel gratis", "1 tortë falas") },
  { key: "miedore", trades: ["Boulangerie"], icons: ["croissant"], bg: "#F7E3C0", fg: "#432B12", label: "#7A5B34", accent: "#B5472B", icon: "croissant", pattern: null, style: { art: "croissant", finish: "autocollant", grad: "doux", to: "#EBC080" }, hand: "plume", n: 10,
    gift: say7("1 croissant offert", "1 Gipfeli gratis", "1 cornetto offerto", "1 free croissant", "1 croissant oferecido", "1 cruasán gratis", "1 kroasan falas") },
  { key: "orfevre", trades: ["Boutique"], icons: ["bijou", "montre", "couronne"], bg: "#141418", fg: "#F7EFDF", label: "#B5A78E", accent: "#F2B33D", icon: "bijou", pattern: null, style: { finish: "or", frame: "deco", shape: "losange" }, hand: "antique", n: 6,
    gift: say7("20 % sur 1 article", "20 % auf 1 Artikel", "20 % su 1 articolo", "20 % off 1 item", "20 % em 1 artigo", "20 % en 1 artículo", "20 % për 1 artikull") },
  { key: "petales", trades: ["Boutique"], icons: ["fleur", "rose", "marguerite"], bg: "#FBEFF1", fg: "#5A1E38", label: "#8C4F62", accent: "#C2620E", icon: "fleur", pattern: null, style: { layout: "fleur", color: "#D6577E" }, hand: "couture", n: 8,
    gift: say7("1 petit bouquet offert", "1 kleiner Strauss gratis", "1 piccolo bouquet offerto", "1 free small bouquet", "1 pequeno ramo oferecido", "1 ramo pequeño gratis", "1 buqetë e vogël falas") },
  { key: "jardin", trades: ["Boutique", "Épicerie"], icons: ["pousse", "feuille", "arbre"], bg: "#DCEFE4", fg: "#1E3B24", label: "#4E6B50", accent: "#D8432B", icon: "pousse", pattern: null, style: { layout: "jardin" }, hand: "ronde", n: 10,
    gift: say7("1 plante offerte", "1 Pflanze gratis", "1 pianta offerta", "1 free plant", "1 planta oferecida", "1 planta gratis", "1 bimë falas") },
  { key: "rayon", trades: ["Boutique"], icons: ["livre"], bg: "#24382D", fg: "#F5EEDC", label: "#B4C1B0", accent: "#F2B33D", icon: "livre", pattern: null, style: { layout: "livres" }, hand: "elegante", n: 10,
    gift: say7("1 livre de poche offert", "1 Taschenbuch gratis", "1 tascabile offerto", "1 free paperback", "1 livro de bolso oferecido", "1 libro de bolsillo gratis", "1 libër xhepi falas") },
  { key: "postale", trades: ["Boutique"], icons: ["avion", "valise"], bg: "#E9DFC9", fg: "#23324F", label: "#515D74", accent: "#C8321F", icon: "avion", pattern: null, style: { shape: "timbre", frame: "pointille", layout: "escalier" }, hand: "signature", n: 8,
    gift: say7("1 carnet offert", "1 Notizbuch gratis", "1 taccuino offerto", "1 free notebook", "1 caderno oferecido", "1 cuaderno gratis", "1 fletore falas") },
  { key: "aurore", trades: ["Institut de beauté"], icons: ["lotus", "gouttes", "bain"], bg: "#E7DDF6", fg: "#3A2A5E", label: "#6C5C90", accent: "#C23E6E", icon: "lotus", pattern: null, style: { grad: "aurore", to: "#F7B8C8", finish: "relief" }, hand: "elegante", n: 6,
    gift: say7("1 soin visage offert", "1 Gesichtspflege gratis", "1 trattamento viso offerto", "1 free facial", "1 tratamento facial oferecido", "1 tratamiento facial gratis", "1 trajtim fytyre falas") },
  { key: "vernis", trades: ["Institut de beauté"], icons: ["eclat"], bg: "#FBD9E4", fg: "#5B1233", label: "#8F4B66", accent: "#C91852", icon: "eclat", pattern: "bulles", style: { art: "vernis", finish: "nu" }, hand: "plume", n: 8,
    gift: say7("1 pose de vernis offerte", "1 Lackierung gratis", "1 smalto offerto", "1 free nail polish", "1 aplicação de verniz oferecida", "1 esmaltado gratis", "1 manikyr falas") },
  { key: "ciseaux", trades: ["Salon de coiffure"], icons: ["ciseaux", "seche", "magie"], bg: "#1B1B20", fg: "#F6EDE4", label: "#B8ACA0", accent: "#E8833A", icon: "ciseaux", pattern: null, style: { finish: "cuivre", layout: "arc" }, hand: "couture", n: 8,
    gift: say7("1 brushing offert", "1 Föhnfrisur gratis", "1 piega offerta", "1 free blow-dry", "1 brushing oferecido", "1 peinado gratis", "1 fenirje falas") },
  { key: "enseigne", trades: ["Barbier"], icons: ["moustache"], bg: "#7A1E1E", fg: "#FFF3E0", label: "#F0C3B4", accent: "#F2B33D", icon: "moustache", pattern: null, style: { art: "barbier", shape: "ecusson", frame: "double" }, hand: "western", n: 8,
    gift: say7("1 taille de barbe offerte", "1 Bartschnitt gratis", "1 rifinitura barba offerta", "1 free beard trim", "1 aparo de barba oferecido", "1 arreglo de barba gratis", "1 rregullim mjekre falas") },
  { key: "matou", trades: ["Autre"], icons: ["patte", "chien", "chat"], bg: "#FFDD9B", fg: "#4A2B0C", label: "#7C5B27", accent: "#1F6F70", icon: "patte", pattern: "pattes", style: { art: "chien", finish: "autocollant", pforce: 1 }, hand: "ronde", n: 8,
    gift: say7("1 bain offert", "1 Bad gratis", "1 bagno offerto", "1 free bath", "1 banho oferecido", "1 baño gratis", "1 larje falas") },
  { key: "seance", trades: ["Autre"], icons: ["cinema", "ticket", "theatre", "popcorn"], bg: "#7A1420", fg: "#FFF1D6", label: "#EDC2B1", accent: "#F2B33D", icon: "cinema", pattern: null, style: { shape: "ticket", frame: "perfore", grad: "rayons", to: "#8E1C29" }, hand: "affiche", n: 10,
    gift: say7("1 entrée offerte", "1 Eintritt gratis", "1 ingresso offerto", "1 free ticket", "1 entrada oferecida", "1 entrada gratis", "1 hyrje falas") },
  { key: "arcade", trades: ["Autre"], icons: ["manette", "jouet", "des", "puzzle"], bg: "#1D1650", fg: "#FFFFFF", label: "#BDB6EC", accent: "#FFC72E", icon: "manette", pattern: "cubes", style: { shape: "hexagone", finish: "degrade", color: "#35E0D0", layout: "zigzag" }, hand: "disco", n: 10,
    gift: say7("1 heure de jeu offerte", "1 Spielstunde gratis", "1 ora di gioco offerta", "1 free hour of play", "1 hora de jogo oferecida", "1 hora de juego gratis", "1 orë lojë falas") },
  { key: "sommet", trades: ["Autre"], icons: ["montagne", "flocon", "tente", "velo"], bg: "#E3EEF6", fg: "#12344F", label: "#4A6A82", accent: "#D8432B", icon: "montagne", pattern: null, style: { grad: "collines", to: "#8DB4CF", layout: "vague", empty: "pale" }, hand: "affiche", n: 8,
    gift: say7("1 chocolat chaud offert", "1 heisse Schokolade gratis", "1 cioccolata calda offerta", "1 free hot chocolate", "1 chocolate quente oferecido", "1 chocolate caliente gratis", "1 çokollatë e ngrohtë falas") },
  { key: "station", trades: ["Autre"], icons: ["voiture", "moto", "essence", "linge"], bg: "#1B2430", fg: "#F5F8FB", label: "#A9B7C6", accent: "#3F9BF0", icon: "voiture", pattern: null, style: { layout: "jauge", finish: "argent", grad: "horizon", to: "#2F4660" }, hand: "affiche", n: 6,
    gift: say7("1 lavage offert", "1 Wäsche gratis", "1 lavaggio offerto", "1 free wash", "1 lavagem oferecida", "1 lavado gratis", "1 larje falas") },
];

/** The cards of this trade first (its first choice, then the others), then those its name calls for, then the rest. */
export function templatesFor(trade, name = "") {
  const icon = iconFor(name, trade), rank = (x) => (x.icons.includes(icon) ? 0 : x.trades[0] === trade ? 1 : x.trades.includes(trade) ? 2 : 3);
  return TEMPLATES.map((x, i) => [rank(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , x]) => x);
}
/** The card that a name calls for ("Barbier Marcel"), or null: a dressed one when there is one. key: one that was chosen. */
export const modelFor = (name, key = null) => { const icon = iconFor(name), fit = icon === PLAIN ? [] : TEMPLATES.filter((x) => x.icons.includes(icon)); return TEMPLATES.find((x) => x.key === key) ?? fit.find((x) => x.style) ?? fit[0] ?? null; };
/** The one a new shop finds when it arrives: dressed for its trade. A pizza that fills up is only for who sells pizza. */
export function firstFor(trade, name) {
  const icon = iconFor(name, trade), near = TEMPLATES.filter((x) => x.icons.includes(icon)), same = trade === "Autre" ? [] : TEMPLATES.filter((x) => x.trades.includes(trade) && !isFill(x.style));
  return near.find((x) => x.style) ?? near[0] ?? same.find((x) => x.style) ?? same[0] ?? TEMPLATES.find((x) => x.key === "vitrine");
}
export const giftOf = (x, cards) => x.gift[cards] ?? x.gift.fr;
// the reward a new card starts with (FIRST_REWARD in supabase/functions/api/routes/merchant.ts)
const START = ["1 dessert offert", "1 Dessert gratis", "1 dolce offerto", "1 free dessert", "1 soin offert", "1 Haarpflege gratis", "1 Pflege gratis", "1 trattamento offerto", "1 free treatment", "CHF 5 offerts", "CHF 5 geschenkt", "CHF 5 in omaggio", "CHF 5 off",
  "CHF 10 offerts", "CHF 10 geschenkt", "CHF 10 in omaggio", "CHF 10 off", "1 cadeau offert", "1 Geschenk", "1 regalo", "1 free gift"];
const GIFTS = new Set([...START, ...TEMPLATES.flatMap((x) => Object.values(x.gift))]);
/** A reward that the shop has not written itself: a ready card may replace it. */
export const isReady = (text) => GIFTS.has((text ?? "").trim());
/** The look of a ready card, to lay over the one being drawn. "all": its reward and its number of stamps too. own: the shop has a logo, which stays;
 *  else a hand writes its name. */
export const applied = (x, d, cards, all, own = false) => {
  const { art, ...style } = x.style ?? {}, logo = own && d.stamp_icon === "logo";
  return {
    ...d, background_color: x.bg, foreground_color: x.fg, label_color: x.label, accent_color: x.accent, stamp_icon: logo ? "logo" : x.icon,
    behind: x.pattern ? "pattern" : "plain", pattern: x.pattern, template: x.key,
    style: { ...style, ...(art && !logo ? { art } : {}), ...(own ? {} : { hand: x.hand }) }, show_title: own ? d.show_title : false,
    ...(all ? { stamps_required: x.n, reward_text: giftOf(x, cards), reward_options: null, mid_stamps: x.mid?.[0] ?? null, mid_reward_text: x.mid ? x.mid[1][cards] ?? x.mid[1].fr : null } : {}),
  };
};
