import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { YearCalendar } from "@/components/shell/year-calendar";

export const metadata: Metadata = { title: "Calendar" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/guardian/calendar" />
      <Suspense><YearCalendar person="guardian" /></Suspense>
    </div>
  );
}
