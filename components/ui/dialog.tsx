"use client";

import * as Radix from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { translate } from "@/lib/text/translate";
import type { Language } from "@/lib/types";

/** A question on top of the screen. At the bottom edge on a phone, in the middle on wider screens. */
export function Dialog({ open, onClose, title, text, lang = "en", children }: { open: boolean; onClose: () => void; title: string; text: string; lang?: Language; children: ReactNode }) {
  return (
    <Radix.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 bg-board-deep opacity-60" />
        <Radix.Content lang={lang} className="fixed inset-x-0 bottom-0 z-50 max-h-dvh overflow-y-auto rounded-t-sheet bg-paper p-5 shadow-float tablet:inset-x-auto tablet:top-1/2 tablet:bottom-auto tablet:left-1/2 tablet:w-120 tablet:-translate-1/2 tablet:rounded-sheet tablet:p-6">
          <div className="flex items-start justify-between gap-3">
            <Radix.Title className="text-lg">{title}</Radix.Title>
            <Radix.Close aria-label={translate(lang, "common.close")} className="-mt-3 -mr-3 grid size-tap shrink-0 place-items-center rounded-control">
              <X aria-hidden size={22} />
            </Radix.Close>
          </div>
          <Radix.Description className="mb-4 text-ink-2">{text}</Radix.Description>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
