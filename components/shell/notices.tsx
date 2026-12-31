"use client";

import Link from "next/link";
import { Notice } from "@/components/school/notice";
import { StatusLabel } from "@/components/school/status-label";
import { noticesFor } from "@/lib/story/notices";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { useUnseenChange } from "./updated";

/** What changed for Tuli. Shows nothing on a normal day. */
export function Notices({ person }: { person: "student" | "guardian" }) {
  const story = useStory();
  const { lang, t } = useText();
  const change = useUnseenChange(`${person}-today`);
  const notices = noticesFor(story, lang, person);
  if (notices.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2">
      {notices.map((notice) => (
        <Notice key={notice.id} tone={notice.tone} title={notice.title} label={notice.change === change && <StatusLabel status="updated" lang={lang} />}>
          <p>{notice.body}</p>
          {(notice.date || notice.result) && (
            <Link
              href={notice.date ? `/${person}/calendar?date=${notice.date}` : `/${person}/results`}
              className="inline-flex min-h-tap items-center font-medium underline underline-offset-4"
            >
              {t(notice.date ? "notice.calendar" : "notice.result")}
            </Link>
          )}
        </Notice>
      ))}
    </ul>
  );
}
