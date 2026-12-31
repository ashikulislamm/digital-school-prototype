import type { CatchupFile } from "@/lib/types";
import file from "@/data/catch-up.json";

export const catchup = file as unknown as CatchupFile;
