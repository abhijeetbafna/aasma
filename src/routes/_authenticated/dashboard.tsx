import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { useHabitLogs, useHabits, useTasks } from "@/lib/api";
import { PRIORITIES, type Task } from "@/lib/types";
import { isOverdue } from "@/lib/task-utils";
import { PriorityDot, SectionHeading } from "@/components/bits";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Aasma" },
      {
        name: "description",
        content: "See completion rates, priority mix and workload across the week, month and year.",
      },
      { property: "og:title", content: "Dashboard — Aasma" },
      {
        property: "og:description",
        content: "See completion rates, priority mix and workload across the week, month and year.",
      },
    ],
  }),
  component: DashboardPage,
});

type Range = "week" | "month" | "year";

function rangeStart(range: Range) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (range === "week") d.setDate(d.getDate() - d.getDay());
  else if (range === "month") d.setDate(1);
  else {
    d.setMonth(0, 1);
  }
  return d;
}

function inRange(task: Task, from: Date) {
  const ref = task.end_datetime ?? task.start_datetime ?? task.created_at;
  return new Date(ref).getTime() >= from.getTime();
}

function DashboardPage() {
  const [range, setRange] = useState<Range>("week");
  const { data: tasks = [] } = useTasks();
  const { data: habits = [] } = useHabits();
  const { data: logs = [] } = useHabitLogs();

  const from = rangeStart(range);
  const scoped = useMemo(() => tasks.filter((t) => inRange(t, from)), [tasks, from]);

  const parents = scoped.filter((t) => !t.parent_task_id);
  const subs = scoped.filter((t) => t.parent_task_id);
  const done = scoped.filter((t) => t.status === "done");
  const overdue = tasks.filter((t) => isOverdue(t));
  const rate = scoped.length ? Math.round((done.length / scoped.length) * 100) : 0;

  const priorityData = useMemo(
    () =>
      PRIORITIES.map((p) => ({
        name: p.label,
        value: scoped.filter((t) => t.priority === p.value).length,
        color:
          p.value === "urgent"
            ? "#e5484d"
            : p.value === "high"
              ? "#f5a524"
              : p.value === "medium"
                ? "#3b82f6"
                : p.value === "low"
                  ? "#10b981"
                  : "#a1a1aa",
      })).filter((d) => d.value > 0),
    [scoped],
  );

  const trend = useMemo(() => {
    const buckets: { name: string; created: number; completed: number }[] = [];
    const now = new Date();
    const points = range === "year" ? 12 : range === "month" ? 4 : 7;
    for (let i = points - 1; i >= 0; i--) {
      let start: Date;
      let end: Date;
      let name: string;
      if (range === "year") {
        start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        name = start.toLocaleDateString(undefined, { month: "short" });
      } else if (range === "month") {
        end = new Date(now);
        end.setHours(0, 0, 0, 0);
        end.setDate(end.getDate() - i * 7 + 7);
        start = new Date(end);
        start.setDate(start.getDate() - 7);
        name = `Wk ${points - i}`;
      } else {
        start = new Date(now);
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - i);
        end = new Date(start);
        end.setDate(end.getDate() + 1);
        name = start.toLocaleDateString(undefined, { weekday: "short" });
      }
      const within = (iso: string | null) =>
        !!iso &&
        new Date(iso).getTime() >= start.getTime() &&
        new Date(iso).getTime() < end.getTime();
      buckets.push({
        name,
        created: tasks.filter((t) => within(t.created_at)).length,
        completed: tasks.filter((t) => within(t.completed_at)).length,
      });
    }
    return buckets;
  }, [tasks, range]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const habitsDoneToday = habits.filter((h) =>
    logs.some((l) => l.habit_id === h.id && l.log_date === todayIso),
  ).length;

  const upcoming = tasks
    .filter((t) => t.status !== "done" && t.end_datetime)
    .sort((a, b) => new Date(a.end_datetime!).getTime() - new Date(b.end_datetime!).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Where your {range} actually went.</p>
        </div>
        <div className="flex shrink-0 items-baseline gap-4 text-xs">
          {(["week", "month", "year"] as Range[]).map((r) => (
            <button
              key={r}
              aria-pressed={range === r}
              onClick={() => setRange(r)}
              className={cn(
                "cursor-pointer pb-1 font-medium capitalize transition-colors duration-150",
                range === r
                  ? "text-foreground underline decoration-primary decoration-2 underline-offset-4"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-2 border-y border-border lg:grid-cols-4">
        {[
          { label: "Tasks", value: parents.length, hint: `${subs.length} sub-tasks` },
          { label: "Completed", value: done.length, hint: `${rate}% completion`, tone: "success" },
          { label: "Overdue", value: overdue.length, hint: "across all time", tone: "danger" },
          {
            label: "Habits today",
            value: `${habitsDoneToday}/${habits.length}`,
            hint: "checked in",
          },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className={cn(
              "px-4 py-5",
              i % 2 === 1 && "border-l border-border",
              i > 1 && "border-t border-border lg:border-t-0",
              i > 0 && "lg:border-l lg:border-border",
            )}
          >
            <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {stat.label}
            </p>
            <p
              className={cn(
                "mt-1.5 font-display text-[2rem] leading-none font-extrabold tracking-tight tabular-nums",
                stat.tone === "success" && "text-success",
                stat.tone === "danger" && "text-destructive",
              )}
            >
              {stat.value}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="border-t border-border pt-4 lg:col-span-2">
          <SectionHeading title="Created vs completed" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={28}
                />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="created"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="sr-only">
            Created versus completed for the selected {range}:{" "}
            {trend.reduce((n, t) => n + t.created, 0)} created,{" "}
            {trend.reduce((n, t) => n + t.completed, 0)} completed. Per period:{" "}
            {trend
              .map((t) => `${t.name}: ${t.created} created, ${t.completed} completed`)
              .join("; ")}
            .
          </p>
        </div>

        <div className="border-t border-border pt-4">
          <SectionHeading title="Priority mix" />
          {priorityData.length ? (
            <ul className="grid gap-2.5">
              {priorityData.map((d) => {
                const p = PRIORITIES.find((x) => x.label === d.name);
                const share = Math.round((d.value / Math.max(1, scoped.length)) * 100);
                return (
                  <li
                    key={d.name}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-3 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      {p && <PriorityDot priority={p.value} />}
                      {d.name}
                    </span>
                    <span className="h-1 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-primary/40"
                        style={{ width: `${share}%` }}
                      />
                    </span>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {d.value}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-6 text-sm text-muted-foreground">No tasks in this range yet.</p>
          )}
          <p className="sr-only">
            Priority mix for the selected {range}:{" "}
            {priorityData.length
              ? priorityData.map((d) => `${d.name}: ${d.value}`).join(", ")
              : "no tasks"}
            .
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border-t border-border pt-4">
          <SectionHeading title="Status" />
          <ul className="grid gap-2.5">
            {(
              [
                [
                  "To do",
                  scoped.filter((t) => t.status === "todo").length,
                  "bg-muted-foreground/50",
                ],
                [
                  "In progress",
                  scoped.filter((t) => t.status === "in_progress").length,
                  "bg-p-medium",
                ],
                ["Done", done.length, "bg-success"],
              ] as const
            ).map(([label, value, dot]) => {
              const share = Math.round((value / Math.max(1, scoped.length)) * 100);
              return (
                <li
                  key={label}
                  className="grid grid-cols-[auto_1fr_auto] items-center gap-3 text-sm"
                >
                  <span className="flex items-center gap-2">
                    <span className={cn("size-1.5 rounded-full", dot)} />
                    {label}
                  </span>
                  <span className="h-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className={cn("block h-full rounded-full", dot)}
                      style={{ width: `${share}%` }}
                    />
                  </span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {value}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="sr-only">
            Status breakdown for the selected {range}: To Do{" "}
            {scoped.filter((t) => t.status === "todo").length}, In Progress{" "}
            {scoped.filter((t) => t.status === "in_progress").length}, Done {done.length}.
          </p>
        </div>

        <div className="border-t border-border pt-4">
          <SectionHeading title="Up next" count={upcoming.length} />
          <ul className="divide-y">
            {upcoming.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                <Link
                  to="/tasks/$taskId"
                  params={{ taskId: t.id }}
                  className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline"
                >
                  {t.title}
                </Link>
                <span
                  className={cn(
                    "shrink-0 font-mono text-[11px] tracking-wide text-muted-foreground uppercase",
                    isOverdue(t) && "font-semibold text-destructive",
                  )}
                >
                  {new Date(t.end_datetime!).toLocaleDateString()}
                </span>
              </li>
            ))}
            {!upcoming.length && (
              <li className="py-6 text-center text-sm text-muted-foreground">Nothing scheduled.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
