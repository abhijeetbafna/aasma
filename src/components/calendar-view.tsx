import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PriorityDot } from "@/components/bits";
import type { Task } from "@/lib/types";

type Mode = "month" | "week" | "day";

function startOfDay(d: Date) {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}
function addDays(d: Date, n: number) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}
function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function occursOn(task: Task, day: Date) {
  const s = task.start_datetime ? startOfDay(new Date(task.start_datetime)) : null;
  const e = task.end_datetime ? startOfDay(new Date(task.end_datetime)) : null;
  const d = startOfDay(day).getTime();
  if (s && e) {
    const min = Math.min(s.getTime(), e.getTime());
    const max = Math.max(s.getTime(), e.getTime());
    return d >= min && d <= max;
  }
  if (e) return d === e.getTime();
  if (s) return d === s.getTime();
  return false;
}

export function CalendarView({ tasks }: { tasks: Task[] }) {
  const [mode, setMode] = useState<Mode>("month");
  const [cursor, setCursor] = useState(() => startOfDay(new Date()));

  const days = useMemo(() => {
    if (mode === "day") return [cursor];
    if (mode === "week") {
      const start = addDays(cursor, -cursor.getDay());
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [cursor, mode]);

  const step = (dir: number) => {
    if (mode === "day") setCursor((c) => addDays(c, dir));
    else if (mode === "week") setCursor((c) => addDays(c, dir * 7));
    else setCursor((c) => new Date(c.getFullYear(), c.getMonth() + dir, 1));
  };

  const title =
    mode === "day"
      ? cursor.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })
      : cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <section className="border-y border-border py-4">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => step(-1)}
            aria-label="Previous"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <h2 className="min-w-0 truncate px-1 font-display text-lg font-bold tracking-tight">
            {title}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => step(1)}
            aria-label="Next"
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            variant="ghost"
            className="ml-1 h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setCursor(startOfDay(new Date()))}
          >
            Today
          </Button>
        </div>
        <div className="flex shrink-0 items-baseline gap-4 text-xs">
          {(["month", "week", "day"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={cn(
                "cursor-pointer pb-0.5 font-medium capitalize transition-colors duration-150",
                mode === m
                  ? "text-foreground underline decoration-primary decoration-2 underline-offset-4"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </header>

      {mode !== "day" && (
        <div className="mb-2 grid grid-cols-7 text-center font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
      )}

      <div
        className={cn(
          "grid gap-px overflow-hidden border border-border bg-border",
          mode === "day" ? "grid-cols-1" : "grid-cols-7",
        )}
      >
        {days.map((day) => {
          const dayTasks = tasks.filter((t) => occursOn(t, day));
          const outside = mode === "month" && day.getMonth() !== cursor.getMonth();
          const today = sameDay(day, new Date());
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "min-h-24 bg-card p-1.5",
                outside && "opacity-45",
                today && "bg-primary/5",
                mode === "day" && "min-h-72",
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums",
                    today ? "font-bold text-primary" : "text-muted-foreground",
                  )}
                >
                  {day.getDate()}
                </span>
                {today && <span className="size-1.5 rounded-full bg-primary" />}
              </div>
              <ul className="space-y-1">
                {dayTasks.slice(0, mode === "month" ? 3 : 20).map((t) => (
                  <li key={t.id}>
                    <Link
                      to="/tasks/$taskId"
                      params={{ taskId: t.id }}
                      className="flex items-center gap-1 rounded-sm bg-muted px-1.5 py-1 text-[11px] font-medium transition-colors duration-150 hover:bg-accent"
                    >
                      <PriorityDot priority={t.priority} className="size-1.5" />
                      <span
                        className={cn("truncate", t.status === "done" && "line-through opacity-60")}
                      >
                        {t.title}
                      </span>
                    </Link>
                  </li>
                ))}
                {mode === "month" && dayTasks.length > 3 && (
                  <li className="px-1.5 text-[11px] text-muted-foreground">
                    +{dayTasks.length - 3} more
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
