import type { ReactNode } from "react";

/** One message as the guardian sees it. An SMS is grey, a message in the app has a line around it. */
export const Bubble = ({ sms = false, children }: { sms?: boolean; children: ReactNode }) => (
  <div className={`rounded-sheet rounded-tl-cell px-4 py-3 ${sms ? "bg-board-tint" : "border border-line-strong"}`}>{children}</div>
);
