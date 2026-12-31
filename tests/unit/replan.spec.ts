import { expect, test } from "@playwright/test";
import { absence, catchup, class5, closure } from "@/lib/data";
import * as act from "@/lib/story/actions";
import * as plans from "@/lib/story/backlog";
import { openTeacherClass, absenceRows, awayChoices, teacherRows } from "@/lib/story/teacher";
import { classStudents } from "@/lib/story/classes";
import { inbox, unreadCount } from "@/lib/story/messages";
import { moveChoices, movePreview, topicLessons } from "@/lib/story/plan-changes";
import { accounts, applicationRows, placesLeft } from "@/lib/story/people";
import { closeDays, isHeld, movesBetween, slotText, withEvents } from "@/lib/story/replan";
import { planMoves } from "@/lib/story/rows";
import { class5Plan, publishedPlan, progressTable, routineForClass, yearDays } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { makeUpChoices, makeUps, markedTests, tuliMakeUps, upcomingTests } from "@/lib/story/tests";
import type { LessonMove } from "@/lib/types";

const now = () => useStory.getState();
const c4 = () => progressTable(now()).find((c) => c.classId === "c4" && c.subjectId === "maths");
const text = (moves: LessonMove[]) => moves.map((m) => `${m.id} ${slotText(m.to)}`).sort();
const place = (id: string) => class5Plan(now()).find((r) => isHeld(r) && !r.partly && r.lesson.id === id);
/** One lesson in a period, on an open day, in a period of its own subject, and each test after its lessons. */
function expectGoodPlan() {
  const held = class5Plan(now()).filter(isHeld);
  expect(new Set(held.map(slotText)).size).toBe(held.length);
  const open = new Map(yearDays(now(), "student").filter((d) => d.type === "school").map((d) => [d.date, d.day]));
  const routine = new Set(routineForClass("c5").map((e) => `${e.day} ${e.period} ${e.subjectId}`));
  expect(held.filter((r) => !routine.has(`${open.get(r.date)} ${r.period} ${r.lesson.subjectId}`)).map((r) => r.lesson.id)).toEqual([]);
  const today = now().now.slice(0, 10);
  for (const row of held.filter((r) => r.lesson.kind === "test" && r.date > today)) {
    const later = held.filter((r) => r.lesson.kind !== "test" && r.lesson.kind !== "reserve" && r.lesson.subjectId === row.lesson.subjectId && r.lesson.unit === row.lesson.unit && slotText(r) > slotText(row));
    expect(later.map((r) => r.lesson.title), row.lesson.title).toEqual([]);
  }
}
test.beforeEach(() => void act.resetDemo());

test("the rules for new dates give the same plan as version v2", () => {
  act.openScene("catchup");
  const event = plans.eventFor(now(), { classId: "c5", subjectId: "maths", lessonIds: ["L0333", "L0340"], way: "moveOn", dates: {} });
  expect(text(plans.movesOf(now(), event))).toEqual(text(planMoves("v2")));
});

test("the rules give the same plan as version v3 after the closure", () => {
  act.openScene("closure");
  const before = publishedPlan(now());
  const rows = closeDays(before, closure.notice.dates);
  expect(rows.filter((r) => isHeld(r) && closure.notice.dates.includes(r.date))).toEqual([]);
  expect(text(movesBetween(before, rows))).toEqual(text(planMoves("v3")));
});

test("a partly done class gets a new date after the approval, for everyone", () => {
  act.openScene("day");
  const slot = openTeacherClass(now());
  expect(slot?.classId).toBe("c5");
  if (!slot) return;
  act.startClass(slot);
  act.finishClass(slot, "partlyDone");
  const [group] = plans.toPlan(now());
  expect(group?.rows.map((r) => r.id)).toEqual(["L0320"]);
  const request = { classId: "c5", subjectId: "maths", lessonIds: ["L0320"], way: "moveOn" as const, dates: {}, note: "" };
  act.sendRequest(request);
  expect(plans.toPlan(now())).toEqual([]);
  expect(place("L0320")).toBeUndefined();
  act.approveRequest("request-1");
  expect(place("L0320")?.date).toBe("2027-04-13");
  expect(inbox(now(), "student", "en")[0]?.href).toBe("/student/calendar");
  expectGoodPlan();
});

test("a class of Class 4 that was not held gets a date, and the progress shows it until then", () => {
  act.openScene("day");
  const slot = { date: "2027-04-12", classId: "c4", period: 4 };
  act.finishClass(slot, "notHeld");
  const [group] = plans.toPlan(now());
  expect(group?.classId).toBe("c4");
  const ids = group?.rows.map((r) => r.id) ?? [];
  const before = c4()?.slack ?? 0;
  const dates = plans.datesFor(now(), "c4", ids, "moveOn");
  expect(Object.values(dates)).toEqual([{ date: "2027-04-13", period: 6 }]);
  act.sendRequest({ classId: "c4", subjectId: "maths", lessonIds: ids, way: "moveOn", dates, note: "" });
  act.sendRequestBack("request-1", "Please use Thursday.");
  expect(plans.toPlan(now())).toHaveLength(1);
  act.sendRequest({ classId: "c4", subjectId: "maths", lessonIds: ids, way: "moveOn", dates, note: "" });
  act.approveRequest("request-2");
  expect(plans.missedRows(now()).find((r) => r.id === ids[0])?.state).toBe("planned");
  expect(c4()?.slack ?? 0).toBeGreaterThanOrEqual(before);
});

test("an absence on any date looks for free teachers, and the lost lesson goes to catch-up", () => {
  act.openScene("day");
  const date = awayChoices(now()).find((d) => d === "2027-04-20") ?? "";
  expect(date).toBe("2027-04-20");
  act.reportAbsence("", [date]);
  const rows = absenceRows(now());
  expect(rows.map((r) => [r.period, r.classId])).toEqual([[4, "c5"], [5, "c6"], [6, "c4"]]);
  for (const row of rows) expect(row.result === "covered").toBe(row.substitute !== undefined);
  expect(teacherRows(now(), date).every((r) => r.note !== undefined)).toBe(true);
  expect(awayChoices(now())).not.toContain(date);
  expect(now().absenceReported).toBe(false);
});

test("the two days of the story stay the same when more days are added", () => {
  act.openScene("absent");
  act.reportAbsence("", [...absence.dates, "2027-04-19"]);
  expect(now().catchupStatus).toBe("needsChoice");
  expect(new Set(absenceRows(now()).map((r) => r.date))).toEqual(new Set([...absence.dates, "2027-04-19"]));
});

test("the teacher's own dates are kept, and the test comes after them", () => {
  for (const pick of [[0, 1, 2], [0, 2, 4], [3, 1, 6]]) {
    act.openScene("catchup");
    const choices = plans.nextPeriods(now(), "c5", 8);
    const dates = Object.fromEntries(catchup.lessonsLeft.flatMap((l, i) => { const slot = choices[pick[i] ?? 0]; return slot ? [[l.id, slot]] : []; }));
    act.suggestOwnCatchup({ dates, note: "" });
    act.approveCatchup();
    for (const [id, slot] of Object.entries(dates)) expect(place(id), id).toMatchObject({ ...slot });
    expectGoodPlan();
  }
});

test("a lesson moves inside its topic, and a locked one keeps its date", () => {
  act.openScene("day");
  const rows = topicLessons(now(), "maths-3").length > 0 ? topicLessons(now(), "maths-3") : topicLessons(now(), `maths-${class5.lessons.find((l) => l.id === "L0320")?.unit}`);
  const first = rows[0];
  if (!first) throw new Error("no lesson");
  const choices = moveChoices(now(), first);
  expect(choices.length).toBeGreaterThan(0);
  const to = choices[0];
  if (!to) return;
  const preview = movePreview(now(), first.lesson.id, to);
  act.moveLesson(first.lesson.id, to);
  expect(place(first.lesson.id)).toMatchObject({ ...to });
  expect(preview.length).toBeGreaterThan(1);
  expectGoodPlan();
  act.lockLesson(first.lesson.id, true);
  const other = topicLessons(now(), `maths-${first.lesson.unit}`).find((r) => !r.locked);
  expect(other && moveChoices(now(), other).some((c) => slotText(c) === slotText(to))).toBe(false);
  const test_ = topicLessons(now(), `maths-${first.lesson.unit}`).find((r) => r.lesson.kind === "test");
  const later = test_ && moveChoices(now(), test_).at(-1);
  if (test_ && later) {
    act.moveLesson(test_.lesson.id, later);
    expectGoodPlan();
  }
});

test("events that change nothing leave the plan as it is", () => {
  act.openScene("day");
  expect(withEvents(publishedPlan(now()), [])).toBe(publishedPlan(now()));
});

test("every person has messages, and reading them clears the number", () => {
  act.openScene("catchup");
  act.chooseCatchup("A");
  act.approveCatchup();
  expect(unreadCount(now(), "teacher")).toBeGreaterThan(0);
  act.markRead(inbox(now(), "teacher", "en").map((m) => m.id));
  expect(unreadCount(now(), "teacher")).toBe(0);
  for (const lang of ["en", "bn"] as const) for (const m of inbox(now(), "guardian", lang)) expect(`${m.title} ${m.body}`).not.toMatch(/[{}]|undefined/);
});

test("earlier tests, next tests and make-up tests", () => {
  act.openScene("catchup");
  expect(markedTests(now()).length).toBeGreaterThan(0);
  expect(markedTests(now()).every((t) => t.date < "2027-04-19" && t.average <= t.totalMarks)).toBe(true);
  expect(upcomingTests(now())[0]?.date).toBeDefined();
  const mine = makeUps(now()).find((m) => m.studentId === "s07");
  const slot = makeUpChoices(now())[0];
  if (!mine || !slot) throw new Error("no make-up test");
  act.setMakeUp(mine.key, slot, mine.lesson.id, true);
  expect(tuliMakeUps(now())).toHaveLength(1);
  expect(inbox(now(), "guardian", "en")[0]?.href).toBe("/guardian/results");
});

test("admission and accounts", () => {
  act.openScene("day");
  const free = placesLeft(now(), "c5");
  act.decideApplication("a1", "accepted");
  expect(placesLeft(now(), "c5")).toBe(free - 1);
  expect(applicationRows(now()).find((r) => r.id === "a1")?.decision?.status).toBe("accepted");
  const all = accounts(now());
  expect(new Set(all.map((a) => a.username)).size).toBe(all.length);
  expect(all.some((a) => a.username === `c5-${classStudents("c5").length + 1}`)).toBe(true);
  act.blockAccount("salma.khatun", true);
  expect(accounts(now()).find((a) => a.username === "salma.khatun")?.state).toBe("blocked");
});

test("plan C forgets nothing: both lessons that it leaves out get a new date", () => {
  act.openScene("catchup");
  act.chooseCatchup("C");
  act.approveCatchup();
  const [group] = plans.toPlan(now());
  const ids = group?.rows.map((r) => r.id).sort() ?? [];
  expect(ids).toEqual(["L0340", "L0344"]);
  expect(ids.map(place)).toEqual([undefined, undefined]);
  act.sendRequest({ classId: "c5", subjectId: "maths", lessonIds: ids, way: "moveOn", dates: plans.datesFor(now(), "c5", ids, "moveOn"), note: "" });
  expect(plans.toPlan(now())).toEqual([]);
  const request = now().requests[0];
  if (!request) throw new Error("No request");
  const moves = plans.movesOf(now(), plans.eventFor(now(), request)).map((m) => m.id);
  expect(moves).toEqual(expect.arrayContaining(ids));
  act.approveRequest(request.id);
  for (const id of ids) expect(place(id), id).toBeDefined();
  expect(plans.missedRows(now()).filter((r) => ids.includes(r.id)).map((r) => r.state)).toEqual(["planned", "planned"]);
  expectGoodPlan();
});
