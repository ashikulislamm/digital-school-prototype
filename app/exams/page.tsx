import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { ExamsQueue } from "./queue";

export const metadata: Metadata = { title: "Approvals" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/exams" />
      <Suspense><ExamsQueue /></Suspense>
    </div>
  );
}
