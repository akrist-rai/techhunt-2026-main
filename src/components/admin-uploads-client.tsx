"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { WindowFrame } from "@/components/ui/window-frame";
import { UploadButton } from "@/lib/uploadthing";

type UploadedFile = { name: string; url: string };

// A generic escape hatch: gets a file onto uploadthing's CDN and hands back
// a URL, for the rare case where you need a hosted URL before there's a
// chapter or resource row to attach it to yet (e.g. wiring a URL into
// content.ts's seed data ahead of time). For the normal flow, upload
// directly from /admin/questions (per-chapter assets) or /admin/resources
// (the player resources list) — those write straight to the database, no
// copy-paste needed.
export default function AdminUploadsClient() {
  const [uploaded, setUploaded] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  function copy(url: string) {
    navigator.clipboard?.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 1500);
  }

  return (
    <div className="w-full text-hunt-foreground p-6 md:p-8">
      <h1 className="font-display font-extrabold text-3xl md:text-4xl text-hunt-foreground max-w-5xl mx-auto mb-6">
        Upload Organizer Assets
      </h1>
      <WindowFrame
        label="ADMIN.SYS"
        className="max-w-5xl mx-auto"
        bodyClassName="text-hunt-ink p-6 md:p-8"
      >
        <p className="text-sm text-hunt-ink-muted mb-6">
          Upload a PDF or file to get a hosted URL — this page doesn&apos;t
          write to the database. For{" "}
          <a href="/admin/questions" className="underline">
            chapter assets
          </a>{" "}
          or the{" "}
          <a href="/admin/resources" className="underline">
            resources list
          </a>
          , upload from those pages instead so the URL is saved automatically.
        </p>

        <UploadButton
          endpoint="organizerAsset"
          onClientUploadComplete={(res) => {
            setError(null);
            setUploaded((prev) => [
              ...res.map((f) => ({ name: f.name, url: f.ufsUrl })),
              ...prev,
            ]);
          }}
          onUploadError={(e) => setError(e.message)}
        />

        {error && (
          <p className="mt-4 text-sm text-hunt-danger">{error}</p>
        )}

        {uploaded.length > 0 && (
          <div className="mt-8 space-y-2">
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-ink-muted mb-2">
              Uploaded this session
            </h2>
            {uploaded.map((file) => (
              <div
                key={file.url}
                className="flex items-center gap-3 rounded-sm border-2 border-hunt-ink bg-white p-3"
              >
                <span className="min-w-0 flex-1 truncate font-mono text-xs">
                  {file.name}
                </span>
                <button
                  type="button"
                  onClick={() => copy(file.url)}
                  className="inline-flex items-center gap-1.5 shrink-0 text-xs text-hunt-ink-muted hover:text-hunt-ink transition-colors"
                >
                  {copiedUrl === file.url ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-hunt-success" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy URL
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </WindowFrame>
    </div>
  );
}
