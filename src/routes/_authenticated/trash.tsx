import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useTaskMutations, useTasks } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/trash")({
  head: () => ({
    meta: [
      { title: "Trash — Aasma" },
      {
        name: "description",
        content: "Restore recently deleted tasks or remove them permanently.",
      },
      { property: "og:title", content: "Trash — Aasma" },
      {
        property: "og:description",
        content: "Restore recently deleted tasks or remove them permanently.",
      },
    ],
  }),
  component: TrashPage,
});

function TrashPage() {
  const { data: tasks = [] } = useTasks({ trashed: true });
  const { restore, destroy } = useTaskMutations();

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-[1.6rem] leading-tight font-extrabold tracking-tight">
          Trash
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Deleted tasks stay here until you clear them.
        </p>
      </header>

      <ul className="divide-y divide-border border-y border-border">
        {tasks.map((t) => (
          <li key={t.id} className="flex items-center gap-3 py-3">
            <span className="min-w-0 flex-1 truncate font-medium text-muted-foreground line-through">
              {t.title}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
              onClick={() => restore.mutate(t.id)}
            >
              <RotateCcw className="size-3.5" /> Restore
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-[11px] font-medium text-muted-foreground hover:text-destructive"
              onClick={() => {
                if (window.confirm("Delete permanently? This can't be undone.")) {
                  destroy.mutate(t.id);
                  toast.success("Deleted permanently");
                }
              }}
            >
              <Trash2 className="size-3.5" /> Delete
            </Button>
          </li>
        ))}
        {!tasks.length && (
          <li className="border-b border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
            Trash is empty.
          </li>
        )}
      </ul>
    </div>
  );
}
