import { useId } from "react";

/** A text box with its name above it and, when needed, a line of help. */
export function TextBox({ label, help, value, onChange, autoFocus }: {
  label: string;
  help?: string;
  value: string;
  onChange: (text: string) => void;
  /** For a box that opens after a button: it takes the focus and scrolls into view. */
  autoFocus?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}</label>
      {help && <p id={`${id}-help`} className="text-ink-2">{help}</p>}
      <textarea
        id={id}
        rows={3}
        autoFocus={autoFocus}
        value={value}
        aria-describedby={help ? `${id}-help` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 block w-full scroll-my-24 rounded-control border border-line-strong bg-paper px-3 py-2"
      />
    </div>
  );
}
