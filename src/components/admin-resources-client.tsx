"use client";

import { useState } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { WindowFrame } from "@/components/ui/window-frame";
import { UploadButton } from "@/lib/uploadthing";
import {
  createResource,
  deleteResource,
  type getAdminResources,
} from "@/actions/adminResources";

type Resource = Awaited<ReturnType<typeof getAdminResources>>[number];

const RESOURCE_KINDS = [
  "briefing",
  "image",
  "archive",
  "document",
  "link",
] as const;

const inputClass =
  "w-full rounded-sm border-2 border-hunt-ink bg-white px-3 py-2 text-sm text-hunt-ink focus:outline-none focus:ring-2 focus:ring-hunt-accent";
const labelClass =
  "block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-ink-muted mb-1";

type Status = { type: "error" | "success"; text: string } | null;

function StatusLine({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <p
      className={
        status.type === "error" ? "text-sm text-red-600" : "text-sm text-green-700"
      }
    >
      {status.text}
    </p>
  );
}

export default function AdminResourcesClient({
  initialResources,
}: {
  initialResources: Resource[];
}) {
  const [resources, setResources] = useState(initialResources);
  const [name, setName] = useState("");
  const [href, setHref] = useState("");
  const [kind, setKind] =
    useState<(typeof RESOURCE_KINDS)[number]>("document");
  const [adding, setAdding] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const isLink = kind === "link";

  async function submitResource(data: { name: string; href: string }) {
    setAdding(true);
    setStatus(null);
    try {
      const result = await createResource({
        name: data.name,
        href: data.href,
        kind,
      });
      if (!("resource" in result)) {
        setStatus({ type: "error", text: result.message });
      } else {
        setResources((prev) => [...prev, result.resource]);
        setName("");
        setHref("");
        setStatus({ type: "success", text: "Resource added." });
      }
    } catch {
      setStatus({ type: "error", text: "Something went wrong adding this resource." });
    } finally {
      setAdding(false);
    }
  }

  async function handleAddLink() {
    if (!name.trim() || !href.trim()) {
      setStatus({ type: "error", text: "Name and URL are required." });
      return;
    }
    await submitResource({ name, href });
  }

  async function handleDelete(id: string) {
    const prev = resources;
    setResources((cur) => cur.filter((r) => r.id !== id));
    const result = await deleteResource(id);
    if (result?.error) {
      setResources(prev);
      setStatus({ type: "error", text: result.message });
    }
  }

  return (
    <div className="w-full text-hunt-foreground p-6 md:p-8">
      <h1 className="font-display font-extrabold text-3xl md:text-4xl text-hunt-foreground max-w-5xl mx-auto mb-6">
        Manage Resources
      </h1>
      <WindowFrame
        label="RESOURCES.SYS"
        className="max-w-5xl mx-auto"
        bodyClassName="text-hunt-ink p-6 md:p-8"
      >
        <p className="text-sm text-hunt-ink-muted mb-6">
          What&apos;s listed here is exactly what players see on{" "}
          <code>/resources</code> — add one and it&apos;s live immediately, no
          code changes or redeploy needed.
        </p>

        {resources.length > 0 && (
          <div className="mb-6 space-y-1.5">
            {resources.map((resource) => (
              <div
                key={resource.id}
                className="flex items-center gap-3 rounded-sm border border-hunt-ink-muted/40 px-3 py-1.5"
              >
                <span className="shrink-0 font-mono text-[10px] uppercase text-hunt-ink-muted w-16">
                  {resource.kind}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-xs">
                  {resource.name}
                </span>
                <a
                  href={resource.href}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-hunt-ink-muted hover:text-hunt-ink"
                  aria-label={`Open ${resource.name}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleDelete(resource.id)}
                  className="shrink-0 text-hunt-ink-muted hover:text-hunt-danger"
                  aria-label={`Remove ${resource.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-hunt-ink-muted/30 pt-4 space-y-3">
          <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-ink-muted">
            Add resource
          </h3>

          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[10rem] flex-1">
              <label className={labelClass}>Name</label>
              <input
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isLink ? undefined : "defaults to file name"}
                maxLength={200}
              />
            </div>
            <div>
              <label className={labelClass}>Kind</label>
              <select
                className={inputClass}
                value={kind}
                onChange={(e) =>
                  setKind(e.target.value as (typeof RESOURCE_KINDS)[number])
                }
              >
                {RESOURCE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLink ? (
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-[12rem] flex-[2]">
                <label className={labelClass}>URL</label>
                <input
                  className={inputClass}
                  value={href}
                  onChange={(e) => setHref(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <button
                type="button"
                onClick={handleAddLink}
                disabled={adding}
                className="flex items-center gap-1.5 rounded-full border-2 border-hunt-ink px-4 py-2 text-sm font-bold text-hunt-ink disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          ) : (
            <UploadButton
              endpoint="organizerAsset"
              onClientUploadComplete={(res) => {
                const file = res[0];
                if (!file) return;
                submitResource({ name: name.trim() || file.name, href: file.ufsUrl });
              }}
              onUploadError={(e) => setStatus({ type: "error", text: e.message })}
            />
          )}

          <StatusLine status={status} />
        </div>
      </WindowFrame>
    </div>
  );
}
