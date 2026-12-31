import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { CheckQuestions } from "./check";

export const metadata: Metadata = { title: "Check questions" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/teacher/questions" />
      <Suspense><CheckQuestions /></Suspense>
    </div>
  );
}
