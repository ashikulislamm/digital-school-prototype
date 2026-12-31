import type { ReactNode } from "react";
import { YearAtAGlance } from "./year-at-a-glance";

interface TodayLayoutProps {
  person: "student" | "guardian";
  headline?: ReactNode;
  /** What changed. Before the classes on a phone, beside them on wider screens. */
  notices?: ReactNode;
  classes: ReactNode;
  children?: ReactNode;
}

/** One column on a phone. From tablet width the classes are on the left and everything else on the right. */
export function TodayLayout({ person, headline, notices, classes, children }: TodayLayoutProps) {
  return (
    <div className="flex flex-col gap-8">
      {headline}
      <div className="flex flex-col gap-8 tablet:grid tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] tablet:grid-rows-[auto_1fr] tablet:gap-y-0 laptop:gap-x-12">
        <div className="flex flex-col gap-2 empty:hidden tablet:col-start-2 tablet:mb-8">{notices}</div>
        <div className="tablet:col-start-1 tablet:row-span-2 tablet:row-start-1">{classes}</div>
        <div className="flex flex-col gap-8 tablet:col-start-2">
          {children}
          <div className="hidden tablet:block"><YearAtAGlance person={person} /></div>
        </div>
      </div>
    </div>
  );
}
