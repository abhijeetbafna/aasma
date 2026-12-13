import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Pause, Pencil, Play, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useTaskMutations, useTasks } from "@/lib/api";
import { buildTree, formatRange } from "@/lib/task-utils";
import { LabelChip, PriorityPill } from "@/components/bits";
import { TaskDialog, TimelineBar } from "@/components/task-dialog";
import { TaskRow } from "@/components/task-list";

export const Route = createFileRoute("/_authenticated/tasks/$taskId")({
  head: () => ({
    meta: [
      { title: "Task details — Aasma" },
      { name: "description", content: "Inspect a task, its sub-tasks, timeline and attachments." },
      { property: "og:title", content: "Task details — Aasma" },
      {
        property: "og:description",
        content: "Inspect a task, its sub-tasks, timeline and attachments.",
      },
    ],
  }),
  component: TaskDetail,
});

function TaskDetail() {
  const { taskId } = Route.useParams();
  const { data: tasks = [], isLoading } = useTasks();
  const { update } = useTaskMutations();
  const [editOpen, setEditOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);

  const task = tasks.find((t) => t.id === taskId);
  const { childrenOf } = buildTree(tasks);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (!task)
    return (
      <div className="border-y border-dashed px-6 py-16 text-center">
        <p className="font-semibold">This task no longer exists.</p>
        <Link to="/tasks" className="mt-2 inline-block text-sm font-semibold text-primary">
          Back to tasks
        </Link>
      </div>
    );

  const kids = childrenOf(task.id);
  const doneKids = kids.filter((k) => k.status === "done").length;
  const parent = task.parent_task_id ? tasks.find((t) => t.id === task.parent_task_id) : null;

  return (
    <div className="space-y-5">
      <Link
        to="/tasks"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground"
      >
        <ArrowLeft className="size-4" /> All tasks
      </Link>

      <div className="border-b pb-6">
        {parent && (
          <Link
            to="/tasks/$taskId"
            params={{ taskId: parent.id }}
            className="text-xs font-semibold text-primary"
          >
            ↑ {parent.title}
          </Link>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h1 className="min-w-0 font-display text-[1.7rem] leading-tight font-extrabold tracking-tight">
            {task.title}
          </h1>
          <div className="flex flex-wrap shrink-0 items-center gap-2">
            {/* Dynamic Start / Pause Toggle */}
            {task.status !== "done" &&
              (task.status === "in_progress" ? (
                <Button
                  variant="outline"
                  className="h-8 gap-1.5 border-transparent px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  onClick={() =>
                    update.mutate({ id: task.id, status: "on_hold", completed_at: null })
                  }
                >
                  <Pause className="size-4 fill-current" /> Pause
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="h-8 gap-1.5 border-transparent px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  onClick={() =>
                    update.mutate({ id: task.id, status: "in_progress", completed_at: null })
                  }
                >
                  <Play className="size-4 fill-current" />{" "}
                  {task.status === "on_hold" ? "Resume" : "Start"}
                </Button>
              ))}

            {/* Dynamic Complete / Reopen Toggle */}
            {task.status === "done" ? (
              <Button
                variant="outline"
                className="h-8 gap-1.5 border-transparent px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                onClick={() => update.mutate({ id: task.id, status: "todo", completed_at: null })}
              >
                <RotateCcw className="size-4" /> Reopen
              </Button>
            ) : (
              <Button
                variant="outline"
                className="h-8 gap-1.5 border-transparent px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                onClick={() =>
                  update.mutate({
                    id: task.id,
                    status: "done",
                    completed_at: new Date().toISOString(),
                  })
                }
              >
                <Check className="size-4 stroke-[3]" /> Complete
              </Button>
            )}

            <Button variant="outline" className="gap-2" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" /> Edit
            </Button>
            <Button className="gap-2" onClick={() => setSubOpen(true)}>
              <Plus className="size-4" /> Sub-task
            </Button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PriorityPill priority={task.priority} />
          <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
            {formatRange(task.start_datetime, task.end_datetime)}
          </span>
          {(task.labels ?? []).map((l) => (
            <LabelChip key={l.id} label={l} />
          ))}
        </div>

        {task.description && (
          <p className="mt-4 max-w-prose whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
            {task.description}
          </p>
        )}

        {kids.length > 0 && (
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
              <span>Sub-task progress</span>
              <span>
                {doneKids}/{kids.length}
              </span>
            </div>
            <Progress value={(doneKids / kids.length) * 100} className="h-1" />
          </div>
        )}
      </div>

      {kids.length > 0 && <TimelineBar task={task} children={kids} />}

      <section className="divide-y border-y border-border">
        <p className="py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Sub-tasks
        </p>
        {kids.map((k) => (
          <TaskRow key={k.id} task={k} />
        ))}
        {!kids.length && (
          <p className="border-b border-dashed py-10 text-center text-sm text-muted-foreground">
            Break this down into smaller steps.
          </p>
        )}
      </section>

      <TaskDialog open={editOpen} onOpenChange={setEditOpen} task={task} />
      <TaskDialog open={subOpen} onOpenChange={setSubOpen} parent={task} />
    </div>
  );
}
