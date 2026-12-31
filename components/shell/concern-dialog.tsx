"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SelectField } from "@/components/ui/select-field";
import { TextBox } from "@/components/ui/text-box";
import { toast } from "@/components/ui/toast";
import { concerns, personas } from "@/lib/data";
import { reportConcern } from "@/lib/story/actions";
import { translate } from "@/lib/text/translate";
import type { Language, PersonaId } from "@/lib/types";

const reader = personas.find((p) => p.id === "safeguarding");
/** The student is spoken to in a friendly way, everyone else formally. */
export const concernLabel = (person: PersonaId, lang: Language) => translate(lang, person === "student" ? "concern.button" : "concern.buttonFormal");

/** One short report. It goes to the safeguarding focal person and to nobody else. */
export function ConcernDialog({ person, place, lang, open, onClose }: {
  person: PersonaId;
  /** Where it happened, for the person who reads it. */
  place: string;
  lang: Language;
  open: boolean;
  onClose: () => void;
}) {
  const t = (key: string, values?: Record<string, string>) => translate(lang, key, values);
  const [kind, setKind] = useState(concerns.kinds[0]?.id ?? "");
  const [text, setText] = useState("");
  const send = () => {
    reportConcern({ by: person, place, kind, text: text.trim() });
    setText("");
    onClose();
    toast(t("concern.sent"));
  };
  return (
    <Dialog open={open} onClose={onClose} lang={lang} title={concernLabel(person, lang)} text={t("concern.who", { name: (lang === "bn" ? reader?.nameBn : reader?.name) ?? "" })}>
      <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); if (text.trim()) send(); }}>
        <SelectField label={t("concern.kind")} value={kind} onChange={setKind}>
          {concerns.kinds.map((k) => <option key={k.id} value={k.id}>{k[lang]}</option>)}
        </SelectField>
        <TextBox label={t("concern.text")} value={text} onChange={setText} />
        <div className="flex flex-wrap gap-2">
          <Button look="solid" type="submit" disabled={!text.trim()} className="disabled:opacity-40">{t("concern.send")}</Button>
          <Button onClick={onClose}>{t("concern.cancel")}</Button>
        </div>
      </form>
    </Dialog>
  );
}
