import { memo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronRight,
  MoreHorizontal,
  Paperclip,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LabelChip, PriorityDot } from "@/components/bits";
import { useTaskMutations } from "@/lib/api";
import type { Task } from "@/lib/types";
import { formatRange, isOverdue } from "@/lib/task-utils";
import { TaskDialog } from "@/components/task-dialog";

const EXPANDED_KEY = "nextonlist.expanded";

function readExpanded(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(sessionStorage.getItem(EXPANDED_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function TaskList({
  roots,
  childrenOf,
  emptyLabel = "Nothing here yet.",
}: {
  roots: Task[];
  childrenOf: (id: string) => Task[];
  emptyLabel?: string;
}) {
  const [expanded, setExpanded] = useState<string[]>(readExpanded);
  const [editing, setEditing] = useState<Task | null>(null);
  const [subParent, setSubParent] = useState<Task | null>(null);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      sessionStorage.setItem(EXPANDED_KEY, JSON.stringify(next));
      return next;
    });

  if (!roots.length) {
    return (
      <p className="border-y border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-border border-y border-border">
        {roots.map((task) => {
          const kids = childrenOf(task.id);
          const open = expanded.includes(task.id);
          return (
            <li key={task.id} className="overflow-hidden">
              <TaskRow
                task={task}
                subCount={kids.length}
                subDone={kids.filter((k) => k.status === "done").length}
                expandable={kids.length > 0}
                expanded={open}
                onToggle={() => toggle(task.id)}
                onEdit={() => setEditing(task)}
                onAddSub={() => setSubParent(task)}
              />
              {open && kids.length > 0 && (
                <ul className="border-t bg-muted/20">
                  {kids.map((kid) => (
                    <li key={kid.id} className="border-b last:border-b-0">
                      <TaskRow task={kid} nested onEdit={() => setEditing(kid)} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <TaskDialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)} task={editing} />
      <TaskDialog
        open={!!subParent}
        onOpenChange={(v) => !v && setSubParent(null)}
        parent={subParent}
      />
    </>
  );
}

function TaskRowComponent({
  task,
  nested,
  subCount = 0,
  subDone = 0,
  expandable,
  expanded,
  onToggle,
  onEdit,
  onAddSub,
}: {
  task: Task;
  nested?: boolean;
  subCount?: number;
  subDone?: number;
  expandable?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
  onEdit?: () => void;
  onAddSub?: () => void;
}) {
  const { update, trash } = useTaskMutations();
  const [showNotes, setShowNotes] = useState(false);
  const done = task.status === "done";
  const overdue = isOverdue(task);

  const toggleDone = () => {
    if (!done && subCount > subDone) {
      toast.info(`Completed “${task.title}” (${subCount - subDone} sub-tasks remain open)`);
    }
    update.mutate({
      id: task.id,
      status: done ? "todo" : "done",
      completed_at: done ? null : new Date().toISOString(),
    });
  };

  return (
    <div className={cn("flex items-start gap-3 px-4 py-3", nested && "pl-10")}>
      {expandable ? (
        <button
          onClick={onToggle}
          aria-label="Toggle sub-tasks"
          className="mt-0.5 cursor-pointer text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <ChevronRight className={cn("size-4 transition-transform", expanded && "rotate-90")} />
        </button>
      ) : (
        <span className="mt-0.5 w-4" />
      )}

      <Checkbox
        checked={done}
        onCheckedChange={toggleDone}
        className="mt-1"
        aria-label="Complete task"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <PriorityDot priority={task.priority} />
          <Link
            to="/tasks/$taskId"
            params={{ taskId: task.id }}
            className={cn(
              "truncate font-semibold hover:underline",
              done && "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </Link>
          <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            <span
              className={cn(
                "size-1.5 rounded-full",
                task.status === "done" && "bg-success",
                task.status === "in_progress" && "bg-p-medium",
                task.status === "on_hold" && "bg-p-high",
                task.status === "todo" && "bg-muted-foreground/50",
              )}
            />
            {task.status.replace("_", " ")}
          </span>
          {(task.labels ?? []).map((l) => (
            <LabelChip key={l.id} label={l} />
          ))}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className={cn(overdue && "font-semibold text-destructive")}>
            {formatRange(task.start_datetime, task.end_datetime)}
          </span>
          {subCount > 0 && (
            <span>
              {subDone}/{subCount} sub-tasks
            </span>
          )}
          {!!task.attachment_count && (
            <span className="inline-flex items-center gap-1">
              <Paperclip className="size-3" />
              {task.attachment_count}
            </span>
          )}
          {task.recurrence && <span className="capitalize">repeats {task.recurrence}</span>}
        </div>

        {task.description && (
          <div className="mt-1 text-sm text-muted-foreground">
            <p className={cn(!showNotes && "line-clamp-1")}>{task.description}</p>
            <button
              className="text-xs font-semibold text-primary"
              onClick={() => setShowNotes((v) => !v)}
            >
              {showNotes ? "Show less" : "Show more"}
            </button>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {/* Dynamic Start / Pause Toggle Button */}
        {task.status !== "done" &&
          (task.status === "in_progress" ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                update.mutate({ id: task.id, status: "on_hold", completed_at: null });
                toast.info(`Paused “${task.title}” (On Hold)`);
              }}
              className="h-7 gap-1.5 px-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
              title="Pause task (moves to On Hold)"
            >
              <Pause className="size-3.5 fill-current" />
              <span>Pause</span>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                update.mutate({ id: task.id, status: "in_progress", completed_at: null });
                toast.success(`Started “${task.title}” (In Progress)`);
              }}
              className="h-7 gap-1.5 px-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
              title="Start task (moves to In Progress)"
            >
              <Play className="size-3.5 fill-current" />
              <span>{task.status === "on_hold" ? "Resume" : "Start"}</span>
            </Button>
          ))}

        {/* Dynamic Complete / Reopen Button */}
        {task.status === "done" ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              update.mutate({ id: task.id, status: "todo", completed_at: null });
              toast.info(`Reopened “${task.title}”`);
            }}
            className="h-7 gap-1.5 px-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
            title="Reopen task (moves to To Do)"
          >
            <RotateCcw className="size-3.5" />
            <span>Reopen</span>
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              update.mutate({
                id: task.id,
                status: "done",
                completed_at: new Date().toISOString(),
              });
              toast.success(`Completed “${task.title}”`);
            }}
            className="h-7 gap-1.5 px-2 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
            title="Complete task (moves to Done)"
          >
            <Check className="size-3.5 stroke-[3]" />
            <span>Complete</span>
          </Button>
        )}

        {onAddSub && (
          <Button variant="ghost" size="icon" onClick={onAddSub} aria-label="Add sub-task">
            <Plus className="size-4" />
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Task actions">
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-2 size-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                trash.mutate(task.id);
                toast.success("Moved to trash");
              }}
            >
              <Trash2 className="mr-2 size-4" /> Move to trash
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export const TaskRow = memo(TaskRowComponent);
