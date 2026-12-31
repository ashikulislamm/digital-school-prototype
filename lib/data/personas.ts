import type { Persona } from "@/lib/types";
import file from "@/data/personas.json";

export const personas = file as unknown as Persona[];
