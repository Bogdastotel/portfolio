import type { ProjectStatus } from "~/content/projects";

export function StatusBadge({ status, className = "" }: { status: ProjectStatus; className?: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs ${status === "Live" ? "border-accent/50 text-accent" : "border-line text-muted"} ${className}`}
    >
      {status}
    </span>
  );
}
