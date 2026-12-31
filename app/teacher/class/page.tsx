import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { TeachClass } from "./teach";

export const metadata: Metadata = { title: "Teach" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/teacher/class" />
      <TeachClass />
    </div>
  );
}
