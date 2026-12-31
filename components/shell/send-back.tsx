"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextBox } from "@/components/ui/text-box";

/** "Send back" asks for a comment first, so the other person knows what to change. */
export function SendBack({ help, onSend, label = "Send back", question = "What should change?", send = "Send back with this comment" }: {
  /** Who reads the comment, or where it shows. */
  help: string;
  onSend: (comment: string) => void;
  /** Other words, for a decision that is not sent back. */
  label?: string;
  question?: string;
  send?: string;
}) {
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const [cancelled, setCancelled] = useState(false);
  if (!writing) return <Button autoFocus={cancelled} onClick={() => setWriting(true)}>{label}</Button>;
  return (
    <div className="flex basis-full flex-col gap-3">
      <TextBox autoFocus label={question} help={help} value={text} onChange={setText} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={!text.trim()} className="disabled:opacity-40" onClick={() => onSend(text.trim())}>{send}</Button>
        <Button onClick={() => { setWriting(false); setCancelled(true); }}>Cancel</Button>
      </div>
    </div>
  );
}
