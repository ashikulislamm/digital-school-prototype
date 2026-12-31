import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

/** In the header of every screen, so nobody takes the prototype for the real system. */
export function PrototypeBadge({ lang = "en" }: { lang?: Language }) {
  return (
    <span lang={lang} className="rounded-cell border border-line-strong px-2 text-sm font-medium text-ink-2">
      {translate(lang, "common.prototype")}
    </span>
  );
}
