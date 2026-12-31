import { applications, classes, otherStudents, personas, teachers } from "@/lib/data";
import type { Application, ApplicationDecision } from "@/lib/types";
import { classStudents } from "./classes";
import { dateOf } from "./clock";
import { className } from "./rows";
import type { StoryState } from "./store";

/** Admission and accounts, for the system administrator. */

export interface ApplicationRow extends Application {
  decision?: ApplicationDecision;
  /** Papers that the guardian has not sent. */
  missing: string[];
}
/** Newest first. Applications of later days are not there yet. */
export function applicationRows(s: StoryState): ApplicationRow[] {
  const today = dateOf(s.now);
  const missing = (a: Application) => applications.needed.filter((d) => !a.documents.includes(d));
  const own = applications.items.map((a): ApplicationRow => ({ ...a, missing: missing(a), decision: s.applicationDecisions[a.id] }));
  const before = applications.decided.filter((a) => a.on <= today).map(({ status, on, ...a }): ApplicationRow => ({ ...a, missing: missing(a), decision: { status, on } }));
  return [...own, ...before].filter((a) => a.appliedOn <= today).sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));
}
/** Accepted on screen. The children of the year before are in the numbers already. */
const accepted = (s: StoryState) => applications.items.filter((a) => s.applicationDecisions[a.id]?.status === "accepted");
export const placesLeft = (s: StoryState, classId: string) =>
  applications.placesInClass - (classes.find((c) => c.id === classId)?.students ?? 0) - accepted(s).filter((a) => a.classId === classId).length;

/* Accounts */

export type AccountRole = "student" | "guardian" | "teacher" | "office";
export interface Account {
  username: string;
  name: string;
  role: AccountRole;
  detail: string;
  state: "active" | "blocked" | "noConsent";
}
const nameToUser = (name: string) => name.toLowerCase().replace(/[^a-z ]/g, "").trim().replaceAll(" ", ".");
const roll = (classId: string, number: number) => `${classId}-${String(number).padStart(2, "0")}`;

export function accounts(s: StoryState): Account[] {
  const tuli = personas.find((p) => p.id === "student")?.username;
  const pupils = ["c5", ...Object.keys(otherStudents.classes)].sort().flatMap((classId) => [
    ...classStudents(classId).map((x) => ({ username: roll(classId, x.roll), name: x.name, role: "student" as const, detail: `${className(classId)}, roll ${x.roll}` })),
    ...accepted(s).filter((a) => a.classId === classId).map((a, i) => {
      const next = classStudents(classId).length + i + 1;
      return { username: roll(classId, next), name: a.child, role: "student" as const, detail: `${className(classId)}, roll ${next}` };
    }),
  ]);
  const staff = teachers.map((x) => ({ username: nameToUser(x.name), name: x.name, role: "teacher" as const, detail: x.teaches }));
  const others = personas.filter((p) => p.id !== "student" && p.id !== "teacher").map((p) => ({ username: p.username, name: p.name, role: p.id === "guardian" ? ("guardian" as const) : ("office" as const), detail: p.id === "guardian" ? p.detail : p.role }));
  return [...others, ...staff, ...pupils].map((a) => ({
    ...a,
    state: s.blockedAccounts.includes(a.username) ? "blocked" : a.username === tuli && s.consent.account === false ? "noConsent" : "active",
  }));
}
