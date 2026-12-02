"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Input,
  Label,
  Textarea,
  toast,
} from "@stacklyui/ui";
import { SUGGEST_ENDPOINT, githubIssueUrl } from "@/lib/site";

const SUGGEST_EVENT = "stackly:suggest";

/** Open the "Suggest a component" dialog from anywhere (footer, ⌘K, …). */
export function openSuggestDialog() {
  window.dispatchEvent(new Event(SUGGEST_EVENT));
}

const IDEA_MAX = 600;
const IDEA_MIN = 12;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type Status = "idle" | "loading" | "success";

function ideaTitle(idea: string) {
  const firstLine = idea.trim().split(/[\n.!?]/, 1)[0]?.trim() ?? "";
  return (firstLine || "Component idea").slice(0, 80);
}

/**
 * Global "Suggest a component" island. Mounted once in the layout; opens on the
 * `stackly:suggest` window event (fired by the footer button and ⌘K palette).
 * Posts ideas to a Cloudflare Pages Function that emails them via Resend, and
 * gracefully falls back to a prefilled GitHub issue if that request fails.
 */
export function SuggestComponentDialog() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [idea, setIdea] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(SUGGEST_EVENT, onOpen);
    return () => window.removeEventListener(SUGGEST_EVENT, onOpen);
  }, []);

  const canSubmit = idea.trim().length >= IDEA_MIN && status !== "loading";

  function reset() {
    setStatus("idle");
    setIdea("");
    setEmail("");
  }

  function openGithubFallback() {
    const body = `**Component idea**\n${idea || "(describe your idea)"}\n\n> Sent from the StacklyUI site`;
    window.open(githubIssueUrl(ideaTitle(idea), body), "_blank", "noreferrer");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    if (email.trim() && !EMAIL_RE.test(email.trim())) {
      toast.error("That email doesn't look right");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch(SUGGEST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: ideaTitle(idea),
          description: idea.trim(),
          category: "other",
          email: email.trim() || undefined,
        }),
      });
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("The suggestion service isn't available on this server. Use the GitHub option to submit your idea.");
        }
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          issues?: { message: string }[];
        };
        const msg =
          data.issues && data.issues.length
            ? data.issues.map((i) => i.message).join(", ")
            : (data.error ?? `Request failed (${res.status})`);
        throw new Error(msg);
      }
      setStatus("success");
      toast.success("Idea submitted — thank you!");
    } catch (err) {
      setStatus("idle");
      toast.error("Couldn't submit your idea", {
        description: err instanceof Error ? err.message : "Please try again.",
        action: { label: "Use GitHub", onClick: openGithubFallback },
      });
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v && status === "success") reset();
      }}
    >
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
        <AnimatePresence mode="wait" initial={false}>
          {status === "success" ? (
            <SuccessPanel
              key="success"
              reduced={!!reduced}
              onAnother={reset}
              onClose={() => setOpen(false)}
            />
          ) : (
            <motion.div
              key="form"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="mb-5 pr-8">
                <span className="eyebrow block !text-[0.62rem]">Help shape StacklyUI</span>
                <DialogTitle className="display mt-2 text-2xl sm:text-3xl">
                  What component would help you?
                </DialogTitle>
                <DialogDescription className="mt-2">
                  Share your idea in your own words. A rough description is plenty.
                </DialogDescription>
              </div>

              <form onSubmit={submit} className="space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <Label htmlFor="component-idea">Your idea</Label>
                    <span className="font-mono text-xs text-muted">{idea.length}/{IDEA_MAX}</span>
                  </div>
                  <Textarea
                    id="component-idea"
                    value={idea}
                    maxLength={IDEA_MAX}
                    minLength={IDEA_MIN}
                    rows={5}
                    autoFocus
                    onChange={(event) => setIdea(event.target.value)}
                    placeholder="I wish there was a component that…"
                    aria-describedby="component-idea-help"
                    required
                  />
                  <p id="component-idea-help" className="mt-2 text-xs text-muted">
                    What would it help you do? You don&apos;t need to know its name or category.
                  </p>
                </div>

                <div>
                  <div className="mb-2"><Label htmlFor="suggest-email">Email <span className="font-normal text-muted">(optional)</span></Label></div>
                  <Input
                    id="suggest-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  <p className="mt-2 text-xs text-muted">Only included so we can follow up about your idea.</p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
                  <button type="button" onClick={openGithubFallback} className="text-xs text-muted underline-offset-4 transition-colors hover:text-accent hover:underline">
                    Share on GitHub instead
                  </button>
                  <div className="flex gap-2 sm:ml-auto">
                    <DialogClose asChild>
                      <Button type="button" variant="ghost">
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button type="submit" disabled={!canSubmit}>
                      {status === "loading" ? (
                        <>
                          <Spinner /> Sending…
                        </>
                      ) : (
                        <>
                          Send suggestion <ArrowIcon />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

function SuccessPanel({
  reduced,
  onAnother,
  onClose,
}: {
  reduced: boolean;
  onAnother: () => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center py-6 text-center"
    >
      <div className="relative">
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-accent/25 blur-xl"
          animate={reduced ? {} : { scale: [0.8, 1.5, 1], opacity: [0.6, 0, 0] }}
          transition={{ duration: 1 }}
        />
        <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-accent bg-accent/12 text-accent">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path
              d="M5 13l4 4L19 7"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            />
          </svg>
        </span>
      </div>
      <DialogTitle className="display mt-5 text-2xl">Idea received!</DialogTitle>
      <DialogDescription className="mt-2 max-w-sm">
        Thank you — your idea just landed in my inbox. The best ones make it
        straight into the library.
      </DialogDescription>
      <div className="mt-6 flex gap-2">
        <Button variant="secondary" onClick={onAnother}>
          Suggest another
        </Button>
        <Button onClick={onClose}>Done</Button>
      </div>
    </motion.div>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      <path d="M21 12a9 9 0 1 1-6.2-8.5" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}



