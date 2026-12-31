import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { GuardianResults } from "./results";

export const metadata: Metadata = { title: "Results" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/guardian/results" />
      <Suspense><GuardianResults /></Suspense>
    </div>
  );
}
