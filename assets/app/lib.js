// Shared by the dashboard and the customer pages: the server connection, icons, the card, small UI pieces.
import { html, render, useEffect, useLayoutEffect, useRef, useState } from "../vendor/preact-htm.mjs";
import { t, lang, locale } from "./i18n.js";
import { dateIn, listIn, weekdayIn } from "./dates.js";
import { seasonSvg } from "./seasons.js";
import { markSvg, patternCss, stampMark } from "./stamps.js";
import { accentFor, cardColors, contrastFor, withAlpha } from "./couleurs.js";
export { accentFor, cardColors, contrastFor, withAlpha };
export { html, render, useEffect, useRef, useState };
export { useCallback, useMemo } from "../vendor/preact-htm.mjs";

// ------------------------------------------------------------------ messages for every error the server can send
const MESSAGES = {
  network: "Pas de connexion. Vérifiez internet et réessayez.",
  server_error: "Un souci de notre côté. Réessayez dans un instant.",
  slow_down: "Trop d’essais d’un coup. Attendez quelques minutes.",
  invalid_code: "Ce code n’est pas le bon, ou il a expiré.",
  code_not_sent: "Le code n’a pas pu partir. Réessayez dans un instant.",
  email: "Cette adresse e-mail n’est pas valide.",
  name: "Indiquez le nom de votre commerce.",
  no_session: "Reconnectez-vous.", invalid_session: "Reconnectez-vous.", session_expired: "Reconnectez-vous.",
  no_merchant: "Ce compte n’est lié à aucun commerce.",
  owner_only: "Réservé au propriétaire du commerce.",
  already_onboarded: "Votre commerce existe déjà.",
  unknown_card: "Cette carte n’est pas une carte de votre commerce.",
  subscription_required: "Votre compte est arrêté. Choisissez une formule pour continuer.",
  one_offer_per_week: "Une seule offre par semaine, pour ne pas lasser vos clients.",
  body: "Écrivez un message.",
  text: "Le titre et la récompense ne peuvent pas être vides.",
  extra_location_required: "Une adresse en plus coûte CHF 10 par mois. Confirmez pour l’ajouter.",
  too_many_places: "20 adresses au plus.",
  payment_due: "Réglez d’abord votre dernière facture, dans Abonnement.",
  place_name_taken: "Une autre adresse porte déjà ce nom.",
  card_refused: "Votre carte bancaire a refusé le paiement. Vérifiez-la dans Abonnement, puis réessayez.",
  last_place: "Un commerce garde au moins une adresse.",
  coordinates: "Cette position n’est pas valable.",
  google_review_url: "Le lien vers vos avis commence par https://.",
  amount_step: "Indiquez un montant entier, de 1 à 1000 francs.",
  amount_max: "De 2 à 10 tampons par passage au plus.",
  prepaid_name: "Donnez un nom au carnet.",
  prepaid_uses: "Un carnet compte de 2 à 50 utilisations.",
  prepaid_price: "Indiquez un prix entre 1 et 10 000 francs, ou laissez vide.",
  prepaid_months: "Choisissez la durée du carnet.",
  too_many_prepaid: "12 carnets différents au plus. Supprimez-en un d’abord.",
  remaining: "Vérifiez le nombre qui reste.",
  unknown_or_used_plaque: "Cette plaque n’existe pas, ou elle est déjà reliée à un autre commerce.",
  unknown_or_used_code: "Ce code n’existe pas, ou ce Tampon est déjà activé.",
  already_subscribed: "Vous avez déjà une formule active.",
  no_customer: "Aucun paiement enregistré pour l’instant.",
  storage: "L’envoi des images a échoué. Réessayez.",
  files: "Ces images ne sont pas acceptées.",
  cannot_remove_self: "Vous ne pouvez pas vous retirer vous-même.",
  account_failed: "Le compte de cette personne n’a pas pu être créé.",
  merchant_inactive: "Ce commerce n’accepte pas de nouvelles cartes pour le moment.",
  privacy: "Cochez la case pour accepter.",
  first_name: "Indiquez votre prénom.",
  birthday: "Date d’anniversaire invalide.",
  not_found: "Introuvable.",
  game_kind: "Choisissez la roue ou la carte à gratter.",
  game_every: "Choisissez quand vos clients jouent.",
  game_validity: "Choisissez combien de temps un lot reste valable.",
  game_prizes: "Quatre lots au plus.",
  game_prize_label: "Chaque lot a besoin d’un nom.",
  game_prize_stamps: "Un lot donne au plus 3 tampons.",
  game_prize_chance: "Chaque chance va de 0,1 % à 100 %.",
  game_chances_total: "Les chances des lots dépassent 100 %.",
  game_no_prize: "Ajoutez au moins un lot pour activer le jeu.",
  play_id: "Ce lot est introuvable.",
  mid_stamps: "La récompense intermédiaire doit venir avant la dernière.",
  mid_reward_text: "Écrivez la récompense intermédiaire.",
  segment: "Ce groupe de clients n’est pas disponible.",
  no_recipients: "Ces clients ont déjà reçu une offre cette semaine.",
  silver_at: "Choisissez à combien de passages commence le niveau Argent.",
  gold_at: "Le niveau Or demande plus de passages que le niveau Argent.",
  referral_stamps: "Le bonus de parrainage va de 1 à 3 tampons.",
  happy_hours: "Vérifiez les créneaux : 7 au plus, chacun avec une fin après son début.",
  birthday_gift: "Écrivez le cadeau d’anniversaire.",
  birthday_validity: "Choisissez le délai pour retirer le cadeau.",
  second_gift: "Écrivez le cadeau de la 2e visite.",
  second_days: "Choisissez le délai pour revenir.",
  anniversary_gift: "Écrivez le cadeau pour l’anniversaire de la carte.",
  anniversary_months: "Choisissez tous les 6 mois ou chaque année.",
  anniversary_days: "Choisissez le délai pour retirer le cadeau.",
  paper_stamps: "Choisissez le nombre de tampons de la carte en carton.",
  special_day: "Vous pouvez préparer jusqu’à deux semaines à l’avance.",
  special_kind: "Choisissez comment il s’affiche.",
  group_gift: "Écrivez le cadeau que vous remettez.",
  unknown_group: "Ce lien n’est plus valable. Demandez le nouveau à l’association.",
  group_not_ready: "Cette carte de quartier n’est pas encore en ligne. Réessayez plus tard.",
  group_closed: "Cette carte de quartier est arrêtée.",
  group_full: "Cette carte de quartier est complète. L’association doit d’abord ajouter une place.",
  too_many_groups: "Un commerce participe à 5 cartes de quartier au plus.",
  shops_only: "Réservé aux commerces.",
  hours: "Vérifiez les horaires : une ouverture et une fermeture pour chaque plage, sans que deux plages se touchent.",
  groups_only: "Réservé aux cartes de quartier.",
  places: "Vérifiez le nombre de places : au moins une par commerce, 60 au plus.",
  average_basket: "Indiquez un montant entre 1 et 10 000 francs.",
  theme: "Choisissez un thème.",
  starts_on: "Vérifiez la date de début.",
  ends_on: "Vérifiez la date de fin : après le début, et pas déjà passée.",
  season_length: "Une carte de saison dure 4 mois au plus.",
  not_published: "Mettez d’abord votre carte en ligne.",
  strip_prefix: "Ces images ne sont pas acceptées.", photo_path: "Ces images ne sont pas acceptées.",
  stamp_icon: "Choisissez ce que montrent les tampons.",
  pattern: "Choisissez un motif ou une photo.",
  photo_y: "Vérifiez le cadrage de la photo.",
  style: "Ce réglage n’est pas reconnu. Rechargez la page, puis réessayez.",
  reward_options: "Écrivez deux ou trois cadeaux au choix.",
  reward_options_same: "Deux cadeaux au choix sont les mêmes.",
  message_word: "Un mot entre accolades n’est pas reconnu. Ajoutez-le avec les boutons sous le texte.",
  send_at: "Choisissez un jour dans les 90 prochains jours, et une heure.",
  send_at_past: "Choisissez un moment à venir, dans 5 minutes au plus tôt.",
  too_many_planned: "10 messages programmés au plus.",
  planned_gone: "Ce message est déjà parti.",
  challenge_gift: "Écrivez le cadeau du défi.",
  challenge_visits: "Un défi demande de 2 à 12 passages dans le mois.",
  challenge_days: "Choisissez le délai pour retirer le cadeau.",
  suspended_label: "Écrivez ce que le client a payé.",
  screen_code: "Ce code n’est pas le bon, ou il a expiré. Regardez celui que la tablette affiche maintenant.",
  too_many_screens: "10 écrans au plus. Retirez-en un d’abord.",
  goal_target: "Choisissez un objectif entre 5 et 5000 nouvelles cartes.",
  closure_length: "Une fermeture dure 3 mois au plus.",
  closure_twice: "Vous avez déjà une fermeture à ces dates.",
  too_many_closures: "10 fermetures à venir au plus.",
  place: "Cette adresse n’existe plus.",
  origin_name: "Donnez un nom à ce lien.",
  origin_name_taken: "Un autre lien porte déjà ce nom.",
  too_many_origins: "20 liens au plus. Archivez-en un d’abord.",
  too_many_hours: "7 créneaux de tampon double au plus.",
  company_name: "Indiquez le nom de l’entreprise.",
  company_perk: "Écrivez l’avantage.",
  company_days: "Choisissez au moins un jour.",
  company_hours: "Vérifiez les heures : la fin après le début.",
  company_max: "De 1 à 1000 cartes, ou laissez vide.",
  company_ends: "Vérifiez la date de fin.",
  too_many_companies: "30 entreprises au plus. Arrêtez-en une d’abord.",
  partner_name: "Indiquez votre nom.",
  partner_terms: "Cochez la case pour accepter les conditions.",
  already_partner: "Vous êtes déjà partenaire.",
  no_partner: "Ce compte n’est pas partenaire.",
  iban: "Cet IBAN n’est pas juste. Vérifiez chaque chiffre.",
  iban_foreign: "Il nous faut un IBAN suisse, qui commence par CH.",
  iban_qr: "C’est un QR-IBAN, réservé aux QR-factures. Il nous faut votre IBAN habituel.",
  iban_holder: "Indiquez le titulaire du compte.",
  partner_company: "Indiquez le nom de la société.",
  company_uid: "Ce numéro IDE n’est pas juste. Il ressemble à CHE-123.456.789.",
  season_strip_prefix: "Ces images ne sont pas acceptées.",
};
export class ApiError extends Error {
  constructor(status, code, detail) { super(t(MESSAGES[code] ?? MESSAGES.server_error)); this.status = status; this.code = code; this.detail = detail; }
}
export const say = (e) => (e instanceof ApiError ? e.message : t(MESSAGES.network));

// ------------------------------------------------------------------ the connection: whether our server answers
export const net = {
  offline: navigator.onLine === false,
  set(v) { if (net.offline !== v) { net.offline = v; dispatchEvent(new Event("kb:net")); } },
};
addEventListener("offline", () => net.set(true));
/** fetch that gives up after a while: a weak network can keep a till waiting for minutes. */
async function ask(url, init, ms = 20000) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
  try {
    const res = await fetch(url, { ...init, signal: stop.signal });
    net.set(res.status >= 502);                                     // 502 and more: the site answers, the server behind it does not
    return res;
  } catch (e) { net.set(true); throw e; } finally { clearTimeout(timer); }
}

// ------------------------------------------------------------------ session: short access token in memory, refresh in an HttpOnly cookie
const session = { token: null, exp: 0, user: null, merchantId: null, refreshing: null, onLost: () => {} };
export const auth = {
  get user() { return session.user; },
  set merchantId(id) { session.merchantId = id; },
  onLost(fn) { session.onLost = fn; },
  set(s) { session.token = s.access_token; session.exp = Date.now() + (s.expires_in - 60) * 1000; session.user = s.user; },
  get merchantId() { return session.merchantId; },
  clear() { session.token = null; session.exp = 0; session.user = null; },
  /** Signed in on this browser at some point (the server may not be reachable to say if it still holds). */
  get known() { return /(^|;\s*)kb_s=1/.test(document.cookie); },
  /** Without a connection, the person this phone last knew. */
  keep(user) { session.user ??= user; },
  async refresh() {
    if (!auth.known) return false;    // never signed in on this browser
    session.refreshing ??= (async () => {
      try {
        const res = await ask("/api/auth/refresh", { method: "POST", headers: { "x-kb": "1" }, credentials: "same-origin" }, 8000);
        if (res.status >= 500) net.set(true);                         // not signed out: nobody could say
        if (!res.ok) return false;
        auth.set(await res.json());
        return true;
      } catch { return false; } finally { setTimeout(() => (session.refreshing = null), 0); }
    })();
    return session.refreshing;
  },
  async token() {
    if (session.token && Date.now() < session.exp) return session.token;
    return (await auth.refresh()) ? session.token : null;
  },
};

/** Which address this till is at, in a shop that has several: chosen once on this phone, then sent with everything it does. */
const places = {};
export const place = {
  get id() { const k = `kb_place_${session.merchantId}`; try { return localStorage.getItem(k) ?? ""; } catch { return places[k] ?? ""; } },
  set id(v) { const k = `kb_place_${session.merchantId}`; places[k] = v; try { localStorage.setItem(k, v); } catch { /* private mode: for as long as the page is open */ } },
};

export async function api(method, path, body, opts = {}) {
  const headers = { "x-kb": "1" };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (opts.auth !== false) {
    const tok = await auth.token();
    if (tok) headers.authorization = `Bearer ${tok}`;
    else if (net.offline && auth.known) throw new ApiError(0, "network");      // still signed in, only unreachable
    const shop = opts.merchant ?? session.merchantId;
    if (shop) headers["x-kb-merchant"] = shop;
    if (shop && shop === session.merchantId && place.id) headers["x-kb-place"] = place.id;
  }
  let res;
  try {
    res = await ask(`/api${path}`, { method, headers, credentials: "same-origin", body: body === undefined ? undefined : JSON.stringify(body) }, opts.timeout);
  } catch { throw new ApiError(0, "network"); }
  if (res.status >= 502) throw new ApiError(0, "network");
  if (res.status === 401 && opts.auth !== false) {
    if (!opts.retried && (await auth.refresh())) return api(method, path, body, { ...opts, retried: true });
    if (net.offline) throw new ApiError(0, "network");
    auth.clear(); session.onLost();
  }
  if (opts.raw && res.ok) return res;
  const data = (res.headers.get("content-type") ?? "").includes("json") ? await res.json().catch(() => null) : null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "server_error", data?.detail);
  return data;
}

// ------------------------------------------------------------------ icons (24×24, drawn as strokes)
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 16 0v1"/>',
  back: '<path d="m15 18-6-6 6-6"/>', chev: '<path d="m9 18 6-6-6-6"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', plus: '<path d="M12 5v14"/><path d="M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  tampon: '<path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.500c0-.66-.26-1.300-.73-1.770Z"/><path d="M14 13V8.500C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.660 0-3 1-3 3s1 2 1 3.500V13"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  store: '<path d="M3 9 4.5 4h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v8h14v-8"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v1M14 20h1M17 17h4v4h-4"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M8 17h8"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  star: '<path d="M11.5 2.3a.5.5 0 0 1 1 0l2.3 4.7a2.1 2.1 0 0 0 1.6 1.2l5.2.7a.5.5 0 0 1 .3.9l-3.7 3.6a2.1 2.1 0 0 0-.6 1.9l.9 5.1a.5.5 0 0 1-.8.6l-4.6-2.4a2.1 2.1 0 0 0-2 0L6.4 21a.5.5 0 0 1-.8-.6l.9-5.1a2.1 2.1 0 0 0-.6-1.9L2.2 9.8a.5.5 0 0 1 .3-.9l5.2-.7a2.1 2.1 0 0 0 1.6-1.2z"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>',
  cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/>',
  snow: '<path d="M2 12h20"/><path d="M12 2v20"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
  sparkle: '<path d="M12 3c.4 3.9 2.1 5.6 6 6-3.9.4-5.6 2.1-6 6-.4-3.9-2.1-5.6-6-6 3.9-.4 5.6-2.1 6-6Z"/><path d="M19 15c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5Z"/>',
  utensils: '<path d="M3 2v7a3 3 0 0 0 6 0V2"/><path d="M6 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3Zm0 0v7"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
  wifioff: '<path d="M12 20h.01"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/><path d="M5 12.86a10 10 0 0 1 5.17-2.69"/><path d="M19 12.86a10 10 0 0 0-2-1.52"/><path d="M2 8.82a15 15 0 0 1 4.18-2.64"/><path d="M22 8.82a15 15 0 0 0-11.29-3.76"/><path d="m2 2 20 20"/>',
  street: '<path d="M3 21V9l5-4 5 4v12"/><path d="M13 21v-8l4-3 4 3v8"/><path d="M2 21h20"/><path d="M7 21v-5h2v5"/><path d="M7 11h2"/><path d="M17 16h1"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
  coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18"/><path d="M7 6h1v4"/><path d="m16.7 13.9.7.7-2.8 2.8"/>',
  tickets: '<path d="m3.2 8.2 11-5a2 2 0 0 1 2.6 1L18.6 8"/><path d="M6 10V8"/><path d="M6 14v1"/><path d="M6 19v2"/><rect x="2" y="8" width="20" height="13" rx="2"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mobile: '<rect x="6.5" y="2" width="11" height="20" rx="3"/><path d="M11 18.6h2"/>',
  bars: '<path d="M5 20V10"/><path d="M12 20V4"/><path d="M19 20v-7"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
  story: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 9v6"/><path d="M9 12h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>',
  bulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.1 14c.2-1 .7-1.7 1.4-2.5a6 6 0 1 0-9 0c.7.8 1.2 1.5 1.4 2.5"/>',
  screen: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  power: '<path d="M9 2v5"/><path d="M15 2v5"/><path d="M6 7h12v4a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
  heart: '<path d="M20.5 5.5a5.4 5.4 0 0 0-7.6 0L12 6.4l-.9-.9a5.4 5.4 0 0 0-7.6 7.6L12 21.5l8.5-8.4a5.4 5.4 0 0 0 0-7.6z"/>',
  flag: '<path d="M4 22V4"/><path d="M4 4c5-3 9 3 16 0v11c-7 3-11-3-16 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4.5"/><path d="M8.2 8.2h.01M15.8 8.2h.01M12 12h.01M8.2 15.8h.01M15.8 15.8h.01" stroke-width="2.8"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.45 2.45 0 0 1 4.8.8c0 1.7-2.4 2-2.4 3.5"/><path d="M12 17h.01"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
};
export function Icon({ name, size = 20, sw = 2 }) {
  return html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${sw}
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none" dangerouslySetInnerHTML=${{ __html: ICONS[name] ?? "" }} />`;
}

// ------------------------------------------------------------------ formatting (Switzerland: a point before the cents, in every language)
export const chf = (n) => `CHF\u00a0${Number(n).toLocaleString(locale, { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace(/,(\d\d)$/, ".$1")}`;
/** The plans: CHF a month, and how many months are paid at once. Two years come with the starter kit, for shops only. */
export const PLANS = { two_years: { month: 19, months: 24 }, yearly: { month: 19, months: 12 }, monthly: { month: 29, months: 1 } };
export const planOf = (plan) => PLANS[plan] ?? PLANS.monthly;
export const planName = (plan) => (plan === "two_years" ? t("2 ans") : plan === "yearly" ? t("1 an") : t("Au mois"));
/** A price typed by a shop ("Risotto, CHF 21") is never cut between CHF and its number. */
export const unbroken = (s) => String(s ?? "").replace(/\b(CHF|Fr\.?) (?=\d)/g, "$1\u00a0");
/** "3 clients", in the interface language (both French forms are looked up in the dictionary). */
export const plural = (n, one, many) => `${n} ${t((lang === "fr" ? Math.abs(n) < 2 : n === 1) ? one : many ?? one + "s")}`;
export const formatCode = (c) => (c ?? "").replace(/(.{5})(?=.)/g, "$1 ");
/** The first of a month has its own form in French and Italian, which the browser does not write: "1er janvier", "1º gennaio". */
export const firstDay = (s) => (lang === "fr" || lang === "it" ? s.replace(/(^|\D)1 (?=\p{L})/u, lang === "fr" ? "$11er " : "$11º ") : s);
export function dateShort(d) { return d ? firstDay(dateIn(lang, d, { day: "numeric", month: "long" })) : ""; }
export function dateLong(d, timeZone) { return d ? firstDay(dateIn(lang, d, { day: "numeric", month: "long", year: "numeric", timeZone })) : ""; }
/** A YYYY-MM-DD day as "31 décembre" (noon UTC: the same day everywhere). */
export const dayText = (d) => dateShort(`${d}T12:00:00Z`);
/** The name of a day of the week, 1 = Monday. */
export const weekday = (n, style = "long", l = lang) => weekdayIn(l, n, style);
/** When something holds: "du lundi au vendredi, 11:00–14:00"; empty when it always does. In the language of the page, or of a poster. */
const DAYS_ROW = { fr: (a, z) => `du ${a} au ${z}`, de: (a, z) => `${a} bis ${z}`, it: (a, z) => `${a}–${z}`, en: (a, z) => `${a} to ${z}`, pt: (a, z) => `de ${a} a ${z}`, es: (a, z) => `de ${a} a ${z}`, sq: (a, z) => `${a} – ${z}` },
  DAILY = { fr: "tous les jours", de: "täglich", it: "tutti i giorni", en: "every day", pt: "todos os dias", es: "todos los días", sq: "çdo ditë" };
export function whenText(days, from, to, l = lang) {
  const d = [...new Set(days ?? [])].sort((a, b) => a - b), row = d.length > 2 && d.every((x, i) => !i || x === d[i - 1] + 1), day = (x) => weekday(x, "long", l);
  const which = !d.length || d.length === 7 ? (from ? DAILY[l] : "") : row ? DAYS_ROW[l](day(d[0]), day(d.at(-1)))
    : listIn(l, d.map(day), "conjunction");
  return [which, from && `${from}–${to}`].filter(Boolean).join(", ");
}
/** The shop stopped (trial over, unpaid, cancelled): no more stamps, until it comes back. */
export const stopped = (m) => m.status === "read_only" || m.status === "canceled";
export function time(d) { return dateIn(lang, d, { hour: "2-digit", minute: "2-digit" }); }
/** "Today, 14:05", "3 days ago" or a date. With mid=true, worded for the middle of a sentence ("last stamp today, 14:05"). */
export function ago(d, mid = false) {
  if (!d) return t("Jamais");
  const when = new Date(d), now = new Date();
  const days = Math.round((new Date(now.toDateString()) - new Date(when.toDateString())) / 86400000);
  const at = { time: time(when), n: days };
  if (days <= 0) return mid ? t("aujourd’hui, {time}", at) : t("Aujourd’hui, {time}", at);
  if (days === 1) return mid ? t("hier, {time}", at) : t("Hier, {time}", at);
  if (days < 7) return mid ? t("il y a {n} jours", at) : t("Il y a {n} jours", at);
  return dateShort(when);
}
export const initial = (s) => (s ?? "?").trim().charAt(0).toUpperCase() || "?";
/** A customer's VIP level: Silver (1) or Gold (2). */
export const levelName = (n) => (n === 2 ? t("Or") : n === 1 ? t("Argent") : "");
export const LevelBadge = ({ level }) => (level > 0 ? html`<span class=${`lvl l${level}`}>${levelName(level)}</span>` : null);
/** A gift to hand over at the counter: its name and icon, by where it comes from. */
export const giftName = (kind) => (kind === "birthday" ? t("Cadeau d’anniversaire") : kind === "level" ? t("Cadeau VIP")
  : kind === "second" ? t("Cadeau de la 2e visite") : kind === "anniversary" ? t("Anniversaire de la carte") : kind === "challenge" ? t("Défi du mois") : t("Cadeau du jeu"));
export const giftIcon = (kind) => (kind === "birthday" ? "cake" : kind === "level" ? "star" : kind === "anniversary" ? "award" : kind === "challenge" ? "flag" : "gift");
/** The dish of the day: the names it can have on the card. */
export const SPECIALS = [["dish", t("Plat du jour")], ["menu", t("Menu du jour")], ["sweet", t("Douceur du jour")], ["arrival", t("Arrivage du jour")]];
/** The number merchants write to for help. The same one is on the site, in the source pages of site/public. */
export const WHATSAPP = "+41 76 455 56 55";
/** The link of the shop, or of the partner, that brings this one, kept on this phone from the website until the account exists (60 days
 *  at most). The first link that was opened counts: another one takes its place only when it no longer works. The site does the same
 *  (assets/js/site.js). */
export const invitation = {
  get asked() { const q = (new URLSearchParams(location.search).get("invite") ?? "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 8); return q.length === 8 ? q : ""; },
  get code() {
    const q = invitation.asked;
    try {
      const k = JSON.parse(localStorage.getItem("kb_invite"));
      if (k && Date.now() - k.at < 60 * 864e5) return k.code;
      if (q) localStorage.setItem("kb_invite", JSON.stringify({ code: q, at: Date.now() })); else localStorage.removeItem("kb_invite");
    } catch { /* private mode */ }
    return q;
  },
  clear() { try { localStorage.removeItem("kb_invite"); } catch { /* private mode */ } },
};
/** Who invites this new shop, and how long its trial is then; null without a link, or with one that no longer works. */
export function useInvitation() {
  const [from, setFrom] = useState(null);
  useEffect(() => {
    const look = async (c, again) => {
      if (!c) return;
      try { setFrom({ ...(await api("GET", `/public/invite/${c}`, undefined, { auth: false })), code: c }); }
      catch (e) { if (e.status === 404) { invitation.clear(); if (again && invitation.asked && invitation.asked !== c) look(invitation.code, false); } }
    };
    look(invitation.code, true);
  }, []);
  return from;
}

export const TRADES = ["Café", "Boulangerie", "Restaurant", "Salon de coiffure", "Institut de beauté", "Barbier", "Épicerie", "Boutique", "Autre"];
/** What is left of something paid ahead: a dot for each use, or a bar when there are many. The words next to it say the number. */
export function Punches({ uses, left }) {
  if (uses > 12) return html`<span class="bar punched" aria-hidden="true"><i style=${`width:${(left / uses) * 100}%`}></i></span>`;
  return html`<span class="punches" aria-hidden="true">${Array.from({ length: uses }, (_, i) => html`<i class=${i < left ? "" : "used"}></i>`)}</span>`;
}
/** A shop: its logo on its card colour when it has one, else its initial. */
export function ShopMark({ name, icon, bg, size = 44, radius = 12 }) {
  return icon
    ? html`<span class="avatar" style=${`width:${size}px;height:${size}px;border-radius:${radius}px;background:${bg ?? "#F4F4F2"};overflow:hidden`}>
        <img src=${icon} alt="" style="width:100%;height:100%;display:block;object-fit:cover" /></span>`
    : html`<span class="avatar" style=${`width:${size}px;height:${size}px;border-radius:${radius}px;background:var(--fill);color:var(--on-fill);font-size:${Math.round(size * 0.36)}px`}>${initial(name)}</span>`;
}

// ------------------------------------------------------------------ colours of a card
export const PALETTE = [
  { name: t("Encre"), bg: "#141418", fg: "#FFFFFF", label: "#B9B9C3" },
  { name: t("Rouge"), bg: "#E8402A", fg: "#141418", label: "#210906" },
  { name: t("Sapin"), bg: "#1E4D3B", fg: "#FFFFFF", label: "#CFE3DA" },
  { name: t("Nuit"), bg: "#1F2F5C", fg: "#FFFFFF", label: "#C8D0E6" },
  { name: t("Crème"), bg: "#F3E6D3", fg: "#141418", label: "#6B5B45" },
  { name: t("Prune"), bg: "#4A2545", fg: "#FFFFFF", label: "#E2C8DD" },
];
/** Six colours and a free one. onPick gets { bg, fg, label }. */
export function Swatches({ value, onPick }) {
  const custom = !PALETTE.some((c) => c.bg === value);
  return html`<div class="row" style="flex-wrap:wrap;gap:10px">
    ${PALETTE.map((c) => html`<button type="button" class="swatch" style=${`background:${c.bg}`} aria-label=${c.name} aria-pressed=${value === c.bg} onClick=${() => onPick(c)}></button>`)}
    <label class="swatch" style=${`position:relative;display:inline-block;overflow:hidden;background:${custom ? `${value};box-shadow:0 0 0 2px var(--paper),0 0 0 4px var(--ink)` : "conic-gradient(#E8402A,#F3C623,#1E9E6B,#1F6FD6,#8B3FD1,#E8402A)"}`}>
      <span class="sr">${t("Autre couleur")}</span>
      <input type="color" value=${value.toLowerCase()} style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%"
        onInput=${(e) => { const bg = e.target.value.toUpperCase(); onPick({ bg, ...contrastFor(bg) }); }} /></label>
  </div>`;
}
/** The colour of the stamp that brings the reward: red unless the shop picks another one. onPick gets the colour, or null for the usual red. */
const ACCENTS = [[null, t("Rouge")], ["#F2B33D", t("Or")], ["#E8833A", t("Orange")], ["#2FA36B", t("Vert")], ["#3F86E8", t("Bleu")], ["#E76A9B", t("Rose")]];
export function Accents({ value, bg, onPick }) {
  const custom = value && !ACCENTS.some(([hex]) => hex === value), usual = cardColors({ background_color: bg }).reward;
  return html`<div class="row" style="flex-wrap:wrap;gap:10px">
    ${ACCENTS.map(([hex, name]) => html`<button type="button" class="swatch" style=${`background:${hex ?? usual}`} aria-label=${name} aria-pressed=${(value ?? null) === hex} onClick=${() => onPick(hex)}></button>`)}
    <label class="swatch" style=${`position:relative;display:inline-block;overflow:hidden;background:${custom ? `${value};box-shadow:0 0 0 2px var(--paper),0 0 0 4px var(--ink)` : "conic-gradient(#E8402A,#F3C623,#1E9E6B,#1F6FD6,#8B3FD1,#E8402A)"}`}>
      <span class="sr">${t("Autre couleur")}</span>
      <input type="color" value=${(value ?? usual).toLowerCase()} style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%" onInput=${(e) => onPick(e.target.value.toUpperCase())} /></label>
  </div>`;
}
/** A card drawn at kumback.ch/demo, kept on this phone until its shop signs up and puts it online (two weeks at most). */
export const draft = {
  save(d) {
    const keep = (x) => { try { localStorage.setItem("kb_demo", JSON.stringify({ ...x, at: Date.now() })); return true; } catch { return false; } };   // private mode, or full
    keep(d) || keep({ ...d, photo: null });
  },
  read() {
    try {
      const d = JSON.parse(localStorage.getItem("kb_demo"));
      if (d?.name && Date.now() - d.at < 14 * 864e5) return d;
      if (d) draft.clear();
    } catch { /* private mode */ }
    return null;
  },
  clear() { try { localStorage.removeItem("kb_demo"); } catch { /* private mode */ } },
};

// ------------------------------------------------------------------ the loyalty card (same look as in Wallet)
/** One stamp: its disc, its ring and the colour of what is drawn in it. goal: where a reward is; behind: "photo", "pattern" or null.
 *  The Wallet pictures and the web pages both use it. */
export function stampInk(c, { on, goal, behind = null }) {
  if (on) return goal ? { fill: c.reward, ring: c.reward, ink: c.onReward } : { fill: c.fg, ring: c.fg, ink: c.bg };
  if (behind === "photo") return goal ? { fill: withAlpha(c.bg, 0.66), ring: c.reward, ink: c.reward } : { fill: withAlpha(c.bg, 0.45), ring: withAlpha(c.fg, 0.88), ink: withAlpha(c.fg, 0.88) };
  if (goal) return { fill: mix(c.bg, c.reward, 0.18), ring: c.reward, ink: c.reward };
  return { fill: behind ? c.bg : null, ring: c.empty, ink: c.empty };
}
const mix = (a, b, k) => "#" + [16, 8, 0].map((j) => Math.round(((parseInt(a.slice(1), 16) >> j) & 255) * (1 - k) + ((parseInt(b.slice(1), 16) >> j) & 255) * k).toString(16).padStart(2, "0")).join("");
/** The stamps of a dressed card (style.js): the picture that the Wallet shows, or the drawing itself while the card is being made. When a stamp
 *  has just been added, the card as it was lies under, and the new one comes over it. */
const dressed = (p) => Object.keys(p.style ?? {}).some((k) => k !== "hand");
const DRAWN = ["background_color", "foreground_color", "accent_color", "stamps_required", "mid_stamps", "mid_reward_text", "stamp_icon", "pattern", "photo_y", "season", "backdrop_url", "logo_url"];
function Strip({ program, count, popLast }) {
  const [lost, setLost] = useState(false);                     // the picture did not come (a till without a connection): it is drawn here
  const at = Math.min(count, program.stamps_required), from = lost ? null : program.season ? program.season_strip_url : program.strip_url, sharp = devicePixelRatio > 2 ? 3 : 2;
  const one = (i, look) => (from ? html`<img key=${i} class=${look} src=${`${from}/strip-${i}@${sharp}x.png`} style=${`background:${program.background_color}`} alt="" onError=${() => setLost(true)} />` : html`<${Drawn} key=${i} look=${look} program=${program} count=${i} scale=${program.scale ?? (program.small ? 1.5 : sharp)} />`);
  return html`<div class="strip" role="img" aria-label=${t("{a} tampons sur {b}", { a: count, b: program.stamps_required })}>${popLast && at ? one(at - 1, "") : null}${one(at, popLast && at ? "fresh" : "")}</div>`;
}
function Drawn({ program, count, look, scale }) {
  const ref = useRef();
  useEffect(() => {
    let on = true;
    import("./card-images.js").then((m) => m.paintOn(ref.current, program, count, scale, () => on)).catch(() => null);
    return () => { on = false; };
  }, [DRAWN.map((k) => program[k]).join("|"), JSON.stringify(program.style), program.art, count, scale]);
  return html`<canvas ref=${ref} class=${look} width="375" height="123"></canvas>`;
}
const PAD = 16, GAP = 10, EDGE = 14;          // the card's margin (.kcard), the space between stamps, above and below them (.behind)
export function Stamps({ program, count, popLast = false }) {
  return dressed(program) ? html`<${Strip} program=${program} count=${count} popLast=${popLast} />` : html`<${Discs} program=${program} count=${count} popLast=${popLast} />`;
}
function Discs({ program, count, popLast }) {
  const n = program.stamps_required, c = cardColors(program);
  const cols = n <= 6 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols), size = cols > 5 ? 32 : 36;      // as large, for the card, as in the Wallet strip
  const mid = program.mid_stamps && program.mid_reward_text ? program.mid_stamps - 1 : -1;   // the reward on the way
  // Behind the stamps: a photo or a pattern, edge to edge. A seasonal decoration takes the place of the pattern, and goes over the photo.
  const season = program.season || null, photo = program.backdrop_url || null, pattern = photo || season ? null : patternCss(program.pattern, c.fg);
  const behind = photo ? "photo" : pattern ? "pattern" : null;
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!season || !box.current) return undefined;
    const el = box.current, measure = () => setWidth(el.clientWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [season]);
  let deco = null;
  if (season && width) {
    const cw = (width - GAP * (cols - 1)) / cols, ox = photo ? PAD : 12, oy = photo ? EDGE : 9;      // ox, oy: the margin the decoration may use
    const holes = Array.from({ length: n }, (_, i) => ({ x: ox + (i % cols) * (cw + GAP) + cw / 2,
                                                         y: oy + Math.floor(i / cols) * (size + GAP) + size / 2, r: size / 2 }));
    const svg = seasonSvg(season, c, width + ox * 2, rows * size + (rows - 1) * GAP + oy * 2, holes, `web:${n}`, 0.8, !!photo);
    deco = `inset:${-oy}px ${-ox}px;background-image:url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }
  const own = program.stamp_icon === "logo" ? program.stamp_marks : null;                     // the shop's logo as a stamp: pictures made with the card
  const dots = [];
  for (let i = 0; i < n; i++) {
    const on = i < count, goal = i === n - 1 || i === mid, k = stampInk(c, { on, goal, behind });
    const pic = own?.[on ? (goal ? "won" : "on") : goal ? "goal" : "off"], mark = own ? null : stampMark(program.stamp_icon, { on, goal });
    dots.push(html`<i class=${popLast && i === count - 1 ? "pop" : ""} style=${`width:${size}px;height:${size}px${pic ? "" : `;color:${k.ink};background:${k.fill ?? "transparent"};box-shadow:inset 0 0 0 2px ${k.ring}`}`}
      dangerouslySetInnerHTML=${{ __html: pic ? `<img src="${pic}" alt="">` : mark ? markSvg(mark) : "" }}></i>`);
  }
  const grid = html`<div class=${deco ? "stamps season" : "stamps"} ref=${box} role="img" aria-label=${t("{a} tampons sur {b}", { a: count, b: n })}
    style=${`grid-template-columns:repeat(${cols},minmax(0,1fr))`}>${deco ? html`<span class="deco" aria-hidden="true" style=${deco}></span>` : null}${dots}</div>`;
  return behind ? html`<div class="behind" style=${photo ? `background-image:url("${photo}")` : pattern}>${grid}</div>` : grid;
}
/** holder: whose card it is, said under its title. */
/** words: { stamps, reward } in the language of the customer, on what is printed for them. */
export function Card({ program, merchantName, count = 0, popLast = false, logoUrl, holder = null, words = null }) {
  const c = cardColors(program);
  const logo = logoUrl ?? program.logo_url, title = logo && program.show_title === false ? "" : program.card_title;
  return html`<div class="kcard" style=${`background:${c.bg};color:${c.fg}`}>
    <div class="head">
      ${logo ? html`<img src=${logo} alt=${title ? "" : program.card_title ?? merchantName ?? ""} />` : html`<span class="avatar" style=${`width:32px;height:32px;font-size:12px;background:${c.fg};color:${c.bg}`}>${initial(merchantName ?? program.card_title)}</span>`}
      <span class="title">${title}${holder ? html`<span class="holder" style=${`color:${c.label}`}>${holder}</span>` : null}</span>
      <span class="count"><span class="lbl" style=${`color:${c.label}`}>${words?.stamps ?? t("Tampons")}</span><b class="num">${count}/${program.stamps_required}</b></span>
    </div>
    <${Stamps} program=${program} count=${count} popLast=${popLast} />
    <div class="foot"><span class="lbl" style=${`color:${c.label}`}>${words?.reward ?? t("Récompense")}</span>
      <b>${program.mid_stamps && program.mid_reward_text && count < program.mid_stamps ? program.mid_reward_text : program.reward_text}</b></div>
  </div>`;
}

/** The gifts of a reward that leaves the choice, at the till and on the customer's phone. note: a line under the one that is chosen. */
export function Gifts({ options, value, onPick, note = null, busy = false }) {
  return html`<div class="gifts" role="group" aria-label=${t("Cadeaux au choix")}>${options.map((o) => html`<button type="button" aria-pressed=${value === o} disabled=${busy} onClick=${() => onPick(o)}>
    <i aria-hidden="true">${value === o ? html`<${Icon} name="check" size=${14} sw=${3.4} />` : null}</i>
    <span>${o}${note && value === o ? html`<span class="small">${note}</span>` : null}</span></button>`)}</div>`;
}

// ------------------------------------------------------------------ small pieces
export function Spinner({ label = t("Chargement") }) {
  return html`<div class="center" role="status"><span class="spin"></span><span class="sr">${label}</span></div>`;
}
let toastTimer = 0;
export function toast(text, kind = "") {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.append(el); }
  el.className = `toast ${kind}`; el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 3800);
}
export function Sheet({ title, onClose, children, labelledBy }) {
  const ref = useRef();
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    (el.querySelector("[autofocus]") ?? el.querySelector("input,button,textarea,select,a"))?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "Tab") {
        const f = [...el.querySelectorAll("a[href],button:not([disabled]),input,textarea,select")].filter((x) => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; prev?.focus?.(); };
  }, []);
  return html`<div class="scrim" onClick=${(e) => e.target === e.currentTarget && onClose?.()}>
    <div class="sheet" role="dialog" aria-modal="true" aria-label=${labelledBy ? undefined : title} aria-labelledby=${labelledBy} ref=${ref}>
      <span class="grip" aria-hidden="true"></span>
      ${title && !labelledBy ? html`<div class="between"><h2>${title}</h2><button class="iconbtn g" onClick=${onClose} aria-label=${t("Fermer")}><${Icon} name="close" /></button></div>` : null}
      ${children}
    </div>
  </div>`;
}
/** Confirmation that names exactly what will happen. Resolves true or false. */
export function confirmBox({ title, text, yes, danger = false }) {
  return new Promise((resolve) => {
    const host = document.createElement("div");
    document.body.append(host);
    const done = (v) => { render(null, host); host.remove(); resolve(v); };
    render(html`<${Sheet} title=${title} onClose=${() => done(false)}>
      <p class="muted">${text}</p>
      <div class="stack" style="gap:8px">
        <button class=${`btn big block ${danger ? "danger" : "p"}`} onClick=${() => done(true)}>${yes}</button>
        <button class="btn big block g" onClick=${() => done(false)} autofocus>${t("Annuler")}</button>
      </div>
    <//>`, host);
  });
}
/** Loads a classic script once (QR libraries). */
const scripts = {};
export function loadScript(src) {
  scripts[src] ??= new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => { delete scripts[src]; ko(new Error(src)); };
    document.head.append(s);
  });
  return scripts[src];
}
/** QR code as an SVG string. */
export async function qrSvg(text, { size = 220, margin = 2, dark = "#141418" } = {}) {
  await loadScript(new URL("../vendor/qrcode.min.js", import.meta.url).href);
  const qr = window.qrcode(0, "M");
  qr.addData(text); qr.make();
  const n = qr.getModuleCount(), cell = size / (n + margin * 2);
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${(c + margin) * cell} ${(r + margin) * cell}h${cell}v${cell}h-${cell}z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="${dark}" shape-rendering="crispEdges"/></svg>`;
}
/** A link to hand on: the phone's own sharing sheet, or a copy. "text" goes with it. */
export function ShareLink({ url, label, text, title = "Kumback", children }) {
  const [copied, setCopied] = useState(false), box = useRef();
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { box.current?.select(); } };
  const share = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title, ...(text ? { text } : {}), url }); } catch { /* closed */ }
  };
  return html`<div class="stack" style="gap:10px"><label class="field">${label ?? t("Votre lien")}<input class="in" ref=${box} readonly value=${url} style="font-size:14px" onFocus=${(e) => e.target.select()} /></label>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn p" style="flex:1 1 120px;padding:0 14px" onClick=${share}><${Icon} name="share" size=${18} />${t("Envoyer")}</button>
      <button type="button" class="btn g" style="flex:1 1 100px;padding:0 14px" onClick=${copy} aria-live="polite"><${Icon} name=${copied ? "check" : "copy"} size=${18} />${copied ? t("Copié") : t("Copier")}</button>${children}</div></div>`;
}
/** A text ready to send: read it, change it, copy it. */
export function ReadyText({ title, text, rows = 5 }) {
  const [v, setV] = useState(text), [copied, setCopied] = useState(false), box = useRef();
  useEffect(() => setV(text), [text]);
  const copy = async () => { try { await navigator.clipboard.writeText(v); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { box.current?.select(); } };
  return html`<div class="stack" style="gap:8px"><label class="field">${title}<textarea class="in" ref=${box} rows=${rows} style="font-size:14px;line-height:20px" value=${v} onInput=${(e) => setV(e.target.value)}></textarea></label>
    <button type="button" class="btn sm g" style="align-self:flex-start" onClick=${copy} aria-live="polite"><${Icon} name=${copied ? "check" : "copy"} size=${18} />${copied ? t("Copié") : t("Copier")}</button></div>`;
}
/** A screen that few people open: its file is fetched when it is needed. */
export function Later({ load, failed, ...props }) {
  const [C, setC] = useState(null), [err, setErr] = useState(null);
  const get = () => { setErr(null); load().then((m) => setC(() => m.default), setErr); };
  useEffect(get, []);
  return err ? failed(err, get) : C ? html`<${C} ...${props} />` : html`<${Spinner} />`;
}
export const LOGO = (light = false, height = 18) => (light ? html`<img src="../assets/img/kumback-logo-blanc.svg" alt="Kumback" height=${height} style=${`display:block;height:${height}px;width:auto`} />`
  : html`<span class="logo" style=${`height:${height}px`}><img class="d" src="../assets/img/kumback-logo.svg" alt="Kumback" height=${height} /><img class="n" src="../assets/img/kumback-logo-blanc.svg" alt="Kumback" height=${height} /></span>`);
