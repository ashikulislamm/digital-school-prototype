export interface ScanPageProps {
  document: string;
  page: number;
  heading: string;
  /** Square brackets mark what is hard to read: "Area", "[13]". */
  lines: { text: string; periods: string }[];
  total?: string;
}

/** A scanned page, drawn in HTML. The unclear line has a frame and its unclear part is blurred. */
export function ScanPage({ document, page, heading, lines, total }: ScanPageProps) {
  return (
    <figure>
      <div className="border border-line-strong bg-paper px-5 py-6 tablet:px-8 tablet:py-8">
        <div className="mb-4 flex justify-between gap-3 border-b border-line-strong pb-2 text-sm text-ink-2">
          <span>{document}</span>
          <span className="shrink-0">Page {page}</span>
        </div>
        <div className="flex justify-between gap-3 px-2 font-medium">
          <p>{heading}</p>
          <p>Periods</p>
        </div>
        <ul className="mt-1">
          {lines.map((line) => {
            const unclear = `${line.text}${line.periods}`.includes("[");
            return (
              <li key={line.text} className={`flex justify-between gap-3 px-2 py-1 leading-snug ${unclear ? "my-1 rounded-cell bg-plum-tint outline-2 outline-plum" : ""}`}>
                <span>
                  {unclear && <span className="sr-only">Unclear line: </span>}
                  <Faint text={line.text} />
                </span>
                <span className="shrink-0"><Faint text={line.periods} /></span>
              </li>
            );
          })}
        </ul>
        {total && (
          <p className="mt-2 flex justify-between gap-3 border-t border-line-strong px-2 pt-2 font-medium">
            <span>Total</span>
            <span>{total}</span>
          </p>
        )}
      </div>
      <figcaption className="mt-2 text-sm text-ink-2">The scanned page. The unclear line has a frame.</figcaption>
    </figure>
  );
}

function Faint({ text }: { text: string }) {
  const [before, unclear, after] = text.split(/[[\]]/);
  if (unclear === undefined) return text;
  return (
    <>
      {before}
      <span aria-hidden className="blur-[2px] select-none">{unclear}</span>
      <span className="sr-only">(not readable)</span>
      {after}
    </>
  );
}
