import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { MakeUpTests } from "./make-up";

export const metadata: Metadata = { title: "Make-up tests" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/exams/make-up" />
      <MakeUpTests />
    </div>
  );
}
