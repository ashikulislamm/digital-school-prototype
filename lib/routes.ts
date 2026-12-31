import type { PersonaId } from "@/lib/types";

export interface Screen {
  path: string;
  /** English title. Student and guardian screens use `titleKey` from data/strings.json. */
  title: string;
  titleKey?: string;
}
export interface MenuItem {
  path: string;
  label: string;
  labelKey?: string;
}

export const screens: Record<PersonaId, Screen[]> = {
  student: [
    { path: "/student", title: "Today", titleKey: "nav.today" },
    { path: "/student/class", title: "Live class", titleKey: "title.studentClass" },
    { path: "/student/calendar", title: "My year", titleKey: "title.studentCalendar" },
    { path: "/student/lessons", title: "Lessons", titleKey: "nav.lessons" },
    { path: "/student/lesson", title: "Lesson", titleKey: "title.studentLesson" },
    { path: "/student/exam", title: "Topic test", titleKey: "title.studentExam" },
    { path: "/student/results", title: "Results", titleKey: "nav.results" },
  ],
  guardian: [
    { path: "/guardian", title: "Today", titleKey: "nav.today" },
    { path: "/guardian/calendar", title: "Calendar", titleKey: "nav.calendar" },
    { path: "/guardian/results", title: "Results", titleKey: "nav.results" },
    { path: "/guardian/messages", title: "Messages", titleKey: "nav.messages" },
    { path: "/guardian/consent", title: "Your permission", titleKey: "title.guardianConsent" },
  ],
  teacher: [
    { path: "/teacher", title: "Today" },
    { path: "/teacher/class", title: "Teach" },
    { path: "/teacher/absence", title: "Report absence" },
    { path: "/teacher/catch-up", title: "Catch-up plan" },
    { path: "/teacher/questions", title: "Questions" },
    { path: "/teacher/marking", title: "Marking" },
    { path: "/teacher/calendar", title: "Calendar" },
  ],
  coordinator: [
    { path: "/office", title: "Approvals" },
    { path: "/office/sources", title: "Official files" },
    { path: "/office/extraction", title: "Check the lessons" },
    { path: "/office/calendar", title: "School calendar" },
    { path: "/office/plan", title: "Year plan" },
    { path: "/office/routine", title: "Weekly routine" },
    { path: "/office/progress", title: "Progress" },
    { path: "/office/missed", title: "Missed lessons" },
    { path: "/office/closure", title: "Closures" },
  ],
  examController: [
    { path: "/exams", title: "Approvals" },
    { path: "/exams/paper", title: "Papers" },
    { path: "/exams/results", title: "Results" },
    { path: "/exams/make-up", title: "Make-up tests" },
  ],
  admin: [
    { path: "/admin", title: "Admission" },
    { path: "/admin/accounts", title: "Accounts" },
  ],
  safeguarding: [{ path: "/safety", title: "Reports" }],
};

export const menus: Record<PersonaId, MenuItem[]> = {
  student: [
    { path: "/student", label: "Today", labelKey: "nav.today" },
    { path: "/student/calendar", label: "Calendar", labelKey: "nav.calendar" },
    { path: "/student/lessons", label: "Lessons", labelKey: "nav.lessons" },
    { path: "/student/results", label: "Results", labelKey: "nav.results" },
  ],
  guardian: [
    { path: "/guardian", label: "Today", labelKey: "nav.today" },
    { path: "/guardian/calendar", label: "Calendar", labelKey: "nav.calendar" },
    { path: "/guardian/results", label: "Results", labelKey: "nav.results" },
    { path: "/guardian/messages", label: "Messages", labelKey: "nav.messages" },
  ],
  teacher: [
    { path: "/teacher", label: "Today" },
    { path: "/teacher/class", label: "Class" },
    { path: "/teacher/catch-up", label: "Catch-up" },
    { path: "/teacher/questions", label: "Questions" },
    { path: "/teacher/marking", label: "Marking" },
    { path: "/teacher/calendar", label: "Calendar" },
  ],
  coordinator: [
    { path: "/office", label: "Approvals" },
    { path: "/office/sources", label: "Official files" },
    { path: "/office/plan", label: "Year plan" },
    { path: "/office/calendar", label: "Calendar" },
    { path: "/office/routine", label: "Routine" },
    { path: "/office/progress", label: "Progress" },
    { path: "/office/missed", label: "Missed lessons" },
    { path: "/office/closure", label: "Closures" },
  ],
  examController: [
    { path: "/exams", label: "Approvals" },
    { path: "/exams/paper", label: "Papers" },
    { path: "/exams/results", label: "Results" },
    { path: "/exams/make-up", label: "Make-up tests" },
  ],
  admin: [
    { path: "/admin", label: "Admission" },
    { path: "/admin/accounts", label: "Accounts" },
  ],
  safeguarding: [{ path: "/safety", label: "Reports" }],
};

/** The static export adds a slash at the end of each path. */
export const cleanPath = (path: string) => (path.length > 1 ? path.replace(/\/$/, "") : path);

/** Screens that are not in a menu keep their nearest menu item marked. */
const parentItem: Record<string, string> = {
  "/student/class": "/student",
  "/student/exam": "/student",
  "/student/lesson": "/student/lessons",
  "/guardian/consent": "/guardian",
  "/teacher/absence": "/teacher",
  "/office/extraction": "/office/sources",
};
export const activeMenuPath = (path: string) => parentItem[cleanPath(path)] ?? cleanPath(path);
