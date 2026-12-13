import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { LegalLayout } from "@/components/legal-layout";
import { RELEASES, type ReleaseChangeKind } from "@/lib/release-notes";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/releases")({
  head: () => ({
    meta: [
      { title: "Release Notes — Aasma" },
      {
        name: "description",
        content:
          "What changed in each Aasma release: new features, improvements and fixes, version by version.",
      },
    ],
  }),
  component: ReleasesPage,
});

const KIND_META: Record<ReleaseChangeKind, { label: string; chip: string }> = {
  new: {
    label: "New",
    chip: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  improved: {
    label: "Improved",
    chip: "bg-[#eff6ff] text-[#2941e0] dark:bg-primary/15 dark:text-primary",
  },
  fixed: {
    label: "Fixed",
    chip: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
};

const KIND_ORDER: ReleaseChangeKind[] = ["new", "improved", "fixed"];

function ReleasesPage() {
  return (
    <LegalLayout title="Release notes" updated="December 12, 2026">
      <p>
        A plain-language record of what shipped in each version — new features, improvements and
        fixes. The newest release is expanded; select an older version to read its notes.
      </p>

      <div className="mt-8 space-y-4">
        {RELEASES.map((release, index) => {
          const anchor = `v${release.version.replaceAll(".", "-")}`;
          return (
            <details
              key={release.version}
              id={anchor}
              open={index === 0}
              className="group surface-card scroll-mt-24 p-6"
            >
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-2 [&::-webkit-details-marker]:hidden">
                <span className="rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#2941e0] dark:bg-primary/15 dark:text-primary">
                  v{release.version}
                  {index === 0 ? " · Latest" : ""}
                </span>
                <span className="font-display text-xl font-medium">{release.title}</span>
                <span className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
                  {release.date}
                  <ChevronDown
                    className="size-4 transition-transform duration-300 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </span>
              </summary>

              <div className="mt-5 space-y-6 border-t pt-5">
                <p className="text-base leading-6 text-[#3f3f46] dark:text-muted-foreground">
                  {release.summary}
                </p>
                {KIND_ORDER.map((kind) => {
                  const items = release.changes.filter((c) => c.kind === kind);
                  if (!items.length) return null;
                  const meta = KIND_META[kind];
                  return (
                    <div key={kind}>
                      <h3 className="flex items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase",
                            meta.chip,
                          )}
                        >
                          {meta.label}
                        </span>
                      </h3>
                      <ul className="mt-3 space-y-3">
                        {items.map((change) => (
                          <li key={change.title}>
                            <p className="text-sm font-semibold">{change.title}</p>
                            <p className="mt-0.5 text-sm leading-6 text-[#3f3f46] dark:text-muted-foreground">
                              {change.body}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
    </LegalLayout>
  );
}
