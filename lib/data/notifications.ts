import type { NotificationItem } from "@/lib/types";
import file from "@/data/notifications.json";

export const notifications = file as unknown as NotificationItem[];
