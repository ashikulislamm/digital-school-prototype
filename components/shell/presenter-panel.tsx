"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { fillTuliAnswers, openScene, resetDemo, setInternet, setLanguage } from "@/lib/story/actions";
import { dateOf, formatTime } from "@/lib/story/clock";
import { leavesOtherCatchup, nextScene } from "@/lib/story/selectors";
import { useStory } from "@/lib/story/store";
import { formatDate } from "@/lib/text/dates";
import type { Language } from "@/lib/types";
import { PersonList, SceneList } from "./story-lists";

const languages: [Language, string][] = [["en", "English"], ["bn", "বাংলা"]];

/** A letter belongs to the text field that has the focus. Radio buttons, sliders and filled-in fields take no letters. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLInputElement
    ? !target.readOnly && !/^(radio|checkbox|range)$/.test(target.type)
    : target instanceof HTMLElement && (target.isContentEditable || /^(TEXTAREA|SELECT)$/.test(target.tagName));

/** The presenter's controls: the date, the person and the internet. Nothing on screen shows it. The H key opens and closes it. */
export function PresenterPanel() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const before = useRef<HTMLElement | null>(null);
  const story = useStory();
  const next = nextScene(story);
  const close = () => setOpen(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // The code is for keyboards that type Bangla letters.
      if ((event.key.toLowerCase() !== "h" && event.code !== "KeyH") || event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      setOpen((was) => {
        if (!was) before.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        return !was;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen} modal={false}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => { event.preventDefault(); before.current?.focus(); }}
          className="fixed inset-y-0 right-0 z-40 flex w-90 max-w-full flex-col gap-6 overflow-y-auto rounded-l-sheet border-l bg-paper p-5 shadow-float"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-lg">Presenter panel</Dialog.Title>
              <p>
                <time dateTime={story.now}>
                  {formatDate(dateOf(story.now))}, {formatTime(story.now)}
                </time>
              </p>
            </div>
            <Dialog.Close aria-label="Close presenter panel" className="-mt-2 -mr-2 grid size-tap place-items-center rounded-control">
              <X aria-hidden size={22} />
            </Dialog.Close>
          </div>

          <section aria-labelledby="panel-scenes">
            <h3 id="panel-scenes" className="mb-2">Days in the story</h3>
            <SceneList onOpen={close} />
            {next && (
              <div className="mt-3">
                {leavesOtherCatchup(story) && (
                  <p className="mb-2 text-ink-2">The next scenes continue with the plan that moves the test.</p>
                )}
                <Button
                  look="solid"
                  className="w-full"
                  onClick={() => {
                    router.push(openScene(next.id));
                    close();
                  }}
                >
                  Next scene
                </Button>
              </div>
            )}
          </section>

          <section aria-labelledby="panel-people">
            <h3 id="panel-people" className="mb-2">People</h3>
            <PersonList onOpen={close} />
          </section>

          {story.sceneId === "exam" && (
            <section aria-labelledby="panel-test" className="flex flex-col gap-2">
              <h3 id="panel-test">Test</h3>
              <button
                type="button"
                role="switch"
                aria-checked={story.internetOn}
                onClick={() => setInternet(!story.internetOn)}
                className="flex min-h-tap items-center justify-between rounded-control border border-line-strong px-4"
              >
                <span className="font-medium">Internet</span>
                <span>{story.internetOn ? "On" : "Off, returns in 6 seconds"}</span>
              </button>
              {story.examStatus !== "submitted" && <Button
                onClick={() => {
                  fillTuliAnswers();
                  toast("Tuli's answers are filled in");
                  close();
                }}
              >
                Fill in Tuli&apos;s answers
              </Button>}
            </section>
          )}

          <fieldset>
            <legend className="mb-2 font-display font-semibold">Student and guardian language</legend>
            <div className="grid grid-cols-2 gap-2">
              {languages.map(([id, name]) => (
                <Button key={id} lang={id} aria-pressed={story.language === id} className="aria-pressed:border-2 aria-pressed:border-board aria-pressed:bg-board-tint" onClick={() => setLanguage(id)}>
                  {name}
                </Button>
              ))}
            </div>
          </fieldset>

          <div>
            <Button
              className="w-full"
              onClick={() => {
                router.push(resetDemo());
                close();
              }}
            >
              Start again
            </Button>
            <p className="mt-3 text-sm text-ink-2">Press H to open or close this panel. The audience does not see it otherwise.</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
