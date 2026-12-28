// Dates and lists in the languages of the card. Many browsers do not know Albanian: its words are here.
import { LOCALES } from "./i18n.js";

const MONTHS = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"];
const DAYS = { Mon: "e hënë", Tue: "e martë", Wed: "e mërkurë", Thu: "e enjte", Fri: "e premte", Sat: "e shtunë", Sun: "e diel" };
/** Like Date.toLocaleString, with the same options: { day, month, year, weekday, hour, minute, second, timeZone }. */
export function dateIn(l, d, options) {
  const at = new Date(d);
  if (l !== "sq") return at.toLocaleString(LOCALES[l] ?? "fr-CH", options);
  const o = { ...options, ...(options.month ? { month: "numeric" } : {}), ...(options.weekday ? { weekday: "short" } : {}), ...(options.hour ? { hourCycle: "h23" } : {}) };
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", o).formatToParts(at).map((x) => [x.type, x.value]));
  const day = [p.day && Number(p.day), options.month && MONTHS[(p.month ? Number(p.month) : at.getUTCMonth() + 1) - 1], p.year].filter(Boolean).join(" ");
  return [p.weekday && DAYS[p.weekday], day, [p.hour, p.minute, p.second].filter(Boolean).join(":")].filter(Boolean).join(", ");
}
/** 1 = Monday. */
export const weekdayIn = (l, n, style = "long") => dateIn(l, Date.UTC(2024, 0, n), { weekday: style, timeZone: "UTC" });
/** "a, b ou c" (or: "disjunction"), "a, b et c" ("conjunction"). */
export function listIn(l, xs, type) {
  if (l !== "sq") { try { return new Intl.ListFormat(LOCALES[l] ?? "fr-CH", { type }).format(xs); } catch { return xs.join(", "); } }
  return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${type === "disjunction" ? "ose" : "dhe"} ${xs.at(-1)}`;
}
