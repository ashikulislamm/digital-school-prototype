import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import { concerns, story } from "@/lib/data";
import type {
  AbsencePeriod, ApplicationDecision, CatchupRequest, ClassLog, Concern, Decision, IsoDateTime, Language, News, PersonaId,
  PlanEvent, Scene, SceneId, Slot, StoryFlags,
} from "@/lib/types";

export interface MarkDecision {
  mark: number;
  /** Given when the mark differs from the suggestion. */
  reason: string;
}
export interface QuestionDecision {
  status: "approved" | "sentBack";
  text: string;
  answer: string;
  /** Written with "Send back". */
  comment?: string;
}
/** The guardian asks for one answer to be checked again. */
export interface RemarkRequest {
  questionId: string;
  reason: string;
}

/** The teacher's own dates for the lessons of a catch-up plan. */
export interface OwnPlan {
  dates: Record<string, Slot>;
  note: string;
}

/** One state for all people. Only lib/story/actions.ts may change it. */
export interface StoryState extends StoryFlags {
  sceneId: SceneId;
  personId: PersonaId;
  now: IsoDateTime;
  language: Language;
  internetOn: boolean;

  /** Comments written with "Send back", by what was sent back. */
  comments: Partial<Record<"plan" | "catchup" | "paper" | "results" | "remark", string>>;
  /** "Check now" was used on the official files. */
  sourcesChecked: boolean;
  /** Names of files added by hand. The files themselves are never read. */
  uploadedFiles: string[];
  extractionAccepted: Record<string, string>;
  handUp: boolean;
  quickCheckAnswer: string | null;
  /** Classes that were started or finished on screen, by slotKey(). The Mathematics class of 12 April also sets `mathsClass`. */
  classLog: Record<string, ClassLog>;
  /** Who is absent, when the teacher corrected it. */
  attendance: Record<string, number[]>;
  /** The student's answer to "Did you understand?", by lesson. */
  selfChecks: Record<string, string>;
  /** Lessons whose homework is done, besides the sums of 12 April. */
  homeworkIds: string[];
  /** Periods without the teacher, reported on screen. The two days of the story are in data/absence.json. */
  cover: AbsencePeriod[];
  planEvents: PlanEvent[];
  requests: CatchupRequest[];
  /** Missed lessons that the coordinator asked the teacher about. */
  reminders: string[];
  /** Only the coordinator sees it. */
  absenceReason: string;
  ownCatchupPlan: OwnPlan | null;
  questionDecisions: Record<string, QuestionDecision>;

  examAnswers: Record<string, string>;
  /** How long the test has been open, for the time left. The demo clock does not run. */
  examSecondsUsed: number;
  /** True when someone finished the test in this demo. Otherwise Tuli's demo answers are used. */
  testTaken: boolean;
  markDecisions: Record<string, MarkDecision>;

  queueDecisions: Record<string, "approved" | "sentBack">;
  changesConfirmed: boolean;
  /** Places that have shown a change, so their "Updated" mark is gone. */
  seenChanges: string[];
  /** The answer is in `queueDecisions.remark`. */
  remarkRequest: RemarkRequest | null;
  consent: { account: boolean | null; recording: boolean | null };
  readNotifications: string[];
  /** Messages that follow from what was done on screen, oldest first. */
  news: News[];
  decisions: Decision[];
  /** Dates of make-up tests, by "lesson-student". */
  makeUps: Record<string, Slot>;
  applicationDecisions: Record<string, ApplicationDecision>;
  blockedAccounts: string[];
  concerns: Concern[];
}

export function sceneById(id: SceneId): Scene {
  const scene = story.scenes.find((s) => s.id === id);
  if (!scene) throw new Error(`Unknown scene "${id}"`);
  return scene;
}

/** Everything as it is at the start of a scene. */
export function stateForScene(id: SceneId): StoryState {
  const scene = sceneById(id);
  return {
    ...scene.preset,
    sceneId: scene.id,
    personId: scene.startAs,
    now: scene.now,
    language: "en",
    internetOn: true,
    comments: {},
    sourcesChecked: false,
    uploadedFiles: [],
    extractionAccepted: {},
    handUp: false,
    quickCheckAnswer: null,
    classLog: {},
    attendance: {},
    selfChecks: {},
    homeworkIds: [],
    cover: [],
    planEvents: [],
    requests: [],
    reminders: [],
    absenceReason: "",
    ownCatchupPlan: null,
    questionDecisions: {},
    examAnswers: {},
    examSecondsUsed: 0,
    testTaken: false,
    markDecisions: {},
    queueDecisions: {},
    changesConfirmed: false,
    seenChanges: [],
    remarkRequest: null,
    consent: { account: null, recording: null },
    readNotifications: [],
    news: [],
    decisions: [],
    makeUps: {},
    applicationDecisions: {},
    blockedAccounts: [],
    concerns: concerns.items.filter((c) => c.at < scene.now),
  };
}

/** Someone who signs in finds a normal school day. The presenter moves to the other days with the H key. */
export const initialState = (): StoryState => stateForScene("day");

/** Browser storage that never breaks the demo when it is blocked, full or damaged. */
const safeStorage: PersistStorage<StoryState> = {
  getItem(name) {
    try {
      const text = localStorage.getItem(name);
      return text ? (JSON.parse(text) as StorageValue<StoryState>) : null;
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch {
      // The demo still runs. It only forgets its place after a reload.
    }
  },
  removeItem(name) {
    try {
      localStorage.removeItem(name);
    } catch {
      // Nothing was saved, so there is nothing to remove.
    }
  },
};

export const useStory = create<StoryState>()(
  persist(initialState, {
    name: "digital-school-demo",
    version: 3,
    // A story saved by an older version starts again.
    migrate: () => initialState(),
    storage: safeStorage,
    // The first render must match the static HTML. StoryReady loads the saved state after it.
    skipHydration: true,
    // A reload must never leave the demo without internet.
    merge: (saved, current) => ({ ...current, ...(saved as Partial<StoryState>), internetOn: true }),
  }),
);
