import type { FractionSlide, Language } from "@/lib/types";
import { MathText } from "./math-text";

const frame = "flex min-h-72 flex-col justify-center gap-5 rounded-cell bg-paper px-4 pt-6 pb-20 text-ink tablet:min-h-96 laptop:min-h-112 laptop:gap-7 laptop:px-10";
/** The first fraction is dark, the second is grey, the rest is empty. */
const shades = ["bg-board", "bg-line-strong"];

/** A bar in equal parts, the sum and one sentence. */
export function FractionSlideView({ slide, lang }: { slide: FractionSlide; lang: Language }) {
  const parts = slide.shaded.flatMap((count, index) => Array<string>(count).fill(shades[index] ?? ""));
  return (
    <div className={frame}>
      <h3 className="text-lg laptop:text-2xl">{slide.title[lang]}</h3>
      <div aria-hidden className="flex h-14 gap-1 laptop:h-24">
        {Array.from({ length: slide.parts }, (_, i) => (
          <span key={i} className={`flex-1 border-2 border-board ${parts[i] ?? ""}`} />
        ))}
      </div>
      <p className="font-display text-xl font-semibold laptop:text-3xl"><MathText text={slide.sum} lang={lang} /></p>
      <p className="laptop:text-lg">{slide.text[lang]}</p>
    </div>
  );
}

/** For lessons without drawn slides: the title and the subject. */
export function PlainSlide({ title, titleLang, subject }: { title: string; titleLang: Language; subject: string }) {
  return (
    <div className={frame}>
      <p className="text-ink-2">{subject}</p>
      <h3 lang={titleLang} className="text-xl laptop:text-3xl">{title}</h3>
    </div>
  );
}

/** A step of a lesson that has no drawing: a title and one sentence. */
export function TextSlide({ title, text }: { title: string; text: string }) {
  return (
    <div className={frame}>
      <h3 className="text-lg laptop:text-2xl">{title}</h3>
      <p className="text-lg laptop:text-xl">{text}</p>
    </div>
  );
}

/** The teacher in a corner of the slide. Initials only, never a picture. */
export function TeacherTile({ initials, label }: { initials: string; label: string }) {
  return (
    <span role="img" aria-label={label} className="absolute right-2 bottom-2 grid h-14 w-18 place-items-center rounded-cell bg-board-deep font-display text-lg font-semibold text-on-dark">
      <span lang="en">{initials}</span>
    </span>
  );
}
