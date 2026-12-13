import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Download,
  Flame,
  HardDrive,
  Laptop,
  LayoutDashboard,
  ListChecks,
  ListTree,
  LockKeyhole,
  Menu,
  QrCode,
  RefreshCw,
  Repeat,
  ShieldCheck,
  Smartphone,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AasmaLogo } from "@/components/bits";
import { currentUser } from "@/lib/identity/identity";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aasma - The plan and the to-do list in one place" },
      {
        name: "description",
        content:
          "Aasma keeps goals, tasks and habits on one timeline. It runs on your device, works offline, and syncs only between devices you pair.",
      },
      { property: "og:title", content: "Aasma - The plan and the to-do list in one place" },
      {
        property: "og:description",
        content:
          "Aasma keeps goals, tasks and habits on one timeline. It runs on your device, works offline, and syncs only between devices you pair.",
      },
    ],
  }),
  component: Landing,
});

type DemoView = "today" | "board" | "habits";

type DemoTask = {
  id: string;
  title: string;
  meta?: string;
  bold?: boolean;
  nested?: boolean;
};

const DEMO_TASKS: DemoTask[] = [
  { id: "roadmap", title: "Prepare Q1 roadmap", meta: "High · Dec 14", bold: true },
  { id: "notes", title: "Collect team notes", meta: "sub-task", nested: true },
  { id: "milestones", title: "Draft milestones", meta: "Today", nested: true },
  { id: "venue", title: "Book venue visit", meta: "Dec 18" },
];

const VIEWS: { id: DemoView; label: string; icon: LucideIcon }[] = [
  { id: "today", label: "Today", icon: Check },
  { id: "board", label: "Board", icon: LayoutDashboard },
  { id: "habits", label: "Habits", icon: Repeat },
];

const BUCKETS = [
  { label: "Work", color: "#2563eb" },
  { label: "Home", color: "#0d9488" },
  { label: "Health", color: "#06b6d4" },
];

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Privacy", href: "#privacy" },
] as const;

const STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: LockKeyhole,
    title: "Make a local account",
    body: "Pick a password and save the 24-word recovery phrase. It is the only way back in on a new device.",
  },
  {
    icon: ListChecks,
    title: "Add what is on your mind",
    body: "Set a date, break it into steps, or start a habit. Everything saves on this device as you type.",
  },
  {
    icon: QrCode,
    title: "Pair a device if you want",
    body: "Scan a code to sync. Your devices encrypt the data before it leaves.",
  },
];

// 30 days of check-ins whose last run matches the streak, so the count reads true.
const habitPattern = (streak: number, seed: number) =>
  Array.from({ length: 30 }, (_, i) => i >= 30 - streak || (i * 5 + seed) % 7 < 4);

const DEMO_HABITS = [
  { id: "read", name: "Read 20 pages", streak: 12, color: "#2563eb" },
  { id: "walk", name: "Morning walk", streak: 5, color: "#0d9488" },
  { id: "phone", name: "No phone after 10", streak: 3, color: "#0891b2" },
].map((habit, i) => ({ ...habit, pattern: habitPattern(habit.streak, i * 3) }));

const HABIT_DAYS = DEMO_HABITS[0].pattern;
const HABIT_DONE = HABIT_DAYS.filter(Boolean).length;

const PROOF: { icon: LucideIcon; label: string }[] = [
  { icon: WifiOff, label: "Works offline" },
  { icon: ShieldCheck, label: "Stored on your device" },
  { icon: Download, label: "Export anytime" },
];

function HabitGrid({ pattern, className }: { pattern: boolean[]; className?: string }) {
  return (
    <div className={cn("flex gap-[3px]", className)} aria-hidden>
      {pattern.map((on, i) => (
        <span
          key={i}
          className={cn("h-3 flex-1 rounded-[2px]", on ? "bg-[#2563eb]" : "bg-[#e9eff8]")}
        />
      ))}
    </div>
  );
}

function HabitRow({
  name,
  streak,
  color,
  pattern,
}: {
  name: string;
  streak: number;
  color: string;
  pattern: boolean[];
}) {
  return (
    <li className="py-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
            aria-hidden
          />
          <span className="truncate text-[12px] font-medium text-[#0b1220]">{name}</span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#fff4e6] px-1.5 py-0.5 text-[9px] font-semibold text-[#b45309]">
          <Flame className="size-2.5" aria-hidden />
          {streak}
        </span>
      </div>
      <HabitGrid pattern={pattern} className="mt-2" />
    </li>
  );
}

function DeviceCard({
  icon: Icon,
  label,
  rows,
}: {
  icon: LucideIcon;
  label: string;
  rows: { title: string; done?: boolean }[];
}) {
  return (
    <figure className="relative z-10 rounded-2xl border border-white/10 bg-[#0a1a30]/80 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_18px_36px_-30px_rgba(0,0,0,0.9)]">
      <figcaption className="flex items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.06] text-[#bae6fd]">
          <Icon className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-white/85">
          {label}
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#34d399]/10 px-1.5 py-0.5 text-[9px] font-medium text-[#6ee7b7]">
          <span className="size-1 rounded-full bg-[#34d399]" />
          Local
        </span>
      </figcaption>
      <ul className="mt-3.5 space-y-1.5">
        {rows.map((row) => (
          <li key={row.title} className="flex items-center gap-2">
            <span
              className={cn(
                "grid size-3.5 shrink-0 place-items-center rounded-[4px] border",
                row.done ? "border-[#7dd3fc] bg-[#7dd3fc] text-[#071426]" : "border-white/25",
              )}
            >
              {row.done && <Check className="size-2.5" strokeWidth={4} />}
            </span>
            <span
              className={cn(
                "truncate text-[11px]",
                row.done ? "text-white/40 line-through decoration-white/20" : "text-white/75",
              )}
            >
              {row.title}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function DemoWindow() {
  const [view, setView] = useState<DemoView>("today");
  const [done, setDone] = useState<string[]>(["notes"]);
  const toggle = (id: string) =>
    setDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const count = done.length;
  const pct = Math.round((count / DEMO_TASKS.length) * 100);
  const todo = DEMO_TASKS.filter((t) => !done.includes(t.id) && t.id !== "milestones");
  const active = DEMO_TASKS.filter((t) => t.id === "milestones" && !done.includes(t.id));
  const finished = DEMO_TASKS.filter((t) => done.includes(t.id));
  const board = [
    { title: "To do", tasks: todo },
    { title: "In progress", tasks: active },
    { title: "Done", tasks: finished },
  ];

  return (
    <div className="overflow-hidden rounded-[24px] border border-[#dce6f2] bg-white shadow-[0_36px_90px_-48px_rgba(15,23,42,0.4)]">
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b border-[#e7eef7] bg-[#f8fafd] px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#d8e2ee]" />
        <span className="size-2.5 rounded-full bg-[#d8e2ee]" />
        <span className="size-2.5 rounded-full bg-[#d8e2ee]" />
        <span className="mx-auto hidden items-center gap-1.5 rounded-md border border-[#e4ebf5] bg-white px-4 py-1 text-[10px] text-[#64708a] sm:flex">
          <LockKeyhole className="size-2.5" />
          aasma.com / {view}
        </span>
        <span className="ml-auto flex items-center gap-2 sm:ml-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f7f4] px-2 py-0.5 text-[9px] font-medium text-[#0d6b63]">
            <span className="size-1.5 rounded-full bg-[#0d9488]" />
            Local
          </span>
          <span className="grid size-6 place-items-center rounded-[7px] bg-[#08101f] text-white">
            <AasmaLogo className="size-3.5" />
          </span>
        </span>
      </div>

      <div className="grid md:grid-cols-[172px_minmax(0,1fr)]">
        {/* Sidebar / mobile tabs */}
        <div className="border-b border-[#e7eef7] bg-[#fbfcfe] p-3 md:border-b-0 md:border-r">
          <div className="hidden items-center gap-2 px-2 pb-3 md:flex">
            <span className="grid size-7 place-items-center rounded-lg bg-[#2563eb] text-white">
              <AasmaLogo className="size-4" />
            </span>
            <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">
              Aasma<span className="text-[#0891b2]">.</span>
            </span>
          </div>

          <div role="group" aria-label="Preview views" className="flex gap-1 md:flex-col">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={view === v.id}
                aria-controls="demo-panel"
                onClick={() => setView(v.id)}
                className={cn(
                  "flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/45 focus-visible:ring-offset-1 md:min-h-0 md:flex-none md:justify-start md:text-[11.5px]",
                  view === v.id
                    ? "bg-white text-[#1d4ed8] shadow-sm ring-1 ring-[#e2e9f3]"
                    : "text-[#55627a] hover:bg-white/70 hover:text-[#0b1220]",
                )}
              >
                <v.icon className="size-3.5" />
                <span>{v.label}</span>
                {v.id === "today" && (
                  <span
                    className={cn(
                      "ml-auto hidden rounded-full px-1.5 py-0.5 text-[9px] md:inline",
                      view === "today"
                        ? "bg-[#eaf1fe] text-[#1d4ed8]"
                        : "bg-[#eef2f8] text-[#64708a]",
                    )}
                  >
                    {DEMO_TASKS.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="mt-6 hidden md:block">
            <p className="px-2 text-[10px] font-semibold text-[#64708a]">Buckets</p>
            <ul className="mt-2 space-y-1.5 text-[11.5px] text-[#55627a]">
              {BUCKETS.map((b) => (
                <li key={b.label} className="flex items-center gap-2 px-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: b.color }}
                    aria-hidden
                  />
                  {b.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 hidden items-center gap-1.5 px-2 text-[9.5px] text-[#64708a] md:flex">
            <ShieldCheck className="size-3 text-[#0d9488]" />
            Stored on this device
          </div>
        </div>

        {/* Preview panel */}
        <div
          id="demo-panel"
          role="region"
          aria-label={`${VIEWS.find((v) => v.id === view)?.label} preview`}
          className="min-h-[330px] p-4 sm:p-5"
        >
          <div key={view} className="demo-panel-in">
            {view === "today" && (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10.5px] font-medium text-[#64708a]">Sunday, December 13</p>
                    <h2 className="mt-0.5 font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-[#0b1220]">
                      Today
                    </h2>
                  </div>
                  <span
                    aria-live="polite"
                    className="rounded-full bg-[#eaf1fe] px-2.5 py-1 text-[10px] font-semibold text-[#1d4ed8]"
                  >
                    {count} of {DEMO_TASKS.length} done
                  </span>
                </div>

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e8eef7]">
                  <span
                    className="block h-full rounded-full bg-[#2563eb] transition-[width] duration-300 ease-out"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <ul className="mt-3 divide-y divide-[#eef2f8]">
                  {DEMO_TASKS.map((t) => {
                    const isDone = done.includes(t.id);
                    const isHigh = t.meta === "High · Dec 14";
                    return (
                      <li
                        key={t.id}
                        className={cn(
                          "flex items-center gap-2.5 py-2",
                          t.nested && "ml-4 border-l border-[#e4eaf3] pl-2.5",
                        )}
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          aria-label={`${isDone ? "Reopen" : "Complete"} ${t.title}`}
                          onClick={() => toggle(t.id)}
                          className={cn(
                            "relative grid size-[17px] shrink-0 cursor-pointer place-items-center rounded-[5px] border transition-colors duration-150 before:absolute before:-inset-2.5 before:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/45 focus-visible:ring-offset-2",
                            isDone
                              ? "border-[#2563eb] bg-[#2563eb] text-white"
                              : "border-[#cfdae9] bg-white hover:border-[#2563eb]",
                          )}
                        >
                          {isDone && <Check className="size-2.5" strokeWidth={3.2} />}
                        </button>
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate text-[12px] transition-colors",
                            isDone ? "text-[#64708a] line-through" : "text-[#0b1220]",
                            t.bold && !isDone && "font-semibold",
                          )}
                        >
                          {t.title}
                        </span>
                        {t.meta && (
                          <span
                            className={cn(
                              "hidden shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-medium sm:block",
                              isHigh ? "bg-[#eaf1fe] text-[#1d4ed8]" : "text-[#64708a]",
                            )}
                          >
                            {t.meta}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {view === "board" && (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10.5px] font-medium text-[#64708a]">This week</p>
                    <h2 className="mt-0.5 font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-[#0b1220]">
                      Board
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#eef2f8] px-2.5 py-1 text-[10px] font-medium text-[#55627a]">
                    {DEMO_TASKS.length} tasks
                  </span>
                </div>

                <div className="mt-4 grid auto-cols-[minmax(118px,1fr)] grid-flow-col gap-2 overflow-x-auto pb-1">
                  {board.map((col) => (
                    <div key={col.title} className="rounded-xl bg-[#f6f9fd] p-2">
                      <div className="flex items-center justify-between px-1 pb-2">
                        <p className="text-[10px] font-semibold text-[#55627a]">{col.title}</p>
                        <span className="text-[9px] text-[#64708a]">{col.tasks.length}</span>
                      </div>
                      <div className="space-y-1.5">
                        {col.tasks.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-lg border border-[#e4ebf5] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                          >
                            <p className="text-[10.5px] font-medium leading-4 text-[#0b1220]">
                              {t.title}
                            </p>
                            {t.meta && (
                              <p className="mt-0.5 text-[8.5px] text-[#64708a]">{t.meta}</p>
                            )}
                          </div>
                        ))}
                        {col.tasks.length === 0 && (
                          <div className="rounded-lg border border-dashed border-[#dbe4f0] px-2 py-3 text-center text-[9px] text-[#64708a]">
                            Empty
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === "habits" && (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10.5px] font-medium text-[#64708a]">Last 30 days</p>
                    <h2 className="mt-0.5 font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-[#0b1220]">
                      Habits
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#e6f7fb] px-2.5 py-1 text-[10px] font-semibold text-[#0d6b63]">
                    {DEMO_HABITS.length} of {DEMO_HABITS.length} today
                  </span>
                </div>

                <ul className="mt-2 divide-y divide-[#eef2f8]">
                  {DEMO_HABITS.map((habit) => (
                    <HabitRow key={habit.id} {...habit} />
                  ))}
                </ul>

                <div className="mt-2 flex items-center justify-between border-t border-[#eef2f8] pt-3 text-[9.5px] text-[#64708a]">
                  <span>Each square is one day</span>
                  <span className="font-medium text-[#0d6b63]">{HABIT_DONE} of 30 checked in</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineVisual() {
  const rows = [
    {
      title: "Prepare Q1 roadmap",
      bar: "left-0 w-full",
      tone: "bg-[#bfdbfe]",
      indent: false,
      parent: true,
    },
    {
      title: "Collect team notes",
      bar: "left-[6%] w-[28%]",
      tone: "bg-[#2563eb]",
      indent: true,
      parent: false,
    },
    {
      title: "Draft milestones",
      bar: "left-[38%] w-[30%]",
      tone: "bg-[#0891b2]",
      indent: true,
      parent: false,
    },
    {
      title: "Book venue visit",
      bar: "left-[64%] w-[26%]",
      tone: "bg-[#7dd3fc]",
      indent: true,
      parent: false,
    },
  ];

  return (
    <div
      aria-hidden
      className="rounded-[26px] border border-[#e2e9f3] bg-white p-5 shadow-[0_30px_70px_-52px_rgba(15,23,42,0.35)] sm:p-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium text-[#64708a]">This quarter</p>
          <p className="mt-0.5 text-[14px] font-semibold text-[#0b1220]">Q1 roadmap</p>
        </div>
        <span className="rounded-full bg-[#eaf1fe] px-2 py-0.5 text-[9px] font-semibold text-[#1d4ed8]">
          High
        </span>
      </div>

      <div className="mt-5 space-y-2.5">
        {rows.map((row) => (
          <div
            key={row.title}
            className="grid grid-cols-[minmax(0,1fr)_92px] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_140px]"
          >
            <div className={cn("flex items-center gap-2", row.indent && "pl-3")}>
              <span
                className={cn(
                  "grid size-3.5 shrink-0 place-items-center rounded-[4px] border",
                  row.parent
                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                    : "border-[#cfdae9] bg-white",
                )}
              >
                {row.parent && <Check className="size-2" strokeWidth={4} />}
              </span>
              <span
                className={cn(
                  "truncate text-[11px]",
                  row.parent ? "font-semibold text-[#0b1220]" : "text-[#4f5d73]",
                )}
              >
                {row.title}
              </span>
            </div>
            <div className="relative h-2 rounded-full bg-[#eef3fa]">
              <span className={cn("absolute inset-y-0 rounded-full", row.bar, row.tone)} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#eef2f8] pt-3 text-[9.5px] text-[#64708a]">
        <span>Jan 6</span>
        <span>Mar 28</span>
      </div>
    </div>
  );
}

function CalendarMini() {
  const cells: (number | null)[] = [
    null,
    ...Array.from({ length: 31 }, (_, i) => i + 1),
    null,
    null,
    null,
  ];
  return (
    <div className="flex h-full flex-col rounded-2xl bg-[#f6f9fd] p-3">
      <div className="flex items-center justify-between">
        <p className="text-[10.5px] font-semibold text-[#0b1220]">December</p>
        <CalendarDays className="size-3 text-[#64708a]" />
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[7px] font-medium text-[#7a869c]">
        {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
          <span key={`${day}-${i}`}>{day}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, i) => (
          <div key={i} className="relative grid aspect-square place-items-center">
            {day !== null && (
              <span
                className={cn(
                  "grid size-full place-items-center rounded-[4px] text-[7.5px]",
                  day === 13
                    ? "bg-[#2563eb] font-semibold text-white"
                    : day === 18
                      ? "bg-[#dbeafe] font-medium text-[#1d4ed8]"
                      : "text-[#55627a]",
                )}
              >
                {day}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-[#e7eef7] pt-2 text-[7.5px] text-[#64708a]">
        <span>Today, the 13th</span>
        <span>2 tasks</span>
      </div>
    </div>
  );
}

function BoardMini() {
  const columns = [
    { title: "To do", cards: ["Q1 roadmap", "Venue visit"] },
    { title: "In progress", cards: ["Milestones"] },
    { title: "Done", cards: ["Team notes"] },
  ];
  return (
    <div className="flex h-full flex-col rounded-2xl bg-[#f6f9fd] p-3">
      <div className="flex items-center justify-between">
        <p className="text-[10.5px] font-semibold text-[#0b1220]">Board</p>
        <LayoutDashboard className="size-3 text-[#64708a]" />
      </div>
      <div className="mt-2 grid flex-1 grid-cols-3 gap-1.5">
        {columns.map((col, ci) => (
          <div key={col.title} className="rounded-lg bg-white/75 p-1.5">
            <p className="text-[7px] font-semibold leading-tight text-[#64708a]">{col.title}</p>
            <div className="mt-1 space-y-1">
              {col.cards.map((card) => (
                <div
                  key={card}
                  className="rounded-[4px] bg-white px-1.5 py-1 shadow-[0_1px_2px_rgba(15,23,42,0.05)]"
                >
                  <p className="text-[7.5px] font-medium leading-[1.35] text-[#334155]">{card}</p>
                  <span
                    className={cn(
                      "mt-1 block h-[3px] w-2/3 rounded-full",
                      ci === 2 ? "bg-[#93c5fd]" : "bg-[#edf2f9]",
                    )}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-[#e7eef7] pt-2 text-[7.5px] text-[#64708a]">
        <span>4 tasks</span>
        <span>This week</span>
      </div>
    </div>
  );
}

function ViewsVisual() {
  return (
    <div
      aria-hidden
      className="rounded-[26px] border border-[#e2e9f3] bg-white p-4 shadow-[0_30px_70px_-52px_rgba(15,23,42,0.35)] sm:p-5"
    >
      <div className="grid items-stretch gap-2.5 sm:grid-cols-2">
        <CalendarMini />
        <BoardMini />
      </div>
    </div>
  );
}

function HabitsVisual() {
  return (
    <div
      aria-hidden
      className="rounded-[26px] border border-[#e2e9f3] bg-white p-5 shadow-[0_30px_70px_-52px_rgba(15,23,42,0.35)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-medium text-[#64708a]">Last 30 days</p>
          <p className="mt-0.5 text-[14px] font-semibold text-[#0b1220]">Habits</p>
        </div>
        <span className="rounded-full bg-[#e6f7fb] px-2 py-0.5 text-[9px] font-semibold text-[#0d6b63]">
          3 of 3 today
        </span>
      </div>

      <ul className="mt-2 divide-y divide-[#eef2f8]">
        {DEMO_HABITS.map((habit) => (
          <HabitRow key={habit.id} {...habit} />
        ))}
      </ul>

      <div className="mt-1 flex items-end justify-between gap-3 border-t border-[#eef2f8] pt-3">
        <div>
          <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#55627a]">
            Best streak
          </p>
          <p className="mt-0.5 text-[15px] font-semibold leading-none text-[#0b1220]">
            12 <span className="text-[10px] font-medium text-[#64708a]">days</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#55627a]">
            This month
          </p>
          <p className="mt-0.5 text-[15px] font-semibold leading-none text-[#0b1220]">
            {HABIT_DONE} <span className="text-[10px] font-medium text-[#64708a]">of 30</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function TourRow({
  icon: Icon,
  title,
  body,
  visual,
  reverse,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  visual: ReactNode;
  reverse?: boolean;
}) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20" data-reveal>
      <div className={cn("max-w-lg", reverse && "lg:order-2 lg:justify-self-end")}>
        <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#2563eb]">
          <span className="h-px w-6 bg-[#2563eb]/35" aria-hidden />
          <Icon className="size-3.5" />
        </span>
        <h3 className="mt-4 text-balance font-display text-[1.7rem] font-semibold leading-[1.06] tracking-[-0.035em] text-[#08101f] sm:text-[2.1rem]">
          {title}
        </h3>
        <p className="mt-4 max-w-md text-[15.5px] leading-7 text-[#4a576d]">{body}</p>
      </div>
      <div className={cn("relative", reverse && "lg:order-1")}>
        <div className="rounded-[30px] border border-[#e2ecf8] bg-gradient-to-b from-white to-[#f1f7ff] p-3.5 shadow-[0_36px_80px_-62px_rgba(15,23,42,0.55)] sm:p-5">
          {visual}
        </div>
      </div>
    </div>
  );
}

function RouteNode({
  icon: Icon,
  label,
  sub,
}: {
  icon: LucideIcon;
  label: string;
  sub: string;
}) {
  return (
    <div className="flex w-[5.5rem] shrink-0 flex-col items-center text-center sm:w-24">
      <span className="grid size-14 place-items-center rounded-full border border-white/15 bg-[#0a1626] text-[#cfdcec]">
        <Icon className="size-6" />
      </span>
      <p className="mt-3 text-[11.5px] leading-4 font-semibold text-white/90">{label}</p>
      <p className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-white/35 uppercase">
        {sub}
      </p>
    </div>
  );
}

function Landing() {
  const navigate = useNavigate();
  const [navHidden, setNavHidden] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const navRef = useRef<HTMLElement | null>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [navPill, setNavPill] = useState<{ left: number; width: number } | null>(null);
  const navPinUntil = useRef(0);
  const lastScrollAt = useRef(0);
  const navHideTimer = useRef<number | null>(null);

  useEffect(() => {
    if (currentUser()) navigate({ to: "/dashboard", replace: true });
  }, [navigate]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      lastScrollAt.current = performance.now();
      setNavScrolled(y > 8);
      if (performance.now() < navPinUntil.current) {
        setNavHidden(false);
      } else {
        setNavHidden(y > lastY && y > 180);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (navHideTimer.current) window.clearTimeout(navHideTimer.current);
    };
  }, []);

  // Keep the header in view after a nav click, then let it slide away once the page is still.
  const holdNav = () => {
    navPinUntil.current = performance.now() + 900;
    setNavHidden(false);
    if (navHideTimer.current) window.clearTimeout(navHideTimer.current);
    navHideTimer.current = window.setTimeout(() => {
      const idle = performance.now() - lastScrollAt.current;
      if (idle > 350 && window.scrollY > 180) setNavHidden(true);
    }, 1100);
  };

  // The current section is the last one whose top edge passed the reading line.
  // At the top of the page no section has passed it, so no link is active.
  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    const update = () => {
      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActiveSection(current);
    };
    update();
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Slide the white pill under the section link that is in view.
  useEffect(() => {
    const update = () => {
      const link = navLinkRefs.current[activeSection];
      const nav = navRef.current;
      if (!link || !nav) {
        setNavPill(null);
        return;
      }
      const linkBox = link.getBoundingClientRect();
      const navBox = nav.getBoundingClientRect();
      setNavPill({ left: linkBox.left - navBox.left, width: linkBox.width });
    };
    update();
    const frame = requestAnimationFrame(update);
    const settle = window.setTimeout(update, 400);
    const fonts = document.fonts?.ready.then(update);
    const observer = new ResizeObserver(update);
    if (navRef.current) observer.observe(navRef.current);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      void fonts;
      observer.disconnect();
    };
  }, [activeSection]);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.shown = "true";
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f7f9fc] text-[#0b1220]">
      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-white/85 backdrop-blur-md transition-[transform,border-color,box-shadow] duration-300",
          navHidden ? "-translate-y-full" : "translate-y-0",
          navScrolled
            ? "border-[#e2e9f3] shadow-[0_12px_32px_-28px_rgba(15,23,42,0.35)]"
            : "border-transparent",
        )}
      >
        <div className="mx-auto grid h-16 w-full max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Aasma home">
            <span className="grid size-9 place-items-center rounded-[11px] bg-[#08101f] text-white shadow-[0_8px_18px_-12px_rgba(8,16,31,0.9)]">
              <AasmaLogo className="size-[20px]" />
            </span>
            <span className="hidden font-display text-[19px] font-semibold tracking-[-0.035em] sm:inline">
              Aasma<span className="text-[#0891b2]">.</span>
            </span>
          </Link>

          <nav
            ref={navRef}
            className="relative hidden items-center justify-center gap-0.5 rounded-full border border-[#e2e9f3] bg-[#f5f8fd] p-1 lg:flex"
            aria-label="Primary"
          >
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07),0_6px_16px_-12px_rgba(15,23,42,0.4)] ring-1 ring-[#e6edf7] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                navPill ? "opacity-100" : "opacity-0",
              )}
              style={{
                width: navPill?.width ?? 0,
                transform: `translateX(${navPill?.left ?? 0}px)`,
              }}
            />
            {NAV_LINKS.map((l) => {
              const id = l.href.slice(1);
              const active = activeSection === id;
              return (
                <a
                  key={l.label}
                  ref={(el) => {
                    navLinkRefs.current[id] = el;
                  }}
                  href={l.href}
                  aria-current={active ? "true" : undefined}
                  onClick={holdNav}
                  className={cn(
                    "relative z-10 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-200",
                    active ? "text-[#08101f]" : "text-[#55627a] hover:text-[#08101f]",
                  )}
                >
                  {l.label}
                </a>
              );
            })}
            <a
              href="https://github.com/abhijeetbafna/aasma"
              target="_blank"
              rel="noreferrer"
              className="relative z-10 inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[13.5px] font-medium text-[#55627a] transition-colors duration-200 hover:text-[#08101f]"
            >
              Open source <ArrowUpRight className="size-3.5" />
            </a>
          </nav>

          <div className="flex items-center justify-end gap-1.5">
            <Link
              to="/auth"
              className="hidden px-3 py-2 text-[13px] font-medium text-[#55627a] transition-colors hover:text-[#08101f] sm:inline"
            >
              Sign in
            </Link>
            <Button
              asChild
              className="h-10 rounded-full bg-[#2563eb] px-4 text-[13px] font-medium text-white shadow-[0_12px_26px_-16px_rgba(37,99,235,0.8)] transition-colors duration-150 hover:bg-[#1d4ed8] sm:px-5"
            >
              <Link to="/auth" search={{ mode: "signup" }}>
                Get started
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="cursor-pointer text-[#0b1220] hover:bg-[#eef4ff] lg:hidden"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="flex flex-col gap-0.5 border-t border-[#e2e9f3] bg-white px-4 py-3 text-sm lg:hidden"
            aria-label="Mobile"
          >
            {NAV_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="rounded-lg px-3 py-2.5 font-medium transition-colors hover:bg-[#eef4ff]"
                onClick={() => {
                  holdNav();
                  setMobileOpen(false);
                }}
              >
                {l.label}
              </a>
            ))}
            <a
              href="https://github.com/abhijeetbafna/aasma"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 rounded-lg px-3 py-2.5 font-medium transition-colors hover:bg-[#eef4ff]"
            >
              Open source <ArrowUpRight className="size-3.5" />
            </a>
            <Link
              to="/auth"
              className="rounded-lg px-3 py-2.5 font-medium transition-colors hover:bg-[#eef4ff]"
              onClick={() => setMobileOpen(false)}
            >
              Sign in
            </Link>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "linear-gradient(180deg, #ffffff 0%, #f2f7ff 56%, #f7f9fc 100%)",
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.04) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(ellipse 78% 62% at 50% 16%, #000 12%, transparent 74%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 78% 62% at 50% 16%, #000 12%, transparent 74%)",
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute left-1/2 top-[-24rem] h-[46rem] w-[80rem] -translate-x-1/2 rounded-full opacity-80"
            style={{
              backgroundImage:
                "radial-gradient(closest-side, rgba(37,99,235,0.13), rgba(37,99,235,0))",
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute right-[-12rem] top-[18rem] size-[32rem] rounded-full opacity-70"
            style={{
              backgroundImage:
                "radial-gradient(closest-side, rgba(6,182,212,0.13), rgba(6,182,212,0))",
            }}
            aria-hidden
          />

          <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-14 lg:pb-28 lg:pt-24">
            <div className="hero-in max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#dbe6f5] bg-white/80 px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.16em] text-[#3d4a60] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#0d9488]/50" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#0d9488]" />
                </span>
                Local-first · Open source
              </p>
              <h1 className="mt-6 text-balance font-display text-[clamp(2.6rem,5vw,4.35rem)] font-bold leading-[0.97] tracking-[-0.045em] text-[#08101f]">
                Your plan and your to-do list,{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">in one place.</span>
                  <svg
                    className="absolute -bottom-1 left-0 z-0 w-full"
                    viewBox="0 0 300 14"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d="M3 10C62 4 188 2 297 7"
                      stroke="#2563eb"
                      strokeWidth="6"
                      strokeLinecap="round"
                      opacity="0.22"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-6 max-w-lg text-[16.5px] leading-8 text-[#46536a] sm:text-[17.5px]">
                Aasma keeps long goals, daily tasks and habits on one timeline. It runs on your
                device, works offline, and syncs only when you ask it to.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="group h-11 w-full justify-center rounded-full bg-[#08101f] px-6 text-[14px] font-medium text-white shadow-[0_18px_36px_-22px_rgba(8,16,31,0.9)] transition-colors duration-150 hover:bg-[#16223a] sm:w-auto"
                >
                  <Link to="/auth" search={{ mode: "signup" }}>
                    Create your vault
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <a
                  href="#how-it-works"
                  className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#d5e0ef] bg-white/80 px-6 text-[14px] font-medium text-[#08101f] backdrop-blur transition-colors duration-150 hover:border-[#b9cbe4] hover:bg-white sm:w-auto"
                >
                  See how it works
                  <ArrowRight className="size-4 rotate-90 transition-transform duration-200 group-hover:translate-y-0.5" />
                </a>
              </div>
              <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#e3ebf6] pt-5 text-[12.5px] font-medium text-[#46536a]">
                {PROOF.map((item) => (
                  <li key={item.label} className="flex items-center gap-2">
                    <item.icon className="size-4 text-[#2563eb]" />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="hero-in relative" style={{ animationDelay: "90ms" }}>
              <div
                aria-hidden
                className="absolute -inset-x-4 -bottom-6 top-8 rounded-[34px] border border-[#dbe7f6] bg-[#eaf2ff]"
              />
              <div
                aria-hidden
                className="absolute -inset-12 -z-10"
                style={{
                  backgroundImage:
                    "radial-gradient(ellipse at center, rgba(37,99,235,0.16), rgba(37,99,235,0) 68%)",
                }}
              />
              <div className="relative">
                <DemoWindow />
              </div>
              <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#64708a]">
                <p className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-[#0d9488]" aria-hidden />
                  Live preview. Tick a task. Nothing is saved.
                </p>
                <span className="hidden rounded-full border border-[#dbe6f5] bg-white/70 px-2.5 py-1 text-[10.5px] font-medium tracking-[0.08em] text-[#55627a] uppercase sm:inline">
                  No account server
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Product tour */}
        <section id="product" className="px-5 py-20 sm:px-6 sm:py-24 lg:py-28" data-reveal>
          <div className="mx-auto max-w-7xl">
            <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#64708a]">
              <span className="font-mono text-[#2563eb]">01</span>
              <span className="h-px w-8 bg-[#cfdcec]" aria-hidden />
              Product
            </p>
            <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end">
              <h2 className="max-w-2xl text-balance font-display text-[2.2rem] font-semibold leading-[1.03] tracking-[-0.04em] text-[#08101f] sm:text-[3rem]">
                From the big goal to the small habit.
              </h2>
              <p className="max-w-md text-[15.5px] leading-7 text-[#4a576d] lg:justify-self-end">
                Plan a project, run your day, and keep a routine going without opening three apps.
              </p>
            </div>

            <div className="mt-14 space-y-16 lg:mt-20 lg:space-y-28">
              <TourRow
                icon={ListTree}
                title="Break a goal into steps that keep their dates."
                body="Every step can have its own start and end date, nested under the task it belongs to. The whole plan stays on one timeline."
                visual={<TimelineVisual />}
              />
              <TourRow
                reverse
                icon={CalendarDays}
                title="See the same work in three views."
                body="Use the list for today, the calendar for the month, and the board when plans move. Every view shows the same tasks."
                visual={<ViewsVisual />}
              />
              <TourRow
                icon={Repeat}
                title="Give the small habits the same care."
                body="Check in each day and the streak counts itself. The dashboard keeps habits next to your tasks, so the small things do not get lost."
                visual={<HabitsVisual />}
              />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-y border-[#e2e9f3] bg-[#f0f6ff] px-5 py-20 sm:px-6 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl">
            <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#64708a]">
              <span className="font-mono text-[#2563eb]">02</span>
              <span className="h-px w-8 bg-[#cfdcec]" aria-hidden />
              Getting started
            </p>
            <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end">
              <h2 className="max-w-xl text-balance font-display text-[2.2rem] font-semibold leading-[1.03] tracking-[-0.04em] text-[#08101f] sm:text-[3rem]">
                Set up once. Then just use it.
              </h2>
              <p className="max-w-md text-[15.5px] leading-7 text-[#4a576d] lg:justify-self-end">
                No long setup. Three steps, and the app is yours.
              </p>
            </div>

            <ol className="mt-14 grid gap-4 md:grid-cols-3 md:gap-5">
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className="group relative overflow-hidden rounded-2xl border border-[#dfe9f6] bg-white p-6 shadow-[0_24px_60px_-54px_rgba(15,23,42,0.5)] transition-colors duration-200 hover:border-[#c5d8ef]"
                  data-reveal
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-1 -top-3 font-display text-[4.6rem] font-bold leading-none tracking-[-0.06em] text-[#eaf1fa] transition-colors duration-200 group-hover:text-[#e2edfb]"
                  >
                    0{i + 1}
                  </span>
                  <span className="relative grid size-10 place-items-center rounded-xl bg-[#eef5ff] text-[#2563eb] ring-1 ring-[#dbe7f6] ring-inset">
                    <s.icon className="size-[18px]" />
                  </span>
                  <h3 className="relative mt-5 font-display text-[19px] font-semibold tracking-[-0.02em] text-[#08101f]">
                    {s.title}
                  </h3>
                  <p className="relative mt-2 text-[14px] leading-6 text-[#4a576d]">{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="group inline-flex items-center gap-1.5 rounded-full bg-[#08101f] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#16223a]"
              >
                Create your vault
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <span className="text-[12px] text-[#64708a]">
                No account server. Your email is only a label.
              </span>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section
          id="privacy"
          className="relative overflow-hidden bg-[#050d1a] px-5 py-20 text-white sm:px-6 sm:py-24 lg:py-32"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.6) 0.5px, transparent 0.5px)",
              backgroundSize: "22px 22px",
              maskImage: "radial-gradient(ellipse 65% 65% at 50% 22%, #000 15%, transparent 76%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 65% 65% at 50% 22%, #000 15%, transparent 76%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-56 -top-40 size-[46rem]"
            style={{
              backgroundImage:
                "radial-gradient(closest-side, rgba(37,99,235,0.26), rgba(37,99,235,0))",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-40 -bottom-56 size-[42rem]"
            style={{
              backgroundImage:
                "radial-gradient(closest-side, rgba(8,145,178,0.22), rgba(8,145,178,0))",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />

          <div className="relative mx-auto max-w-7xl">
            <div className="grid gap-16 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:items-start lg:gap-20">
              <div data-reveal>
                <p className="flex items-center gap-3 text-[10.5px] font-semibold tracking-[0.22em] text-[#7dd3fc] uppercase">
                  <span className="font-mono text-white/35">03</span>
                  <span className="h-px w-8 bg-white/20" aria-hidden />
                  Privacy
                </p>
                <h2 className="mt-6 max-w-md text-balance font-display text-[2.7rem] font-semibold leading-[0.97] tracking-[-0.045em] sm:text-[3.7rem]">
                  Yours until you{" "}
                  <span className="bg-gradient-to-r from-[#7dd3fc] via-[#a5f3fc] to-[#bfdbfe] bg-clip-text text-transparent">
                    pair
                  </span>
                  .
                </h2>
                <p className="mt-6 max-w-md text-[15.5px] leading-7 text-[#a9bcd4]">
                  Aasma keeps your work in a local vault in this browser. Sync stays off until you
                  scan a code from a device you trust, and everything is sealed before it leaves.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-medium text-white/50">
                  <span className="inline-flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-[#34d399]" aria-hidden />
                    No ads
                  </span>
                  <span aria-hidden className="h-3 w-px bg-white/15" />
                  <span>No tracking</span>
                  <span aria-hidden className="h-3 w-px bg-white/15" />
                  <span>Nothing sold</span>
                </div>
                <Link
                  to="/privacy"
                  className="group mt-9 inline-flex items-center gap-2 rounded text-[13.5px] font-semibold text-[#7dd3fc] transition-colors hover:text-[#bae6fd] focus-visible:ring-2 focus-visible:ring-[#7dd3fc]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050d1a] focus-visible:outline-none"
                >
                  Read the privacy policy
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>

              <div className="relative min-w-0" data-reveal>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <p className="text-[10.5px] font-semibold tracking-[0.18em] text-white/45 uppercase">
                    What leaves this browser
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-white/60">
                    <span className="status-breathe size-1.5 rounded-full bg-[#34d399]" />
                    Sync off
                  </span>
                </div>

                <div className="relative mt-12 sm:mt-16">
                  <div className="flex items-start gap-3 sm:gap-5">
                    <RouteNode icon={Laptop} label="This browser" sub="local vault" />
                    <div className="relative mt-7 min-w-0 flex-1">
                      <span
                        aria-hidden
                        className="absolute inset-x-0 top-0 border-t border-dashed border-white/20"
                      />
                      <span
                        aria-hidden
                        className="route-flow absolute inset-x-0 top-0 h-px bg-[repeating-linear-gradient(90deg,rgba(125,211,252,0.6)_0_6px,transparent_6px_14px)]"
                      />
                      <span className="absolute left-1/2 top-0 z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#7dd3fc]/30 bg-[#0a1f38] text-[#7dd3fc] shadow-[0_0_44px_-6px_rgba(56,189,248,0.6)]">
                        <LockKeyhole className="size-[18px]" />
                      </span>
                    </div>
                    <RouteNode icon={Smartphone} label="Your phone" sub="local vault" />
                  </div>
                  <p className="mt-4 text-center text-[10px] font-medium tracking-[0.14em] text-white/35 uppercase">
                    Sealed here · opened there
                  </p>
                </div>

                <div className="mt-10 min-w-0 rounded-xl border border-white/10 bg-[#03080f]/70 px-4 py-3.5">
                  <div className="flex items-center justify-between gap-3 text-[9.5px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                    <span className="inline-flex items-center gap-1.5">
                      <LockKeyhole className="size-3 text-[#7dd3fc]" />
                      Relay sees
                    </span>
                    <span className="text-[#6ee7b7]/80">ciphertext only</span>
                  </div>
                  <p
                    aria-hidden
                    className="mt-2 truncate font-mono text-[10.5px] tracking-[0.14em] text-[#7fb8d9]/80"
                  >
                    a3f9 8c21 94b0 7e5f 0c19 2f7b 6e44 8d12 a77c 3e08
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#050d1a]">
                      <QrCode className="size-4" />
                    </span>
                    <p className="max-w-[19rem] text-[12px] leading-5 text-white/55">
                      Pair by scanning a code on the device you trust.
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold tracking-[0.16em] text-[#7dd3fc]/80 uppercase">
                    Pairing optional
                  </span>
                </div>
              </div>
            </div>

            <div
              className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:mt-20 lg:grid-cols-4"
              data-reveal
            >
              {[
                {
                  icon: HardDrive,
                  title: "Local vault",
                  body: "Tasks and settings live in this browser.",
                },
                {
                  icon: RefreshCw,
                  title: "Opt-in sync",
                  body: "Nothing leaves until you pair.",
                },
                {
                  icon: LockKeyhole,
                  title: "Sealed end to end",
                  body: "Keys stay on your devices.",
                },
                {
                  icon: Download,
                  title: "Export anytime",
                  body: "Take an encrypted backup with you.",
                },
              ].map((fact) => (
                <div key={fact.title} className="bg-[#071120] p-5 sm:p-6">
                  <fact.icon className="size-4 text-[#7dd3fc]" />
                  <p className="mt-3 text-[13px] font-semibold text-white">{fact.title}</p>
                  <p className="mt-1 text-[12px] leading-5 text-[#93a6c0]">{fact.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ownership */}
        <section id="ownership" className="px-5 pb-4 pt-16 sm:px-6 sm:pt-20">
          <div
            className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16"
            data-reveal
          >
            <div>
              <p className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#64708a]">
                <span className="font-mono text-[#2563eb]">04</span>
                <span className="h-px w-8 bg-[#cfdcec]" aria-hidden />
                Ownership
              </p>
              <h2 className="max-w-xl text-balance font-display text-[1.9rem] font-semibold leading-[1.06] tracking-[-0.035em] text-[#08101f] sm:text-[2.4rem]">
                Open source, and easy to leave.
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-[#4a576d]">
                The code is on GitHub under MIT. Download an encrypted backup whenever you want, and
                delete your local vault from settings.
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Button
                  asChild
                  className="group h-10 rounded-full bg-[#08101f] px-5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#16223a]"
                >
                  <a
                    href="https://github.com/abhijeetbafna/aasma"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View source
                    <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-10 rounded-full border-[#d5e0ef] bg-white px-5 text-[13px] font-medium text-[#08101f] hover:bg-[#f6f9fd]"
                >
                  <Link to="/security">Security notes</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e2e9f3] bg-white p-1.5 shadow-[0_36px_80px_-62px_rgba(15,23,42,0.55)]">
              <div className="rounded-[14px] bg-[#08101f] px-5 py-5 font-mono text-[12px] leading-6 text-white/80">
                <div className="mb-3 flex items-center gap-1.5" aria-hidden>
                  <span className="size-2 rounded-full bg-white/15" />
                  <span className="size-2 rounded-full bg-white/15" />
                  <span className="size-2 rounded-full bg-white/15" />
                  <span className="ml-auto text-[10px] tracking-[0.14em] text-white/35 uppercase">
                    quick start
                  </span>
                </div>
                <p className="text-[#7dd3fc]">$ git clone github.com/abhijeetbafna/aasma</p>
                <p className="text-white/45"># runs on your machine, no keys needed</p>
                <p className="text-[#7dd3fc]">$ bun install &amp;&amp; bun dev</p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="px-5 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16">
          <div
            className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-[#d9e6f5] px-6 py-16 text-center shadow-[0_40px_100px_-70px_rgba(15,23,42,0.4)] sm:px-12 sm:py-20"
            style={{
              backgroundImage: "linear-gradient(120deg, #ffffff 0%, #f1f7ff 46%, #e4f1fb 100%)",
            }}
            data-reveal
          >
            <div
              className="pointer-events-none absolute -top-24 right-[12%] size-72 rounded-full"
              style={{
                backgroundImage:
                  "radial-gradient(closest-side, rgba(37,99,235,0.16), rgba(37,99,235,0))",
              }}
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full"
              style={{
                backgroundImage:
                  "radial-gradient(closest-side, rgba(6,182,212,0.16), rgba(6,182,212,0))",
              }}
              aria-hidden
            />
            <div className="relative mx-auto flex max-w-3xl flex-col items-center">
              <span className="mb-6 grid size-12 place-items-center rounded-[14px] bg-[#08101f] text-white shadow-[0_18px_32px_-20px_rgba(8,16,31,0.9)]">
                <AasmaLogo className="size-6" />
              </span>
              <h2 className="text-balance font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.045em] text-[#08101f] sm:text-[4rem]">
                Start with one task.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-7 text-[#4f5d73]">
                Add the rest when you are ready. Your vault stays in this browser.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-full bg-[#2563eb] px-6 text-[14px] font-medium text-white shadow-[0_16px_34px_-20px_rgba(37,99,235,0.9)] transition-colors duration-150 hover:bg-[#1d4ed8]"
                >
                  <Link to="/auth" search={{ mode: "signup" }}>
                    Create your vault
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Link
                  to="/auth"
                  className="text-[13.5px] font-medium text-[#55627a] underline decoration-[#b9cbe4] underline-offset-4 transition-colors hover:text-[#0b1220] hover:decoration-[#0b1220]"
                >
                  I already have an account
                </Link>
              </div>
              <p className="mt-6 text-[11.5px] text-[#64708a]">
                Open source under MIT. No account server.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
