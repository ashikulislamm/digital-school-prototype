import { expect, test } from "@playwright/test";
import { class5, closure, story } from "@/lib/data";
import * as act from "@/lib/story/actions";
import { planMoves, reserveUsed } from "@/lib/story/rows";
import { addMonths, formatDate } from "@/lib/text/dates";
import { lessonTitle } from "@/lib/text/titles";
import { STORY_CLASS } from "@/lib/story/classes";
import { messagesFor } from "@/lib/story/messages";
import * as see from "@/lib/story/selectors";
import { initialState, useStory } from "@/lib/story/store";

const now = () => useStory.getState();
const rowsOn = (date: string) => see.class5Day(now(), date);
const findRow = (date: string, title: string) => rowsOn(date).find((r) => r.lesson.title === title);
/** A class is never in two lessons at once, and nothing is on a closed or free day. */
function expectCleanPlan() {
  const held = see.class5Plan(now()).filter((r) => !r.notHeld && !r.recordingOnly);
  expect(new Set(held.map((r) => `${r.date} ${r.period}`)).size).toBe(held.length);
  const open = new Set(see.yearDays(now(), "student").filter((d) => d.type === "school").map((d) => d.date));
  expect(held.filter((r) => !open.has(r.date))).toEqual([]);
}

test.beforeEach(() => void act.resetDemo());

test("opening a scene loads its preset, person, route and clock", () => {
  for (const scene of story.scenes) {
    expect(act.openScene(scene.id)).toBe(scene.startRoute);
    expect(now()).toMatchObject({ ...scene.preset, now: scene.now, personId: scene.startAs, sceneId: scene.id });
  }
  act.resetDemo();
  expect(now()).toEqual(initialState());
});

test("dates are written as in the design system", () => {
  expect(formatDate("2027-04-22")).toBe("Thursday 22 April");
  expect(formatDate("2026-12-27")).toBe("Sunday 27 December 2026");
  expect(formatDate("2027-04-22", "bn")).toBe("বৃহস্পতিবার ২২ এপ্রিল");
  expect([addMonths("2027-01-31", 1), addMonths("2027-03-31", -1), addMonths("2027-12-05", 1)]).toEqual(["2027-02-28", "2027-02-28", "2028-01-05"]);
});

test("scene 1: the plan stays hidden until it is published", () => {
  act.openScene("plan");
  act.buildPlan();
  expect(see.approvalQueue(now(), "coordinator").story).toEqual([{ id: "yearPlan" }]);
  expect(rowsOn("2027-04-12")).toEqual([]);
  act.publishPlan();
  expect(rowsOn("2027-04-12")).toHaveLength(6);
});

test("scene 2: lesson states follow the demo clock", () => {
  act.openScene("day");
  const states = () => rowsOn("2027-04-12").map((r) => r.state);
  expect(states()).toEqual(["done", "later", "later", "later", "later", "later"]);
  act.startClass(STORY_CLASS);
  expect(now().now).toBe("2027-04-12T09:45");
  expect(states()[1]).toBe("now");
  act.finishClass(STORY_CLASS, "partlyDone");
  expect(now().now).toBe("2027-04-12T10:25");
  expect(states().slice(0, 3)).toEqual(["done", "done", "later"]);
  // 15 April is still ahead, although the file already says "missed".
  expect(findRow("2027-04-15", "Mixed numbers")?.state).toBe("later");
});

test("scene 3: two classes are not held and Class 5 is at risk", () => {
  act.openScene("absent");
  expect(see.class5MathsProgress(now()).status).toBe("on-time");
  act.reportAbsence();
  expect(findRow("2027-04-15", "Mixed numbers")?.state).toBe("notHeld");
  expect(findRow("2027-04-18", "Fraction word problems")?.state).toBe("notHeld");
  expect(see.class5MathsProgress(now()).status).toBe("at-risk");
});

test("scene 4: plan A moves the test to 22 April", () => {
  act.openScene("catchup");
  act.chooseCatchup("A");
  expect(findRow("2027-04-19", "Mixed numbers")).toBeUndefined();
  expect(see.approvalQueue(now(), "coordinator").story).toEqual([{ id: "catchup" }]);
  act.approveCatchup();
  expect(now().planVersion).toBe("v2");
  expect(findRow("2027-04-19", "Mixed numbers")?.period).toBe(2);
  expect(findRow("2027-04-20", "Fraction word problems")?.period).toBe(4);
  expect(findRow("2027-04-21", "Fractions: revision")?.period).toBe(1);
  expect(findRow("2027-04-22", "Fractions: topic test")?.start).toBe("10:30");
  expect(findRow("2027-04-15", "Mixed numbers")?.state).toBe("notHeld");
  expect(messagesFor(now(), "guardian").map((m) => m.id)).toContain("n9");
  expectCleanPlan();
});

test("scene 4: plans B and C keep version v1 and the test on 20 April", () => {
  act.openScene("catchup");
  act.chooseCatchup("B");
  act.approveCatchup();
  expect(now().planVersion).toBe("v1");
  expect(findRow("2027-04-19", "Fraction word problems")?.start).toBe("12:25");
  expect(findRow("2027-04-20", "Fractions: topic test")?.period).toBe(4);
  expect(see.leavesOtherCatchup(now())).toBe(true);
  expectCleanPlan();

  act.openScene("catchup");
  act.chooseCatchup("C");
  act.approveCatchup();
  expect(findRow("2027-04-19", "Mixed numbers")?.period).toBe(2);
  expect(see.lessonsForLater(now()).map((l) => l.title)).toEqual(["Fraction word problems", "Fractions: revision"]);
  expectCleanPlan();
});

test("scenes 6 and 7: demo answers give 17, and answers given by hand are kept", () => {
  act.openScene("results");
  expect(see.tuliResult(now())).toBeNull();
  act.publishResults();
  expect(see.tuliResult(now())).toMatchObject({ objective: 10, written: 7, total: 17 });
  expect(see.classAverage(now())).toBe(13.1);

  act.openScene("exam");
  act.startExam();
  act.fillTuliAnswers();
  act.answerQuestion("q6b", " 17/5 ");
  act.submitExam();
  expect(now().now).toBe("2027-04-22T10:52");
  act.openScene("results");
  act.publishResults();
  expect(see.tuliResult(now())).toMatchObject({ objective: 12, written: 7, total: 19 });
});

test("scene 8: the closure stays a draft for others until it is published", () => {
  act.openScene("closure");
  act.draftClosurePlan();
  const closed = (who: "student" | "coordinator") => see.yearDays(now(), who).filter((d) => d.type === "closed").length;
  expect([closed("coordinator"), closed("student")]).toEqual([2, 0]);
  expect(rowsOn("2027-04-28")).toHaveLength(6);
  act.publishClosure();
  expect(closed("student")).toBe(2);
  expect([rowsOn("2027-04-28"), rowsOn("2027-04-29")]).toEqual([[], []]);
  expect(see.class5MathsProgress(now())).toEqual({ slack: -1, reserveLeft: 0, status: "behind" });
  expectCleanPlan();
});

test("the closure plan uses reserve periods, and no lesson stays on a closed day", () => {
  const { moved } = closure.class5;
  const closed = closure.notice.dates;
  expect(moved.every((m) => closed.includes(m.from.date) && !closed.includes(m.to.date))).toBe(true);
  const all = planMoves("v3");
  expect(all).toHaveLength(97);
  expect(moved.every((m) => all.some((a) => a.id === m.id && a.to.date === m.to.date && a.to.period === m.to.period))).toBe(true);
  expect(reserveUsed("v3")).toBe(12);
});

test("a change is news in its own scene, once for each place", () => {
  act.openScene("day");
  expect(see.latestChange(now())).toBeNull();
  act.openScene("absent");
  act.reportAbsence();
  expect(see.latestChange(now())).toBe("absence");
  act.openScene("catchup");
  act.suggestOwnCatchup({ dates: {}, note: "" });
  act.approveCatchup();
  expect(see.latestChange(now())).toBe("catchup");
  act.openScene("catchup");
  act.chooseCatchup("A");
  act.approveCatchup();
  expect(see.latestChange(now())).toBe("catchup");
  act.openScene("closure");
  expect(see.latestChange(now())).toBeNull();
  act.publishClosure();
  expect(see.latestChange(now())).toBe("closure");
  act.markChangeSeen("student-today:closure");
  act.markChangeSeen("student-today:closure");
  expect(now().seenChanges).toEqual(["student-today:closure"]);
  act.openScene("closure");
  expect(now().seenChanges).toEqual([]);
});

test("everyday approvals only show when their dates fit", () => {
  const ids = () => see.approvalQueue(now(), "coordinator").other.map((i) => i.id);
  act.openScene("plan");
  expect(ids()).toEqual([]);
  act.openScene("catchup");
  expect(ids()).toEqual(["ap1", "ap2", "ap3"]);
  act.decideQueueItem("ap1", "approved");
  expect(ids()).toEqual(["ap2", "ap3"]);
});

test("Tuli's moment follows the clock and leaves out classes that are not held", () => {
  const moment = () => see.tuliMoment(now());
  act.openScene("plan");
  expect(moment()).toEqual({ kind: "notReady" });
  act.publishPlan();
  expect(moment()).toMatchObject({ kind: "noClasses", nextClass: { date: "2027-01-03" } });
  act.openScene("day");
  expect(moment()).toMatchObject({ kind: "next", row: { lesson: { id: "L0320" } } });
  act.startClass(STORY_CLASS);
  expect(moment()).toMatchObject({ kind: "now", row: { lesson: { id: "L0320" } } });
  act.openScene("closure");
  act.publishClosure();
  expect(moment()).toMatchObject({ kind: "finished", nextClass: { date: "2027-04-27" } });
});

test("each lesson has one place, also with plans B and C", () => {
  const state = (id: string) => {
    const place = see.lessonPlaces(now()).get(id);
    return place && [see.lessonState(now(), place), place.row?.date, place.missed?.date];
  };
  act.openScene("catchup");
  expect(state("L0333")).toEqual(["notHeld", undefined, "2027-04-15"]);
  act.chooseCatchup("B");
  act.approveCatchup();
  expect(state("L0333")).toEqual(["later", "2027-04-19", "2027-04-15"]);
  expect(state("L0344")).toEqual(["recording", "2027-04-19", undefined]);
  act.openScene("catchup");
  act.chooseCatchup("C");
  act.approveCatchup();
  expect(state("L0340")).toEqual(["notHeld", undefined, "2027-04-18"]);
});

test("every finished lesson has a recording in every scene", () => {
  for (const scene of story.scenes) {
    act.openScene(scene.id);
    if (now().planStatus !== "published") continue;
    const missing = [...see.lessonPlaces(now()).values()].filter(
      (p) => see.lessonState(now(), p) === "done" && p.lesson.kind !== "test" && !p.lesson.recordingMinutes,
    );
    expect(missing.map((p) => p.lesson.id), scene.id).toEqual([]);
  }
});

test("lesson titles seen in the story are in Bangla, and the others stay in English", () => {
  const title = (id: string) => {
    const lesson = class5.lessons.find((l) => l.id === id);
    if (!lesson) throw new Error(id);
    return lessonTitle(lesson, "bn");
  };
  expect(title("L0320")).toEqual({ text: "সমহর ভগ্নাংশের যোগ", lang: "bn" });
  expect(title("L0343")).toEqual({ text: "পানি: পাঠ ১২", lang: "bn" });
  expect(title("L0344")).toEqual({ text: "ভগ্নাংশ: পুনরালোচনা", lang: "bn" });
  const later = class5.lessons.find((l) => l.unitName === "Shapes");
  expect(title(later?.id ?? "")).toEqual({ text: later?.title, lang: "en" });
  for (const scene of story.scenes) {
    act.openScene(scene.id);
    for (const row of see.tuliDay(now())) expect(lessonTitle(row.lesson, "bn").lang, row.lesson.title).toBe("bn");
  }
});
