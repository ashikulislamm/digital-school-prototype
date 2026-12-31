"use client";

import { useRouter } from "next/navigation";
import { personas, story } from "@/lib/data";
import { openScene, switchPerson } from "@/lib/story/actions";
import { dateOf, formatTime } from "@/lib/story/clock";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";

const row = "flex min-h-tap w-full items-baseline gap-3 px-2 py-2.5 text-left";

/** The eight days of the story, for the presenter. Selecting one moves the date and opens its first screen. */
export function SceneList({ onOpen }: { onOpen: () => void }) {
  const router = useRouter();
  const current = useStory((s) => s.sceneId);
  return (
    <ol className="divide-y border-y">
      {story.scenes.map((scene) => (
        <li key={scene.id}>
          <button
            type="button"
            aria-current={scene.id === current ? "step" : undefined}
            onClick={() => {
              router.push(openScene(scene.id));
              onOpen();
            }}
            className={`${row} ${scene.id === current ? "bg-marigold" : "hover:bg-board-tint"}`}
          >
            <span className="w-4 shrink-0 text-right font-display font-semibold">{scene.number}</span>
            <span>
              <span className="block font-medium">{scene.title}</span>
              <span className={`block text-sm ${scene.id === current ? "" : "text-ink-2"}`}>{formatDate(dateOf(scene.now))}, {formatTime(scene.now)}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Selecting a person opens their home screen on the same day. */
export function PersonList({ onOpen }: { onOpen: () => void }) {
  const router = useRouter();
  const current = useStory((s) => s.personId);
  return (
    <ul className="divide-y border-y">
      {personas.map((person) => (
        <li key={person.id}>
          <button
            type="button"
            aria-current={person.id === current ? "true" : undefined}
            onClick={() => {
              router.push(switchPerson(person.id));
              onOpen();
            }}
            className={`${row} justify-between ${person.id === current ? "bg-board-tint" : "hover:bg-board-tint"}`}
          >
            <span className="font-medium">{person.name}</span>
            <span className="text-right text-ink-2">{person.role}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
