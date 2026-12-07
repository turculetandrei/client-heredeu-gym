import { getContent } from "./data";
import type { Dict } from "./i18n";

const HOURS = getContent("ro").hours;

/** Current day-of-week and minutes in Oradea, independent of the visitor's timezone. */
function nowInOradea(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Bucharest",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const minutes = (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10);
  return { dow, minutes };
}

export const oradeaWeekday = () => nowInOradea().dow;

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const rowFor = (dow: number) => HOURS.find((h) => h.dow.includes(dow))!;

export type OpenState = { open: boolean; label: string; detail: string; dow: number };

export function getOpenState(o: Dict["open"], date = new Date()): OpenState {
  const { dow, minutes } = nowInOradea(date);
  const today = rowFor(dow);
  const start = toMin(today.open);
  const end = toMin(today.close);
  if (minutes >= start && minutes < end) {
    const left = end - minutes;
    return { open: true, label: o.now, detail: left <= 60 ? o.closingIn(left) : o.until(today.close), dow };
  }
  if (minutes < start) return { open: false, label: o.closed, detail: o.today(today.open), dow };
  return { open: false, label: o.closed, detail: o.tomorrow(rowFor((dow + 1) % 7).open), dow };
}
