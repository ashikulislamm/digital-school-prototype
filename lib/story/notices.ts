import { calendar, closure } from "@/lib/data";
import { formatDate } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";
import { dateOf } from "./clock";
import { dateAndTime, subjectName } from "./rows";
import { movedTest, tuliDay, type StoryChange } from "./selectors";
import type { StoryState } from "./store";

export interface StoryNotice {
  id: string;
  tone: "info" | "closed";
  /** The change it tells about. */
  change: StoryChange;
  title: string;
  body: string;
  /** A date to open in the calendar. */
  date?: string;
  /** The result is ready. */
  result?: boolean;
}

/** What changed and still matters today, for the student and the guardian. */
export function noticesFor(s: StoryState, lang: Language, person: "student" | "guardian"): StoryNotice[] {
  const t = (key: string, values?: Record<string, string>) => translate(lang, key, values);
  const today = dateOf(s.now);
  const notices: StoryNotice[] = [];
  const lastClosed = closure.notice.dates.at(-1) ?? "";
  if (s.closureStatus === "published" && lastClosed >= today) {
    const restart = calendar.days.find((d) => d.date > lastClosed && d.type === "school")?.date ?? "";
    notices.push({
      id: "closed", change: "closure", tone: "closed", date: closure.notice.dates[0],
      title: t("notice.closed"), body: t("notice.closedBody", { date: formatDate(restart, lang) }),
    });
  }
  for (const row of tuliDay(s).filter((r) => r.notHeld)) {
    notices.push({
      id: row.lesson.id, change: "absence", tone: "closed",
      title: t("notice.notHeld", { subject: subjectName(row.lesson.subjectId, lang) }), body: t("notice.notHeldBody"),
    });
  }
  const test = movedTest(s);
  if (test) {
    notices.push({
      id: "test", change: "catchup", tone: "info", date: test.date,
      title: t("notice.testMoved"), body: t("notice.testMovedBody", { date: dateAndTime(test.date, test.period, lang) }),
    });
  }
  if (s.sceneId === "results" && s.marksStatus === "published") {
    const key = person === "student" ? "notice.resultStudent" : "notice.resultGuardian";
    notices.push({ id: "result", change: "results", tone: "info", result: true, title: t(key), body: t(`${key}Body`) });
  }
  return notices;
}
