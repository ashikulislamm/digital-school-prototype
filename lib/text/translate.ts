import { stringsFile } from "@/lib/data/strings";
import type { Language } from "@/lib/types";

export const hasText = (key: string) => key in stringsFile.strings;

/** Interface text in English or Bangla, from data/strings.json. */
export function translate(lang: Language, key: string, values: Record<string, string> = {}): string {
  const entry = stringsFile.strings[key];
  if (!entry) throw new Error(`Missing text "${key}" in data/strings.json`);
  return entry[lang].replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? `{${name}}`);
}

/** The text before and after one value, for when that value needs its own element. */
export function aroundValue(lang: Language, key: string, name: string): [string, string] {
  const [before = "", after = ""] = translate(lang, key, { [name]: "\n" }).split("\n");
  return [before, after];
}

/** Joins short sentences with the full stop of the language. */
export const sentences = (parts: string[], lang: Language) => parts.join(lang === "bn" ? "। " : ". ");
