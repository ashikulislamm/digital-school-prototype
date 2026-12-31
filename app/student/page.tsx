import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { StudentToday } from "./today";

export const metadata: Metadata = { title: "Today" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/student" detailKey="common.class5" />
      <StudentToday />
    </div>
  );
}
