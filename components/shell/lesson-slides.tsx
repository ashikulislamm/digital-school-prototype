import type { ReactNode } from "react";
import { FractionSlideView, PlainSlide, TextSlide } from "@/components/school/lesson-slide";
import { lessonContent } from "@/lib/data";
import { subjectName } from "@/lib/story/rows";
import { lessonTitle } from "@/lib/text/titles";
import type { Language, Lesson } from "@/lib/types";

/** The drawn slides of a topic. Other lessons start with their title and follow the textbook. */
export function lessonSlides(lesson: Lesson | undefined, subjectId: string, lang: Language): ReactNode[] {
  const drawn = lessonContent.topicSlides.find((x) => x.unitName === lesson?.unitName)?.slides;
  if (drawn) return drawn.map((slide) => <FractionSlideView key={slide.title.en} slide={slide} lang={lang} />);
  const subject = subjectName(subjectId, lang);
  const title = lesson ? lessonTitle(lesson, lang) : { text: subject, lang };
  return [
    <PlainSlide key="title" title={title.text} titleLang={title.lang} subject={subject} />,
    ...lessonContent.otherSlides.map((slide) => <TextSlide key={slide.title.en} title={slide.title[lang]} text={slide.text[lang]} />),
  ];
}
