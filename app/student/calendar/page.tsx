import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { YearCalendar } from "@/components/shell/year-calendar";

export const metadata: Metadata = { title: "My year" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/student/calendar" />
      <Suspense><YearCalendar person="student" /></Suspense>
    </div>
  );
}
