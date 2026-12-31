"use client";

import { ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { StatusLabel } from "@/components/school/status-label";
import { Button, ButtonLink } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { decideQueueItem } from "@/lib/story/actions";
import { decidedBy } from "@/lib/story/approvals";
import { dateOf } from "@/lib/story/clock";
import { approvalQueue, type StoryApproval } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import type { PersonaId } from "@/lib/types";
import { QueueFrame } from "./queue-frame";
import { SendBack } from "./send-back";

export type Decide = (status: "approved" | "sentBack", text: string) => void;
/** A story item is decided here, in its own detail, or on its own screen. */
export interface QueueEntry {
  id: string;
  type: string;
  title: string;
  from: string;
  waiting?: string;
  open?: { href: string; label: string };
  Detail?: ComponentType<{ id: string; onDone: Decide }>;
  /** What follows after it is approved. */
  After?: ComponentType;
}

/** Everything that waits for a decision. Story items come first. */
export function ApprovalQueue({ person, storyEntries, more = [] }: { person: PersonaId; storyEntries: Partial<Record<StoryApproval["id"], QueueEntry>>; more?: QueueEntry[] }) {
  const story = useStory();
  const asked = useSearchParams().get("item");
  const [decided, setDecided] = useState<{ entry: QueueEntry; status: "approved" | "sentBack"; text: string } | null>(null);
  const detail = useRef<HTMLDivElement>(null);
  const moveTo = useRef(false);
  const queue = approvalQueue(story, person);
  const entries: QueueEntry[] = [
    ...queue.story.flatMap(({ id }) => storyEntries[id] ?? []),
    ...more,
    ...queue.other,
  ];
  const After = decided?.entry.After;
  const chosen = entries.find((e) => e.id === asked) ?? (decided ? undefined : entries[0]);

  useEffect(() => {
    if (!moveTo.current) return;
    moveTo.current = false;
    detail.current?.focus();
  });

  const choose = (id: string | null) => {
    moveTo.current = true;
    window.history.replaceState(null, "", id ? `?item=${id}` : window.location.pathname);
  };
  const finish = (entry: QueueEntry, status: "approved" | "sentBack", text: string) => {
    setDecided({ entry, status, text });
    toast(text);
    choose(null);
  };

  return (
    <div className="flex flex-col gap-10">
    <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] laptop:gap-12">
      <section aria-labelledby="waiting">
        <h2 id="waiting" className="mb-2 text-lg">Waiting for you</h2>
        {entries.length === 0 && <p>Nothing {decided ? "else " : ""}to approve. New items appear here when a teacher sends them.</p>}
        <ul className={entries.length > 0 ? "divide-y border-y bg-paper" : ""}>
          {entries.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                aria-current={entry === chosen ? "true" : undefined}
                onClick={() => { setDecided(null); choose(entry.id); }}
                className={`flex min-h-tap w-full items-center gap-3 px-3 py-3 text-left ${entry === chosen ? "bg-board-tint" : "hover:bg-board-tint"}`}
              >
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block text-sm text-ink-2">{entry.type}</span>
                  <span className="block font-medium">{entry.title}</span>
                  <span className="block text-sm text-ink-2">From {entry.from}{entry.waiting && `, waiting ${entry.waiting}`}</span>
                </span>
                <ChevronRight aria-hidden size={20} className="shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div ref={detail} tabIndex={-1} className="scroll-mt-4 outline-none">
        {chosen ? (
          <Detail key={chosen.id} entry={chosen} onDone={(status, text) => finish(chosen, status, text)} />
        ) : (
          decided && (
            <div role="status" className="flex flex-col items-start gap-3">
              <h2 className="text-lg">{decided.text}</h2>
              {decided.status === "approved" && <StatusLabel status="approved" />}
              {decided.status === "approved" && After && <After />}
              {entries.length > 0 && <p className="text-ink-2">Choose the next item from the list.</p>}
            </div>
          )
        )}
      </div>
    </div>
    <Decided person={person} />
    </div>
  );
}

const FIRST = 5;
/** What this person decided before, newest first. */
function Decided({ person }: { person: PersonaId }) {
  const items = decidedBy(useStory(), person);
  const [all, setAll] = useState(false);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="decided">
      <h2 id="decided" className="mb-2 text-lg">Decided</h2>
      <ul className="divide-y border-y bg-paper">
        {(all ? items : items.slice(0, FIRST)).map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-3 py-3 leading-snug">
            <p className="min-w-0">
              <span className="block font-medium">{item.title}</span>
              <span className="block text-sm text-ink-2">{item.type} from {item.from}</span>
              {item.comment && <span className="block">{item.comment}</span>}
            </p>
            <p className="flex flex-wrap items-center gap-x-3 text-sm">
              {item.status === "approved" ? <StatusLabel status="approved" /> : <span className="font-medium">Sent back</span>}
              {formatDate(dateOf(item.at))}
            </p>
          </li>
        ))}
      </ul>
      {items.length > FIRST && <Button className="mt-3" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${items.length}`}</Button>}
    </section>
  );
}

function Detail({ entry, onDone }: { entry: QueueEntry; onDone: Decide }) {
  if (entry.Detail) return <entry.Detail id={entry.id} onDone={onDone} />;
  const decide = (status: "approved" | "sentBack", comment?: string) => {
    decideQueueItem(entry.id, status, comment);
    onDone(status, status === "approved" ? `${entry.type} approved` : `${entry.type} sent back`);
  };
  return (
    <QueueFrame type={entry.type} title={entry.title}>
      <p>From {entry.from}{entry.waiting && `. It has waited ${entry.waiting}.`}</p>
      {entry.open ? (
        <ButtonLink look="solid" href={entry.open.href} className="self-start">{entry.open.label}</ButtonLink>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button look="solid" onClick={() => decide("approved")}>Approve</Button>
          <SendBack help={`${entry.from} reads this.`} onSend={(comment) => decide("sentBack", comment)} />
        </div>
      )}
    </QueueFrame>
  );
}
