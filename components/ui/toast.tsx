"use client";

import * as RadixToast from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { create } from "zustand";

const useToasts = create<{ items: { id: number; text: string }[] }>(() => ({ items: [] }));
let lastId = 0;

/** Shows a short confirmation, which screen readers also read out. */
export function toast(text: string) {
  lastId += 1;
  useToasts.setState((s) => ({ items: [...s.items, { id: lastId, text }] }));
}
const remove = (id: number) => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) }));

export function Toasts() {
  const items = useToasts((s) => s.items);
  return (
    <RadixToast.Provider duration={5000} swipeDirection="down">
      {items.map((item) => (
        <RadixToast.Root
          key={item.id}
          onOpenChange={(open) => !open && remove(item.id)}
          className="on-dark flex items-center justify-between gap-3 rounded-control bg-board-deep py-1 pr-1 pl-4 text-on-dark shadow-float"
        >
          <RadixToast.Title>{item.text}</RadixToast.Title>
          <RadixToast.Close aria-label="Close message" className="grid size-tap shrink-0 place-items-center rounded-control">
            <X aria-hidden size={20} />
          </RadixToast.Close>
        </RadixToast.Root>
      ))}
      <RadixToast.Viewport className="fixed bottom-20 left-1/2 z-50 flex w-96 max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col gap-2" />
    </RadixToast.Provider>
  );
}
