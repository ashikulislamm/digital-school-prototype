/** Shapes of the files in data/. Dates are plain text such as "2027-04-19". */

export type IsoDate = string;
/** "2027-04-12T09:40", always school time, never converted. */
export type IsoDateTime = string;
export type Weekday = "Sun" | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";
export type Language = "en" | "bn";

export type PersonaId = "student" | "guardian" | "teacher" | "coordinator" | "examController" | "admin" | "safeguarding";
export interface Persona {
  id: PersonaId;
  role: string;
  name: string;
  roleBn: string;
  nameBn: string;
  /** Shown on the sign-in page. Nobody types it, and there is no real account behind it. */
  username: string;
  detail: string;
  home: string;
  device: "phone" | "laptop";
  studentId?: string;
  teacherId?: string;
}

/* Story */
export type SceneId = "plan" | "day" | "absent" | "catchup" | "paper" | "exam" | "results" | "closure";
export type PlanVersionId = "v1" | "v2" | "v3";
export type CatchupChoice = "A" | "B" | "C";
export interface StoryFlags {
  extractionApproved: boolean;
  calendarApproved: boolean;
  planStatus: "none" | "draft" | "published";
  planVersion: PlanVersionId;
  mathsClass: "planned" | "live" | "done";
  homeworkDone: boolean;
  absenceReported: boolean;
  catchupStatus: "none" | "needsChoice" | "waitingApproval" | "approved";
  catchupChoice: CatchupChoice | null;
  questionsApproved: boolean;
  paperStatus: "draft" | "waitingApproval" | "approved";
  examStatus: "notStarted" | "inProgress" | "submitted";
  marksStatus: "none" | "waiting" | "waitingApproval" | "published";
  closureStatus: "none" | "found" | "draft" | "published";
}
export interface Scene {
  id: SceneId;
  number: number;
  title: string;
  now: IsoDateTime;
  startAs: PersonaId;
  startRoute: string;
  about: string;
  preset: StoryFlags;
}
export interface StoryFile {
  note: string;
  flagValues: Partial<Record<keyof StoryFlags, (string | null)[]>>;
  scenes: Scene[];
}

/* Calendar */
export type DayType = "school" | "weekend" | "holiday" | "exam" | "closing";
export interface CalendarDay {
  date: IsoDate;
  day: Weekday;
  type: DayType;
  label: string;
  provisional: boolean;
}
export interface CalendarFile {
  note: string;
  summary: {
    calendarDays: number;
    weeklyOff: number;
    holidaysOnSchoolDays: number;
    examDays: number;
    closingDays: number;
    teachingDays: number;
    reserveDays: number;
    plannedDays: number;
  };
  examWindows: { name: string; start: IsoDate; end: IsoDate; classes?: number[] }[];
  days: CalendarDay[];
}

/* School */
export type ProgressStatus = "on-time" | "at-risk" | "behind";
export interface SchoolClass {
  id: string;
  name: string;
  nameBn: string;
  section: string;
  students: number;
  periodsPerDay: number;
  level: "Primary" | "Secondary";
  status: ProgressStatus;
  groups: string[];
}
export interface Subject {
  id: string;
  en: string;
  bn: string;
  family: string;
  /** First Bangla letter, for the subject mark. */
  mark: string;
}
export interface Teacher {
  id: string;
  name: string;
  /** Only for the teachers on student and guardian screens. */
  nameBn?: string;
  teaches: string;
  periodsPerWeek: number;
  initials: string;
}
export interface Student {
  id: string;
  roll: number;
  name: string;
  initials: string;
  classId: string;
  religionGroup: string;
  attendancePercent: number;
  joinsFrom: string;
}
export interface PeriodTime {
  period: number;
  start: string;
  end: string;
}
export interface ParallelGroup {
  group: string;
  subject: string;
  teacherId: string;
}
export interface RoutineEntry extends PeriodTime {
  classId: string;
  day: Weekday;
  subjectId: string;
  /** Missing when groups run at the same time; see `parallel`. */
  teacherId?: string;
  parallel?: ParallelGroup[];
}
export interface TimetableFile {
  note: string;
  periodTimes: PeriodTime[];
  breakAfterPeriod: number;
  entries: RoutineEntry[];
}

/* Lessons and the year plan */
export interface Slot {
  date: IsoDate;
  period: number;
}
export interface Lesson extends Slot {
  id: string;
  subjectId: string;
  unit: number;
  unitName: string;
  lesson: number;
  title: string;
  kind: "lesson" | "revision" | "test" | "reserve";
  /** Fixed at the morning of 19 April. Screens use the demo clock instead. */
  status: "done" | "missed" | "planned";
  recordingMinutes?: number;
}
export interface LessonMove {
  id: string;
  title: string;
  subjectId?: string;
  from: Slot;
  to: Slot;
}
export interface PlanVersion {
  id: "v2" | "v3";
  label: string;
  effectiveFrom: IsoDate;
  changes: LessonMove[];
  reservePeriodsUsed: string[];
  reservePeriodsLost?: string[];
}
export interface Class5File {
  note: string;
  teachingLessons: number;
  reservePeriods: number;
  lessons: Lesson[];
  planVersions: PlanVersion[];
}

/** A lesson with its place in the live plan. */
export interface PlannedLesson extends Slot {
  lesson: Lesson;
  /** Where it was in the first plan, when it has moved. */
  movedFrom?: Slot;
  /** The class that did not take place on this date. */
  notHeld?: boolean;
  /** Only a part of the lesson was taught. The rest needs another period. */
  partly?: boolean;
  /** Given as a recording, outside the routine. */
  recordingOnly?: boolean;
  /** The coordinator keeps it on its date. */
  locked?: boolean;
}
/** Something that changes the plan of one class. They are applied one after the other, on top of the published plan. */
export type PlanEvent =
  | { type: "notHeld" | "partly"; lessonId: string; at: Slot }
  | { type: "catchup"; subjectId: string; lessons: { id: string; at: Slot }[]; from: Slot; fixed: Record<string, Slot> }
  | { type: "recording"; lessonIds: string[]; date: IsoDate }
  | { type: "move"; lessonId: string; to: Slot }
  | { type: "lock"; lessonId: string; on: boolean };

/** One period of one class on one date. */
export interface ClassSlot extends Slot {
  classId: string;
}
export type LessonOutcome = "done" | "partlyDone" | "notHeld";
export interface ClassLog {
  status: "live" | "done";
  outcome?: LessonOutcome;
}
/** How a missed lesson is taught after all. */
export type CatchupWay = "moveOn" | "recording" | "ownDates";
export interface CatchupRequest {
  id: string;
  classId: string;
  subjectId: string;
  /** The lessons that need a new date, all of one class. */
  lessonIds: string[];
  way: CatchupWay;
  dates: Record<string, Slot>;
  note: string;
  status: "waiting" | "approved" | "sentBack";
  comment?: string;
}
export type NewsValue =
  | string | { lesson: string } | { slot: Slot } | { dates: IsoDate[] } | { subject: string } | { className: string } | { person: PersonaId };
/** A message that follows from something done on screen. Its words are in data/strings.json, under "news". */
export interface News {
  id: string;
  at: IsoDateTime;
  key: string;
  links: Partial<Record<PersonaId, string>>;
  values: Record<string, NewsValue>;
}
export interface Decision {
  id: string;
  person: PersonaId;
  at: IsoDateTime;
  type: string;
  title: string;
  from: string;
  status: "approved" | "sentBack";
  comment?: string;
}
export interface ApprovalHistoryFile {
  note: string;
  items: Decision[];
}
/** One topic of a class outside Class 5. It ends with a revision lesson and a test, unless `test` is false. */
export interface ClassTopic {
  name?: string;
  /** In Classes 9 and 10: the topic of each group in the same periods. */
  names?: Record<string, string>;
  lessons: number;
  test?: false;
  /** After which period of the topic a reserve period follows. */
  reserveAfter?: number[];
}
export interface ClassTopicsFile {
  note: string;
  /** The last day with lessons, when a class stops before the others. */
  lastDay: Record<string, IsoDate>;
  classes: Record<string, Record<string, ClassTopic[]>>;
}
export interface MissedLesson {
  id: string;
  classId: string;
  subjectId: string;
  title: string;
  missed: Slot;
  reason: string;
  teacherId: string;
  way: string | null;
  plannedOn: IsoDate | null;
  newDate: Slot | null;
}
export interface MissedLessonsFile {
  note: string;
  deadlineSchoolDays: number;
  items: MissedLesson[];
}
export interface EarlierTestsFile {
  note: string;
  totalMarks: number;
  items: { lessonId: string; publishedOn: IsoDate; marks: Record<string, number | null>; tuliComment: LocalText | null }[];
}
export interface PastClosuresFile {
  note: string;
  items: { id: string; title: string; source: string; dates: IsoDate[]; periodsLost: number; newPlanOn: IsoDate }[];
}
export interface OtherStudentsFile {
  note: string;
  classes: Record<string, string[]>;
}
export interface Application {
  id: string;
  child: string;
  classId: string;
  guardian: string;
  joinsFrom: string;
  appliedOn: IsoDate;
  documents: string[];
  placement: string;
}
export interface ApplicationDecision {
  status: "accepted" | "refused" | "documentAsked";
  on: IsoDate;
  comment?: string;
}
export interface ApplicationsFile {
  note: string;
  needed: string[];
  items: Application[];
  decided: (Application & ApplicationDecision)[];
  placesInClass: number;
}
export interface Concern {
  id: string;
  at: IsoDateTime;
  by: PersonaId;
  place: string;
  kind: string;
  text: string;
  status: "new" | "open" | "closed";
  notes: { at: IsoDateTime; text: string }[];
}
export interface ConcernsFile {
  note: string;
  kinds: ({ id: string } & LocalText)[];
  items: Concern[];
}

/** The same text in both languages. */
export type LocalText = Record<Language, string>;
/** A bar cut into equal parts. `shaded` holds the parts of each fraction, one after the other. */
export interface FractionSlide {
  title: LocalText;
  parts: number;
  shaded: number[];
  sum: string;
  text: LocalText;
}
export interface QuickCheck {
  lessonId: string;
  question: string;
  options: string[];
  answer: string;
  explain: LocalText;
}
export interface Homework {
  lessonId: string;
  title: LocalText;
  sums: string[];
}
export interface LessonContentFile {
  note: string;
  topicSlides: { unitName: string; slides: FractionSlide[] }[];
  /** Who missed the class on 12 April. */
  attendance: { lessonId: string; absentRolls: number[] };
  quickCheck: QuickCheck;
  homework: Homework[];
  homeworkBySubject: Record<string, LocalText>;
  otherSlides: { title: LocalText; text: LocalText }[];
  selfCheck: { question: LocalText; options: ({ id: string } & LocalText)[]; thanks: LocalText };
  usuallyAbsent: Record<string, number[]>;
}

/* Progress */
export interface ProgressValue {
  slack: number;
  reserveLeft: number;
  status: ProgressStatus;
}
export interface SubjectProgress extends ProgressValue {
  classId: string;
  subjectId: string;
}
export type Class5MathsStage =
  | "normal"
  | "afterMissedLessons"
  | "afterPlanApproved"
  | "afterPlanBApproved"
  | "afterClosure";
export interface ProgressFile {
  note: string;
  subjects: SubjectProgress[];
  class5MathsByStory: Record<Class5MathsStage, ProgressValue>;
}

/* Scene files */
/** One line of a scanned page. Square brackets mark what is hard to read. */
export interface ScanLine {
  text: string;
  periods: string;
}
export interface FlaggedLine {
  id: string;
  page: number;
  read: string;
  suggested: string;
  reason: string;
  confidence: number;
  scan: { heading: string; lines: ScanLine[]; total?: string };
}
export interface SourcesFile {
  watchList: {
    id: string;
    name: string;
    publisher: string;
    frequency: string;
    lastChecked: string;
    state: "new" | "same";
    newFiles: number;
  }[];
  extraction: {
    note: string;
    document: string;
    lessonsFound: number;
    flagged: FlaggedLine[];
  };
}
export interface AbsencePeriod extends Slot {
  start: string;
  classId: string;
  checked: { teacherId: string; free: boolean }[];
  substituteId: string | null;
  result: "missed" | "covered";
}
export interface AbsenceFile {
  teacherId: string;
  reportedAt: string;
  dates: IsoDate[];
  reason: string;
  periods: AbsencePeriod[];
}
export interface CatchupOption {
  id: CatchupChoice;
  title: string;
  recommended: boolean;
  summary: string;
  reason: string;
  timeline: { date: IsoDate; period: number | null; title: string; how: string }[];
  cost: { reservePeriods: number; testMovesBySchoolDays: number; extraLoadToday: number };
  approvals: string[];
  note?: string;
  backOnPlanBy: IsoDate;
  /** Options B and C only. Option A is plan version v2. */
  changes?: LessonMove[];
  asRecording?: { id: string; date: IsoDate }[];
  taughtLater?: string[];
  reservePeriodsUsed?: string[];
}
export interface CatchupFile {
  classId: string;
  subjectId: string;
  unitName: string;
  today: IsoDate;
  lessonsLeft: { id: string; title: string; state: string }[];
  normalPeriodsLeft: number;
  shortBy: number;
  testPlanned: Slot;
  options: CatchupOption[];
}
export interface QuestionDraft {
  id: string;
  skill: string;
  text: string;
  answer: string;
  source: string;
  difficulty: string;
  problem: string | null;
  /** For a draft with a wrong answer: the right one, and what the teacher is asked. */
  corrected?: string;
  warning?: string;
}
export type QuestionType = "choice" | "truefalse" | "number" | "text" | "written";
export interface Question {
  id: string;
  slot: number;
  variant: string;
  type: QuestionType;
  skill: string;
  marks: number;
  text: string;
  answer: string;
  options?: string[];
  hint?: string;
  guide?: string[];
  note?: string;
  /** Tuli's own eight questions only. */
  textBn?: string;
  answerBn?: string;
  hintBn?: string;
}
export interface ExamFile {
  id: string;
  title: string;
  classId: string;
  subjectId: string;
  minutes: number;
  totalMarks: number;
  objectiveMarks: number;
  writtenMarks: number;
  plannedDate: Slot;
  movedDate: Slot;
  blueprint: {
    slot: number;
    skill: string;
    type: string;
    marks: number;
    difficulty: string;
    fromTextbookExercise: boolean;
  }[];
  bankTarget: number;
  note: string;
  questions: Question[];
  studentSets: { studentId: string; questionIds: string[] }[];
  tuliDemoAnswers: { note: string; answers: Record<string, string> };
}
export interface WrittenAnswer {
  id: string;
  studentId: string;
  questionId: string;
  answer: string;
  suggestedMark: number;
  maxMark: number;
  suggestionReason: string;
  confidence: number;
  expectedFinalMark: number;
  /** The reason for the change, when the story starts after the marking. */
  expectedReason?: string;
  teacherNote: string;
}
export interface SubmissionsFile {
  note: string;
  alreadyChecked: number;
  items: WrittenAnswer[];
}
export interface StudentMarks {
  studentId: string;
  objective: number;
  written: number;
  total: number;
}
export interface ResultsFile {
  examId: string;
  totalMarks: number;
  classAverage: number;
  students: StudentMarks[];
  skillPercent: { skill: string; percentCorrect: number }[];
  classWeakSkill: string;
  tuli: StudentMarks & {
    weakSkill: string;
    teacherComment: string;
    teacherCommentBn: string;
    helpAtHome: LocalText;
    practice: { text: string; textBn: string; answer: string; explain: string; explainBn: string }[];
  };
  termSoFar: { subjectId: string; continuous: number; tests: number }[];
  termOutOf: { continuous: number; tests: number };
  termNote: string;
}
export interface ClosureFile {
  notice: { title: string; source: string; foundAt: string; dates: IsoDate[] };
  affectedClasses: { classId: string; periodsLost: number }[];
  totalPeriodsLost: number;
  class5: {
    moved: (LessonMove & { subjectId: string; backOnPlanBy: IsoDate })[];
    reservePeriodsLost: number;
    allLaterChanges: number;
  };
  sms: Record<Language, string>;
}
export interface ApprovalItem {
  id: string;
  type: string;
  title: string;
  waiting: string;
  forPersona: PersonaId;
  from: string;
  scenes: SceneId[];
}
export interface ApprovalsFile {
  note: string;
  items: ApprovalItem[];
}
export interface NotificationItem {
  id: string;
  persona: PersonaId;
  scene: SceneId;
  title: string;
  body: string;
  /** For the student and the guardian. */
  titleBn?: string;
  bodyBn?: string;
  link: string;
  channel: "app" | "sms";
  /** Written for people. The matching check is in lib/story/selectors.ts. */
  showWhen: string | null;
}
export interface StringsFile {
  note: string;
  strings: Record<string, Record<Language, string>>;
}
