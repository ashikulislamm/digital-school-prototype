import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Admission } from "./admission";

export const metadata: Metadata = { title: "Admission" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/admin" />
      <Admission />
    </div>
  );
}
