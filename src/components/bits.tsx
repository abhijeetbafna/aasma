import { cn } from "@/lib/utils";
import { PRIORITIES, type Label as TaskLabel, type Priority } from "@/lib/types";

export function PriorityDot({ priority, className }: { priority: Priority; className?: string }) {
  const p = PRIORITIES.find((x) => x.value === priority)!;
  return (
    <span
      title={p.label}
      className={cn("inline-block size-2.5 shrink-0 rounded-full", p.dot, className)}
    />
  );
}

export function PriorityPill({ priority }: { priority: Priority }) {
  const p = PRIORITIES.find((x) => x.value === priority)!;
  if (priority === "none") return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-semibold",
        p.className,
      )}
      style={{ borderColor: "currentColor" }}
    >
      <span className={cn("size-1.5 rounded-full", p.dot)} />
      {p.label}
    </span>
  );
}

export function LabelChip({ label }: { label: TaskLabel }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold"
      style={{ backgroundColor: `${label.color}1f`, color: label.color }}
    >
      {label.name}
    </span>
  );
}

export function SectionHeading({
  title,
  count,
  tone = "default",
}: {
  title: string;
  count?: number;
  tone?: "default" | "danger" | "warn";
}) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <h2
        className={cn(
          "text-[11px] font-semibold uppercase tracking-[0.16em]",
          tone === "danger" && "text-destructive",
          tone === "warn" && "text-p-high",
          tone === "default" && "text-muted-foreground",
        )}
      >
        {title}
      </h2>
      {count !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground/60">({count})</span>
      )}
      <span className="h-px flex-1 bg-border" aria-hidden />
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 border-y border-dashed px-6 py-16 text-center">
      <p className="font-display text-base font-bold tracking-tight">{title}</p>
      {hint && <p className="max-w-sm text-sm leading-6 text-muted-foreground">{hint}</p>}
    </div>
  );
}

/*
 * Aasma mark: an arch inside an arch — one goal holding the steps below it.
 * Monochrome so it sits on any tile; the solid version with the brand gradient
 * lives in public/favicon.svg and design/logo-concepts/kit/.
 */
export function AasmaLogo({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.52 22V10.79a7.47 7.47 0 0 1 14.94 0V22"
        stroke="currentColor"
        strokeWidth="2.64"
        strokeLinecap="butt"
      />
      <path
        d="M8.92 22V13.43a3.08 3.08 0 0 1 6.16 0V22"
        stroke="currentColor"
        strokeWidth="1.98"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export const TaskNestLogo = AasmaLogo;

export function GoogleLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}
