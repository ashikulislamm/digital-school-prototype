import { useStory } from "@/lib/story/store";
import { translate } from "./translate";

/** Text in the language the viewer chose. Only student and guardian screens change language. */
export function useText() {
  const lang = useStory((s) => s.language);
  return { lang, t: (key: string, values?: Record<string, string>) => translate(lang, key, values) };
}
