"use client";

import { PlanOption, PlanOptions } from "@/components/school/plan-option";
import { StatusLabel } from "@/components/school/status-label";
import { DeskPlanNotReady, EmptyState } from "@/components/shell/empty-state";
import { Button, ButtonLink } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { catchup, personas } from "@/lib/data";
import { changeCatchupChoice, chooseCatchup } from "@/lib/story/actions";
import { missedRows, toPlan } from "@/lib/story/backlog";
import { TEACHER } from "@/lib/story/away";
import { className, planOption, subjectName } from "@/lib/story/rows";
import { useStory } from "@/lib/story/store";
import { catchupReady, teacherChanges } from "@/lib/story/teacher";
import { formatDate } from "@/lib/text/dates";
import { count } from "@/lib/text/numbers";
import { OwnDates, OwnPlanForm } from "./own-plan";
import { ClassToPlan, WaitingRequests } from "./requests";

const coordinator = personas.find((p) => p.id === "coordinator")?.name ?? "";
const sent = `Sent to ${coordinator} for approval`;
const { lessonsLeft, normalPeriodsLeft, shortBy } = catchup;

/** What needs a plan now, what waits for approval, and every lesson that got a new date. */
export function CatchUpPlans() {
  const story = useStory();
  if (story.planStatus !== "published") return <DeskPlanNotReady />;
  const groups = toPlan(story);
  const inStory = story.catchupStatus !== "none" && (story.catchupStatus !== "approved" || story.sceneId === "catchup");
  const waiting = story.requests.some((r) => r.status === "waiting");
  return (
    <div className="flex flex-col gap-10">
      {inStory && (catchupReady(story) ? <FractionsPlans /> : <EmptyState title={`The plans are ready on ${formatDate(catchup.today)}`}>You choose one on your first day back.</EmptyState>)}
      {groups.map((group) => <ClassToPlan key={`${group.classId}-${group.rows.length}`} {...group} />)}
      {waiting && <WaitingRequests />}
      {!inStory && groups.length === 0 && !waiting && <EmptyState title="No class needs a catch-up plan">A class comes here when it was not held or not finished.</EmptyState>}
      <NewDates />
    </div>
  );
}

/** The three plans for the lessons before the Fractions test. */
function FractionsPlans() {
  const story = useStory();
  const open = story.catchupStatus === "needsChoice";
  const own = story.ownCatchupPlan;
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="need">
        <h2 id="need" className="text-lg">{className(catchup.classId)} {subjectName(catchup.subjectId, "en")}, {catchup.unitName}</h2>
        {open ? (
          <>
            <p className="font-medium">
              {count(lessonsLeft.length, "lesson")} left, {count(normalPeriodsLeft, "period")} before the test. That is {count(shortBy, "period")} short.
            </p>
            <ul className="mt-2">
              {lessonsLeft.map((l) => <li key={l.id}>{l.title}: <span className="text-ink-2">{l.state}</span></li>)}
            </ul>
          </>
        ) : (
          <Progress />
        )}
      </section>
      {open && story.comments.catchup && (
        <p role="status" className="rounded-control bg-marigold-tint px-4 py-3">
          <span className="block font-medium">{coordinator} sent the plan back</span>
          {story.comments.catchup}
        </p>
      )}
      {own && (
        <section aria-labelledby="own" className="border bg-paper p-5 desk:max-w-1/2">
          <h3 id="own" className="mb-2 text-lg">My own plan</h3>
          <OwnDates plan={own} />
        </section>
      )}
      <PlanOptions>
        {catchup.options.map((option) => (
          <PlanOption
            key={option.id}
            {...planOption(option)}
            chosen={story.catchupChoice === option.id}
            onChoose={open ? () => { chooseCatchup(option.id); toast(sent); } : undefined}
          />
        ))}
      </PlanOptions>
      {open && <OwnPlanForm onSent={() => toast(sent)} />}
    </div>
  );
}

/** After a choice: where the plan is now. */
function Progress() {
  const story = useStory();
  if (story.catchupStatus === "waitingApproval") {
    return (
      <div role="status" className="flex flex-col items-start gap-3">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">{sent} <StatusLabel status="waiting" /></p>
        <Button onClick={changeCatchupChoice}>Change my choice</Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">{coordinator} approved the plan <StatusLabel status="approved" /></p>
      <p>Students, guardians and the office see the new dates now.</p>
      {teacherChanges(story).length > 0 && <ButtonLink href="/teacher/calendar">See my new dates</ButtonLink>}
    </div>
  );
}

/** Lessons that already have a new date, newest first. */
function NewDates() {
  const rows = missedRows(useStory()).filter((r) => r.teacherId === TEACHER && r.newDate);
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby="dates">
      <h2 id="dates" className="mb-2 text-lg">Lessons with a new date</h2>
      <ul className="divide-y border-y bg-paper">
        {rows.map((row) => (
          <li key={row.id} className="grid gap-x-6 px-3 py-3 leading-snug tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,2fr)]">
            <p><span className="block font-medium">{row.title}</span><span className="text-ink-2">{className(row.classId)}, {row.reason.toLowerCase()}</span></p>
            <p><span className="text-ink-2">Missed </span>{formatDate(row.missed.date)}</p>
            <p>
              <span className="text-ink-2">{row.state === "taught" ? "Taught " : "New date "}</span>{row.newDate && formatDate(row.newDate.date)}
              {row.way && <span className="block text-sm text-ink-2">{row.way}</span>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
