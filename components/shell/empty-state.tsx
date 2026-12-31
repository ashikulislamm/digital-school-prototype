"use client";

import type { ReactNode } from "react";
import { useText } from "@/lib/text";
import { translate } from "@/lib/text/translate";

/** Nothing is here yet. Says what will show, and when. */
export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="text-lg">{title}</h2>
      {typeof children === "string" ? <p>{children}</p> : children}
    </div>
  );
}
/** For the student and guardian, in the language they chose. */
export function PlanNotReady() {
  const { t } = useText();
  return <EmptyState title={t("notReady.title")}>{t("notReady.body")}</EmptyState>;
}
/** For the teacher and the office, who work in English. */
export const DeskPlanNotReady = () => (
  <EmptyState title={translate("en", "notReady.title")}>{translate("en", "notReady.body")}</EmptyState>
);
