import type { TimetableFile } from "@/lib/types";
import file from "@/data/timetable.json";

export const timetable = file as unknown as TimetableFile;
