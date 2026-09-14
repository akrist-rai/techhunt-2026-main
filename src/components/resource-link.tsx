import {
  Archive,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Image as ImageIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ResourceKind = "briefing" | "image" | "archive" | "document" | "link";

const resourceMeta: Record<
  ResourceKind,
  { label: string; Icon: LucideIcon; description: string }
> = {
  briefing: {
    label: "Case briefing",
    Icon: FileCode2,
    description: "Markdown case notes",
  },
  image: {
    label: "Visual evidence",
    Icon: ImageIcon,
    description: "Image file",
  },
  archive: {
    label: "Evidence archive",
    Icon: Archive,
    description: "Download and inspect",
  },
  document: {
    label: "Case document",
    Icon: FileText,
    description: "Downloadable file",
  },
  link: {
    label: "External lead",
    Icon: ExternalLink,
    description: "Opens a new destination",
  },
};

export function ResourceLink({
  href,
  name,
  kind,
  download = false,
}: {
  href: string;
  name: string;
  kind: ResourceKind;
  download?: boolean;
}) {
  const { label, Icon, description } = resourceMeta[kind];
  const ActionIcon = download ? Download : ExternalLink;

  return (
    <a
      href={href}
      download={download || undefined}
      target={download ? undefined : "_blank"}
      rel={download ? undefined : "noreferrer"}
      className={cn(
        "group flex items-center gap-3 rounded-sm border-2 border-hunt-ink bg-white p-3 text-hunt-ink transition-all",
        "hover:-translate-y-px hover:bg-hunt-canvas-raised/10 hover:shadow-[3px_3px_0_var(--hunt-ink)]",
      )}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-hunt-ink text-hunt-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-hunt-ink-muted">
          {label}
        </span>
        <span className="mt-0.5 block truncate font-mono text-xs font-bold">
          {name}
        </span>
        <span className="mt-0.5 block text-[11px] text-hunt-ink-muted">
          {description}
        </span>
      </span>
      <ActionIcon className="h-4 w-4 shrink-0 text-hunt-accent-ink transition-transform group-hover:translate-x-0.5" />
    </a>
  );
}
