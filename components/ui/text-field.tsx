import { useId } from "react";

/** One line of text with its name above it and, when needed, a line of help. */
export function TextField({ label, help, value, onChange, autoFocus, numeric = false }: {
  label: string;
  help?: string;
  value: string;
  onChange: (text: string) => void;
  autoFocus?: boolean;
  /** Opens the number keys on a phone. */
  numeric?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}</label>
      {help && <p id={`${id}-help`} className="text-ink-2">{help}</p>}
      <input
        id={id}
        value={value}
        autoFocus={autoFocus}
        autoComplete="off"
        inputMode={numeric ? "numeric" : undefined}
        aria-describedby={help ? `${id}-help` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 block min-h-tap w-full scroll-my-24 rounded-control border border-line-strong bg-paper px-3"
      />
    </div>
  );
}
