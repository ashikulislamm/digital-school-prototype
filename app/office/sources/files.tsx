"use client";

import { FilePlus2, FileText } from "lucide-react";
import { useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { StepList } from "@/components/ui/step-list";
import { toast } from "@/components/ui/toast";
import { sources } from "@/lib/data";
import { addFile, checkSources } from "@/lib/story/actions";
import { formatTime } from "@/lib/story/clock";
import { newFiles } from "@/lib/story/plan";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import { count, numberWord } from "@/lib/text/numbers";

const withNew = sources.watchList.filter((s) => s.newFiles > 0).length;
const NOTHING_NEW = "No other new files";

/** Where the official files come from, and what is new. */
export function OfficialFiles() {
  const story = useStory();
  const [checking, setChecking] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const approved = story.extractionApproved;
  const finish = () => {
    setChecking(false);
    checkSources();
    toast(NOTHING_NEW);
  };
  if (checking) return <StepList title="Checking the four sources" every={600} steps={sources.watchList.map((s) => s.name)} onDone={finish} />;
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start gap-3" aria-labelledby="new">
        <div>
          <h2 id="new" className="text-lg">{approved ? "The lessons in these files are approved" : `${newFiles} new files from ${numberWord(withNew)} sources`}</h2>
          <p>{approved ? "They are used for the 2027 year plan." : "The system has read them. A person must check the lessons before they are used."}</p>
        </div>
        <ButtonLink look={approved ? "outline" : "solid"} href="/office/extraction">{approved ? "See the lessons" : "Check the lessons"}</ButtonLink>
      </section>

      <section aria-labelledby="sources">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="sources" className="text-lg">Official sources</h2>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setChecking(true)}>Check now</Button>
            <Button onClick={() => picker.current?.click()}>Upload a file</Button>
            <input
              ref={picker}
              type="file"
              aria-label="Choose a file"
              tabIndex={-1}
              className="sr-only"
              onChange={(event) => {
                const name = event.target.files?.[0]?.name;
                // Only the name is kept, in this browser. The file is not read or sent.
                if (name) {
                  addFile(name);
                  toast("File added");
                }
                event.target.value = "";
              }}
            />
          </div>
        </div>
        {story.sourcesChecked && <p className="mb-3 font-medium">{NOTHING_NEW}</p>}
        <ul className="divide-y border-y bg-paper">
          {sources.watchList.map((source) => {
            // After "Check now", every source was checked at the time of the demo clock.
            const last = story.sourcesChecked ? story.now : source.lastChecked.replace(" ", "T");
            return (
              <li key={source.id} className="grid gap-x-6 gap-y-2 p-3 tablet:grid-cols-2 laptop:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,4fr)_9rem]">
                <p className="leading-snug">
                  <span className="block font-medium text-balance">{source.name}</span>
                  <span className="text-ink-2">{source.publisher}</span>
                </p>
                <Fact label="How often it is checked">{source.frequency}</Fact>
                <Fact label={story.sceneId === "plan" || story.sourcesChecked ? "Last check" : "Checked for the 2027 plan"}>{formatDate(last.slice(0, 10))}, {formatTime(last)}</Fact>
                <p className="flex items-center gap-2 self-center">
                  {source.newFiles > 0 ? (
                    <><FileText aria-hidden size={18} className="shrink-0" /><span className="font-medium">{count(source.newFiles, approved ? "file" : "new file")}</span></>
                  ) : (
                    <span className="text-ink-2">Nothing new</span>
                  )}
                </p>
              </li>
            );
          })}
          {story.uploadedFiles.map((name, i) => (
            <li key={`${name}-${i}`} className="flex items-center gap-3 p-3">
              <FilePlus2 aria-hidden size={20} className="shrink-0" />
              <p className="min-w-0 leading-snug wrap-anywhere">
                <span className="block font-medium">{name}</span>
                <span className="text-ink-2">Added by hand</span>
              </p>
            </li>
          ))}
        </ul>
        {story.uploadedFiles.length > 0 && <p className="mt-2 text-sm text-ink-2">Only the name is kept in this browser. The file is not read or sent.</p>}
      </section>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="text-sm leading-snug">
      <span className="block text-ink-2">{label}</span>
      {children}
    </p>
  );
}
