import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Flame, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useHabitLogs, useHabitMutations, useHabits } from "@/lib/api";
import { LABEL_COLORS } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/habits")({
  head: () => ({
    meta: [
      { title: "Habits — Aasma" },
      {
        name: "description",
        content: "Track daily habits with streaks and a 30-day check-in grid.",
      },
      { property: "og:title", content: "Habits — Aasma" },
      {
        property: "og:description",
        content: "Track daily habits with streaks and a 30-day check-in grid.",
      },
    ],
  }),
  component: HabitsPage,
});

function dayKey(offset: number) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - offset);
  return d.toISOString().slice(0, 10);
}

function HabitsPage() {
  const { data: habits = [] } = useHabits();
  const { data: logs = [] } = useHabitLogs();
  const { create, toggleDay, remove } = useHabitMutations();
  const [name, setName] = useState("");

  const days = Array.from({ length: 30 }, (_, i) => dayKey(29 - i));
  const has = (habitId: string, date: string) =>
    logs.some((l) => l.habit_id === habitId && l.log_date === date);
  const flip = (habitId: string, date: string) =>
    toggleDay.mutate({ habitId, date, on: !has(habitId, date) });

  const streak = (habitId: string) => {
    let n = 0;
    for (let i = 0; i < 365; i++) {
      if (has(habitId, dayKey(i))) n++;
      else if (i > 0) break;
    }
    return n;
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.6rem] leading-tight font-extrabold tracking-tight">
            Habits
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Small things, done often.</p>
        </div>
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
          {habits.length} habit{habits.length === 1 ? "" : "s"} · last 30 days
        </p>
      </header>

      <form
        className="flex gap-2 border-y border-border py-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          create.mutate({
            name: name.trim(),
            color: LABEL_COLORS[habits.length % LABEL_COLORS.length],
            frequency: "daily",
          });
          setName("");
        }}
      >
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit — e.g. Read 20 pages"
          className="border-0 bg-transparent shadow-none focus-visible:ring-0"
        />
        <Button type="submit" className="shrink-0 gap-2">
          <Plus className="size-4" /> Add
        </Button>
      </form>

      <div className="divide-y divide-border border-y border-border">
        {habits.map((h) => {
          const doneToday = has(h.id, dayKey(0));
          return (
            <div key={h.id} className="py-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: h.color }}
                  />
                  <span className="truncate font-semibold">{h.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-muted-foreground">
                    <Flame className="size-3 text-p-high" />
                    {streak(h.id)}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    size="sm"
                    variant={doneToday ? "secondary" : "outline"}
                    className="h-8 gap-1.5 px-3 text-xs"
                    onClick={() => flip(h.id, dayKey(0))}
                  >
                    {doneToday ? <Check className="size-3.5" /> : null}
                    {doneToday ? "Done today" : "Check in"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    onClick={() => remove.mutate(h.id)}
                    aria-label="Delete habit"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {days.map((d) => (
                  <button
                    key={d}
                    title={d}
                    onClick={() => flip(h.id, d)}
                    aria-label={`Toggle ${d}`}
                    aria-pressed={has(h.id, d)}
                    className={cn(
                      "size-4 cursor-pointer rounded-[3px] transition-[transform,box-shadow] duration-150 hover:scale-110 hover:ring-1 hover:ring-ring/40",
                    )}
                    style={{ backgroundColor: has(h.id, d) ? h.color : "var(--muted)" }}
                  />
                ))}
              </div>
            </div>
          );
        })}
        {!habits.length && (
          <p className="border-b border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
            No habits yet — add your first one above.
          </p>
        )}
      </div>
    </div>
  );
}
