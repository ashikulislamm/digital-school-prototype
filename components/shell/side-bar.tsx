import type { LucideIcon } from "lucide-react";
import Link from "next/link";

export interface SideBarItem {
  path: string;
  label: string;
  icon?: LucideIcon;
  /** For example 2 unread messages, with the words for screen readers. */
  badge?: { count: string; text: string };
}

/** The dark menu on the left of wide screens, for all five people. */
export function SideBar({ name, label, items, active }: { name: string; label: string; items: SideBarItem[]; active: string }) {
  return (
    <nav aria-label={label} className="sticky top-0 py-6">
      <p className="px-5 pb-6 font-display text-lg font-semibold">{name}</p>
      {items.map(({ path, label: text, icon: Icon, badge }) => (
        <Link
          key={path}
          href={path}
          aria-current={path === active ? "page" : undefined}
          className={`flex min-h-tap items-center gap-3 border-l-4 px-4 ${path === active ? "border-on-dark bg-board font-medium" : "border-transparent"}`}
        >
          {Icon && <Icon aria-hidden size={20} />}
          {text}
          {badge && (
            <>
              <span aria-hidden className="ml-auto min-w-6 rounded-control bg-paper px-1 text-center text-sm leading-6 font-medium text-ink">{badge.count}</span>
              <span className="sr-only">, {badge.text}</span>
            </>
          )}
        </Link>
      ))}
    </nav>
  );
}
