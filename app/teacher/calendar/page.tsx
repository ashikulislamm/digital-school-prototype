import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { TeacherCalendar } from "./week";

export const metadata: Metadata = { title: "Calendar" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/teacher/calendar" />
      <Suspense><TeacherCalendar /></Suspense>
    </div>
  );
}
