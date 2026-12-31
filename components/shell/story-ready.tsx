"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { switchPerson } from "@/lib/story/actions";
import { useStory } from "@/lib/story/store";
import type { PersonaId } from "@/lib/types";

/**
 * Loads the saved story and shows the page after that. Hiding it is not enough: parts inside a Suspense
 * wake up later than the rest, and would show the start of the story in English for a moment.
 */
export function StoryReady({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(
    (listen) => useStory.persist.onFinishHydration(listen),
    () => useStory.persist.hasHydrated(),
    () => false,
  );
  useEffect(() => void useStory.persist.rehydrate(), []);
  return ready ? children : null;
}

/** Keeps the current person in step with the screen, also after the browser's back button. */
export function PersonOnScreen({ person }: { person: PersonaId }) {
  useEffect(() => void switchPerson(person), [person]);
  return null;
}
