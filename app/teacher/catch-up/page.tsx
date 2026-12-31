import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { CatchUpPlans } from "./plans";

export const metadata: Metadata = { title: "Catch-up plan" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/teacher/catch-up" />
      <CatchUpPlans />
    </div>
  );
}
