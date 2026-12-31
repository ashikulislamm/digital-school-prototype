import { Fragment } from "react";
import { digits } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

/** Draws every "2/5" in a text as a stacked fraction. Screen readers get "2 over 5". */
export function MathText({ text, lang = "en" }: { text: string; lang?: Language }) {
  return text.split(/(\d+\/\d+)/).map((part, index) => {
    const [top, bottom] = part.split("/");
    if (index % 2 === 0 || !top || !bottom) return <Fragment key={index}>{digits(part, lang)}</Fragment>;
    return (
      <span key={index} className="inline-block align-middle">
        <span aria-hidden className="mx-0.5 inline-flex flex-col text-center leading-tight">
          <span className="border-b-2 border-current px-1">{digits(top, lang)}</span>
          <span className="px-1">{digits(bottom, lang)}</span>
        </span>
        <span className="sr-only">{translate(lang, "math.fraction", { top: digits(top, lang), bottom: digits(bottom, lang) })}</span>
      </span>
    );
  });
}
