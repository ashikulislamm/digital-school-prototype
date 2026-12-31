import type { SubmissionsFile } from "@/lib/types";
import file from "@/data/submissions.json";

export const submissions = file as unknown as SubmissionsFile;
