import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { GuardianToday } from "./today";

export const metadata: Metadata = { title: "Today" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/guardian" />
      <GuardianToday />
    </div>
  );
}
