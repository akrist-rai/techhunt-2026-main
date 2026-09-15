import { cookies } from "next/headers";
import Link from "next/link";
import { DashPanel } from "@/components/dash-panel";
import { verifyToken } from "@/lib/server/secretCookieAuth";
import { issueSecretCookie } from "@/actions/issueSecretCookie";

const COOKIE_NAME = "secret_cookie";

export default async function SecretCookiePage() {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  const payload = raw ? verifyToken(raw) : null;

  return (
    <DashPanel label="BONUS 901 — SECRET COOKIE">
      <Link
        href="/questions/bonus"
        className="mb-4 inline-block font-mono text-xs uppercase tracking-[0.15em] text-hunt-ink-muted hover:text-hunt-ink transition-colors"
      >
        &larr; Side Tracks
      </Link>
      <h1 className="text-lg font-display font-semibold text-hunt-ink">
        Secret Cookie
      </h1>
      <p className="mt-2 text-sm text-hunt-ink-muted">
        A flag is encrypted and stored in an HTTP cookie. Decrypt it — or
        find a faster way in.
      </p>

      {!raw && (
        <form action={issueSecretCookie} className="mt-6">
          <button
            type="submit"
            className="w-full h-11 rounded-sm bg-hunt-ink hover:bg-black transition-colors text-hunt-foreground font-mono font-bold uppercase tracking-[0.2em] text-sm"
          >
            Get Cookie
          </button>
        </form>
      )}

      {raw && (
        <div className="mt-6 space-y-3">
          <p className="break-all rounded-sm border-2 border-hunt-ink bg-white p-3 font-mono text-xs">
            {raw}
          </p>
          <p className="text-sm text-hunt-ink-muted">
            role:{" "}
            <span className="font-mono text-hunt-ink">
              {payload?.role ?? "invalid token"}
            </span>
          </p>
          {payload?.role === "admin" ? (
            <p className="font-bold text-hunt-ink">Flag: Impostor</p>
          ) : (
            <p className="text-sm text-hunt-ink-muted">
              Only admins can see the flag.
            </p>
          )}
        </div>
      )}
    </DashPanel>
  );
}
