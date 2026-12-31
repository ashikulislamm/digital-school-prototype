"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { personas } from "@/lib/data";
import { setLanguage, switchPerson } from "@/lib/story/actions";
import { useStory } from "@/lib/story/store";
import { useText } from "@/lib/text";
import { PrototypeBadge } from "./prototype-badge";
import { SchoolYear } from "./school-year";

/**
 * Looks like a real sign-in page, with accounts that are ready to use. Nothing can be typed,
 * so nobody enters a real password here.
 */
export function SignIn() {
  const router = useRouter();
  const { lang, t } = useText();
  const [chosen, setChosen] = useState(personas[0]);
  const blocked = useStory((s) => s.blockedAccounts);
  const isBlocked = blocked.includes(chosen?.username ?? "");
  const other = lang === "en" ? "bn" : "en";
  const signIn = (event: FormEvent) => {
    event.preventDefault();
    if (chosen && !isBlocked) router.push(switchPerson(chosen.id));
  };
  return (
    <div lang={lang} className="min-h-dvh desk:grid desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <header className="flex flex-col gap-6 px-4 py-6 tablet:px-8 desk:py-12 laptop:px-16">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-lg font-semibold">{t("common.school")}</p>
          <PrototypeBadge lang={lang} />
        </div>
        <h1 className="max-w-160 text-2xl desk:mt-12 desk:text-3xl">{t("signIn.tagline")}</h1>
        <div className="hidden tablet:block"><SchoolYear lang={lang} /></div>
      </header>
      <main className="flex flex-col justify-center border-t bg-paper px-4 py-8 tablet:px-8 desk:min-h-dvh desk:border-t-0 desk:border-l laptop:px-12">
        <form onSubmit={signIn} className="mx-auto flex w-full max-w-120 flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">{t("signIn.title")}</h2>
            <button type="button" lang={other} onClick={() => setLanguage(other)} className="-mr-3 min-h-tap rounded-control px-3 font-medium underline underline-offset-4">
              {t("common.language")}
            </button>
          </div>
          <fieldset>
            <legend className="mb-2 font-medium">{t("signIn.account")}</legend>
            <div className="divide-y border-y">
              {personas.map((person) => (
                <label key={person.id} className="flex min-h-tap cursor-pointer items-center gap-3 px-2 py-2 leading-snug hover:bg-board-tint has-checked:bg-board-tint">
                  <input type="radio" name="account" checked={chosen === person} onChange={() => setChosen(person)} className="size-5 shrink-0 accent-board" />
                  <span className="min-w-0 flex-1 font-medium">{lang === "bn" ? person.nameBn : person.name}</span>
                  <span className="text-right text-ink-2">{lang === "bn" ? person.roleBn : person.role}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-3 tablet:grid-cols-2">
            {([["username", chosen?.username ?? ""], ["password", "••••••••"]] as const).map(([field, value]) => (
              <div key={field}>
                <label htmlFor={field} className="font-medium">{t(`signIn.${field}`)}</label>
                <input id={field} readOnly value={value} aria-describedby="filled" className="mt-1 block min-h-tap w-full rounded-control border border-line-strong bg-board-tint px-3" />
              </div>
            ))}
          </div>
          <p id="filled" className="text-ink-2">{t("signIn.filled")}</p>
          {isBlocked && <p role="alert" className="font-medium text-red">{t("signIn.blocked")}</p>}
          <Button look="solid" type="submit" disabled={isBlocked} className="disabled:opacity-40">{t("signIn.button")}</Button>
          <p className="border-t pt-4 text-ink-2">{t("signIn.note")}</p>
        </form>
      </main>
    </div>
  );
}
