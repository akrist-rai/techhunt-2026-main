"use client";
import { useState } from "react";
import {
  getOrProvisionSshAccess,
  resetSshAccess,
} from "@/actions/sshProvision";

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

  const sshCmd = info
    ? `ssh ${info.username}@${info.host} -p ${info.port}`
    : "";

  return (
    <div className="rounded-sm border-2 border-hunt-ink bg-white p-3">
      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wide text-hunt-ink-muted">
        <span className="inline-block h-2 w-2 rounded-full bg-hunt-success" />
        ssh shell access &mdash; isolated, yours alone
      </div>

      {!info && (
        <div className="mt-3">
          <button
            onClick={() => provision(getOrProvisionSshAccess)}
            disabled={loading}
            className="w-full rounded-sm border-2 border-hunt-ink bg-hunt-ink hover:bg-black disabled:opacity-50 transition-colors text-hunt-foreground text-xs font-mono font-bold uppercase tracking-wide px-3 py-2"
          >
            {loading ? "Spinning up your sandbox..." : "Provision my shell"}
          </button>
        </div>
      )}

      {info && (
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-sm bg-hunt-ink px-3 py-2">
            <code className="font-mono text-xs text-hunt-foreground overflow-x-auto">
              {sshCmd}
            </code>
            <button
              onClick={() => copy(sshCmd, "cmd")}
              className="text-[10px] font-mono uppercase font-bold text-hunt-foreground/70 hover:text-hunt-foreground shrink-0"
            >
              {copied === "cmd" ? "copied" : "copy"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-sm border-2 border-hunt-ink bg-white px-3 py-2">
            <span className="text-xs font-mono text-hunt-ink-muted">
              password:
            </span>
            <code className="font-mono text-xs text-hunt-ink">
              {info.password}
            </code>
            <button
              onClick={() => copy(info.password, "pw")}
              className="text-[10px] font-mono uppercase font-bold text-hunt-accent-ink hover:text-hunt-ink shrink-0"
            >
              {copied === "pw" ? "copied" : "copy"}
            </button>
          </div>
          <button
            onClick={() => provision(resetSshAccess)}
            disabled={loading}
            className="text-[10px] font-mono uppercase text-hunt-ink-muted hover:text-hunt-danger underline disabled:opacity-50"
          >
            {loading ? "resetting..." : "wedged your sandbox? reset it"}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs font-mono text-hunt-danger">{error}</p>
      )}
    </div>
  );
}
