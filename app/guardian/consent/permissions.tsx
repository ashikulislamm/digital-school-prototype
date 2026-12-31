"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setConsent } from "@/lib/story/actions";
import { useStory, type StoryState } from "@/lib/story/store";
import { useText } from "@/lib/text";

type Kind = keyof StoryState["consent"];

export function Permissions() {
  const { t } = useText();
  return (
    <div className="flex flex-col gap-8">
      <p>{t("consent.intro")}</p>
      <div className="flex flex-col gap-8 tablet:grid tablet:grid-cols-2 laptop:gap-12">
        <Permission kind="account" />
        <Permission kind="recording" />
      </div>
    </div>
  );
}

function Permission({ kind }: { kind: Kind }) {
  const given = useStory((s) => s.consent[kind]);
  const { t } = useText();
  const choices = [[true, "guardian.consentGive"], [false, "consent.refuse"]] as const;
  return (
    <section aria-labelledby={kind} className="border-t pt-6">
      <h2 id={kind} className="text-lg">{t(`consent.${kind}`)}</h2>
      <p className="mt-1 mb-4">{t(`consent.${kind}Body`)}</p>
      <div className="flex flex-col gap-2">
        {choices.map(([value, label]) => (
          <Button key={label} aria-pressed={given === value} onClick={() => setConsent(kind, value)} className="aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">
            {given === value && <Check aria-hidden size={20} />}
            {t(label)}
          </Button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-7">
        {given !== null && t(given ? "consent.given" : "consent.refused")}
        {given === false && kind === "recording" && ` ${t("consent.recordingRefused")}`}
      </p>
    </section>
  );
}
