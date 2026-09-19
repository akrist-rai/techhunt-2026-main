import { DashPanel } from "@/components/dash-panel";
import { ResourceLink } from "@/components/resource-link";
import { getResources } from "@/actions/adminResources";

export default async function ResourcesPage() {
  const resources = await getResources();

  return (
    <DashPanel label="RESOURCES.SYS">
      <h1 className="text-lg font-display font-semibold text-hunt-ink">
        Resources
      </h1>
      <p className="mt-2 text-sm text-hunt-ink-muted">
        Rules, scoring, and anything else worth downloading before you dig
        in.
      </p>

      <div className="mt-6 space-y-2">
        {resources.map((resource) => (
          <ResourceLink
            key={resource.id}
            href={resource.href}
            name={resource.name}
            kind={resource.kind}
            download={resource.kind !== "link"}
          />
        ))}

        {resources.length === 0 && (
          <p className="rounded-sm border border-dashed border-hunt-border px-3 py-4 text-center text-xs font-mono text-hunt-ink-muted">
            Nothing here yet — check back soon.
          </p>
        )}
      </div>
    </DashPanel>
  );
}
