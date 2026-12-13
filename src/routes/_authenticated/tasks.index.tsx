import { useDeferredValue, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Filter, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useBuckets, useLabels, useTasks } from "@/lib/api";
import { PRIORITIES, type Priority } from "@/lib/types";
import {
  buildTree,
  emptyFilters,
  filterTasks,
  isOverdue,
  SORT_OPTIONS,
  sortTasks,
  type SortKey,
} from "@/lib/task-utils";
import { TaskList } from "@/components/task-list";
import { SectionHeading } from "@/components/bits";
import { TaskDialog } from "@/components/task-dialog";

export const Route = createFileRoute("/_authenticated/tasks/")({
  validateSearch: (search: Record<string, unknown>): { bucket?: string; q?: string } => ({
    ...(typeof search.bucket === "string" ? { bucket: search.bucket } : {}),
    ...(typeof search.q === "string" ? { q: search.q } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Tasks — Aasma" },
      {
        name: "description",
        content: "Filter, sort and nest your tasks and sub-tasks in one focused list.",
      },
      { property: "og:title", content: "Tasks — Aasma" },
      {
        property: "og:description",
        content: "Filter, sort and nest your tasks and sub-tasks in one focused list.",
      },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const { bucket, q } = Route.useSearch();
  const { data: tasks = [] } = useTasks({ bucketId: bucket });
  const { data: labels = [] } = useLabels();
  const { data: buckets = [] } = useBuckets();
  const [sort, setSort] = useState<SortKey>("due_asc");
  const [filters, setFilters] = useState({ ...emptyFilters });
  const [newOpen, setNewOpen] = useState(false);

  const deferredSearch = useDeferredValue(q ?? filters.search);
  const activeBucket = buckets.find((b) => b.id === bucket);

  const { roots, childrenOf, overdue, today } = useMemo(() => {
    const filtered = filterTasks(tasks, { ...filters, search: deferredSearch });
    const sorted = sortTasks(filtered, sort);
    const tree = buildTree(sorted);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return {
      ...tree,
      overdue: tree.roots.filter((t) => isOverdue(t)),
      today: tree.roots.filter(
        (t) =>
          !isOverdue(t) &&
          t.end_datetime &&
          new Date(t.end_datetime) <= endOfToday &&
          t.status !== "done",
      ),
    };
  }, [tasks, filters, sort, deferredSearch]);

  const rest = roots.filter((t) => !overdue.includes(t) && !today.includes(t));
  const activeFilterCount =
    filters.priorities.length + filters.labelIds.length + (filters.status !== "all" ? 1 : 0);

  const todoCount = tasks.filter((t) => t.status === "todo").length;
  const inProgressCount = tasks.filter((t) => t.status === "in_progress").length;
  const onHoldCount = tasks.filter((t) => t.status === "on_hold").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const totalTasks = tasks.length;
  const progressPercent = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-display text-[1.6rem] leading-tight font-extrabold tracking-tight">
            {activeBucket ? `${activeBucket.icon} ${activeBucket.name}` : "All tasks"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {roots.length} task{roots.length === 1 ? "" : "s"}
            {q ? ` matching “${q}”` : ""}
          </p>
        </div>
        <Button className="shrink-0 gap-2" onClick={() => setNewOpen(true)}>
          <Plus className="size-4" /> New task
        </Button>
      </header>

      {/* Status ledger: counts by state, then one progress rule. */}
      <div className="border-y border-border py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            {(
              [
                ["To do", todoCount, "bg-muted-foreground/50"],
                ["In progress", inProgressCount, "bg-p-medium"],
                ["On hold", onHoldCount, "bg-p-high"],
                ["Done", doneCount, "bg-success"],
              ] as const
            ).map(([label, count, dot]) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 font-medium text-muted-foreground"
              >
                <span className={cn("size-1.5 rounded-full", dot)} />
                {label}
                <span className="font-mono text-foreground tabular-nums">{count}</span>
              </span>
            ))}
          </div>

          <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
            {doneCount}/{totalTasks} complete · {progressPercent}%
          </span>
        </div>

        <Progress value={progressPercent} className="mt-3 h-1" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          placeholder="Filter in this view…"
          className="w-full sm:w-64"
        />

        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Filter className="size-4" /> Filters
              {activeFilterCount > 0 && (
                <span className="font-mono text-[11px] text-muted-foreground">
                  ({activeFilterCount})
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 space-y-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Status
              </p>
              <div className="flex gap-4">
                {(["all", "open", "done"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilters((f) => ({ ...f, status: s }))}
                    className={cn(
                      "cursor-pointer pb-0.5 text-xs font-medium capitalize transition-colors duration-150",
                      filters.status === s
                        ? "text-foreground underline decoration-primary decoration-2 underline-offset-4"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Priority
              </p>
              <div className="space-y-1.5">
                {PRIORITIES.map((p) => (
                  <label key={p.value} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={filters.priorities.includes(p.value)}
                      onCheckedChange={() =>
                        setFilters((f) => ({
                          ...f,
                          priorities: f.priorities.includes(p.value)
                            ? f.priorities.filter((x) => x !== p.value)
                            : [...f.priorities, p.value as Priority],
                        }))
                      }
                    />
                    {p.label}
                  </label>
                ))}
              </div>
            </div>

            {labels.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Labels
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {labels.map((l) => {
                    const on = filters.labelIds.includes(l.id);
                    return (
                      <button
                        key={l.id}
                        onClick={() =>
                          setFilters((f) => ({
                            ...f,
                            labelIds: on
                              ? f.labelIds.filter((x) => x !== l.id)
                              : [...f.labelIds, l.id],
                          }))
                        }
                        className={cn(
                          "rounded-full px-2.5 py-1 text-xs font-semibold",
                          !on && "opacity-60",
                        )}
                        style={{ backgroundColor: `${l.color}1f`, color: l.color }}
                      >
                        {l.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setFilters({ ...emptyFilters })}
            >
              Clear filters
            </Button>
          </PopoverContent>
        </Popover>
      </div>

      {overdue.length > 0 && (
        <section>
          <SectionHeading title="Overdue" count={overdue.length} tone="danger" />
          <TaskList roots={overdue} childrenOf={childrenOf} />
        </section>
      )}

      {today.length > 0 && (
        <section>
          <SectionHeading title="Due today" count={today.length} tone="warn" />
          <TaskList roots={today} childrenOf={childrenOf} />
        </section>
      )}

      <section>
        <SectionHeading title="All tasks" count={rest.length} />
        <TaskList roots={rest} childrenOf={childrenOf} emptyLabel="No tasks match this view yet." />
      </section>

      <TaskDialog open={newOpen} onOpenChange={setNewOpen} defaultBucketId={bucket ?? null} />
    </div>
  );
}
