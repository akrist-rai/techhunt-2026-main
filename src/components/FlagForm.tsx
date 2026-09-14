"use client";

import { flagSubmit } from "@/actions/flagSubmit";
import { Question } from "@/types/General";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";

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

export default function FlagForm({ question }: { question: Question }) {
  const router = useRouter();

  return (
    <form
      className="flex flex-col gap-2"
      action={async (formData) => {
        const flag = formData.get("flag")?.toString();
        if (!flag) return alert("Enter a flag first.");

        const submission = await flagSubmit(question.id, flag);

        if (submission.error) alert(`ERR: ${submission.message}`);
        else {
          alert("Correct! On to the next chapter.");
          router.push("/questions");
        }
      }}
    >
      <FlagInput />
      <SubmitButton />
    </form>
  );
}
