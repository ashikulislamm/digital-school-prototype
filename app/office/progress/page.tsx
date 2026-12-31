import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { ProgressScreen } from "./progress";

export const metadata: Metadata = { title: "Progress" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office/progress" />
      <Suspense><ProgressScreen /></Suspense>
    </div>
  );
}
