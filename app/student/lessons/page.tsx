import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { LessonBrowser } from "./lesson-browser";

export const metadata: Metadata = { title: "Lessons" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/student/lessons" />
      <Suspense><LessonBrowser /></Suspense>
    </div>
  );
}
