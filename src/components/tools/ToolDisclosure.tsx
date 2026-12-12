import type { ReactNode } from "react";

/**
 * Natural-layout pages (frontmatter `basis`) show a tool as an entry card: the tool's own
 * heading and one-line intro stay on screen, and the working part opens on a click.
 * A native <details> keeps every item in the HTML, so crawlers and AI readers still see it.
 */
export function ToolDisclosure({ collapsed, label, children }: { collapsed?: boolean; label: string; children: ReactNode }) {
  if (!collapsed) return <>{children}</>;
  return (
    <details className="group mt-4">
      <summary className="btn btn-primary btn-sm cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">{label}</span>
        <span className="hidden group-open:inline">Hide the tool</span>
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  );
}
