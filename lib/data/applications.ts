import type { ApplicationsFile } from "@/lib/types";
import file from "@/data/applications.json";

export const applications = file as unknown as ApplicationsFile;
