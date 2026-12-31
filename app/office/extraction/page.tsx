import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { CheckLessons } from "./check";

export const metadata: Metadata = { title: "Check the lessons" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office/extraction" />
      <Suspense><CheckLessons /></Suspense>
    </div>
  );
}
