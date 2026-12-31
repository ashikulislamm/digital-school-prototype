import { useId, type ReactNode } from "react";

/** A list to choose one thing from, with its name above it. */
export function SelectField({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="font-medium">{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 block min-h-tap w-full rounded-control border border-line-strong bg-paper px-3">
        {children}
      </select>
    </div>
  );
}
