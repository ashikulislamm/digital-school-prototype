import type { IsoDate, Language } from "@/lib/types";

/** Dates and times as people read them. Dates are plain text, so no time zone can change them. */

const WEEKDAYS: Record<Language, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  bn: ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"],
};
const MONTHS: Record<Language, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  bn: ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"],
};
const SHORT_MONTHS_BN = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
const SHORT_WEEKDAYS_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const SCHOOL_YEAR = "2027";

/** Changes 0-9 to Bangla digits when the language is Bangla. */
export function digits(text: string | number, lang: Language): string {
  const plain = String(text);
  return lang === "bn" ? plain.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯".charAt(Number(d))) : plain;
}

/** Changes Bangla digits to 0-9, for an answer typed in Bangla. */
export const latinDigits = (text: string): string => text.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

const parts = (date: IsoDate) => {
  const [year = "", month = "", day = ""] = date.split("-");
  return { year, month: Number(month) - 1, day: Number(day) };
};

/** "Thursday" */
export const weekdayName = (date: IsoDate, lang: Language = "en") =>
  WEEKDAYS[lang][weekdayOf(date)] ?? "";

/** "22 April". The year is added only when it is not 2027. */
export function formatDay(date: IsoDate, lang: Language = "en"): string {
  const { year, month, day } = parts(date);
  const text = `${day} ${MONTHS[lang][month]}`;
  return digits(year === SCHOOL_YEAR ? text : `${text} ${year}`, lang);
}

/** "Thursday 22 April" */
export const formatDate = (date: IsoDate, lang: Language = "en") => `${weekdayName(date, lang)} ${formatDay(date, lang)}`;

/** "April 2027" */
export function formatMonth(date: IsoDate, lang: Language = "en"): string {
  const { year, month } = parts(date);
  return digits(`${MONTHS[lang][month]} ${year}`, lang);
}

/** "Sun", for the top of a month. `weekday` starts at 0 for Sunday. */
export const shortWeekday = (weekday: number, lang: Language = "en") =>
  (lang === "bn" ? SHORT_WEEKDAYS_BN[weekday] : WEEKDAYS.en[weekday]?.slice(0, 3)) ?? "";
/** 0 for Sunday. */
export const weekdayOf = (date: IsoDate) => new Date(`${date}T00:00:00Z`).getUTCDay();

export function addDays(date: IsoDate, days: number): IsoDate {
  const at = new Date(`${date}T00:00:00Z`);
  at.setUTCDate(at.getUTCDate() + days);
  return at.toISOString().slice(0, 10);
}
/** The same day in another month, or that month's last day. */
export function addMonths(date: IsoDate, months: number): IsoDate {
  const at = new Date(`${date}T00:00:00Z`);
  const last = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + months + 1, 0));
  last.setUTCDate(Math.min(at.getUTCDate(), last.getUTCDate()));
  return last.toISOString().slice(0, 10);
}

/** "Apr", for narrow places. `month` starts at 0. */
export const shortMonth = (month: number, lang: Language = "en") =>
  (lang === "bn" ? SHORT_MONTHS_BN[month] : MONTHS.en[month]?.slice(0, 3)) ?? "";
