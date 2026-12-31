import type { PastClosuresFile } from "@/lib/types";
import file from "@/data/past-closures.json";

export const pastClosures = file as unknown as PastClosuresFile;
