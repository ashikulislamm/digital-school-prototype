import type { ConcernsFile } from "@/lib/types";
import file from "@/data/concerns.json";

export const concerns = file as unknown as ConcernsFile;
