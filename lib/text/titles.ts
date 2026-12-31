import type { Language, Lesson } from "@/lib/types";
import { digits } from "./dates";
import { hasText, translate } from "./translate";

/** A text with the language it is really in, for the `lang` attribute. */
export interface TextIn {
  text: string;
  lang: Language;
}

/** The Bangla text when there is one. Otherwise the English text, marked as English. */
export const textIn = (en: string, bn: string | undefined, lang: Language): TextIn =>
  lang === "bn" && bn ? { text: bn, lang } : { text: en, lang: "en" };

/** Only the topics seen in the eight scenes and in the earlier tests have a Bangla name. The others stay in English. */
export function unitTitle(unitName: string, lang: Language): TextIn {
  const key = `unit.${unitName}`;
  return lang === "bn" && hasText(key) ? { text: translate(lang, key), lang } : { text: unitName, lang: "en" };
}

export function lessonTitle(lesson: Lesson, lang: Language): TextIn {
  const english: TextIn = { text: lesson.title, lang: "en" };
  if (lang === "en") return english;
  const named = `lesson.${lesson.title}`;
  if (hasText(named)) return { text: translate(lang, named), lang };
  const unit = unitTitle(lesson.unitName, lang);
  if (unit.lang === "en") return english;
  if (lesson.kind === "revision") return { text: translate(lang, "title.revision", { unit: unit.text }), lang };
  if (lesson.kind === "test") return { text: translate(lang, "title.test", { unit: unit.text }), lang };
  const number = /: lesson (\d+)$/.exec(lesson.title)?.[1];
  return number ? { text: translate(lang, "title.numbered", { unit: unit.text, number: digits(number, lang) }), lang } : english;
}
