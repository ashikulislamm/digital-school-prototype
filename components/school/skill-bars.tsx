/** Correct answers for each skill, as bars from 0 to 100. The lowest one is marked in words too. */
export function SkillBars({ rows, lowest }: { rows: { skill: string; percentCorrect: number }[]; lowest: string }) {
  return (
    <ul className="divide-y border-y bg-paper">
      {rows.map(({ skill, percentCorrect }) => {
        const low = skill === lowest;
        return (
          <li key={skill} className="px-3 py-2">
            <p className="flex justify-between gap-3">
              <span className={low ? "font-medium" : ""}>{skill}{low && <span className="text-red">, lowest</span>}</span>
              <span className="font-medium">{percentCorrect}%</span>
            </p>
            <div aria-hidden className="mt-1 h-2 bg-board-tint">
              <div className={`h-full ${low ? "bg-red" : "bg-board"}`} style={{ width: `${percentCorrect}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
