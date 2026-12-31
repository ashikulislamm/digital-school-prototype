import type { Metadata } from "next";
import { ScreenTitle } from "@/components/shell/screen-title";
import { MessageList } from "./message-list";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <ScreenTitle path="/guardian/messages" />
      <MessageList />
    </div>
  );
}
