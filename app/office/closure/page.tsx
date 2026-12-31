import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Closure } from "./closure";

export const metadata: Metadata = { title: "Closures" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office/closure" />
      <Closure />
    </div>
  );
}
