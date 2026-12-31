import { approvals, exam, lessonContent, personas } from "@/lib/data";
import type {
  ApplicationDecision, CatchupChoice, CatchupRequest, ClassSlot, Concern, Decision, IsoDate, Language, LessonOutcome, News,
  NewsValue, PersonaId, PlanEvent, SceneId, Slot,
} from "@/lib/types";
import { storyApprovals } from "./approvals";
import { MATHS, STORY_DATES } from "./away";
import { eventFor, ownPlanEvent, requestTitle } from "./backlog";
import { classLog, isStoryClass, slotKey, slotOf } from "./classes";
import { atTime, dateOf, timeOf } from "./clock";
import { CLASS5, classOf, lessonOf } from "./lessons";
import { endOf, planOf, startOf, type StoryApproval } from "./selectors";
import { initialState, sceneById, stateForScene, useStory, type OwnPlan, type QuestionDecision, type RemarkRequest, type StoryState } from "./store";
import { checkCover, coversStory, teacherClasses } from "./teacher";

/** Every change to the story goes through a function in this file. */

const change = (values: Partial<StoryState>) => useStory.setState(values);
const story = () => useStory.getState();
const setTime = (time: string) => change({ now: atTime(story().now, time) });
const without = <T,>(record: Record<string, T>, id: string): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));
const comment = (key: keyof StoryState["comments"], text: string) => ({
  comments: { ...story().comments, [key]: text },
});

/** The clock never goes back. */
const moveTime = (time: string) => { if (time > timeOf(story().now)) setTime(time); };
/** Tells people about something that was done on screen. */
function tell(key: string, links: News["links"], values: News["values"] = {}) {
  const { news, now } = story();
  change({ news: [...news, { id: `u${news.length + 1}`, at: now, key, links, values }] });
}
/** Keeps a decision for the list of decided items. */
function decided(item: Omit<Decision, "id" | "at" | "status" | "comment">, status: Decision["status"], text?: string) {
  const { decisions, now } = story();
  change({ decisions: [...decisions, { ...item, id: `d${decisions.length + 1}`, at: now, status, comment: text }] });
}
const decidedStory = (id: StoryApproval["id"], status: Decision["status"], text?: string) => decided(storyApprovals[id], status, text);
const addEvent = (...events: (PlanEvent | null)[]) =>
  change({ planEvents: [...story().planEvents, ...events.filter((e) => e !== null)], changesConfirmed: false });
const FAMILY = { student: "/student/calendar", guardian: "/guardian/calendar" };

/* Demo controls */

/** Loads a scene and returns the route it starts on. */
export function openScene(id: SceneId): string {
  const before = story();
  const next = stateForScene(id);
  change({
    ...next,
    // These belong to the viewer, not to a scene.
    language: before.language,
    consent: before.consent,
    // A test answered by hand counts in the scenes after it.
    ...(before.testTaken && next.examStatus === "submitted"
      ? { testTaken: true, examAnswers: before.examAnswers }
      : {}),
    // Results that were published stay as they were.
    ...(before.marksStatus === "published" && next.marksStatus === "published"
      ? {
          markDecisions: before.markDecisions,
          remarkRequest: before.remarkRequest,
          queueDecisions: before.queueDecisions.remark ? { remark: before.queueDecisions.remark } : {},
          comments: before.comments.remark ? { remark: before.comments.remark } : {},
        }
      : {}),
  });
  stopInternetTimer();
  return sceneById(id).startRoute;
}

/** Changes the person and returns their home route. */
export function switchPerson(id: PersonaId): string {
  change({ personId: id });
  return personas.find((p) => p.id === id)?.home ?? "/";
}

export const setLanguage = (language: Language) => change({ language });

const INTERNET_RETURNS_AFTER = 6000;
let internetTimer: ReturnType<typeof setTimeout> | undefined;
function stopInternetTimer() {
  clearTimeout(internetTimer);
  internetTimer = undefined;
}
/** Turning the internet off lasts 6 seconds, unless the presenter turns it on first. */
export function setInternet(on: boolean) {
  stopInternetTimer();
  change({ internetOn: on });
  if (!on) internetTimer = setTimeout(() => change({ internetOn: true }), INTERNET_RETURNS_AFTER);
}

export function resetDemo(): string {
  stopInternetTimer();
  change(initialState());
  return "/";
}

/* Scene 1: plan the year */

export const checkSources = () => change({ sourcesChecked: true });
export const addFile = (name: string) => change({ uploadedFiles: [...story().uploadedFiles, name] });
export const acceptExtraction = (id: string, value: string) =>
  change({ extractionAccepted: { ...story().extractionAccepted, [id]: value } });
/** Opens a checked line again. */
export const reopenExtraction = (id: string) =>
  change({ extractionAccepted: without(story().extractionAccepted, id) });
export const approveExtraction = () => change({ extractionApproved: true });
export const approveCalendar = () => change({ calendarApproved: true });
export const buildPlan = () => change({ planStatus: "draft", planEvents: [] });
export function sendPlanBack(text: string) {
  change({ planStatus: "none", ...comment("plan", text) });
  decidedStory("yearPlan", "sentBack", text);
}
export function publishPlan() {
  change({ planStatus: "published" });
  decidedStory("yearPlan", "approved");
}

/* Classes */

function logClass(slot: ClassSlot, status: "live" | "done", outcome?: LessonOutcome) {
  const s = story();
  change({
    classLog: { ...s.classLog, [slotKey(slot)]: { status, outcome } },
    ...(isStoryClass(slot) && s.sceneId === "day" ? { mathsClass: status } : {}),
  });
}
/** Starts the class, or joins it. The clock moves to its start, and classes that are over by then end. */
export function startClass(slot: ClassSlot) {
  if (classLog(story(), slot)?.status === "live") return;
  moveTime(startOf(slot.period));
  const clock = timeOf(story().now);
  for (const [key, log] of Object.entries(story().classLog)) {
    const other = slotOf(key);
    if (log.status === "live" && endOf(other.period) <= clock) logClass(other, "done", "done");
  }
  change({ handUp: false });
  logClass(slot, "live");
}
/** Tuli leaves. A class that Farhana teaches goes on until Farhana finishes it. */
export function leaveClass(slot: ClassSlot, taughtHere: boolean) {
  if (!taughtHere) endClass(slot, "done");
}
function endClass(slot: ClassSlot, outcome: LessonOutcome) {
  logClass(slot, "done", outcome);
  change({ handUp: false });
  moveTime(endOf(slot.period));
}
/** The lesson is over. What was not taught goes to catch-up. */
export function finishClass(slot: ClassSlot, outcome: LessonOutcome) {
  endClass(slot, outcome);
  if (outcome === "done") return;
  loseLesson(slot, outcome === "partlyDone" ? "partly" : "notHeld");
  tell(outcome === "notHeld" ? "notHeld" : "partly", {
    coordinator: "/office/missed", ...(slot.classId === CLASS5 && outcome === "notHeld" ? FAMILY : {}),
  }, { subject: { subject: MATHS }, className: { className: slot.classId }, slot: { slot } });
}
/** The lesson of this period needs a new date. A reserve period has nothing to lose. */
function loseLesson({ date, period, classId }: ClassSlot, type: "notHeld" | "partly") {
  const row = planOf(story(), classId).find((r) => r.date === date && r.period === period && !r.notHeld && r.lesson.subjectId === MATHS);
  if (row && row.lesson.kind !== "reserve") addEvent({ type, lessonId: row.lesson.id, at: { date, period } });
}
export const markAbsent = (slot: ClassSlot, rolls: number[]) =>
  change({ attendance: { ...story().attendance, [slotKey(slot)]: rolls } });
export const raiseHand = (up: boolean) => change({ handUp: up });
export const answerQuickCheck = (answer: string) => change({ quickCheckAnswer: answer });
export const answerSelfCheck = (lessonId: string, answer: string) =>
  change({ selfChecks: { ...story().selfChecks, [lessonId]: answer } });
/** The three sums of 12 April have a flag of their own in the story. */
export function finishHomework(lessonId: string) {
  if (lessonId === lessonContent.homework[0]?.lessonId) change({ homeworkDone: true });
  else change({ homeworkIds: [...story().homeworkIds.filter((id) => id !== lessonId), lessonId] });
}

/* Absence and catch-up */

/** Finds a teacher for every period of these dates. The two days of the story also open its catch-up plans. */
export function reportAbsence(reason = "", dates: IsoDate[] = STORY_DATES) {
  const s = story();
  const inStory = s.sceneId === "absent" && !s.absenceReported && coversStory(dates);
  const rest = checkCover(s, inStory ? dates.filter((d) => !STORY_DATES.includes(d)) : dates);
  change({
    absenceReason: reason, cover: [...s.cover, ...rest],
    ...(inStory ? { absenceReported: true, catchupStatus: "needsChoice" as const } : {}),
  });
  for (const p of rest) if (p.result === "missed") loseLesson(p, "notHeld");
  const other = inStory ? dates.filter((d) => !STORY_DATES.includes(d)) : dates;
  if (other.length > 0) tell("away", { coordinator: "/office/missed" }, { person: { person: "teacher" }, dates: { dates: other } });
  const lost = rest.filter((p) => p.result === "missed" && p.classId === CLASS5);
  if (lost.length > 0) tell("notHeldLater", FAMILY, { subject: { subject: MATHS }, dates: { dates: lost.map((p) => p.date) } });
}
export const chooseCatchup = (option: CatchupChoice) =>
  change({ catchupChoice: option, ownCatchupPlan: null, catchupStatus: "waitingApproval" });
export function suggestOwnCatchup(plan: OwnPlan) {
  change({ catchupChoice: null, ownCatchupPlan: plan, catchupStatus: "waitingApproval" });
}
export const changeCatchupChoice = () =>
  change({ catchupChoice: null, ownCatchupPlan: null, catchupStatus: "needsChoice" });
export function approveCatchup() {
  const s = story();
  if (s.ownCatchupPlan) {
    addEvent(ownPlanEvent(s, s.ownCatchupPlan));
    tell("newDates", FAMILY, { subject: { subject: MATHS } });
  }
  change({ catchupStatus: "approved", planVersion: s.catchupChoice === "A" ? "v2" : "v1", changesConfirmed: false });
  tell("planApproved", { teacher: "/teacher/catch-up" }, { title: storyApprovals.catchup.title });
  decidedStory("catchup", "approved");
}
export function sendCatchupBack(text: string) {
  change({ catchupStatus: "needsChoice", catchupChoice: null, ownCatchupPlan: null, ...comment("catchup", text) });
  tell("planSentBack", { teacher: "/teacher/catch-up" }, { title: storyApprovals.catchup.title });
  decidedStory("catchup", "sentBack", text);
}

/** Farhana asks for new dates for lessons that were missed. */
export function sendRequest(request: Omit<CatchupRequest, "id" | "status" | "comment">) {
  const { requests } = story();
  change({ requests: [...requests, { ...request, id: `request-${requests.length + 1}`, status: "waiting" }] });
  tell("planToApprove", { coordinator: "/office" }, { person: { person: "teacher" }, title: requestTitle(request) });
}
const requestDecision = (r: CatchupRequest) =>
  ({ person: "coordinator" as const, type: "Catch-up plan", title: requestTitle(r), from: storyApprovals.catchup.from });
function updateRequest(id: string, values: Partial<CatchupRequest>) {
  change({ requests: story().requests.map((r) => (r.id === id ? { ...r, ...values } : r)) });
  return story().requests.find((r) => r.id === id);
}
export function approveRequest(id: string) {
  const before = story().requests.find((r) => r.id === id);
  const event = before ? eventFor(story(), before) : null;
  const request = updateRequest(id, { status: "approved" });
  if (!request) return;
  if (event) {
    addEvent(event);
    if (request.classId === CLASS5) tell("newDates", FAMILY, { subject: { subject: request.subjectId } });
  }
  tell("planApproved", { teacher: "/teacher/catch-up" }, { title: requestTitle(request) });
  decided(requestDecision(request), "approved");
}
export function sendRequestBack(id: string, text: string) {
  const request = updateRequest(id, { status: "sentBack", comment: text });
  if (!request) return;
  tell("planSentBack", { teacher: "/teacher/catch-up" }, { title: requestTitle(request) });
  decided(requestDecision(request), "sentBack", text);
}
export function remind(id: string) {
  const { reminders } = story();
  if (!reminders.includes(id)) change({ reminders: [...reminders, id] });
}

/* The year plan of any class */

export function moveLesson(lessonId: string, to: Slot) {
  addEvent({ type: "move", lessonId, to });
  const lesson = lessonOf(lessonId);
  if (story().planStatus !== "published" || !lesson) return;
  const classId = classOf(lessonId);
  // Only people with an account can be told: Tuli's family, and the teacher of these lessons.
  const links = {
    ...(classId === CLASS5 ? FAMILY : {}),
    ...(lesson.subjectId === MATHS && teacherClasses.includes(classId) ? { teacher: "/teacher/calendar" } : {}),
  };
  if (Object.keys(links).length === 0) return;
  const values: Record<string, NewsValue> = { subject: { subject: lesson.subjectId }, className: { className: classId }, slot: { slot: to } };
  tell(lesson.kind === "test" ? "testMoved" : "lessonMoved", links, values);
}
export function lockLesson(lessonId: string, on: boolean) {
  change({ planEvents: [...story().planEvents, { type: "lock", lessonId, on }] });
}

/* Scene 5: prepare the test */

export const decideQuestion = (id: string, decision: QuestionDecision) =>
  change({ questionDecisions: { ...story().questionDecisions, [id]: decision } });
/** Opens a checked question again. */
export const reopenQuestion = (id: string) => change({ questionDecisions: without(story().questionDecisions, id) });
export const approveQuestions = () => change({ questionsApproved: true, paperStatus: "waitingApproval" });
export function approvePaper() {
  change({ paperStatus: "approved" });
  tell("paperApproved", { teacher: "/teacher/questions" });
  decidedStory("paper", "approved");
}
export function sendPaperBack(text: string) {
  change({ questionsApproved: false, paperStatus: "draft", ...comment("paper", text) });
  tell("paperSentBack", { teacher: "/teacher/questions" });
  decidedStory("paper", "sentBack", text);
}

/* Scene 6: take the test */

export function startExam() {
  change({ examStatus: "inProgress" });
  setTime("10:30");
}
export const answerQuestion = (questionId: string, answer: string) =>
  change({ examAnswers: { ...story().examAnswers, [questionId]: answer } });
/** Remembers the time used while the test is not on screen. */
export const keepExamTime = (seconds: number) => change({ examSecondsUsed: seconds });
export const fillTuliAnswers = () => change({ examAnswers: { ...exam.tuliDemoAnswers.answers } });
export function submitExam() {
  change({ examStatus: "submitted", testTaken: true });
  setTime("10:52");
}

/* Scene 7: mark and publish */

export const setMark = (id: string, mark: number, reason = "") =>
  change({ markDecisions: { ...story().markDecisions, [id]: { mark, reason } } });
/** Opens a checked answer again. */
export const reopenMark = (id: string) => change({ markDecisions: without(story().markDecisions, id) });
export const sendMarks = () => change({ marksStatus: "waitingApproval" });
export function publishResults() {
  change({ marksStatus: "published" });
  tell("resultsPublished", { teacher: "/teacher/marking" });
  decidedStory("results", "approved");
}
export function sendResultsBack(text: string) {
  change({ marksStatus: "waiting", ...comment("results", text) });
  tell("resultsSentBack", { teacher: "/teacher/marking" });
  decidedStory("results", "sentBack", text);
}
export function requestRemarking(request: RemarkRequest) {
  change({ remarkRequest: request });
  tell("remarkAsked", { examController: "/exams" }, { person: { person: "guardian" } });
}
const decideRemark = (status: Decision["status"], text = "") => {
  change({ queueDecisions: { ...story().queueDecisions, remark: status }, ...comment("remark", text) });
  tell("remarkAnswered", { guardian: "/guardian/results" });
  decidedStory("remark", status, text || undefined);
};
export const acceptRemarking = () => decideRemark("approved");
export const sendRemarkingBack = (text: string) => decideRemark("sentBack", text);

/** Gives a student who was absent another date for the test. */
export function setMakeUp(key: string, slot: Slot, lessonId: string, tuli: boolean) {
  change({ makeUps: { ...story().makeUps, [key]: slot } });
  const subject = lessonOf(lessonId)?.subjectId ?? "";
  if (tuli) tell("makeUp", { student: "/student/results", guardian: "/guardian/results" }, { subject: { subject }, slot: { slot } });
}

/* Scene 8: closure */

export const draftClosurePlan = () => change({ closureStatus: "draft" });
export function publishClosure() {
  change({ closureStatus: "published", planVersion: "v3", changesConfirmed: false });
  tell("closure", { teacher: "/teacher/calendar" });
  decidedStory("closure", "approved");
}
export const confirmChanges = () => change({ changesConfirmed: true });

/* Any time */

/** One of the everyday items in data/approvals.json. */
export function decideQueueItem(id: string, status: Decision["status"], text?: string) {
  change({ queueDecisions: { ...story().queueDecisions, [id]: status } });
  const item = approvals.items.find((i) => i.id === id);
  if (item) decided({ person: item.forPersona, type: item.type, title: item.title, from: item.from }, status, text);
}
export function reportConcern(concern: Pick<Concern, "by" | "place" | "kind" | "text">) {
  const { concerns, now } = story();
  change({ concerns: [...concerns, { ...concern, id: `r${concerns.length + 1}`, at: now, status: "new", notes: [] }] });
  tell("concern", { safeguarding: "/safety" });
}
const updateConcern = (id: string, update: (concern: Concern) => Concern) =>
  change({ concerns: story().concerns.map((c) => (c.id === id ? update(c) : c)) });
export const noteConcern = (id: string, text: string) =>
  updateConcern(id, (c) => ({ ...c, status: "open", notes: [...c.notes, { at: story().now, text }] }));
export const closeConcern = (id: string, closed: boolean) => updateConcern(id, (c) => ({ ...c, status: closed ? "closed" : "open" }));
export const decideApplication = (id: string, status: ApplicationDecision["status"], text?: string) =>
  change({ applicationDecisions: { ...story().applicationDecisions, [id]: { status, on: dateOf(story().now), comment: text } } });
export const reopenApplication = (id: string) => change({ applicationDecisions: without(story().applicationDecisions, id) });
export function blockAccount(username: string, blocked: boolean) {
  const others = story().blockedAccounts.filter((u) => u !== username);
  change({ blockedAccounts: blocked ? [...others, username] : others });
}
export const setConsent = (kind: keyof StoryState["consent"], given: boolean) =>
  change({ consent: { ...story().consent, [kind]: given } });
export function markChangeSeen(key: string) {
  const { seenChanges } = story();
  if (!seenChanges.includes(key)) change({ seenChanges: [...seenChanges, key] });
}
export function markRead(ids: string[]) {
  const { readNotifications } = story();
  const fresh = ids.filter((id) => !readNotifications.includes(id));
  if (fresh.length > 0) change({ readNotifications: [...readNotifications, ...fresh] });
}
