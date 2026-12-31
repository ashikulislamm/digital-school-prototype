import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Permissions } from "./permissions";

export const metadata: Metadata = { title: "Your permission" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/guardian/consent" />
      <Permissions />
    </div>
  );
}
