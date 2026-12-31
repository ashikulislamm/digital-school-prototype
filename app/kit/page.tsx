import type { Metadata } from "next";
import { PrototypeBadge } from "@/components/shell/prototype-badge";
import { Kit } from "./kit";

export const metadata: Metadata = { title: "Component kit", robots: { index: false } };

/** For the project team only. It is not in any menu. */
export default function KitPage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 desk:px-8">
      <header className="mb-8 flex flex-col items-start gap-4">
        <PrototypeBadge />
        <h1 className="text-xl desk:text-2xl">Component kit</h1>
        <p className="max-w-160">
          Every shared part in all its states, with the demo data. Student and guardian parts are in English and Bangla.
          Teacher and office parts are in English only.
        </p>
      </header>
      <Kit />
    </div>
  );
}
