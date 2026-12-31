/** The ten classes as buttons in one row, or in two on a phone. */
export function ClassPicker({ classes, chosen, onChoose }: { classes: { id: string; name: string }[]; chosen: string; onChoose: (id: string) => void }) {
  return (
    <div role="group" aria-label="Class" className="grid grid-cols-5 gap-2 desk:grid-cols-10">
      {classes.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === chosen}
          onClick={() => onChoose(id)}
          className="min-h-tap rounded-control border border-line-strong bg-paper px-1 leading-tight font-medium aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint"
        >
          {name}
        </button>
      ))}
    </div>
  );
}
