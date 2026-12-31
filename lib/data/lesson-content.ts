import type { LessonContentFile } from "@/lib/types";
import file from "@/data/lesson-content.json";

export const lessonContent = file as unknown as LessonContentFile;
