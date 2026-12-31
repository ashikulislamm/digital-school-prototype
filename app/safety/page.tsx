import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Reports } from "./reports";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/safety" />
      <Reports />
    </div>
  );
}
