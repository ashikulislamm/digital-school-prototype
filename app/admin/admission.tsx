"use client";

import { Check, X } from "lucide-react";
import { EmptyState } from "@/components/shell/empty-state";
import { SendBack } from "@/components/shell/send-back";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { applications } from "@/lib/data";
import { decideApplication, reopenApplication } from "@/lib/story/actions";
import { applicationRows, placesLeft, type ApplicationRow } from "@/lib/story/people";
import { className } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import { count, listed } from "@/lib/text/numbers";

const lower = (documents: string[]) => listed(documents.map((d) => d.toLowerCase()));

/** Children who want to join during the year. A child needs all papers and a free place. */
export function Admission() {
  const rows = applicationRows(useStory());
  const open = rows.filter((r) => !r.decision || r.decision.status === "documentAsked");
  const done = rows.filter((r) => r.decision && r.decision.status !== "documentAsked");
  return (
    <div className="flex flex-col gap-10">
      {open.length === 0 ? (
        <EmptyState title="No application waits for you">A new application comes here when a guardian sends it.</EmptyState>
      ) : (
        <section aria-labelledby="open">
          <h2 id="open" aria-live="polite" className="mb-3 text-lg">{count(open.length, "application")} to decide</h2>
          <ul className="grid items-start gap-6 desk:grid-cols-2">
            {open.map((row) => <li key={row.id}><Card row={row} /></li>)}
          </ul>
        </section>
      )}
      {done.length > 0 && <Done rows={done} />}
    </div>
  );
}

function Card({ row }: { row: ApplicationRow }) {
  const story = useStory();
  const places = placesLeft(story, row.classId);
  const asked = row.decision?.status === "documentAsked";
  const facts = [["Guardian", row.guardian], ["Joins from", row.joinsFrom], ["Applied on", formatDate(row.appliedOn)], ["Level", row.placement], [`Free places in ${className(row.classId)}`, `${places} of ${applications.placesInClass}`]];
  const decide = (status: "accepted" | "refused" | "documentAsked", message: string, comment?: string) => {
    decideApplication(row.id, status, comment);
    toast(message);
  };
  return (
    <article aria-labelledby={`child-${row.id}`} className="flex flex-col gap-4 border bg-paper p-5">
      <h3 id={`child-${row.id}`} className="text-lg">{row.child}, {className(row.classId)}</h3>
      <dl className="flex flex-col gap-1">
        {facts.map(([name, value]) => (
          <div key={name} className="flex flex-wrap justify-between gap-x-4 border-b py-1"><dt className="text-ink-2">{name}</dt><dd className="font-medium">{value}</dd></div>
        ))}
      </dl>
      <ul>
        {applications.needed.map((name) => {
          const there = row.documents.includes(name);
          return <li key={name} className={`flex items-center gap-2 ${there ? "" : "font-medium text-red"}`}>{there ? <Check aria-hidden size={18} /> : <X aria-hidden size={18} />}{name}{!there && " is missing"}</li>;
        })}
      </ul>
      {asked && <p role="status">{row.guardian} was asked for the {lower(row.missing)}.</p>}
      <div className="flex flex-wrap gap-2">
        {row.missing.length === 0 && places > 0 && <Button look="solid" onClick={() => decide("accepted", `${row.child} is accepted`)}>Accept</Button>}
        {row.missing.length > 0 && !asked && <Button look="solid" onClick={() => decide("documentAsked", `Message sent to ${row.guardian}`)}>Ask for the {lower(row.missing)}</Button>}
        <SendBack label="Refuse" question="Why is the application refused?" send="Refuse with this reason" help={`${row.guardian} reads this.`} onSend={(text) => decide("refused", "Application refused", text)} />
      </div>
    </article>
  );
}

function Done({ rows }: { rows: ApplicationRow[] }) {
  const today = useStory((s) => s.applicationDecisions);
  return (
    <section aria-labelledby="done">
      <h2 id="done" className="mb-2 text-lg">Decided</h2>
      <ul className="divide-y border-y bg-paper">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-3 leading-snug">
            <p>
              <span className="block font-medium">{row.child}, {className(row.classId)}</span>
              <span className="text-ink-2">{row.decision?.status === "accepted" ? "Accepted" : "Refused"} on {row.decision && formatDate(row.decision.on)}</span>
              {row.decision?.comment && <span className="block">{row.decision.comment}</span>}
            </p>
            {today[row.id] && <Button aria-label={`Undo the decision for ${row.child}`} onClick={() => reopenApplication(row.id)}>Undo</Button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
