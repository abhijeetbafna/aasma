import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, GitCommitHorizontal, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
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

const KIND_META: Record<ReleaseChangeKind, { label: string; dot: string; chip: string }> = {
  new: {
    label: "New",
    dot: "bg-emerald-500",
    chip: "border-emerald-600/25 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300",
  },
  improved: {
    label: "Improved",
    dot: "bg-primary",
    chip: "border-primary/25 bg-primary/8 text-primary",
  },
  fixed: {
    label: "Fixed",
    dot: "bg-amber-500",
    chip: "border-amber-600/25 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300",
  },
};

const KIND_ORDER: ReleaseChangeKind[] = ["new", "improved", "fixed"];
type Filter = "all" | ReleaseChangeKind;

function ReleasesPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<Record<string, boolean>>({ [RELEASES[0].version]: true });

  const counts = useMemo(() => {
    const base: Record<Filter, number> = { all: 0, new: 0, improved: 0, fixed: 0 };
    for (const release of RELEASES) {
      for (const change of release.changes) {
        base[change.kind] += 1;
        base.all += 1;
      }
    }
    return base;
  }, []);

  const visible = useMemo(
    () =>
      RELEASES.map((release) => ({
        release,
        changes: release.changes.filter((change) => filter === "all" || change.kind === filter),
      })).filter((entry) => entry.changes.length > 0),
    [filter],
  );

  return (
    <div className="site-public min-h-screen bg-background text-foreground">
      <PublicHeader back />

      <header className="relative overflow-hidden bg-[#050d1a] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% -10%, rgba(63,78,145,0.75), transparent 55%), radial-gradient(circle at 90% 0%, rgba(8,145,178,0.35), transparent 50%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage: "linear-gradient(180deg, black, transparent 90%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10.5px] font-semibold tracking-[0.16em] text-[#a9c3e3] uppercase">
            <Sparkles className="size-3.5" />
            Release notes
          </p>
          <h1 className="mt-5 max-w-3xl text-balance font-display text-[2.2rem] leading-[1.05] font-bold tracking-[-0.035em] sm:text-[2.9rem]">
            Every version, in plain words.
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-7 text-[#c7d7ec]">
            What shipped, what got better and what got fixed. No changelog jargon — just the changes
            you can feel in the app.
          </p>

          <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-4 border-t border-white/10 pt-6">
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.16em] text-[#8aa6c8] uppercase">
                Latest
              </p>
              <p className="mt-1.5 font-display text-[1.4rem] leading-tight font-semibold">
                v{RELEASES[0].version}
                <span className="ml-2.5 text-[13px] font-medium text-[#a9c3e3]">
                  {RELEASES[0].date}
                </span>
              </p>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.16em] text-[#8aa6c8] uppercase">
                Versions
              </p>
              <p className="mt-1.5 font-display text-[1.4rem] leading-tight font-semibold">
                {RELEASES.length}
              </p>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.16em] text-[#8aa6c8] uppercase">
                Changes logged
              </p>
              <p className="mt-1.5 font-display text-[1.4rem] leading-tight font-semibold">
                {counts.all}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <div
          role="group"
          aria-label="Filter changes by type"
          className="flex flex-wrap items-center gap-2"
        >
          {(["all", ...KIND_ORDER] as Filter[]).map((kind) => {
            const active = filter === kind;
            const label = kind === "all" ? "All changes" : KIND_META[kind].label;
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(kind)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                  active
                    ? "border-foreground/15 bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground",
                )}
              >
                {kind !== "all" && (
                  <span aria-hidden className={cn("size-1.5 rounded-full", KIND_META[kind].dot)} />
                )}
                {label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums",
                    active ? "bg-background/15" : "bg-muted",
                  )}
                >
                  {counts[kind]}
                </span>
              </button>
            );
          })}
        </div>

        <ol className="relative mt-8 space-y-4 sm:space-y-5">
          <span
            aria-hidden
            className="absolute top-2 bottom-2 left-[7px] hidden w-px bg-border sm:block"
          />
          {visible.map(({ release, changes }, index) => {
            const expanded = open[release.version] ?? false;
            const isLatest = release === RELEASES[0];
            const panelId = `release-${release.version.replaceAll(".", "-")}`;
            const anchor = `v${release.version.replaceAll(".", "-")}`;
            return (
              <li key={release.version} id={anchor} className="relative scroll-mt-24 sm:pl-9">
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-0 top-6 hidden size-[15px] place-items-center rounded-full border-2 border-background sm:grid",
                    isLatest ? "bg-primary" : "bg-border",
                  )}
                >
                  {isLatest && <span className="size-1.5 rounded-full bg-primary-foreground" />}
                </span>

                <section
                  className={cn(
                    "overflow-hidden rounded-2xl border bg-card transition-colors duration-200",
                    expanded ? "border-foreground/15" : "border-border",
                  )}
                >
                  <h2>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => setOpen((prev) => ({ ...prev, [release.version]: !expanded }))}
                      className="flex w-full cursor-pointer items-start gap-3 p-4 text-left transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-inset focus-visible:outline-none sm:gap-4 sm:p-5"
                    >
                      <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums">
                        v{release.version}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-display text-[17px] leading-6 font-semibold tracking-[-0.015em] sm:text-[19px]">
                            {release.title}
                          </span>
                          {isLatest && (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-primary-foreground uppercase">
                              Latest
                            </span>
                          )}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                          <span>{release.date}</span>
                          <span aria-hidden className="size-0.5 rounded-full bg-border" />
                          <span>
                            {release.changes.length}{" "}
                            {release.changes.length === 1 ? "change" : "changes"}
                          </span>
                        </span>
                        {!expanded && (
                          <span className="mt-1.5 line-clamp-2 block text-[13px] leading-5 text-muted-foreground">
                            {release.summary}
                          </span>
                        )}
                      </span>
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          "mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-300",
                          expanded && "rotate-180",
                        )}
                      />
                    </button>
                  </h2>

                  <div
                    id={panelId}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                      expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-border px-4 pt-4 pb-5 sm:px-5">
                        <p className="text-[13.5px] leading-6 text-muted-foreground">
                          {release.summary}
                        </p>

                        {KIND_ORDER.map((kind) => {
                          const items = changes.filter((change) => change.kind === kind);
                          if (!items.length) return null;
                          const meta = KIND_META[kind];
                          return (
                            <div key={kind} className="mt-5">
                              <h3 className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold tracking-[0.06em] uppercase",
                                    meta.chip,
                                  )}
                                >
                                  <span
                                    aria-hidden
                                    className={cn("size-1 rounded-full", meta.dot)}
                                  />
                                  {meta.label}
                                </span>
                              </h3>
                              <ul className="mt-2.5 space-y-3">
                                {items.map((change) => (
                                  <li key={change.title} className="flex gap-2.5">
                                    <GitCommitHorizontal
                                      aria-hidden
                                      className="mt-1 size-3.5 shrink-0 text-muted-foreground/60"
                                    />
                                    <div className="min-w-0">
                                      <p className="text-[13.5px] font-semibold text-foreground">
                                        {change.title}
                                      </p>
                                      <p className="mt-0.5 text-[13px] leading-6 text-muted-foreground">
                                        {change.body}
                                      </p>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </section>
              </li>
            );
          })}
        </ol>

        {visible.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
            <p className="font-display text-base font-semibold">No changes of this kind.</p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-2 cursor-pointer text-[13px] font-medium text-primary underline underline-offset-2"
            >
              Show every change
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
