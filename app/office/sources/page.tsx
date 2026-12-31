import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenTitle } from "@/components/shell/screen-title";
import { OfficialFiles } from "./files";

export const metadata: Metadata = { title: "Official files" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/office/sources" />
      <Suspense><OfficialFiles /></Suspense>
    </div>
  );
}
