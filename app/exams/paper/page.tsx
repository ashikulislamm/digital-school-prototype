import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Paper } from "./paper";

export const metadata: Metadata = { title: "Approve the paper" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/exams/paper" />
      <Suspense><Paper /></Suspense>
    </div>
  );
}
