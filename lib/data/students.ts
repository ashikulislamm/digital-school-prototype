import type { Student } from "@/lib/types";
import file from "@/data/students-class5.json";

export const students = file as unknown as Student[];
