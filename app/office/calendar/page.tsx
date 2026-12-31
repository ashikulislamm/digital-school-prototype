import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { SchoolCalendar } from "./year";

export const metadata: Metadata = { title: "School calendar" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office/calendar" />
      <Suspense><SchoolCalendar /></Suspense>
    </div>
  );
}
