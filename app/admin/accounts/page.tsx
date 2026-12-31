import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { Accounts } from "./accounts";

export const metadata: Metadata = { title: "Accounts" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/admin/accounts" />
      <Accounts />
    </div>
  );
}
