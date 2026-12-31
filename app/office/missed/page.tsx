import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { MissedLessons } from "./missed";

export const metadata: Metadata = { title: "Missed lessons" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office/missed" />
      <MissedLessons />
    </div>
  );
}
