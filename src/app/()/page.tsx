"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Label } from "@/components/ui/label_2";
import { Input } from "@/components/ui/input_2";
import { WindowFrame } from "@/components/ui/window-frame";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { signIn } from "@/actions/signin";

export default function LandingPage() {
  const router = useRouter();

  const [countdown, setCountdown] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const targetDate: number = parseInt(
    process.env.NEXT_PUBLIC_LOCKUP_TIME || "0",
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(timer);
        setCountdown("NOW");
        return;
      }

      const hours = Math.floor(distance / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setCountdown(
        `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="relative min-h-screen w-full bg-hunt-canvas overflow-hidden flex flex-col">
      {/* key-art backdrop — full-bleed, fixed behind everything else. No
          scrim on top: bg.png's own hair/shadow regions are dark enough on
          their own (matches the reference UI, which doesn't darken the art either). */}
      <div className="absolute inset-0">
        <Image
          src="/brand/hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: "68% 30%" }}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-hunt-canvas/50 via-transparent to-hunt-canvas/30" />

      {/* top bar, floating directly over the art — wordmark left, "???" right,
          mirroring the reference mock's nav rhythm. Decorative, not real nav:
          this is a single-page site, there's nothing else to link to yet. */}
      <header className="relative flex items-center justify-between px-6 md:px-12 py-6 md:py-8 max-w-7xl w-full mx-auto">
        <span className="flex items-center gap-2.5">
          <Image
            src="/brand/logo.png"
            alt=""
            width={55}
            height={64}
            priority
            className="h-8 md:h-10 w-auto"
          />
          <span className="font-mono font-bold text-base md:text-lg tracking-[0.15em] uppercase text-hunt-foreground">
            TechHunt <span className="text-hunt-accent">2026</span>
          </span>
        </span>
        <span className="font-mono text-[10px] sm:text-sm tracking-[0.2em] text-hunt-muted uppercase">
          case file · 2026-0913
        </span>
      </header>

      {/* the window — positioned right-of-center like the reference mock,
          centered on narrow screens where there's no "corner" to anchor to */}
      <main className="relative flex-1 flex items-center justify-center lg:justify-end px-6 lg:px-[8%] pb-20 lg:pb-0">
        <div className="w-full max-w-sm">
          <WindowFrame label="ACCESS.TERMINAL" className="shadow-[0_2px_4px_rgba(0,0,0,0.2),0_20px_50px_rgba(0,0,0,0.45)]">
            <div className="p-6 md:p-7">
              <h1 className="font-mono font-extrabold text-2xl sm:text-3xl leading-[1.1] uppercase text-hunt-ink">
                Find the 13 pieces of the truth
                <sup className="text-hunt-accent-ink">*</sup>
              </h1>
              <p className="mt-3 text-sm text-hunt-ink-muted">
                Detective noir. Thirteen chapters. One disappearance.
              </p>

              <form
                className="mt-6"
                noValidate
                action={async (formData) => {
                  setLoginError("");
                  setIsSubmitting(true);

                  try {
                    const email = formData.get("email")?.toString();
                    const password = formData.get("password")?.toString();

                    if (!email || !password) {
                      setLoginError("Please enter your email and password.");
                      return;
                    }

                    const response = await signIn(email, password);

                    if (response.error) {
                      setLoginError(response.message);
                      return;
                    }

                    router.push("/questions");
                  } catch {
                    setLoginError("Unable to sign in. Please try again.");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
              >
                <LabelInputContainer className="mb-3">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    placeholder="you@techhunt2026.io"
                    name={"email"}
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                  />
                </LabelInputContainer>
                <LabelInputContainer className="mb-5">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    placeholder="••••••••"
                    name={"password"}
                    type="password"
                    autoComplete="current-password"
                  />
                </LabelInputContainer>

                <button
                  className="relative group/btn block w-full bg-hunt-ink hover:bg-black disabled:bg-hunt-ink/70 transition-colors text-hunt-foreground rounded-sm h-12 font-mono font-bold uppercase tracking-[0.2em] text-sm disabled:cursor-wait"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Entering..." : "Enter"}
                  <BottomGradient />
                </button>

                {loginError && (
                  <p
                    className="mt-3 text-sm text-red-700"
                    role="alert"
                    aria-live="polite"
                  >
                    {loginError}
                  </p>
                )}

                <div className="bg-hunt-border h-px w-full my-5" />

                {countdown && countdown !== "NOW" && (
                  <div className="flex flex-row justify-center text-hunt-ink-muted text-sm">
                    Starting in:
                    <div className="text-center font-mono text-sm text-hunt-ink ml-2">
                      {countdown}
                    </div>
                  </div>
                )}
              </form>
            </div>
          </WindowFrame>
        </div>
      </main>

      {/* bottom-left footnote, echoing the "*" on the headline above —
          same device the reference mock uses (its own "*Troubled
          expression" caption), real content instead of invented flavor text */}
      <div className="relative px-6 md:px-12 pb-6 md:pb-8 font-mono text-[10px] tracking-[0.12em] uppercase text-hunt-muted">
        *access is limited to registered teams
      </div>
    </div>
  );
}

const BottomGradient = () => {
  return (
    <>
      <span
        className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0"
        style={{
          background:
            "linear-gradient(to right, transparent, var(--hunt-accent-light), transparent)",
        }}
      />
      <span
        className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10"
        style={{
          background:
            "linear-gradient(to right, transparent, var(--hunt-accent-light), transparent)",
        }}
      />
    </>
  );
};

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("flex flex-col space-y-2 w-full", className)}>
      {children}
    </div>
  );
};
