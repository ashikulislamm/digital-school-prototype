"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { LogOut, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { personas } from "@/lib/data";
import { translate } from "@/lib/text/translate";
import type { Language, PersonaId } from "@/lib/types";
import { ConcernDialog, concernLabel } from "./concern-dialog";

const item = "flex min-h-tap w-full cursor-pointer items-center gap-3 px-4 text-left outline-none data-highlighted:bg-board-tint";

/** Who is signed in, a way to report a concern, and the way out. */
export function ProfileMenu({ person, lang }: { person: PersonaId; lang: Language }) {
  const [reporting, setReporting] = useState(false);
  const who = personas.find((p) => p.id === person);
  const bangla = lang === "bn";
  const name = (bangla ? who?.nameBn : who?.name) ?? "";
  const role = bangla ? who?.roleBn : who?.role;
  const initials = who?.name.split(" ").map((part) => part.charAt(0)).join("");
  return (
    <>
      <Menu.Root>
        <Menu.Trigger aria-label={translate(lang, "profile.name", { name })} className="flex min-h-tap shrink-0 items-center gap-3 rounded-control px-1 hover:bg-board-tint">
          <span className="hidden text-right leading-tight tablet:block">
            <span className="block font-medium">{name}</span>
            <span className="text-ink-2">{role}</span>
          </span>
          <span aria-hidden lang="en" className="grid size-10 shrink-0 place-items-center rounded-control bg-board font-medium text-on-dark">{initials}</span>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content lang={lang} align="end" sideOffset={4} collisionPadding={16} className="z-40 min-w-64 rounded-control border bg-paper py-2 shadow-float">
            <Menu.Label className="border-b px-4 pt-1 pb-3 leading-snug">
              <span className="block font-medium">{name}</span>
              <span className="text-ink-2">{role}</span>
            </Menu.Label>
            {person !== "safeguarding" && (
              <Menu.Item onSelect={() => setReporting(true)} className={item}><ShieldAlert aria-hidden size={20} />{concernLabel(person, lang)}</Menu.Item>
            )}
            <Menu.Item asChild>
              <Link href="/" className={item}><LogOut aria-hidden size={20} />{translate(lang, "profile.signOut")}</Link>
            </Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
      <ConcernDialog person={person} place="Not about one class" lang={lang} open={reporting} onClose={() => setReporting(false)} />
    </>
  );
}
