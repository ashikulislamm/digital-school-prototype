import { useId } from "react";
import { TextBox } from "@/components/ui/text-box";
import { TextField } from "@/components/ui/text-field";
import { translate } from "@/lib/text/translate";
import type { Language, Question } from "@/lib/types";
import { MathText } from "./math-text";

/** The place for one answer: a choice, true or false, a number, a short answer or a written one. */
export function AnswerInput({ question, value, onChange, lang }: { question: Question; value: string; onChange: (answer: string) => void; lang: Language }) {
  const name = useId();
  const label = translate(lang, "exam.answer");
  if (question.type === "written") return <TextBox label={label} value={value} onChange={onChange} />;
  if (question.type === "number" || question.type === "text") {
    const help = lang === "bn" ? (question.hintBn ?? question.hint) : question.hint;
    return <TextField label={label} help={help} value={value} onChange={onChange} numeric={question.type === "number"} />;
  }
  const options =
    question.type === "truefalse"
      ? [["True", translate(lang, "exam.true")], ["False", translate(lang, "exam.false")]]
      : (question.options ?? []).map((option) => [option, option]);
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className="flex flex-col gap-2">
        {options.map(([option = "", text = ""]) => (
          <label key={option} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-control border border-line-strong bg-paper px-4 py-2 has-checked:border-board has-checked:bg-board-tint has-checked:font-medium has-checked:inset-ring has-checked:inset-ring-board">
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} className="size-5 shrink-0 accent-board" />
            <span className="text-lg"><MathText text={text} lang={lang} /></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
