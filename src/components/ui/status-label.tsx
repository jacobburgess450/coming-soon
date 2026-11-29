import { projectStatusLabels } from "@/lib/site";

/** "In the studio" label for in-progress projects. Never placed on the cover art. */
export function StatusLabel({ status }: { status: "completed" | "in_progress" }) {
  if (status !== "in_progress") return null;
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-timber">
      <span aria-hidden className="size-1.5 rounded-full bg-amber" />
      {projectStatusLabels.in_progress}
    </span>
  );
}
