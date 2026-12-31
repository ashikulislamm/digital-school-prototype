import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { TeacherToday } from "./today";

export const metadata: Metadata = { title: "Today" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/teacher" />
      <TeacherToday />
    </div>
  );
}
