"use client";

import { flagSubmit } from "@/actions/flagSubmit";
import { bonusFlagSubmit } from "@/actions/bonusFlagSubmit";
import { useRouter } from "next/navigation";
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
export default function FlagForm({
  questionId,
  bonus = false,
}: {
  questionId: string;
  bonus?: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  return (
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

        const submission = bonus
          ? await bonusFlagSubmit(questionId, flag)
          : await flagSubmit(questionId, flag);

        if (submission.error) {
          setMessage(submission.message);
        } else {
          setIsSuccess(true);
          if (bonus) {
            setMessage("Solved.");
          } else {
            setMessage("Chapter cleared. Opening the next case file…");
            router.push("/questions");
          }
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
  );
}
