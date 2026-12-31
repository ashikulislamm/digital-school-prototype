import { closure, notifications, personas } from "@/lib/data";
import { formatDate } from "@/lib/text/dates";
import { lessonTitle } from "@/lib/text/titles";
import { hasText, translate } from "@/lib/text/translate";
import type { IsoDateTime, Language, News, NewsValue, NotificationItem, PersonaId } from "@/lib/types";
import { lessonOf } from "./lessons";
import { className, dateAndTime, subjectName } from "./rows";
import { currentScene } from "./selectors";
import { sceneById, type StoryState } from "./store";

/** Messages for one person: those in data/notifications.json, and those that follow from what was done on screen. */

export interface InboxItem {
  id: string;
  at: IsoDateTime;
  title: string;
  body: string | null;
  href: string;
  sms: boolean;
  isNew: boolean;
}

const movedByPlanA = (s: StoryState) => s.catchupStatus === "approved" && s.catchupChoice === "A";
/** The checks behind `showWhen` in data/notifications.json, word for word. */
const showWhen: Record<string, (s: StoryState) => boolean> = {
  "mathsClass is live or done": (s) => s.mathsClass !== "planned",
  absenceReported: (s) => s.absenceReported,
  "catchupStatus is waitingApproval": (s) => s.catchupStatus === "waitingApproval",
  "catchupStatus is approved and catchupChoice is A": movedByPlanA,
  "paperStatus is waitingApproval": (s) => s.paperStatus === "waitingApproval",
  "marksStatus is waitingApproval": (s) => s.marksStatus === "waitingApproval",
  "marksStatus is published": (s) => s.marksStatus === "published",
  "closureStatus is published": (s) => s.closureStatus === "published",
};
/** Messages so far in the story, oldest first. */
export function messagesFor(s: StoryState, person: PersonaId): NotificationItem[] {
  const { number } = currentScene(s);
  return notifications.filter((n) => {
    if (n.persona !== person || sceneById(n.scene).number > number) return false;
    if (n.showWhen === null) return true;
    const check = showWhen[n.showWhen];
    if (!check) throw new Error(`No check for "${n.showWhen}" in lib/story/messages.ts`);
    return check(s);
  });
}

function textOf(message: NotificationItem, lang: Language) {
  const sms = message.channel === "sms";
  // The closure SMS has its own text in data/closure.json.
  if (message.scene === "closure" && sms) return { title: closure.sms[lang], body: null };
  const title = lang === "bn" ? (message.titleBn ?? message.title) : message.title;
  const body = lang === "bn" ? (message.bodyBn ?? message.body) : message.body;
  return { title, body: sms ? null : body };
}
function valueText(value: NewsValue, lang: Language): string {
  if (typeof value === "string") return value;
  if ("lesson" in value) {
    const lesson = lessonOf(value.lesson);
    return lesson ? lessonTitle(lesson, lang).text : "";
  }
  if ("slot" in value) return dateAndTime(value.slot.date, value.slot.period, lang);
  if ("dates" in value) return value.dates.map((d) => formatDate(d, lang)).join(", ");
  if ("subject" in value) return subjectName(value.subject, lang);
  if ("className" in value) return className(value.className, lang);
  const person = personas.find((p) => p.id === value.person);
  return (lang === "bn" ? person?.nameBn : person?.name) ?? "";
}
const newsText = (news: News, part: "title" | "body", person: PersonaId, lang: Language) => {
  const own = `news.${news.key}.${part}.${person}`;
  const values = Object.fromEntries(Object.entries(news.values).map(([name, value]) => [name, valueText(value, lang)]));
  return translate(lang, hasText(own) ? own : `news.${news.key}.${part}`, values);
};

/** Newest first. */
export function inbox(s: StoryState, person: PersonaId, lang: Language = "en"): InboxItem[] {
  const isNew = (id: string) => !s.readNotifications.includes(id);
  const fixed = messagesFor(s, person).map((m): InboxItem => ({
    id: m.id, at: sceneById(m.scene).now, ...textOf(m, lang), href: m.link, sms: m.channel === "sms", isNew: isNew(m.id),
  }));
  const made = s.news.flatMap((n): InboxItem[] => {
    const href = n.links[person];
    const id = `${n.id}-${person}`;
    return href ? [{ id, at: n.at, title: newsText(n, "title", person, lang), body: newsText(n, "body", person, lang), href, sms: false, isNew: isNew(id) }] : [];
  });
  return [...fixed, ...made].reverse();
}
export const unreadCount = (s: StoryState, person: PersonaId) => inbox(s, person).filter((m) => m.isNew).length;
