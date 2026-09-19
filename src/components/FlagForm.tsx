"use client";

import { flagSubmit } from "@/actions/flagSubmit";
import { useFormStatus } from "react-dom";
import { useState } from "react";

function LoadingDots() {
  return (
    <span className="inline-flex gap-1">
      <span className="animate-bounce [animation-delay:-0.3s]">.</span>
      <span className="animate-bounce [animation-delay:-0.15s]">.</span>
      <span className="animate-bounce">.</span>
    </span>
  );
}

function FlagInput() {
  const { pending } = useFormStatus();

  return (
    <input
      type="text"
      placeholder="flag{...}"
      name="flag"
      disabled={pending}
      className="w-full h-11 rounded-sm border-2 border-hunt-ink bg-white px-3 font-mono text-sm text-hunt-ink placeholder:text-hunt-ink-muted focus:outline-none focus:ring-2 focus:ring-hunt-accent disabled:opacity-60"
    />
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full h-11 rounded-sm bg-hunt-ink hover:bg-black transition-colors text-hunt-foreground font-mono font-bold uppercase tracking-[0.2em] text-sm disabled:opacity-60"
    >
      {pending ? <LoadingDots /> : "Submit"}
    </button>
  );
}

// Deliberately takes only the question's id, never the full Question
// object — that object carries `flag` (the answer), and any prop passed
// from a server component into a client component like this one gets
// serialized into the page's RSC payload regardless of whether it's ever
// rendered. Passing just the id keeps the answer server-side. See
// src/app/api/questions/[no]/brief/route.ts for the same rule applied to
// the briefing download.
export default function FlagForm({ questionId }: { questionId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [unlocked, setUnlocked] = useState<{
    title: string;
    site_url: string | null;
    slug: string;
  } | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <form
        className="flex flex-col gap-2"
        action={async (formData) => {
          const flag = formData.get("flag")?.toString();
          setMessage(null);
          setIsSuccess(false);
          if (!flag) {
            setMessage("Enter a flag before submitting.");
            return;
          }

          const submission = await flagSubmit(questionId, flag);

          // Same discriminant convention as adminQuestions.ts's callers
          // ("question" in result / "asset" in result) — `error` itself
          // is typed as plain `boolean` on every Errors.* variant, so it
          // can't narrow which union member carries `unlocked`; checking
          // for the key that's only ever present on the success shape
          // can.
          if (!("unlocked" in submission)) {
            setMessage(submission.message);
          } else {
            setIsSuccess(true);
            setMessage("Correct.");
            setUnlocked(submission.unlocked ?? null);
          }
        }}
      >
        <FlagInput />
        <SubmitButton />
        {message && (
          <p
            role="status"
            aria-live="polite"
            className={`text-xs font-mono ${
              isSuccess ? "text-hunt-success" : "text-hunt-danger"
            }`}
          >
            {message}
          </p>
        )}
      </form>

      {unlocked && (
        <div className="rounded-sm border-2 border-hunt-accent bg-hunt-accent/10 p-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-accent-ink">
            Unlocked
          </p>
          <p className="mt-1 text-sm font-medium text-hunt-ink">
            {unlocked.title}
          </p>
          {unlocked.site_url && (
            <a
              href={unlocked.site_url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block truncate font-mono text-xs text-hunt-accent-ink underline"
            >
              {unlocked.site_url}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
