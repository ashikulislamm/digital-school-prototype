"use client";

import { useSearchParams } from "next/navigation";
import { ClassPicker } from "@/components/school/class-picker";
import { WeekRoutine } from "@/components/school/routine-grid";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { classes, teachers, timetable } from "@/lib/data";
import { firstTeacher, isClass, periodsOf, schoolDays, teacherById, teacherRoutineCells } from "@/lib/story/plan";
import { className, classRoutineCells } from "@/lib/story/rows";
import { routineForClass } from "@/lib/story/selectors";
import { listed } from "@/lib/text/numbers";

const show = (query: string) => window.history.replaceState(null, "", `?${query}`);

/** The normal week of the school, by class or by teacher. */
export function WeeklyRoutine() {
  const query = useSearchParams();
  const teacher = teacherById(query.get("teacher"));
  const asked = query.get("class");
  const views = [["class=c5", "By class", !teacher], [`teacher=${firstTeacher}`, "By teacher", Boolean(teacher)]] as const;
  return (
    <div className="flex flex-col gap-6">
      <p>{timetable.entries.length} periods a week for {classes.length} classes. No teacher is in two places at once.</p>
      <div role="group" aria-label="Show the routine" className="grid grid-cols-2 gap-2 tablet:w-80">
        {views.map(([target, label, on]) => (
          <Button key={label} aria-pressed={on} onClick={() => !on && show(target)} className="aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">{label}</Button>
        ))}
      </div>
      {teacher ? <TeacherWeek id={teacher.id} /> : <ClassWeek id={isClass(asked) ? asked : "c5"} />}
    </div>
  );
}

function ClassWeek({ id }: { id: string }) {
  const entries = routineForClass(id);
  const groups = classes.find((c) => c.id === id)?.groups ?? [];
  const name = className(id);
  return (
    <>
      <ClassPicker classes={classes} chosen={id} onChoose={(next) => show(`class=${next}`)} />
      <div>
        <h2 className="text-lg">{name}</h2>
        <p>
          {entries.length} periods a week.
          {groups.length > 0 && ` The ${listed(groups)} groups have some periods at the same time.`}
        </p>
      </div>
      <WeekRoutine caption={`${name}, weekly routine`} days={schoolDays} periods={periodsOf(id)} breakAfter={timetable.breakAfterPeriod} cells={classRoutineCells(entries)} />
    </>
  );
}

function TeacherWeek({ id }: { id: string }) {
  const teacher = teacherById(id);
  if (!teacher) return null;
  return (
    <>
      <div className="tablet:max-w-120">
        <SelectField label="Teacher" value={id} onChange={(next) => show(`teacher=${next}`)}>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}, {t.teaches}</option>)}
        </SelectField>
      </div>
      <div>
        <h2 className="text-lg">{teacher.name}</h2>
        <p>{teacher.teaches}. {teacher.periodsPerWeek} periods a week.</p>
      </div>
      <WeekRoutine caption={`${teacher.name}, weekly routine`} days={schoolDays} periods={timetable.periodTimes} breakAfter={timetable.breakAfterPeriod} cells={teacherRoutineCells(id)} />
    </>
  );
}
