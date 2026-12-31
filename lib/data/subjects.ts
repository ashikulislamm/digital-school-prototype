import type { Subject } from "@/lib/types";
import file from "@/data/subjects.json";

export const subjects = file as unknown as Subject[];
