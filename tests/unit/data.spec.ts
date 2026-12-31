import { expect, test } from "@playwright/test";
import { calendar, class5, closure, exam, results, stringsFile, students, subjects, submissions, teachers, timetable } from "@/lib/data";

test("numbers in docs/06-demo-data.md match the files", () => {
  const { teachingDays, plannedDays, reserveDays } = calendar.summary;
  expect([teachingDays, plannedDays, reserveDays]).toEqual([174, 157, 17]);
  expect(calendar.days).toHaveLength(365);
  expect(calendar.days.filter((d) => d.type === "school")).toHaveLength(174);

  const reserve = class5.lessons.filter((l) => l.kind === "reserve").length;
  expect([class5.lessons.length - reserve, reserve, class5.lessons.length]).toEqual([942, 102, 1044]);
  expect([class5.teachingLessons, class5.reservePeriods]).toEqual([942, 102]);

  expect(timetable.entries).toHaveLength(290);
  expect(closure.totalPeriodsLost).toBe(116);
  expect(closure.affectedClasses.reduce((sum, c) => sum + c.periodsLost, 0)).toBe(116);
  expect(closure.class5.moved).toHaveLength(12);

  expect(students).toHaveLength(24);
  expect(students.filter((s) => ![14, 19].includes(s.roll))).toHaveLength(22);

  expect([exam.blueprint.length, exam.totalMarks, exam.minutes]).toEqual([8, 20, 30]);
  expect(exam.blueprint.reduce((sum, b) => sum + b.marks, 0)).toBe(20);
  expect(results.classAverage).toBe(13.1);
  expect([results.tuli.objective, results.tuli.written, results.tuli.total]).toEqual([10, 7, 17]);
  expect(teachers).toHaveLength(27);
  expect(submissions.alreadyChecked + submissions.items.length).toBe(48);
});

test("every student gets one question for each place, and Tuli and Arman share none", () => {
  const slot = new Map(exam.questions.map((q) => [q.id, q.slot]));
  for (const set of exam.studentSets) {
    expect(set.questionIds.map((id) => slot.get(id)).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  }
  const ids = (id: string) => exam.studentSets.find((s) => s.studentId === id)?.questionIds ?? [];
  expect(ids("s07").filter((q) => ids("s01").includes(q))).toEqual([]);
});

test("no teacher is in two places at once", () => {
  const seen = new Set<string>();
  for (const e of timetable.entries) {
    const who = new Set([e.teacherId, ...(e.parallel ?? []).map((g) => g.teacherId)].filter(Boolean));
    for (const id of who) {
      const key = `${id} ${e.day} ${e.period}`;
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }
  }
});

test("every text has English and Bangla", () => {
  for (const [key, text] of Object.entries(stringsFile.strings)) {
    expect(text.en, key).toBeTruthy();
    expect(text.bn, key).toBeTruthy();
  }
});

test("every calendar label has a text, and every subject has a mark", () => {
  for (const { label } of calendar.days) {
    if (label) expect(stringsFile.strings[`label.${label}`], label).toBeDefined();
  }
  expect(subjects.filter((s) => !s.mark)).toEqual([]);
});
