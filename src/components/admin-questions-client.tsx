"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, Circle, Plus, Search, Trash2 } from "lucide-react";
import { WindowFrame } from "@/components/ui/window-frame";
import {
  addAsset,
  createQuestion,
  deleteAsset,
  deleteQuestion,
  updateQuestion,
  type AdminQuestion,
} from "@/actions/adminQuestions";

const ASSET_TYPES = ["image", "video", "audio", "zip", "pdf", "srt", "url"] as const;

const inputClass =
  "w-full rounded-sm border-2 border-hunt-ink bg-white px-3 py-2 text-sm text-hunt-ink focus:outline-none focus:ring-2 focus:ring-hunt-accent";
const labelClass =
  "block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-ink-muted mb-1";

type Status = { type: "error" | "success"; text: string } | null;

type Draft = { title: string; question: string; flag: string; score: string };

function draftOf(q: AdminQuestion): Draft {
  return { title: q.title, question: q.question ?? "", flag: q.flag ?? "", score: String(q.score) };
}

function StatusLine({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <p
      className={
        status.type === "error"
          ? "text-sm text-red-600"
          : "text-sm text-green-700"
      }
    >
      {status.text}
    </p>
  );
}

function QuestionEditor({
  question,
  open,
  onToggleOpen,
  onSaved,
  onDeleted,
  onDirtyChange,
}: {
  question: AdminQuestion;
  open: boolean;
  onToggleOpen: () => void;
  onSaved: (q: AdminQuestion) => void;
  onDeleted: (id: string) => void;
  onDirtyChange: (id: string, dirty: boolean) => void;
}) {
  const [baseline, setBaseline] = useState<Draft>(() => draftOf(question));
  const [title, setTitle] = useState(baseline.title);
  const [body, setBody] = useState(baseline.question);
  const [flag, setFlag] = useState(baseline.flag);
  const [score, setScore] = useState(baseline.score);
  const [assets, setAssets] = useState(question.assets);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const [assetName, setAssetName] = useState("");
  const [assetUrl, setAssetUrl] = useState("");
  const [assetType, setAssetType] =
    useState<(typeof ASSET_TYPES)[number]>("image");
  const [assetDownloadable, setAssetDownloadable] = useState(true);
  const [assetStatus, setAssetStatus] = useState<Status>(null);
  const [addingAsset, setAddingAsset] = useState(false);

  const dirty =
    title !== baseline.title ||
    body !== baseline.question ||
    flag !== baseline.flag ||
    score !== baseline.score;

  useEffect(() => {
    onDirtyChange(question.id, dirty);
    // Only the dirty flag itself should retrigger this — onDirtyChange is a
    // stable useCallback from the parent, and re-running on question.id
    // would be a no-op anyway.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirty]);

  // Report clean on unmount (e.g. this chapter was deleted) so the parent's
  // unsaved-changes tracking doesn't hold a stale entry forever.
  useEffect(() => () => onDirtyChange(question.id, false), [question.id, onDirtyChange]);

  async function handleSave() {
    setSaving(true);
    setStatus(null);
    try {
      const result = await updateQuestion(question.id, {
        title,
        question: body,
        flag: flag || null,
        score: Number(score),
      });
      if (result?.error) {
        setStatus({ type: "error", text: result.message });
      } else {
        setStatus({ type: "success", text: "Saved." });
        setBaseline({ title, question: body, flag, score });
        onSaved({ ...question, title, question: body, flag: flag || null, score: Number(score), assets });
      }
    } catch {
      setStatus({ type: "error", text: "Something went wrong saving this chapter." });
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!saving && dirty) handleSave();
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete chapter ${question.no} — "${question.title}"? This can't be undone.`)) {
      return;
    }
    setDeleting(true);
    setStatus(null);
    try {
      const result = await deleteQuestion(question.id);
      if (result?.error) {
        setStatus({ type: "error", text: result.message });
        setDeleting(false);
      } else {
        onDeleted(question.id);
      }
    } catch {
      setStatus({ type: "error", text: "Something went wrong deleting this chapter." });
      setDeleting(false);
    }
  }

  async function handleAddAsset() {
    if (!assetName.trim() || !assetUrl.trim()) {
      setAssetStatus({ type: "error", text: "Name and URL are required." });
      return;
    }
    setAddingAsset(true);
    setAssetStatus(null);
    try {
      const result = await addAsset(question.id, {
        name: assetName,
        url: assetUrl,
        type: assetType,
        downloadable: assetDownloadable,
      });
      if (!("asset" in result)) {
        setAssetStatus({ type: "error", text: result.message });
      } else {
        setAssets((prev) => [...prev, result.asset]);
        setAssetName("");
        setAssetUrl("");
        setAssetStatus({ type: "success", text: "Asset added." });
      }
    } catch {
      setAssetStatus({ type: "error", text: "Something went wrong adding this asset." });
    } finally {
      setAddingAsset(false);
    }
  }

  async function handleDeleteAsset(assetId: string) {
    const prev = assets;
    setAssets((cur) => cur.filter((a) => a.id !== assetId));
    const result = await deleteAsset(assetId);
    if (result?.error) {
      setAssets(prev);
      setAssetStatus({ type: "error", text: result.message });
    }
  }

  return (
    <div
      className={`rounded-sm border-2 bg-white ${dirty ? "border-hunt-accent-strong" : "border-hunt-ink"}`}
    >
      <button
        type="button"
        onClick={onToggleOpen}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 font-mono text-xs font-bold text-hunt-ink-muted">
            #{question.no}
          </span>
          <span className="truncate font-mono text-sm font-bold text-hunt-ink">
            {question.title}
          </span>
          {!question.flag && (
            <span className="shrink-0 rounded-sm bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-amber-700">
              no flag
            </span>
          )}
          {dirty && (
            <span
              className="flex shrink-0 items-center gap-1 rounded-sm bg-hunt-accent-light px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-hunt-accent-ink"
              title="Unsaved changes"
            >
              <Circle className="h-1.5 w-1.5 fill-current" />
              unsaved
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-3 text-hunt-ink-muted">
          {assets.length > 0 && (
            <span className="font-mono text-xs">
              {assets.length} asset{assets.length === 1 ? "" : "s"}
            </span>
          )}
          <span className="font-mono text-xs">{question.score} pts</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {open && (
        <div
          className="border-t-2 border-hunt-ink p-4 space-y-4"
          onKeyDown={handleKeyDown}
        >
          <div>
            <label className={labelClass}>Title</label>
            <input
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
          </div>

          <div>
            <label className={labelClass}>Question / story text</label>
            <textarea
              className={`${inputClass} min-h-32 font-mono text-xs`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Flag</label>
              <input
                className={`${inputClass} font-mono`}
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                placeholder="(no flag set)"
                maxLength={200}
              />
            </div>
            <div>
              <label className={labelClass}>Score</label>
              <input
                className={inputClass}
                type="number"
                min={0}
                value={score}
                onChange={(e) => setScore(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="rounded-full bg-hunt-accent px-5 py-2 text-sm font-bold text-hunt-ink disabled:opacity-50"
            >
              {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
            </button>
            <span className="hidden font-mono text-[10px] text-hunt-ink-muted sm:inline">
              ⌘/Ctrl + Enter to save
            </span>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1.5 text-sm text-hunt-danger hover:underline disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? "Deleting…" : "Delete chapter"}
            </button>
            <StatusLine status={status} />
          </div>

          <div className="border-t border-hunt-ink-muted/30 pt-4">
            <h3 className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-hunt-ink-muted">
              Assets
            </h3>

            {assets.length > 0 && (
              <div className="mb-3 space-y-1.5">
                {assets.map((asset) => (
                  <div
                    key={asset.id}
                    className="flex items-center gap-3 rounded-sm border border-hunt-ink-muted/40 px-3 py-1.5"
                  >
                    <span className="min-w-0 flex-1 truncate font-mono text-xs">
                      {asset.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] uppercase text-hunt-ink-muted">
                      {asset.type}
                      {asset.downloadable ? " · download" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteAsset(asset.id)}
                      className="shrink-0 text-hunt-ink-muted hover:text-hunt-danger"
                      aria-label={`Remove ${asset.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-[10rem] flex-1">
                <label className={labelClass}>Name</label>
                <input
                  className={inputClass}
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                />
              </div>
              <div className="min-w-[12rem] flex-[2]">
                <label className={labelClass}>URL</label>
                <input
                  className={inputClass}
                  value={assetUrl}
                  onChange={(e) => setAssetUrl(e.target.value)}
                  placeholder="/story-assets/... or https://..."
                />
              </div>
              <div>
                <label className={labelClass}>Type</label>
                <select
                  className={inputClass}
                  value={assetType}
                  onChange={(e) =>
                    setAssetType(e.target.value as (typeof ASSET_TYPES)[number])
                  }
                >
                  {ASSET_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-1.5 pb-2 font-mono text-xs text-hunt-ink">
                <input
                  type="checkbox"
                  checked={assetDownloadable}
                  onChange={(e) => setAssetDownloadable(e.target.checked)}
                />
                downloadable
              </label>
              <button
                type="button"
                onClick={handleAddAsset}
                disabled={addingAsset}
                className="flex items-center gap-1.5 rounded-full border-2 border-hunt-ink px-4 py-2 text-sm font-bold text-hunt-ink disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            <div className="mt-2">
              <StatusLine status={assetStatus} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NewQuestionForm({ onCreated }: { onCreated: (q: AdminQuestion) => void }) {
  const [open, setOpen] = useState(false);
  const [no, setNo] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [flag, setFlag] = useState("");
  const [score, setScore] = useState("100");
  const [creating, setCreating] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function handleCreate() {
    if (!no.trim() || !title.trim()) {
      setStatus({ type: "error", text: "Chapter number and title are required." });
      return;
    }
    setCreating(true);
    setStatus(null);
    try {
      const result = await createQuestion({
        no: Number(no),
        title,
        question: body || null,
        flag: flag || null,
        score: Number(score),
      });
      if (!("question" in result)) {
        setStatus({ type: "error", text: result.message });
      } else {
        onCreated({ ...result.question, assets: [] });
        setNo("");
        setTitle("");
        setBody("");
        setFlag("");
        setScore("100");
        setOpen(false);
      }
    } catch {
      setStatus({ type: "error", text: "Something went wrong creating this chapter." });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="rounded-sm border-2 border-dashed border-hunt-ink bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-4 py-3 font-mono text-sm font-bold text-hunt-ink"
      >
        <Plus className="h-4 w-4" />
        New chapter
      </button>
      {open && (
        <div className="border-t-2 border-hunt-ink p-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Chapter number</label>
              <input
                className={inputClass}
                type="number"
                min={0}
                value={no}
                onChange={(e) => setNo(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Score</label>
              <input
                className={inputClass}
                type="number"
                min={0}
                value={score}
                onChange={(e) => setScore(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Title</label>
            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Question / story text</label>
            <textarea
              className={`${inputClass} min-h-32 font-mono text-xs`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Flag</label>
            <input
              className={`${inputClass} font-mono`}
              value={flag}
              onChange={(e) => setFlag(e.target.value)}
              placeholder="(leave blank if not decided yet)"
            />
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="rounded-full bg-hunt-accent px-5 py-2 text-sm font-bold text-hunt-ink disabled:opacity-50"
            >
              {creating ? "Creating…" : "Create chapter"}
            </button>
            <StatusLine status={status} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminQuestionsClient({
  initialQuestions,
}: {
  initialQuestions: AdminQuestion[];
}) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [dirtyIds, setDirtyIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [onlyMissingFlag, setOnlyMissingFlag] = useState(false);

  const handleDirtyChange = useCallback((id: string, dirty: boolean) => {
    setDirtyIds((prev) => {
      if (dirty === prev.has(id)) return prev;
      const next = new Set(prev);
      if (dirty) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  // Warn before a refresh/navigation-away wipes out any edits sitting in an
  // expanded (but not yet saved) chapter card.
  useEffect(() => {
    if (dirtyIds.size === 0) return;
    function handler(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirtyIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((question) => {
      if (onlyMissingFlag && question.flag) return false;
      if (!q) return true;
      return (
        String(question.no).includes(q) ||
        question.title.toLowerCase().includes(q)
      );
    });
  }, [questions, search, onlyMissingFlag]);

  const stats = useMemo(() => {
    const missingFlag = questions.filter((q) => !q.flag).length;
    const totalScore = questions.reduce((sum, q) => sum + q.score, 0);
    return { total: questions.length, missingFlag, totalScore };
  }, [questions]);

  const allFilteredOpen =
    filtered.length > 0 && filtered.every((q) => openIds.has(q.id));

  function toggleAll() {
    setOpenIds((prev) => {
      const next = new Set(prev);
      filtered.forEach((q) => {
        if (allFilteredOpen) next.delete(q.id);
        else next.add(q.id);
      });
      return next;
    });
  }

  function toggleOpen(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleDeleted(id: string) {
    setQuestions((prev) => prev.filter((p) => p.id !== id));
    setOpenIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setDirtyIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  return (
    <div className="w-full text-hunt-foreground p-6 md:p-8">
      <h1 className="font-display font-extrabold text-3xl md:text-4xl text-hunt-foreground max-w-5xl mx-auto mb-6">
        Manage Questions
      </h1>
      <WindowFrame
        label="ADMIN.SYS"
        className="max-w-5xl mx-auto"
        bodyClassName="text-hunt-ink p-6 md:p-8"
      >
        <p className="text-sm text-hunt-ink-muted mb-2">
          Edit a chapter&apos;s title, story text, flag, score, or attached
          assets directly. Changes take effect immediately for every
          participant.
        </p>
        <p className="font-mono text-xs text-hunt-ink-muted mb-6">
          {stats.total} chapter{stats.total === 1 ? "" : "s"} ·{" "}
          {stats.missingFlag} missing a flag · {stats.totalScore} pts total
        </p>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-hunt-ink-muted" />
              <input
                className={`${inputClass} pl-8`}
                placeholder="Search by number or title…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyMissingFlag((v) => !v)}
              className={`shrink-0 rounded-full border-2 px-3 py-2 font-mono text-xs whitespace-nowrap transition-colors ${
                onlyMissingFlag
                  ? "border-hunt-ink bg-hunt-ink text-white"
                  : "border-hunt-ink text-hunt-ink hover:bg-hunt-ink/5"
              }`}
            >
              Missing flag only
            </button>
          </div>
          <button
            type="button"
            onClick={toggleAll}
            disabled={filtered.length === 0}
            className="flex shrink-0 items-center gap-1.5 self-start font-mono text-xs text-hunt-ink-muted hover:text-hunt-ink disabled:opacity-50 sm:self-auto"
          >
            {allFilteredOpen ? (
              <>
                <ChevronsDownUp className="h-3.5 w-3.5" />
                Collapse all
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-3.5 w-3.5" />
                Expand all
              </>
            )}
          </button>
        </div>

        <div className="space-y-3">
          <NewQuestionForm
            onCreated={(q) =>
              setQuestions((prev) => [...prev, q].sort((a, b) => a.no - b.no))
            }
          />
          {filtered.length === 0 && (
            <p className="py-6 text-center font-mono text-sm text-hunt-ink-muted">
              No chapters match your search.
            </p>
          )}
          {filtered.map((q) => (
            <QuestionEditor
              key={q.id}
              question={q}
              open={openIds.has(q.id)}
              onToggleOpen={() => toggleOpen(q.id)}
              onDirtyChange={handleDirtyChange}
              onSaved={(updated) =>
                setQuestions((prev) =>
                  prev.map((p) => (p.id === updated.id ? updated : p)),
                )
              }
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      </WindowFrame>
    </div>
  );
}
