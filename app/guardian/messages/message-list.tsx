"use client";

import { useEffect, useState } from "react";
import { Bubble } from "@/components/school/bubble";
import { markRead } from "@/lib/story/actions";
import { dateOf } from "@/lib/story/clock";
import { inbox } from "@/lib/story/messages";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { formatDate } from "@/lib/text/dates";

/** Every message to Salma, newest first. */
export function MessageList() {
  const story = useStory();
  const { lang, t } = useText();
  const messages = inbox(story, "guardian", lang);
  // Messages count as read once the list is open, but keep their "New" label during this visit.
  const [fresh] = useState(() => new Set(messages.filter((m) => m.isNew).map((m) => m.id)));
  const ids = messages.map((m) => m.id).join();
  useEffect(() => markRead(ids.split(",").filter(Boolean)), [ids]);

  if (messages.length === 0) return <p>{t("messages.none")}</p>;
  return (
    <ol className="flex flex-col gap-5">
      {messages.map(({ id, at, title, body, sms }) => (
        <li key={id} className="max-w-[88%] tablet:grid tablet:max-w-none tablet:grid-cols-[16rem_minmax(0,1fr)] tablet:items-start tablet:gap-6">
          <p className="mb-1 flex flex-wrap gap-x-2 text-ink-2 tablet:mt-3">
            <span>{t(sms ? "messages.sms" : "messages.app")}, {formatDate(dateOf(at), lang)}</span>
            {fresh.has(id) && <strong className="font-medium text-ink">{t("messages.new")}</strong>}
          </p>
          <Bubble sms={sms}>
            <p className={body ? "font-medium" : ""}>{title}</p>
            {body && <p>{body}</p>}
          </Bubble>
        </li>
      ))}
    </ol>
  );
}
