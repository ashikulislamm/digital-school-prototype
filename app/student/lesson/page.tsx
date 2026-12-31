import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { OneLesson } from "./one-lesson";

export const metadata: Metadata = { title: "Lesson" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/student/lesson" />
      <Suspense><OneLesson /></Suspense>
    </div>
  );
}
