import type { SourcesFile } from "@/lib/types";
import file from "@/data/sources.json";

export const sources = file as unknown as SourcesFile;
