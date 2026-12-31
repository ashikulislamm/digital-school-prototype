import type { ReactNode } from "react";
import { FamilyShell } from "@/components/shell/family-shell";

export default function Layout({ children }: { children: ReactNode }) {
  return <FamilyShell person="guardian">{children}</FamilyShell>;
}
