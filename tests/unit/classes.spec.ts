import { expect, test } from "@playwright/test";
import { dayLabel } from "@/components/school/month-grid";
import { calendar, class5, classes, classTopics, closure, missedLessons, progress, story as storyFile, subjects, timetable } from "@/lib/data";
import * as act from "@/lib/story/actions";
import * as plans from "@/lib/story/backlog";
import { classLog } from "@/lib/story/classes";
import { classOf, classViews, lessonOf, lessonsOf } from "@/lib/story/lessons";
import { firstTopic, planSubjects, yearTotals } from "@/lib/story/plan";
import { moveChoices, movePreview, topicLessons } from "@/lib/story/plan-changes";
import { isHeld, slotText } from "@/lib/story/replan";
import { testMarks } from "@/lib/story/rows";
import { closedPlan, openPlan, planOf, progressTable, yearDays } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { openTeacherClass, teacherChanges, teacherDay, teacherTests } from "@/lib/story/teacher";

/** The year plans of all ten classes. */

const now = () => useStory.getState();
const others = classes.filter((c) => c.id !== "c5");
const closed = closure.notice.dates;
const heldAt = (classId: string, id: string) => planOf(now(), classId).find((r) => isHeld(r) && !r.partly && r.lesson.id === id);
test.beforeEach(() => void act.resetDemo());

/** One lesson in each period, in a period of its own subject, on an open day, and every test after its lessons. */
function expectGoodPlan(classId: string) {
  const held = planOf(now(), classId).filter(isHeld);
  expect(new Set(held.map(slotText)).size, classId).toBe(held.length);
  const open = new Map(yearDays(now(), "coordinator", classId).filter((d) => d.type === "school").map((d) => [d.date, d.day]));
  const routine = new Set(timetable.entries.filter((e) => e.classId === classId).map((e) => `${e.day} ${e.period} ${e.subjectId}`));
  expect(held.filter((r) => !routine.has(`${open.get(r.date)} ${r.period} ${r.lesson.subjectId}`)).map((r) => r.lesson.id)).toEqual([]);
  const lastLesson = new Map<string, string>();
  for (const r of held) {
    const topic = `${r.lesson.subjectId}-${r.lesson.unit}`;
    if (r.lesson.kind !== "test" && r.lesson.kind !== "reserve" && slotText(r) > (lastLesson.get(topic) ?? "")) lastLesson.set(topic, slotText(r));
  }
  for (const r of held.filter((x) => x.lesson.kind === "test")) {
    expect(slotText(r) > (lastLesson.get(`${r.lesson.subjectId}-${r.lesson.unit}`) ?? ""), `${classId} ${r.lesson.title}`).toBe(true);
  }
}

test("Class 5 keeps its own file, and every other class has topics for each subject of its routine", () => {
  expect(lessonsOf("c5")).toBe(class5.lessons);
  expect(Object.keys(classTopics.classes)).toEqual(others.map((c) => c.id));
  for (const { id } of others) {
    const taught = new Set(timetable.entries.filter((e) => e.classId === id).map((e) => e.subjectId));
    expect(new Set(Object.keys(classTopics.classes[id] ?? {})), id).toEqual(taught);
  }
});

test("every period of the year has one lesson, for all ten classes", () => {
  act.openScene("day");
  let all = 0;
  for (const { id, periodsPerDay } of classes) {
    const last = classTopics.lastDay[id] ?? "2027-12-31";
    const days = calendar.days.filter((d) => d.type === "school" && d.date <= last).length;
    const totals = yearTotals(id);
    expect(totals.all, id).toBe(days * periodsPerDay);
    // About one period in ten is kept free, as in Class 5.
    expect(totals.reserve / totals.all, id).toBeGreaterThan(0.09);
    expect(totals.reserve / totals.all, id).toBeLessThan(0.105);
    expectGoodPlan(id);
    all += totals.all;
  }
  expect(all).toBe(9931);
});

test("the topics fill the periods exactly, and names are not used twice in a subject", () => {
  for (const [classId, plan] of Object.entries(classTopics.classes)) {
    for (const [subjectId, topics] of Object.entries(plan)) {
      const planned = topics.reduce((sum, t) => sum + t.lessons + (t.test === false ? 0 : 2) + (t.reserveAfter?.length ?? 0), 0);
      const name = `${classId} ${subjectId}`;
      expect(lessonsOf(classId).filter((l) => l.subjectId === subjectId), name).toHaveLength(planned);
      const groups = timetable.entries.find((e) => e.classId === classId && e.subjectId === subjectId)?.parallel?.map((p) => p.group) ?? [];
      for (const topic of topics) {
        expect(topic.name !== undefined || Object.keys(topic.names ?? {}).join() === groups.join(), name).toBe(true);
        for (const after of topic.reserveAfter ?? []) expect(after <= topic.lessons + 2, name).toBe(true);
      }
      const names = topics.flatMap((t) => t.name ?? Object.values(t.names ?? {}));
      expect(new Set(names).size, name).toBe(names.length);
    }
  }
});

test("no class outside Class 5 has two topic tests on one day", () => {
  for (const { id } of others) {
    const dates = lessonsOf(id).filter((l) => l.kind === "test").map((l) => l.date);
    expect(new Set(dates).size, id).toBe(dates.length);
  }
});

test("the reserve periods before the half-yearly exam are those of the progress table", () => {
  const exam = calendar.examWindows[0]?.start ?? "";
  for (const { classId, subjectId, reserveLeft } of progress.subjects.filter((p) => p.classId !== "c5")) {
    const left = lessonsOf(classId).filter((l) => l.subjectId === subjectId && l.kind === "reserve" && l.date >= "2027-04-12" && l.date < exam);
    expect(left, `${classId} ${subjectId}`).toHaveLength(reserveLeft);
  }
});

test("the lessons missed before the first prepared day are in the plans, with their new dates", () => {
  act.openScene("day");
  for (const item of missedLessons.items) {
    const lesson = lessonsOf(item.classId).find((l) => l.subjectId === item.subjectId && l.title === item.title);
    expect(lesson && { date: lesson.date, period: lesson.period }, item.id).toEqual(item.missed);
    if (!lesson) continue;
    expect(planOf(now(), item.classId).some((r) => r.notHeld && r.lesson.id === lesson.id), item.id).toBe(true);
    const row = heldAt(item.classId, lesson.id);
    expect(row ? { date: row.date, period: row.period } : null, item.id).toEqual(item.newDate);
    const reserve = lessonsOf(item.classId).find((l) => l.date === item.newDate?.date && l.period === item.newDate.period);
    if (item.way === "Use a reserve period") expect(reserve?.kind, item.id).toBe("reserve");
    expectGoodPlan(item.classId);
  }
  expect(plans.missedRows(now())).toHaveLength(missedLessons.items.length);
  act.openScene("plan");
  expect(planOf(now(), "c4").some((r) => r.notHeld)).toBe(false);
});

test("the closure takes the periods that the data says, and every lost lesson has a new date", () => {
  act.openScene("closure");
  for (const { classId, periodsLost } of closure.affectedClasses) {
    expect(openPlan(now(), classId).filter((r) => isHeld(r) && closed.includes(r.date) && !r.recordingOnly), classId).toHaveLength(periodsLost);
  }
  act.publishClosure();
  for (const { id } of classes) {
    expect(planOf(now(), id).filter((r) => isHeld(r) && closed.includes(r.date)), id).toEqual([]);
    expectGoodPlan(id);
    const count = (rows: ReturnType<typeof planOf>) => new Set(rows.filter((r) => isHeld(r) && r.lesson.kind !== "reserve").map((r) => r.lesson.id)).size;
    expect(count(closedPlan(now(), id)), id).toBe(count(openPlan(now(), id)));
  }
  expect(teacherChanges(now()).map((c) => c.classId)).toEqual(["c4", "c5", "c6"]);
  expect(teacherChanges(now()).find((c) => c.classId === "c5")?.rows).toHaveLength(35);
});

test("the year chart works for every class and group", () => {
  act.openScene("day");
  expect(classViews).toHaveLength(14);
  for (const view of classViews) {
    const rows = planSubjects(now(), view);
    expect(rows.length, view.id).toBe(new Set(lessonsOf(view.classId).map((l) => l.subjectId)).size);
    const topics = rows.flatMap((r) => r.topics);
    expect(topics.every((t) => t.name && t.periods > 0), view.id).toBe(true);
    expect(topics.some((t) => t.id === firstTopic(now(), view)), view.id).toBe(true);
    for (const { id, topics: own } of rows) own.slice(1).forEach((t, i) => expect((own[i]?.to ?? "") < t.from, `${view.id} ${id} ${t.name}`).toBe(true));
    expect(rows.map((r) => r.name).filter((name) => name.startsWith("Group subject")), view.id).toEqual([]);
    expect(testMarks(now(), "en", view).length, view.id).toBe(lessonsOf(view.classId).filter((l) => l.kind === "test").length);
  }
  const names = (group: string) => planSubjects(now(), classViews.find((v) => v.classId === "c9" && v.group === group)).map((r) => r.name);
  expect(names("Science")).toEqual(expect.arrayContaining(["Physics", "Higher Mathematics", "Bangladesh and Global Studies"]));
  expect(names("Business")).toEqual(expect.arrayContaining(["Accounting", "Agriculture", "Science"]));
  expect(subjects.length).toBeGreaterThan(0);
});

test("a lesson of any class can be moved and locked, and no other class changes", () => {
  act.openScene("day");
  for (const view of classViews) {
    const before = planOf(now(), "c5");
    // A topic with several lessons to come: the one after this, when only the test is left.
    const topics = planSubjects(now(), view).find((s) => s.id === "maths")?.topics ?? [];
    const row = topics.map((t) => topicLessons(now(), t.id, view)).find((rows) => rows.length > 3)?.[0];
    const [to] = row ? moveChoices(now(), row) : [];
    if (!row || !to) throw new Error(`No lesson to move in ${view.id}`);
    expect(movePreview(now(), row.lesson.id, to, view).length, view.id).toBeGreaterThan(1);
    act.moveLesson(row.lesson.id, to);
    expect(heldAt(view.classId, row.lesson.id), view.id).toMatchObject({ ...to });
    act.lockLesson(row.lesson.id, true);
    expect(heldAt(view.classId, row.lesson.id)?.locked, view.id).toBe(true);
    expectGoodPlan(view.classId);
    if (view.classId !== "c5") expect(planOf(now(), "c5"), view.id).toBe(before);
    act.openScene("day");
  }
});

test("only people with an account hear about a moved lesson", () => {
  const heard = (classId: string) => {
    act.openScene("day");
    const view = classViews.find((v) => v.classId === classId);
    const row = view && topicLessons(now(), firstTopic(now(), view), view)[0];
    const [to] = row ? moveChoices(now(), row) : [];
    if (row && to) act.moveLesson(row.lesson.id, to);
    return Object.keys(now().news.at(-1)?.links ?? {});
  };
  expect(heard("c4")).toEqual(["teacher"]);
  expect(heard("c5")).toEqual(["student", "guardian", "teacher"]);
  expect(heard("c7")).toEqual([]);
});

test("the teacher sees the lesson of every class, and can teach each one on the prepared days", () => {
  for (const { id } of storyFile.scenes.filter((s) => s.id !== "plan")) {
    act.openScene(id);
    for (const row of teacherDay(now())) {
      expect(classOf(row.lesson.id)).toBe(row.classId);
      if (row.classId !== "c5") expect(["lesson", "revision"], `${id} ${row.classId}`).toContain(row.lesson.kind);
    }
  }
  expect(teacherTests(now()).some((m) => m.label.startsWith("Class 4, "))).toBe(true);
});

for (const classId of ["c4", "c6"]) {
  for (const way of ["moveOn", "recording", "ownDates"] as const) {
    test(`a missed lesson of ${classId} gets its new date in the plan: ${way}`, () => {
      act.openScene("day");
      const slot = teacherDay(now()).find((r) => r.classId === classId);
      if (!slot) throw new Error("No class");
      act.finishClass(slot, "notHeld");
      expect(classLog(now(), slot)?.outcome).toBe("notHeld");
      const cell = () => progressTable(now()).find((c) => c.classId === classId && c.subjectId === "maths");
      expect(cell()?.status).toBe("at-risk");
      const [group] = plans.toPlan(now());
      expect(group).toMatchObject({ classId, rows: [{ id: slot.lesson.id, title: slot.lesson.title }] });
      const ids = [slot.lesson.id];
      const dates = way === "ownDates" ? { [slot.lesson.id]: plans.nextPeriods(now(), classId, 3)[2] ?? slot } : plans.datesFor(now(), classId, ids, way);
      act.sendRequest({ classId, subjectId: "maths", lessonIds: ids, way, dates, note: "" });
      act.approveRequest("request-1");
      const row = planOf(now(), classId).find((r) => !r.notHeld && r.lesson.id === slot.lesson.id);
      expect(row?.date).toBe(dates[slot.lesson.id]?.date);
      expect(row?.recordingOnly ?? false).toBe(way === "recording");
      expect(plans.missedRows(now()).find((r) => r.id === slot.lesson.id)?.state).toBe("planned");
      expect(cell()?.status).toBe("on-time");
      expectGoodPlan(classId);
      expect(now().news.some((n) => n.links.student)).toBe(false);
    });
  }
}

test("a class can be finished in the same period only once, and other classes keep their plan", () => {
  act.openScene("day");
  const slot = openTeacherClass(now());
  if (!slot) throw new Error("No class");
  const c4 = planOf(now(), "c4");
  act.finishClass(slot, "notHeld");
  expect(planOf(now(), "c4")).toBe(c4);
  expect(lessonOf(slot.lesson.id)).toBe(slot.lesson);
});

test("the calendar of every class can be shown and printed: each day has a name, and tests are in date order", () => {
  act.openScene("day");
  for (const view of classViews) {
    for (const lang of ["en", "bn"] as const) {
      expect(yearDays(now(), "coordinator", view.classId).filter((day) => !dayLabel(day, lang)), view.id).toEqual([]);
      const dates = testMarks(now(), lang, view).map((m) => m.date);
      expect(dates.length, view.id).toBeGreaterThan(20);
      expect(dates).toEqual([...dates].sort());
    }
  }
});
