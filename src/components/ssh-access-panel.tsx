"use client";
import { useState } from "react";
import { getOrProvisionSshAccess, resetSshAccess } from "@/actions/sshProvision";

type SshInfo = {
  host: string;
  port: number;
  username: string;
  password: string;
};

export default function SshAccessPanel() {
  const [info, setInfo] = useState<SshInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<"cmd" | "pw" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function provision(fn: typeof getOrProvisionSshAccess) {
    setLoading(true);
    setError(null);
    try {
      const res = await fn();
      if (res.error) {
        const message = "message" in res ? res.message : undefined;
        setError(message || "Something went wrong spinning up your sandbox.");
      } else {
        setInfo(res as SshInfo);
      }
    } finally {
      setLoading(false);
    }
  }

  function copy(text: string, which: "cmd" | "pw") {
    navigator.clipboard?.writeText(text);
    setCopied(which);
    setTimeout(() => setCopied(null), 1500);
  }

  const sshCmd = info ? `ssh ${info.username}@${info.host} -p ${info.port}` : "";

  return (
    <div className="rounded-lg border border-hunt-border bg-hunt-canvas-muted p-4 mt-4">
      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wide text-hunt-muted">
        <span className="inline-block h-2 w-2 rounded-full bg-hunt-success" />
        ssh shell access &mdash; isolated, yours alone
      </div>

      {!info && (
        <div className="mt-3">
          <p className="text-sm text-hunt-muted mb-3">
            Every team gets its own private box. Nothing shared, nothing
            visible to anyone else.
          </p>
          <button
            onClick={() => provision(getOrProvisionSshAccess)}
            disabled={loading}
            className="bg-hunt-accent hover:bg-hunt-accent-strong disabled:opacity-50 transition-colors text-hunt-ink text-sm font-medium rounded-md px-4 py-2"
          >
            {loading ? "Spinning up your sandbox..." : "Provision my shell"}
          </button>
        </div>
      )}

      {info && (
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-md bg-hunt-foreground/95 px-3 py-2">
            <code className="font-mono text-sm text-white overflow-x-auto">{sshCmd}</code>
            <button
              onClick={() => copy(sshCmd, "cmd")}
              className="text-xs font-medium text-white/80 hover:text-white shrink-0"
            >
              {copied === "cmd" ? "copied" : "copy"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-md border border-hunt-border bg-white px-3 py-2">
            <span className="text-sm text-hunt-ink-muted">password:</span>
            <code className="font-mono text-sm text-hunt-ink">{info.password}</code>
            <button
              onClick={() => copy(info.password, "pw")}
              className="text-xs font-medium text-hunt-accent-ink hover:text-hunt-ink shrink-0"
            >
              {copied === "pw" ? "copied" : "copy"}
            </button>
          </div>
          <button
            onClick={() => provision(resetSshAccess)}
            disabled={loading}
            className="text-xs text-hunt-muted hover:text-hunt-danger underline disabled:opacity-50"
          >
            {loading ? "resetting..." : "wedged your sandbox? reset it"}
          </button>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-hunt-danger">{error}</p>}
    </div>
  );
}
