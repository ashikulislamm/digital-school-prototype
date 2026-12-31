"use client";

import { CalendarDays, ClipboardCheck, House, MessageSquare, NotebookText, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { activeMenuPath, menus } from "@/lib/routes";
import { setLanguage } from "@/lib/story/actions";
import { unreadCount } from "@/lib/story/messages";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { digits } from "@/lib/text/dates";
import { Bell } from "./bell";
import { ProfileMenu } from "./profile-menu";
import { PrototypeBadge } from "./prototype-badge";
import { SideBar, type SideBarItem } from "./side-bar";
import { PersonOnScreen } from "./story-ready";

const icons: Record<string, LucideIcon> = {
  "nav.today": House,
  "nav.calendar": CalendarDays,
  "nav.lessons": NotebookText,
  "nav.results": ClipboardCheck,
  "nav.messages": MessageSquare,
};

/** Student and guardian screens: a bottom bar on phones and tablets, a side bar from laptop width. */
export function FamilyShell({ person, children }: { person: "student" | "guardian"; children: ReactNode }) {
  const { lang, t } = useText();
  const unread = useStory((s) => (person === "guardian" ? unreadCount(s, person) : 0));
  const active = activeMenuPath(usePathname());
  const other = lang === "en" ? "bn" : "en";
  const items = menus[person].map(({ path, labelKey = "" }): SideBarItem => {
    const count = digits(unread, lang);
    return {
      path,
      label: t(labelKey),
      icon: icons[labelKey],
      badge: labelKey === "nav.messages" && unread > 0 ? { count, text: t("messages.unread", { count }) } : undefined,
    };
  });
  return (
    <div lang={lang} className="min-h-dvh bg-paper laptop:grid laptop:grid-cols-[216px_minmax(0,1fr)] laptop:bg-page">
      <PersonOnScreen person={person} />
      <aside className="on-dark hidden bg-board-deep text-on-dark laptop:block">
        <SideBar name={t("common.school")} label={t("common.menu")} items={items} active={active} />
      </aside>
      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="flex items-center gap-1 border-b bg-paper px-4 py-1 tablet:gap-3 tablet:px-8 laptop:min-h-16">
          <PrototypeBadge lang={lang} />
          <button type="button" lang={other} onClick={() => setLanguage(other)} className="ml-auto min-h-tap rounded-control px-2 font-medium underline underline-offset-4 tablet:px-3">
            {t("common.language")}
          </button>
          <Bell person={person} lang={lang} />
          <ProfileMenu person={person} lang={lang} />
        </header>
        {/* The live class turns the whole area dark, on any width. */}
        <main className="flex flex-1 flex-col has-[[data-dark]]:bg-board-deep">
          <div className="mx-auto flex w-full max-w-page flex-1 flex-col px-4 py-6 tablet:px-8 laptop:py-8">{children}</div>
        </main>
        <nav aria-label={t("common.menu")} className="sticky bottom-0 z-10 grid grid-cols-4 border-t bg-paper laptop:hidden">
          {items.map(({ path, label, icon: Icon = House, badge }) => {
            const current = path === active;
            return (
              <Link
                key={path}
                href={path}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center border-t-4 ${current ? "border-board font-medium text-ink" : "border-transparent text-ink-2"}`}
              >
                <span className="relative">
                  <Icon aria-hidden size={22} />
                  {badge && (
                    <span aria-hidden className="absolute -top-2 left-4 min-w-5 rounded-control bg-board px-1 text-center text-sm leading-5 font-medium text-on-dark">{badge.count}</span>
                  )}
                </span>
                <span className="leading-tight">
                  {label}
                  {badge && <span className="sr-only">, {badge.text}</span>}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
