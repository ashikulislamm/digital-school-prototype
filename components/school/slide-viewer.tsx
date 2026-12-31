"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { digits } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

/** The slides of a class, with previous and next. Student and teacher each move through their own. */
export function SlideViewer({ slides, tile, lang, dark = false }: { slides: ReactNode[]; tile: ReactNode; lang: Language; dark?: boolean }) {
  const [at, setAt] = useState(0);
  const slide = slides[at];
  if (!slide) return null;
  const look = dark ? "outlineOnDark" : "outline";
  const arrow = dark ? "w-14 border-transparent px-0" : "w-14 px-0";
  return (
    <div>
      <div className={`relative rounded-cell ${dark ? "" : "border"}`}>
        {slide}
        {tile}
      </div>
      <div className={`flex items-center justify-between ${dark ? "mt-1" : "mt-3"}`}>
        <Button look={look} className={arrow} aria-label={translate(lang, "slide.back")} disabled={at === 0} onClick={() => setAt(at - 1)}>
          <ChevronLeft aria-hidden className={at === 0 ? "opacity-40" : ""} />
        </Button>
        <span role="status">{translate(lang, "slide.count", { number: digits(at + 1, lang), total: digits(slides.length, lang) })}</span>
        <Button look={look} className={arrow} aria-label={translate(lang, "slide.next")} disabled={at === slides.length - 1} onClick={() => setAt(at + 1)}>
          <ChevronRight aria-hidden className={at === slides.length - 1 ? "opacity-40" : ""} />
        </Button>
      </div>
    </div>
  );
}
