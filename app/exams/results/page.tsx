import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { ClassResults } from "./results";

export const metadata: Metadata = { title: "Approve the results" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/exams/results" />
      <Suspense><ClassResults /></Suspense>
    </div>
  );
}
