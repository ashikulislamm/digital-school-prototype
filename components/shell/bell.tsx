"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { Bell as BellIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { markRead } from "@/lib/story/actions";
import { dateOf, formatTime } from "@/lib/story/clock";
import { inbox } from "@/lib/story/messages";
import { useStory } from "@/lib/story/store";
import { digits, formatDay } from "@/lib/text/dates";
import { translate } from "@/lib/text/translate";
import type { Language, PersonaId } from "@/lib/types";

const SHOWN = 6;

/** The latest messages of this person, on every screen. Opening the list counts as reading them. */
export function Bell({ person, lang }: { person: PersonaId; lang: Language }) {
  const items = inbox(useStory(), person, lang);
  const [fresh, setFresh] = useState<string[]>([]);
  const t = (key: string, values?: Record<string, string>) => translate(lang, key, values);
  const count = digits(items.filter((m) => m.isNew).length, lang);
  const unread = items.some((m) => m.isNew);
  const onOpen = (open: boolean) => {
    if (!open) return;
    const ids = items.filter((m) => m.isNew).map((m) => m.id);
    setFresh(ids);
    markRead(ids);
  };
  return (
    <Menu.Root onOpenChange={onOpen}>
      <Menu.Trigger aria-label={unread ? `${t("bell.name")}, ${t("messages.unread", { count })}` : t("bell.name")} className="relative grid size-tap shrink-0 place-items-center rounded-control hover:bg-board-tint">
        <BellIcon aria-hidden size={22} />
        {unread && <span aria-hidden className="absolute top-1 right-1 min-w-5 rounded-control bg-board px-1 text-center text-sm leading-5 font-medium text-on-dark">{count}</span>}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content lang={lang} align="end" sideOffset={4} collisionPadding={16} className="z-40 max-h-(--radix-dropdown-menu-content-available-height) w-96 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-control border bg-paper shadow-float">
          <Menu.Label className="border-b px-4 py-3 font-display text-lg font-semibold">{t("bell.name")}</Menu.Label>
          {items.length === 0 && <Menu.Item disabled className="px-4 py-4">{t("bell.none")}</Menu.Item>}
          {items.slice(0, SHOWN).map((m) => (
            <Menu.Item key={m.id} asChild>
              <Link href={m.href} className="block border-b px-4 py-3 leading-snug outline-none last:border-b-0 data-highlighted:bg-board-tint">
                <span className="block text-ink-2">
                  {formatDay(dateOf(m.at), lang)}, {formatTime(m.at, lang)}
                  {fresh.includes(m.id) && <strong className="ml-2 font-medium text-ink">{t("messages.new")}</strong>}
                </span>
                <span className="block font-medium">{m.title}</span>
                {m.body && <span className="block">{m.body}</span>}
              </Link>
            </Menu.Item>
          ))}
          {person === "guardian" && items.length > SHOWN && (
            <Menu.Item asChild>
              <Link href="/guardian/messages" className="flex min-h-tap items-center px-4 font-medium underline underline-offset-4 outline-none data-highlighted:bg-board-tint">{t("bell.all")}</Link>
            </Menu.Item>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
