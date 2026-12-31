import type { Metadata } from "next";
import { StudentClass } from "./live-class";

export const metadata: Metadata = { title: "Live class" };

export default function Page() {
  return <StudentClass />;
}
