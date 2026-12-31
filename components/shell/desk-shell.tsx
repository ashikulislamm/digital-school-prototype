"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { Menu as MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { activeMenuPath, menus } from "@/lib/routes";
import type { PersonaId } from "@/lib/types";
import { Bell } from "./bell";
import { ProfileMenu } from "./profile-menu";
import { PrototypeBadge } from "./prototype-badge";
import { SideBar } from "./side-bar";
import { PersonOnScreen } from "./story-ready";

export function DeskShell({ person, children }: { person: PersonaId; children: ReactNode }) {
  const active = activeMenuPath(usePathname());
  const items = menus[person];
  return (
    <div className="min-h-dvh desk:grid desk:grid-cols-[216px_minmax(0,1fr)]">
      <PersonOnScreen person={person} />
      <aside className="on-dark hidden bg-board-deep text-on-dark desk:block">
        <SideBar name="Digital School" label="Main menu" items={items} active={active} />
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-16 items-center gap-2 border-b bg-paper px-4 tablet:gap-3 tablet:px-8">
          <Menu.Root>
            <Menu.Trigger className="-ml-2 inline-flex min-h-tap items-center gap-2 rounded-control px-2 font-medium desk:hidden">
              <MenuIcon aria-hidden size={22} /> Menu
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content align="start" sideOffset={4} className="z-40 min-w-56 rounded-control border bg-paper py-2 shadow-float">
                {items.map((item) => (
                  <Menu.Item key={item.path} asChild>
                    <Link
                      href={item.path}
                      aria-current={item.path === active ? "page" : undefined}
                      className={`flex min-h-tap items-center border-l-4 px-4 data-highlighted:bg-board-tint ${item.path === active ? "border-board font-medium" : "border-transparent"}`}
                    >
                      {item.label}
                    </Link>
                  </Menu.Item>
                ))}
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
          <PrototypeBadge />
          <div className="ml-auto flex items-center gap-1 text-sm tablet:gap-3">
            <Bell person={person} lang="en" />
            <ProfileMenu person={person} lang="en" />
          </div>
        </header>
        <main className="mx-auto max-w-page px-4 py-8 tablet:px-8">{children}</main>
      </div>
    </div>
  );
}
