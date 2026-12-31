import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { WeeklyRoutine } from "./routine";

export const metadata: Metadata = { title: "Weekly routine" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office/routine" />
      <Suspense><WeeklyRoutine /></Suspense>
    </div>
  );
}
