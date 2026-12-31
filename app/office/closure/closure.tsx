"use client";

import { useEffect, useRef, useState } from "react";
import { Bubble } from "@/components/school/bubble";
import { ChangeList } from "@/components/school/change-list";
import { StatusLabel } from "@/components/school/status-label";
import { YearRibbon } from "@/components/school/year-ribbon";
import { EmptyState } from "@/components/shell/empty-state";
import { ViewPicker } from "@/components/shell/view-picker";
import { Button, ButtonLink } from "@/components/ui/button";
import { StepList } from "@/components/ui/step-list";
import { toast } from "@/components/ui/toast";
import { closure, pastClosures } from "@/lib/data";
import { draftClosurePlan, publishClosure } from "@/lib/story/actions";
import { dateOf } from "@/lib/story/clock";
import { class5View } from "@/lib/story/lessons";
import { changeRows, className, testMarks } from "@/lib/story/rows";
import { yearDays } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { closureMoves, reservesUsed } from "@/lib/story/teacher";
import { formatDate, formatDay } from "@/lib/text/dates";
import { count, listed } from "@/lib/text/numbers";
import type { Language } from "@/lib/types";

const { notice, affectedClasses, totalPeriodsLost, class5, sms } = closure;
const [foundOn = "", foundTime] = notice.foundAt.split(" ");
const [first = "", last = first] = notice.dates;
/** "28 and 29 April" */
const closedDays = `${Number(first.slice(8))} and ${formatDay(last)}`;
const affected = `${totalPeriodsLost} periods in ${affectedClasses.length} classes are affected`;
const steps = [
  `Closing ${closedDays}`,
  `Reading ${totalPeriodsLost} periods in ${affectedClasses.length} classes`,
  "Finding reserve periods",
  "Keeping the term exams on their dates",
  "Checking for clashes",
];

export function Closure() {
  const status = useStory((s) => s.closureStatus);
  const [drafting, setDrafting] = useState(false);
  if (status === "none") {
    return (
      <div className="flex flex-col gap-10">
        <EmptyState title="No closure now">When an official source announces a closure, it appears here with a new plan to check.</EmptyState>
        <PastClosures />
      </div>
    );
  }
  if (status === "found") {
    return drafting
      ? <StepList title="Drafting a new plan" steps={steps} onDone={draftClosurePlan} />
      : <Found onDraft={() => setDrafting(true)} />;
  }
  return <NewPlan published={status === "published"} byHand={drafting} />;
}

function Found({ onDraft }: { onDraft: () => void }) {
  return (
    <div className="grid items-start gap-8 desk:grid-cols-2 laptop:gap-12">
      <section aria-labelledby="notice" className="flex flex-col items-start gap-4">
        <div>
          <h2 id="notice" className="text-lg">{notice.title}</h2>
          <p className="text-ink-2">{notice.source}, found on {formatDate(foundOn)} at {foundTime}</p>
        </div>
        <p>{affected}. A new plan gives every lost lesson a new date. Nobody sees it before you publish it.</p>
        <Button look="solid" onClick={onDraft}>Draft a new plan</Button>
      </section>
      <Affected />
      <PastClosures />
    </div>
  );
}

/** Closures of the year before, and how fast the new plan was there. */
function PastClosures() {
  return (
    <section aria-labelledby="past" className="desk:col-span-full">
      <h2 id="past" className="mb-2 text-lg">Earlier closures</h2>
      <ul className="divide-y border-y bg-paper">
        {pastClosures.items.map((c) => (
          <li key={c.id} className="grid gap-x-6 px-3 py-3 leading-snug tablet:grid-cols-3">
            <p><span className="block font-medium">{c.title}</span><span className="text-ink-2">{c.source}</span></p>
            <p>{listed(c.dates.map((d) => formatDay(d)))}<span className="block text-ink-2">{c.periodsLost} periods lost</span></p>
            <p>New plan published on {formatDay(c.newPlanOn)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Affected() {
  return (
    <section aria-labelledby="affected">
      <h2 id="affected" className="mb-2 text-lg">Periods lost in each class</h2>
      <ul className="grid gap-x-8 border-t tablet:grid-cols-2">
        {affectedClasses.map(({ classId, periodsLost }) => (
          <li key={classId} className="flex min-h-tap items-center justify-between gap-3 border-b px-3">
            <span>{className(classId)}</span>
            <span className="font-medium">{periodsLost}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The draft, and the same plan after it is published. */
function NewPlan({ published, byHand }: { published: boolean; byHand: boolean }) {
  const story = useStory();
  const [view, setView] = useState(class5View);
  const all = closureMoves(story, view.classId, view.group);
  const moved = view === class5View ? class5.moved : all.filter((m) => notice.dates.includes(m.from.date));
  /** The lessons after the moved ones make room for them. */
  const later = all.length - moved.length;
  const heading = useRef<HTMLHeadingElement>(null);
  const acted = useRef(byHand);
  // The button that was used is gone, so the keyboard continues at the new heading.
  useEffect(() => {
    if (acted.current) heading.current?.focus();
    acted.current = true;
  }, [published]);
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="state" className="flex flex-col items-start gap-3">
        <div role="status">
          <h2 id="state" ref={heading} tabIndex={-1} className="flex scroll-mt-4 flex-wrap items-center gap-x-3 gap-y-1 text-lg outline-none">
            {published ? "New plan published" : "The new plan is ready to check"}
            <StatusLabel status={published ? "approved" : "waiting"} />
          </h2>
          <p>
            {published
              ? "Students, guardians and teachers see the new dates now. Guardians have the SMS."
              : `School is closed on ${closedDays}. ${affected}.`}
          </p>
          <p>Every lost lesson has a new date. No term exam moves.</p>
        </div>
        {published ? (
          <ButtonLink href="/office/progress?cell=c5-maths">See Class 5 in Progress</ButtonLink>
        ) : (
          <Button look="solid" onClick={() => { publishClosure(); toast("New plan published"); }}>Publish and tell everyone</Button>
        )}
      </section>
      <YearRibbon legend days={yearDays(story, "coordinator", view.classId)} marks={testMarks({ ...story, planVersion: "v3" }, "en", view)} today={dateOf(story.now)} selected={first} />
      <section aria-labelledby="moved">
        <h2 id="moved" className="mb-2 text-lg">{view.name}, before and after</h2>
        <div className="mb-4"><ViewPicker view={view} onChoose={setView} /></div>
        <ChangeList key={view.id} first={5} summary={`${count(moved.length, "lesson")} from the closed days ${moved.length === 1 ? "gets a new date" : "get new dates"}.`} rows={changeRows(moved, view)} />
        <p className="mt-3">{view.name} uses {count(reservesUsed(story, view.classId), "reserve period")}. {count(later, "later lesson")} {later === 1 ? "moves" : "move"} along until each subject is back on plan.</p>
      </section>
      <div className="grid items-start gap-8 desk:grid-cols-2 laptop:gap-12">
        <section aria-labelledby="sms">
          <h2 id="sms" className="mb-2 text-lg">{published ? "SMS to guardians" : "SMS that guardians will get"}</h2>
          <div className="flex flex-col gap-4">
            {([["en", "English"], ["bn", "Bangla"]] satisfies [Language, string][]).map(([lang, name]) => (
              <div key={lang}>
                <p className="mb-1 text-ink-2">{name}</p>
                <Bubble sms><p lang={lang}>{sms[lang]}</p></Bubble>
              </div>
            ))}
          </div>
        </section>
        <Affected />
      </div>
    </div>
  );
}
