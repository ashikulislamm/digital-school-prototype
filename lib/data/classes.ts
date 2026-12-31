import type { SchoolClass } from "@/lib/types";
import file from "@/data/classes.json";

export const classes = file as unknown as SchoolClass[];
