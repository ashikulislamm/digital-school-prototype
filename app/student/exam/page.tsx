import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { TopicTest } from "./topic-test";

export const metadata: Metadata = { title: "Topic test" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/student/exam" />
      <Suspense><TopicTest /></Suspense>
    </div>
  );
}
