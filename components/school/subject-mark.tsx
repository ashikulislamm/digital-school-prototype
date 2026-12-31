/** The first Bangla letter of a subject. The full name is always written beside it. */
export function SubjectMark({ mark }: { mark: string }) {
  return (
    <span aria-hidden lang="bn" className="grid size-7 shrink-0 place-items-center rounded-cell bg-board-tint font-display text-base leading-none font-semibold text-ink">
      {mark}
    </span>
  );
}
