import { expect, test } from "@playwright/test";
import * as act from "@/lib/story/actions";
import { cellName, needsAttention, progressReason, progressSummary } from "@/lib/story/office";
import { useStory } from "@/lib/story/store";
import { absenceRows, catchupReady, schoolWeek, teacherChanges, teacherDay, teacherRows, teacherWeekCells } from "@/lib/story/teacher";

const now = () => useStory.getState();
const cell = (day: string, period: number) =>
  teacherWeekCells(now(), schoolWeek(day)).find((c) => c.day === day && c.period === period);

test("Farhana's day follows the timetable, and stays empty until the plan is published", () => {
  act.openScene("plan");
  expect(teacherDay(now())).toEqual([]);
  act.openScene("day");
  expect(teacherDay(now()).map((r) => [r.start, r.classId])).toContainEqual(["09:45", "c5"]);
  expect(teacherDay(now(), "2027-04-16")).toEqual([]);
});

test("while Farhana is away, four periods have a substitute and two are not held", () => {
  act.openScene("absent");
  act.reportAbsence();
  expect(absenceRows(now()).filter((p) => p.result === "missed").map((p) => p.classId)).toEqual(["c5", "c5"]);
  const rows = ["2027-04-15", "2027-04-18"].flatMap((date) => teacherRows(now(), date));
  expect(rows).toHaveLength(6);
  expect(rows.filter((r) => r.note?.endsWith("takes this class."))).toHaveLength(4);
  expect(rows.filter((r) => r.state === "notHeld")).toHaveLength(2);
  expect(catchupReady(now())).toBe(false);
  act.openScene("catchup");
  expect(catchupReady(now())).toBe(true);
});

test("the week shows what each catch-up plan changes", () => {
  act.openScene("catchup");
  act.chooseCatchup("A");
  expect(teacherChanges(now())).toEqual([]);
  act.approveCatchup();
  expect(cell("2027-04-19", 2)).toMatchObject({ was: "Fractions: revision", lines: [{ detail: "Mixed numbers" }] });
  expect(teacherChanges(now()).map((c) => [c.classId, c.rows.length])).toEqual([["c5", 23]]);

  act.openScene("catchup");
  act.chooseCatchup("B");
  act.approveCatchup();
  expect(cell("2027-04-19", 5)).toMatchObject({ was: "Free", lines: [{ title: "Class 5", detail: "Fraction word problems" }] });
});

test("progress is explained in one sentence, for one or more periods", () => {
  act.openScene("absent");
  act.reportAbsence();
  expect(progressSummary(now())).toBe("Class 7 Science is behind. Three classes need attention.");
  const maths = needsAttention(now()).find((c) => cellName(c) === "Class 5 Mathematics");
  expect(maths && progressReason(maths)).toBe("It has 3 reserve periods before the half-yearly exam, and 2 of them are needed to catch up.");
  const base = { classId: "c1", subjectId: "bangla" };
  expect(progressReason({ ...base, status: "on-time", slack: 1, reserveLeft: 1 })).toBe("Its 1 reserve period before the half-yearly exam is still free.");
  expect(progressReason({ ...base, status: "behind", slack: -1, reserveLeft: 0 })).toBe("It needs 1 more period than there is before the half-yearly exam. No reserve period is left.");
});
