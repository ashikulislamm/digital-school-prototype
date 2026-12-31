import { expect, test } from "@playwright/test";
import { calendar, class5, classes, sources, teachers, timetable } from "@/lib/data";
import * as act from "@/lib/story/actions";
import { acceptedText, dayCounts, holidays, leftToCheck, newFiles, periodsOf, planSubjects, teacherRoutineCells } from "@/lib/story/plan";
import { classRoutineCells } from "@/lib/story/rows";
import { routineForClass } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";

const now = () => useStory.getState();

test("the count of days matches the calendar file, also after the closure", () => {
  act.openScene("plan");
  const { summary } = calendar;
  expect(dayCounts(now())).toEqual({
    all: summary.calendarDays, weekend: summary.weeklyOff, holiday: summary.holidaysOnSchoolDays, exam: summary.examDays,
    closing: summary.closingDays, closed: 0, school: summary.teachingDays,
  });
  expect(holidays.reduce((sum, h) => sum + h.count, 0)).toBe(54);
  expect(holidays.find((h) => h.label === "Ramadan and Eid-ul-Fitr")).toMatchObject({ from: "2027-02-24", to: "2027-03-11", count: 12, mayChange: true });
  act.openScene("closure");
  act.publishClosure();
  expect(dayCounts(now())).toMatchObject({ closed: 2, school: 172 });
});

test("the scanned pages agree with the Class 5 plan", () => {
  const maths = class5.lessons.filter((l) => l.subjectId === "maths" && l.kind !== "reserve");
  expect(maths).toHaveLength(sources.extraction.lessonsFound);
  const scan = sources.extraction.flagged.find((f) => f.id === "x3")?.scan;
  const plain = (text = "") => text.replace(/[[\]]/g, "");
  for (const line of scan?.lines ?? []) {
    expect(maths.filter((l) => l.unitName === line.text), line.text).toHaveLength(Number(plain(line.periods)));
  }
  expect(scan?.lines.reduce((sum, l) => sum + Number(plain(l.periods)), 0)).toBe(Number(scan?.total));
  for (const { scan: page } of sources.extraction.flagged) {
    expect(page.lines.filter((l) => `${l.text}${l.periods}`.includes("["))).toHaveLength(1);
  }
});

test("unclear lines can be accepted, edited and opened again", () => {
  act.openScene("plan");
  expect(newFiles).toBe(7);
  expect(leftToCheck(now())).toHaveLength(3);
  act.acceptExtraction("x1", "My text");
  expect([leftToCheck(now()).length, acceptedText(now(), "x1")]).toEqual([2, "My text"]);
  act.reopenExtraction("x1");
  expect([leftToCheck(now()).length, acceptedText(now(), "x1")]).toEqual([3, undefined]);
  act.openScene("day");
  expect([leftToCheck(now()).length, acceptedText(now(), "x3")]).toEqual([0, "Area: 13 periods"]);
});

test("the plan of Class 5 holds every planned lesson and follows the live version", () => {
  act.openScene("plan");
  const rows = planSubjects(now());
  expect(rows).toHaveLength(10);
  expect(rows.flatMap((r) => r.topics).reduce((sum, t) => sum + t.periods, 0)).toBe(942);
  const fractions = () => planSubjects(now()).find((r) => r.id === "maths")?.topics.find((t) => t.name === "Fractions");
  expect(fractions()).toMatchObject({ periods: 12, from: "2027-04-04", test: "2027-04-20" });
  act.openScene("exam");
  expect(fractions()).toMatchObject({ periods: 12, test: "2027-04-22" });
  // Topics of one subject never overlap, so their bars do not cover each other.
  for (const { id, topics } of rows) {
    topics.slice(1).forEach((topic, i) => expect((topics[i]?.to ?? "") < topic.from, `${id} ${topic.name}`).toBe(true));
  }
});

test("the routine shows every period once by class, and every teacher's own periods", () => {
  let all = 0;
  for (const { id } of classes) {
    const cells = classRoutineCells(routineForClass(id));
    all += cells.length;
    expect(cells, id).toHaveLength(periodsOf(id).length * 5);
  }
  expect(all).toBe(timetable.entries.length);
  for (const teacher of teachers) expect(teacherRoutineCells(teacher.id), teacher.name).toHaveLength(teacher.periodsPerWeek);
});
