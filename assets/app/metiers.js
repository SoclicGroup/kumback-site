// What suits a trade, from its icon (iconFor in stamps.js): the coloured drawings to show first, and the drawings that fill up.
import { KIN } from "./gammes.js";

const DRAWINGS = {
  cafe: "cafe croissant cupcake gaufre the", croissant: "croissant baguette pain bretzel cupcake", ble: "pain baguette bretzel croissant", gateau: "gateau cupcake tarte chocolat anniversaire", bonbon: "chocolat bonbon sucette cupcake",
  glace: "glace coupe sucette gaufre", bubble: "bubble gobelet the", pizza: "pizza pates tomate fromage", burger: "burger frites hotdog gobelet", poulet: "poulet frites burger gobelet", kebab: "kebab wrap grill frites",
  sushi: "sushi tempura bento ravioli ramen", soupe: "ramen ravioli curry bento", salade: "salade avocat tomate carotte", sandwich: "sandwich wrap tacos hotdog", couverts: "steak poele pates salade fondue", marmite: "fondue fromage poele",
  viande: "steak grill poulet", poisson: "poisson homard citron", biere: "biere tchin bretzel frites", vin: "vin tchin fromage raisin champagne", cocktail: "cocktail exotique tchin citron", agrume: "citron ananas pasteque fraise peche",
  pomme: "pomme fraise peche cerise", panier: "pomme tomate fromage pain carotte", sac: "sac robe tshirt lunettes", cintre: "robe tshirt talon baskets", bijou: "diamant bague couronne", montre: "diamant couronne", lunettes: "lunettes cool", livre: "livres renard",
  fleur: "tulipe rose bouquet tournesol cerisier", pousse: "plante cactus trefle tournesol", ciseaux: "ciseaux peigne creme", seche: "ciseaux peigne", moustache: "barbier rasoir ciseaux peigne", lotus: "lotus creme savon cerisier", eclat: "vernis rouge diamant",
  plume: "coeurs rose papillon", patte: "chien chat patte lapin caniche", haltere: "muscle boxe trophee", velo: "velo trophee", voiture: "voiture scooter", linge: "savon tshirt", jouet: "peluche ballonfete de", bebe: "peluche ballonfete",
  manette: "manette robot de fusee", musique: "musique guitare casque", photo: "photo", cinema: "cinema etoile", avion: "palmier montagne soleil", tente: "montagne feu", montagne: "montagne", pas: "baskets talon", palette: "papillon arcenciel", commerce: "cadeau sac",
};
const FILLS = { cafe: "tasse", soupe: "tasse", bubble: "tasse", croissant: "bougies tasse", gateau: "bougies", gateaufete: "bougies", bonbon: "bougies coeur", glace: "agrume coeur", pizza: "pizza", couverts: "guirlande pizza", burger: "guirlande", biere: "chope guirlande", vin: "guirlande",
                cocktail: "agrume guirlande", agrume: "agrume", salade: "agrume jardin", pomme: "agrume jardin", panier: "agrume jardin", fleur: "fleur jardin", pousse: "jardin fleur", livre: "livres", lotus: "fleur goutte", eclat: "coeur fleur", patte: "coeur jardin", linge: "goutte", voiture: "goutte", jouet: "bougies guirlande", bebe: "coeur guirlande" };
const list = (s) => s.split(" ");
/** The coloured drawings of a trade, the nearest first; those of its family after them. */
export const drawingsNear = (icon) => [...new Set([...list(DRAWINGS[icon] ?? ""), ...(KIN.find((f) => f.icons.includes(icon))?.art ?? KIN.at(-1).art)])].filter(Boolean);
export const DRAWING_FOR = (icon) => list(DRAWINGS[icon] ?? "coeur etoile cadeau eclats");
export const FILL_FOR = (icon) => list(FILLS[icon] ?? "coeur guirlande");
