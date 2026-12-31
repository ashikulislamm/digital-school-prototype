import type { ApprovalsFile } from "@/lib/types";
import file from "@/data/approvals.json";

export const approvals = file as unknown as ApprovalsFile;
