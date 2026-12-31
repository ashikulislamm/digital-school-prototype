import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { ReportAbsence } from "./report";

export const metadata: Metadata = { title: "Report absence" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/teacher/absence" />
      <ReportAbsence />
    </div>
  );
}
