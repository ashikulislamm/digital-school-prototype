import type { QuestionDraft } from "@/lib/types";
import file from "@/data/question-drafts.json";

export const questionDrafts = file as unknown as QuestionDraft[];
