import { digits } from "@/lib/text/dates";
import type { IsoDate, IsoDateTime, Language } from "@/lib/types";

/** The demo clock is text such as "2027-04-12T09:40". It is the only clock in the app. */
export const dateOf = (now: IsoDateTime): IsoDate => now.slice(0, 10);
export const timeOf = (now: IsoDateTime): string => now.slice(11, 16);
export const atTime = (now: IsoDateTime, time: string): IsoDateTime => `${dateOf(now)}T${time}`;
export const formatTime = (now: IsoDateTime, lang: Language = "en"): string => digits(timeOf(now), lang);

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
/** Minutes from the demo clock to a time on the same day. */
export const minutesUntil = (now: IsoDateTime, time: string): number => minutes(time) - minutes(timeOf(now));
