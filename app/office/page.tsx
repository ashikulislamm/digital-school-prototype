import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { OfficeQueue } from "./queue";

export const metadata: Metadata = { title: "Approvals" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office" />
      <Suspense><OfficeQueue /></Suspense>
    </div>
  );
}
