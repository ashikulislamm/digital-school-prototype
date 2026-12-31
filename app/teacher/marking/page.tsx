import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Marking } from "./marking";

export const metadata: Metadata = { title: "Check written answers" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/teacher/marking" />
      <Suspense><Marking /></Suspense>
    </div>
  );
}
