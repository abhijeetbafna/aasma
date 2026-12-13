import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Paperclip, Pause, Play, RotateCcw } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { LabelChip, PriorityDot } from "@/components/bits";
import { useTaskMutations } from "@/lib/api";
import type { Status, Task } from "@/lib/types";
import { formatRange, isOverdue } from "@/lib/task-utils";

const COLUMNS: { id: Status; title: string; dotClass: string }[] = [
  { id: "todo", title: "To do", dotClass: "bg-muted-foreground/50" },
  { id: "in_progress", title: "In progress", dotClass: "bg-p-medium" },
  { id: "on_hold", title: "On hold", dotClass: "bg-p-high" },
  { id: "done", title: "Done", dotClass: "bg-success" },
];

export function KanbanBoard({
  tasks,
  childrenOf,
  showSubtasks,
}: {
  tasks: Task[];
  childrenOf: (id: string) => Task[];
  showSubtasks: boolean;
}) {
  const { update } = useTaskMutations();
  const [dragOver, setDragOver] = useState<Status | null>(null);

  // Always list parent tasks as board cards
  const visible = tasks.filter((t) => !t.parent_task_id);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((col) => {
        const items = visible.filter((t) => t.status === col.id);
        return (
          <section
            key={col.id}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(col.id);
            }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(null);
              const id = e.dataTransfer.getData("text/plain");
              if (id)
                update.mutate({
                  id,
                  status: col.id,
                  completed_at: col.id === "done" ? new Date().toISOString() : null,
                });
            }}
            className={cn(
              "flex flex-col border-t-2 border-border pt-3 transition-colors duration-150",
              dragOver === col.id && "border-primary",
            )}
          >
            <header className="mb-3 flex items-baseline justify-between gap-2">
              <h3 className="flex items-baseline gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                <span className={cn("size-1.5 rounded-full", col.dotClass)} />
                {col.title}
              </h3>
              <span className="font-mono text-[11px] text-muted-foreground">{items.length}</span>
            </header>
            <ul className="space-y-2">
              {items.map((task) => {
                const kids = childrenOf(task.id);
                return (
                  <li
                    key={task.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
                    className="group cursor-grab space-y-2.5 rounded-lg border bg-card p-3 transition-colors duration-150 hover:border-foreground/20 active:cursor-grabbing"
                  >
                    <div className="flex items-center gap-2">
                      <PriorityDot priority={task.priority} />
                      <Link
                        to="/tasks/$taskId"
                        params={{ taskId: task.id }}
                        className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline"
                      >
                        {task.title}
                      </Link>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {(task.labels ?? []).map((l) => (
                        <LabelChip key={l.id} label={l} />
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                      <span className={cn(isOverdue(task) && "font-semibold text-destructive")}>
                        {formatRange(task.start_datetime, task.end_datetime)}
                      </span>
                      {kids.length > 0 && !showSubtasks && (
                        <span>
                          {kids.filter((k) => k.status === "done").length}/{kids.length} sub-tasks
                        </span>
                      )}
                      {!!task.attachment_count && (
                        <span className="inline-flex items-center gap-1">
                          <Paperclip className="size-3" />
                          {task.attachment_count}
                        </span>
                      )}
                    </div>

                    {/* Keyboard-operable status controls (drag-and-drop alternative) */}
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {task.status !== "in_progress" && (
                        <button
                          type="button"
                          aria-label={`Start ${task.title}`}
                          className="inline-flex cursor-pointer items-center gap-1 px-1.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                          onClick={() =>
                            update.mutate({
                              id: task.id,
                              status: "in_progress",
                              completed_at: null,
                            })
                          }
                        >
                          <Play className="size-3" /> Start
                        </button>
                      )}
                      {task.status !== "on_hold" && (
                        <button
                          type="button"
                          aria-label={`Put ${task.title} on hold`}
                          className="inline-flex cursor-pointer items-center gap-1 px-1.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                          onClick={() =>
                            update.mutate({ id: task.id, status: "on_hold", completed_at: null })
                          }
                        >
                          <Pause className="size-3" /> Hold
                        </button>
                      )}
                      {task.status !== "done" && (
                        <button
                          type="button"
                          aria-label={`Complete ${task.title}`}
                          className="inline-flex cursor-pointer items-center gap-1 px-1.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                          onClick={() =>
                            update.mutate({
                              id: task.id,
                              status: "done",
                              completed_at: new Date().toISOString(),
                            })
                          }
                        >
                          <Check className="size-3" /> Complete
                        </button>
                      )}
                      {task.status !== "todo" && (
                        <button
                          type="button"
                          aria-label={`Move ${task.title} back to To Do`}
                          className="inline-flex cursor-pointer items-center gap-1 px-1.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                          onClick={() =>
                            update.mutate({ id: task.id, status: "todo", completed_at: null })
                          }
                        >
                          <RotateCcw className="size-3" /> To Do
                        </button>
                      )}
                    </div>

                    {/* NESTED SUB-TASKS INSIDE PARENT CARD */}
                    {showSubtasks && kids.length > 0 && (
                      <div className="mt-3 space-y-1.5 rounded-md border bg-muted/20 p-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                          <span>Sub-tasks</span>
                          <span>
                            {kids.filter((k) => k.status === "done").length}/{kids.length}
                          </span>
                        </div>
                        <ul className="space-y-1">
                          {kids.map((kid) => (
                            <li
                              key={kid.id}
                              className="flex items-center gap-2 border-b py-1.5 text-xs last:border-b-0"
                            >
                              <Checkbox
                                aria-label={`${kid.status === "done" ? "Reopen" : "Complete"} sub-task ${kid.title}`}
                                checked={kid.status === "done"}
                                onCheckedChange={() =>
                                  update.mutate({
                                    id: kid.id,
                                    status: kid.status === "done" ? "todo" : "done",
                                    completed_at:
                                      kid.status === "done" ? null : new Date().toISOString(),
                                  })
                                }
                                className="size-3.5 cursor-pointer"
                              />
                              <PriorityDot priority={kid.priority} className="size-1.5" />
                              <Link
                                to="/tasks/$taskId"
                                params={{ taskId: kid.id }}
                                className={cn(
                                  "truncate min-w-0 flex-1 font-medium hover:underline",
                                  kid.status === "done" &&
                                    "line-through text-muted-foreground opacity-70",
                                )}
                              >
                                {kid.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              })}
              {!items.length && (
                <li className="border border-dashed py-8 text-center text-[11px] tracking-wide text-muted-foreground uppercase">
                  Drop tasks here
                </li>
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
