import type { MissedLessonsFile } from "@/lib/types";
import file from "@/data/missed-lessons.json";

export const missedLessons = file as unknown as MissedLessonsFile;
