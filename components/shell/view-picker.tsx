import { ClassPicker } from "@/components/school/class-picker";
import { Button } from "@/components/ui/button";
import { classes } from "@/lib/data";
import { classViews, type ClassView } from "@/lib/story/lessons";

/** The ten classes, and under them the groups of Classes 9 and 10. */
export function ViewPicker({ view, onChoose }: { view: ClassView; onChoose: (view: ClassView) => void }) {
  const groups = classViews.filter((v) => v.classId === view.classId && v.group);
  const choose = (next: ClassView | undefined) => { if (next) onChoose(next); };
  return (
    <div className="flex flex-col gap-3">
      <ClassPicker classes={classes} chosen={view.classId} onChoose={(id) => choose(classViews.find((v) => v.classId === id))} />
      {groups.length > 0 && (
        <div role="group" aria-label="Group" className="flex flex-wrap gap-2">
          {groups.map((v) => (
            <Button key={v.id} aria-pressed={v.id === view.id} onClick={() => choose(v)} className="aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint">{v.group}</Button>
          ))}
        </div>
      )}
    </div>
  );
}
