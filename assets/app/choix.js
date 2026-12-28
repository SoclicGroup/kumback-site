// The names of everything that dresses a card. Written by site/dessins/make_choix.py from noms.py, where the four languages are: do not change it here.
import { t } from "./i18n.js";
import { KIN, SHADES } from "./gammes.js";

// the icons of stamps.js, and the coloured drawings of dessins.js
export const ICON_NAMES = {
  bubble: t("Bubble tea"), gobelet: t("Gobelet"), cocktail: t("Cocktail"), vin: t("Verre de vin"), biere: t("Bière"), croissant: t("Croissant"), beignet: t("Donut"),
  biscuit: t("Biscuit"), gateau: t("Part de gâteau"), bonbon: t("Bonbon"), sucette: t("Sucette"), glace: t("Glace"), pizza: t("Pizza"), burger: t("Burger"),
  sandwich: t("Sandwich"), poulet: t("Poulet"), sushi: t("Sushi"), salade: t("Salade"), poisson: t("Poisson"), pomme: t("Pomme"), cerise: t("Cerise"),
  raisin: t("Raisin"), carotte: t("Carotte"), banane: t("Banane"), ciseaux: t("Ciseaux"), couronne: t("Couronne"), tshirt: t("T-shirt"), rose: t("Une rose"),
  lotus: t("Lotus"), trefle: t("Trèfle"), palmier: t("Palmier"), soleil: t("Soleil"), lune: t("Lune"), arcenciel: t("Arc-en-ciel"), montagne: t("Montagne"),
  chien: t("Chien"), chat: t("Chat"), patte: t("Patte"), lapin: t("Lapin"), panda: t("Panda"), velo: t("Vélo"), manette: t("Manette"), guitare: t("Guitare"),
  musique: t("Musique"), cinema: t("Cinéma"), photo: t("Appareil photo"), casque: t("Casque audio"), voiture: t("Voiture"), fusee: t("Fusée"), trophee: t("Trophée"),
  coeur: t("Cœur"), etoile: t("Étoile"), cadeau: t("Cadeau"), fete: t("Fête"), eclair: t("Éclair"), fantome: t("Fantôme"), robot: t("Robot"), coche: t("Coche"),
  cafe: t("Tasse"), ble: t("Épi de blé"), kebab: t("Brochette"), soupe: t("Soupe"), couverts: t("Couverts"), panier: t("Panier"), sac: t("Sac"), cintre: t("Cintre"),
  bijou: t("Bijou"), livre: t("Livre"), fleur: t("Fleur"), seche: t("Sèche-cheveux"), moustache: t("Moustache"), eclat: t("Éclat"), haltere: t("Haltère"),
  commerce: t("Devanture"), gateaufete: t("Gâteau d’anniversaire"), batonnet: t("Bâtonnet glacé"), coupeglacee: t("Coupe glacée"), popcorn: t("Pop-corn"),
  bouteille: t("Bouteille"), lait: t("Lait"), grain: t("Grain de café"), chef: t("Toque"), flamme: t("Flamme"), crevette: t("Crevette"), viande: t("Viande"),
  jambon: t("Jambon"), oeuf: t("Œuf"), marmite: t("Marmite"), agrume: t("Agrume"), feuille: t("Feuille"), pousse: t("Jeune pousse"), noix: t("Noix"),
  houblon: t("Houblon"), pinceau: t("Pinceau"), gouttes: t("Gouttes"), marguerite: t("Marguerite"), bain: t("Baignoire"), main: t("Main"), oeil: t("Œil"),
  spray: t("Spray"), magie: t("Baguette magique"), plume: t("Plume"), ballon: t("Ballon"), medaille: t("Médaille"), pas: t("Empreintes de pas"),
  pouls: t("Cœur battant"), flocon: t("Flocon"), cible: t("Cible"), vague: t("Vague"), chariot: t("Chariot"), lunettes: t("Lunettes"), montre: t("Montre"),
  cle: t("Clé"), fauteuil: t("Fauteuil"), lampe: t("Lampe"), bobine: t("Bobine de fil"), palette: t("Palette"), jouet: t("Brique de jeu"), puzzle: t("Puzzle"),
  bebe: t("Bébé"), parapluie: t("Parapluie"), valise: t("Valise"), outil: t("Clé plate"), marteau: t("Marteau"), prise: t("Prise"), telephone: t("Téléphone mobile"),
  essence: t("Pompe à essence"), moto: t("Moto"), camion: t("Camion"), maison: t("Maison"), linge: t("Machine à laver"), sante: t("Stéthoscope"), gelule: t("Gélule"),
  ticket: t("Ticket"), theatre: t("Théâtre"), des: t("Dés"), tente: t("Tente"), voilier: t("Voilier"), ancre: t("Ancre"), avion: t("Avion"), boussole: t("Boussole"),
  oiseau: t("Oiseau"), tortue: t("Tortue"), os: t("Os"), sapin: t("Pin"), arbre: t("Arbre"), sourire: t("Sourire"), pouce: t("Pouce levé"), infini: t("Infini"),
  terre: t("Terre"), ampoule: t("Ampoule"), cloche: t("Cloche"), offre: t("Pourcentage"), poignee: t("Poignée de main"),
};
export const ART_NAMES = {
  bubble: t("Bubble tea"), gobelet: t("Gobelet"), cocktail: t("Cocktail"), vin: t("Verre de vin"), biere: t("Bière"), croissant: t("Croissant"), beignet: t("Donut"),
  biscuit: t("Biscuit"), gateau: t("Part de gâteau"), bonbon: t("Bonbon"), sucette: t("Sucette"), glace: t("Glace"), pizza: t("Pizza"), burger: t("Burger"),
  sandwich: t("Sandwich"), poulet: t("Poulet"), sushi: t("Sushi"), salade: t("Salade"), poisson: t("Poisson"), pomme: t("Pomme"), cerise: t("Cerise"),
  raisin: t("Raisin"), carotte: t("Carotte"), banane: t("Banane"), ciseaux: t("Ciseaux"), couronne: t("Couronne"), tshirt: t("T-shirt"), rose: t("Une rose"),
  lotus: t("Lotus"), trefle: t("Trèfle"), palmier: t("Palmier"), soleil: t("Soleil"), lune: t("Lune"), arcenciel: t("Arc-en-ciel"), montagne: t("Montagne"),
  chien: t("Chien"), chat: t("Chat"), patte: t("Patte"), lapin: t("Lapin"), panda: t("Panda"), velo: t("Vélo"), manette: t("Manette"), guitare: t("Guitare"),
  musique: t("Musique"), cinema: t("Cinéma"), photo: t("Appareil photo"), casque: t("Casque audio"), voiture: t("Voiture"), fusee: t("Fusée"), trophee: t("Trophée"),
  coeur: t("Cœur"), etoile: t("Étoile"), cadeau: t("Cadeau"), fete: t("Fête"), eclair: t("Éclair"), fantome: t("Fantôme"), robot: t("Robot"), cafe: t("Tasse de café"),
  the: t("Thé"), theiere: t("Théière"), exotique: t("Cocktail tropical"), tchin: t("Tchin-tchin"), champagne: t("Champagne"), baguette: t("Baguette"), pain: t("Pain"),
  bretzel: t("Bretzel"), cupcake: t("Cupcake"), anniversaire: t("Gâteau d’anniversaire"), tarte: t("Tarte"), chocolat: t("Chocolat"), coupe: t("Coupe glacée"),
  gaufre: t("Gaufre"), crepes: t("Pancakes"), miel: t("Miel"), frites: t("Frites"), hotdog: t("Hot-dog"), tacos: t("Taco"), wrap: t("Wrap"), kebab: t("Kebab"),
  steak: t("Steak"), grill: t("Grillade"), ramen: t("Ramen"), tempura: t("Tempura"), ravioli: t("Ravioli"), bento: t("Bento"), curry: t("Curry"), pates: t("Pâtes"),
  poele: t("Poêlée"), fromage: t("Fromage"), fondue: t("Fondue"), homard: t("Homard"), fraise: t("Fraise"), citron: t("Citron"), pasteque: t("Pastèque"),
  avocat: t("Avocat"), tomate: t("Tomate"), ananas: t("Ananas"), peche: t("Pêche"), rouge: t("Rouge à lèvres"), vernis: t("Vernis à ongles"), peigne: t("Peigne"),
  rasoir: t("Rasoir"), barbier: t("Enseigne de barbier"), creme: t("Flacon de soin"), savon: t("Savon"), bague: t("Bague"), diamant: t("Diamant"), talon: t("Escarpin"),
  sac: t("Sac à main"), robe: t("Robe"), lunettes: t("Lunettes de soleil"), baskets: t("Basket"), tulipe: t("Tulipe"), tournesol: t("Tournesol"),
  hibiscus: t("Hibiscus"), cerisier: t("Fleur de cerisier"), bouquet: t("Bouquet"), plante: t("Plante"), cactus: t("Cactus"), caniche: t("Caniche"),
  papillon: t("Papillon"), perroquet: t("Perroquet"), licorne: t("Licorne"), renard: t("Renard"), abeille: t("Abeille"), muscle: t("Muscle"), boxe: t("Gant de boxe"),
  foot: t("Ballon de foot"), tennis: t("Tennis"), panier: t("Ballon de basket"), bowling: t("Bowling"), de: t("Dé"), livres: t("Livres"), peluche: t("Peluche"),
  ballonfete: t("Ballon de fête"), scooter: t("Scooter"), coeurs: t("Cœur brillant"), feu: t("Feu"), eclats: t("Étincelles"), cent: t("100 points"),
  cool: t("Sourire cool"), amour: t("Sourire amoureux"),
};
export const PATTERN_NAMES = {
  points: t("Points"), rayures: t("Rayures"), vichy: t("Vichy"), carrelage: t("Carrelage"), vagues: t("Vagues"), confettis: t("Confettis"), chevrons: t("Chevrons"),
  ecailles: t("Écailles"), feuilles: t("Feuilles"), icone: t("Votre icône"), coeurs: t("Cœurs"), etoiles: t("Étoiles"), fleurs: t("Fleurs"), terrazzo: t("Terrazzo"),
  leopard: t("Léopard"), bois: t("Bois"), briques: t("Briques"), ruche: t("Ruche"), cubes: t("Cubes"), triangles: t("Triangles"), arlequin: t("Arlequin"),
  damier: t("Damier"), piedpoule: t("Pied-de-poule"), ecossais: t("Écossais"), tennis: t("Rayures tennis"), croisillons: t("Croisillons"), tresse: t("Tresse"),
  pluie: t("Pluie"), bulles: t("Bulles"), eclats: t("Éclats"), memphis: t("Memphis"), topo: t("Courbes de niveau"), agrumes: t("Agrumes"), grains: t("Grains de café"),
  pattes: t("Pattes"), notes: t("Notes de musique"), foudre: t("Éclairs"),
};
// the shapes, the finishes and the rest of style.js
export const SHAPE_NAMES = {
  rond: t("Rond"), doux: t("Carré doux"), carre: t("Carré"), losange: t("Losange"), hexagone: t("Hexagone"), feston: t("Feston"), soleil: t("Rosace"), fleur: t("Fleur"),
  timbre: t("Timbre-poste"), ticket: t("Ticket"), ecusson: t("Écusson"), coeur: t("Cœur"), goutte: t("Goutte"), etoile: t("Étoile"),
};
export const FINISH_NAMES = {
  plein: t("Uni"), contour: t("Anneau"), nu: t("Sans fond"), encre: t("Encre"), relief: t("Relief"), autocollant: t("Autocollant"), degrade: t("Dégradé"), or: t("Or"),
  argent: t("Argent"), cuivre: t("Cuivre"), neon: t("Néon"),
};
export const EMPTY_NAMES = {
  contour: t("Contour"), pointille: t("Pointillé"), numero: t("Numéros"), pale: t("Pâle"), vide: t("Vide"), point: t("Petit point"),
};
export const LAYOUT_NAMES = {
  grille: t("Classique"), ligne: t("Ligne"), vague: t("Vague"), zigzag: t("Zigzag"), escalier: t("Escalier"), arc: t("Arc"), cadeau: t("Grand cadeau"),
  jauge: t("Jauge"),
};
export const FILL_NAMES = {
  pizza: t("Pizza"), agrume: t("Tranche d’orange"), fleur: t("Pétales"), tasse: t("Tasse"), chope: t("Chope"), coeur: t("Cœur"), goutte: t("Goutte"),
  bougies: t("Bougies"), guirlande: t("Guirlande"), livres: t("Bibliothèque"), jardin: t("Jardin"),
};
export const GRAD_NAMES = {
  doux: t("Doux"), horizon: t("Horizon"), diagonale: t("Diagonale"), halo: t("Halo"), coin: t("Coin"), duo: t("Duo"), bandes: t("Bandes"), collines: t("Collines"),
  vagues: t("Vagues"), aurore: t("Aurore"), rayons: t("Rayons"), couchant: t("Coucher de soleil"),
};
export const FRAME_NAMES = {
  filet: t("Filet"), double: t("Double filet"), pointille: t("Pointillé"), coins: t("Coins"), deco: t("Art déco"), perfore: t("Perforé"),
};
// the hands of lettering.js
export const HAND_NAMES = {
  moderne: t("Moderne"), elegante: t("Élégante"), couture: t("Couture"), antique: t("Antique"), affiche: t("Affiche"), enseigne: t("Enseigne"),
  gourmande: t("Gourmande"), plume: t("Plume"), signature: t("Signature"), retro: t("Rétro"), disco: t("Disco"), ronde: t("Ronde"), neon: t("Néon"),
  western: t("Western"), machine: t("Machine à écrire"), marqueur: t("Marqueur"), gothique: t("Gothique"),
};

/** Thirty colours for a card, by family: [name, [{ name, bg, fg, label }]]. The first six are those of PALETTE in lib.js. */
const names = [[t("Classiques"), t("Encre"), t("Rouge"), t("Sapin"), t("Nuit"), t("Crème"), t("Prune")], [t("Pastels"), t("Rose poudré"), t("Menthe"), t("Ciel"), t("Lavande"), t("Pêche"), t("Beurre")], [t("Vives"), t("Soleil"), t("Mandarine"), t("Framboise"), t("Citron vert"), t("Turquoise"), t("Azur")], [t("Terre"), t("Terracotta"), t("Sable"), t("Olive"), t("Chocolat"), t("Argile"), t("Sauge")], [t("Profondes"), t("Bordeaux"), t("Bleu pétrole"), t("Aubergine"), t("Forêt"), t("Ardoise"), t("Cacao")]];
export const COLOURS = names.map(([group, ...list], i) => [group, list.map((name, j) => { const [bg, fg, label] = SHADES[i][j]; return { name, bg, fg, label }; })]);
/** The icons and the drawings by family, for the buttons above them. */
const families = [t("Boissons"), t("Douceurs"), t("Cuisine"), t("Marché"), t("Beauté"), t("Mode"), t("Nature"), t("Animaux"), t("Sport"), t("Loisirs"), t("Services"), t("Symboles")];
export const FAMILIES = KIN.map((x, i) => ({ name: families[i], ...x }));
