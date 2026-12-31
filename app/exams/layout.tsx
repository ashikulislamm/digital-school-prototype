import type { ReactNode } from "react";
import { DeskShell } from "@/components/shell/desk-shell";

export default function Layout({ children }: { children: ReactNode }) {
  return <DeskShell person="examController">{children}</DeskShell>;
}
