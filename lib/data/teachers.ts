import type { Teacher } from "@/lib/types";
import file from "@/data/teachers.json";

export const teachers = file as unknown as Teacher[];
