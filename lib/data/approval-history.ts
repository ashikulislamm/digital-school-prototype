import type { ApprovalHistoryFile } from "@/lib/types";
import file from "@/data/approval-history.json";

export const approvalHistory = file as unknown as ApprovalHistoryFile;
