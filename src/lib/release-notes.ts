// In-app release notes data. Newest first. The /releases page renders this
// list; keep entries factual (what actually shipped) and free of emojis.

export type ReleaseChangeKind = "new" | "improved" | "fixed";

export interface ReleaseChange {
  kind: ReleaseChangeKind;
  title: string;
  body: string;
}

export interface Release {
  version: string;
  date: string;
  title: string;
  summary: string;
  changes: ReleaseChange[];
}

export const RELEASES: Release[] = [
  {
    version: "1.3.0",
    date: "December 12, 2026",
    title: "Catchphrase quick unlock",
    summary:
      "A memorable passphrase can now unlock this device instead of your full password, and release notes live inside the app.",
    changes: [
      {
        kind: "new",
        title: "Catchphrase quick-unlock",
        body: "Optionally set a catchphrase (8+ characters) at signup, or anytime later in Settings → Security & data. Existing accounts can add one without re-registering. It unlocks this device only — the 24-word recovery phrase remains the only way to restore your account on a new device.",
      },
      {
        kind: "new",
        title: "In-app release notes",
        body: "Every release is now documented on this page, linked from the footer — what changed, what improved, and what was fixed, version by version.",
      },
    ],
  },
  {
    version: "1.2.0",
    date: "December 12, 2026",
    title: "Cloud backup, faster sign-in, calmer settings",
    summary:
      "Optional encrypted backups to your own cloud storage, a sign-in that no longer waits ~15 seconds, and a reorganized Settings.",
    changes: [
      {
        kind: "new",
        title: "Cloud backup for Google Drive, OneDrive and Dropbox",
        body: "Connect your own cloud account from Settings → Cloud backup (bring your own free OAuth client ID — no app account or backend involved). Backups are encrypted with your account key before upload; only ciphertext and backup metadata ever reach the provider. Includes version history (latest 10 kept), restore preview with conflict detection, merge or explicit replace, and an attachments toggle.",
      },
      {
        kind: "new",
        title: "Automatic backups",
        body: "Optional automatic backups after changes (debounced), on startup, on reconnect, and when you return to the app — single-flight and skipped when nothing changed. Browsers cannot back up while closed, and the UI says so.",
      },
      {
        kind: "improved",
        title: "Sign-in is dramatically faster",
        body: "Unlocking navigated to the dashboard in ~15.8s because document seeding blocked the transition. The app now navigates immediately, seeds and syncs in the background, skips a redundant document re-save on load, and warms up the document engine while you type. Measured: ~0.3s to navigation (key derivation itself unchanged).",
      },
      {
        kind: "improved",
        title: "Settings reorganized",
        body: "A sticky section rail (Profile, Buckets & labels, Preferences, Sync & devices, Cloud backup, Security & data) replaces the old tabs. Sync status is now a pill with stat boxes, pairing is two numbered steps, and the revocation explanation sits behind a disclosure instead of a wall of text.",
      },
      {
        kind: "improved",
        title: "Keyboard-friendly board",
        body: "Board cards gained Start / Hold / Complete / To Do buttons so status changes no longer require drag-and-drop; dashboard charts gained text summaries for screen readers.",
      },
      {
        kind: "fixed",
        title: "Sync fetches keep partial results",
        body: "Relay fetches previously discarded everything when one slow relay timed out, which could block convergence indefinitely. Fetches now keep whatever arrived, and idle devices also pull when the tab regains focus.",
      },
      {
        kind: "fixed",
        title: "Storage quota errors surface",
        body: "Running out of browser storage now reports an error instead of silently falling back to memory-only storage that would lose data on reload.",
      },
    ],
  },
  {
    version: "1.1.0",
    date: "December 12, 2026",
    title: "New design system and premium navigation",
    summary:
      "A complete visual refresh: Fellow-style design tokens, a navy-to-violet hero, and a glass navbar with a features mega-menu.",
    changes: [
      {
        kind: "new",
        title: "Glass navbar with mega-menu",
        body: "The landing navigation is now a frosted-glass bar that hides on scroll down and reveals on scroll up (disabled under reduced-motion), with a Features mega-menu preview, animated link underlines, and a proper mobile menu.",
      },
      {
        kind: "improved",
        title: "Design tokens everywhere",
        body: "Violet-indigo primary (#2941e0), navy hero canvas, 8/10/16px radii, and flatter border-led cards now apply across the landing page, auth, and the whole app — light and dark modes alike.",
      },
      {
        kind: "improved",
        title: "Real display typography",
        body: "Headings now actually render in Plus Jakarta Sans (previously the font class was a no-op and everything fell back to system sans). Inter is self-hosted for body text — no third-party font requests.",
      },
    ],
  },
  {
    version: "1.0.0",
    date: "December 11, 2026",
    title: "Local-first architecture",
    summary:
      "Aasma stopped depending on a central account server: your data lives on your devices, encrypted, and syncs peer-to-peer through public relays.",
    changes: [
      {
        kind: "new",
        title: "Local-first storage",
        body: "Tasks, habits, buckets, labels and attachments now live in your browser (IndexedDB + an Automerge CRDT document) and work fully offline. The previous Supabase backend is no longer used by the app.",
      },
      {
        kind: "new",
        title: "Cryptographic identity",
        body: "Accounts are secp256k1 keypairs derived from a 24-word recovery phrase (BIP39 + HKDF domain separation). Your password wraps the vault locally (PBKDF2-HMAC-SHA256, 600k iterations); there is no account server to breach or email anyone.",
      },
      {
        kind: "new",
        title: "Encrypted sync via Nostr relays",
        body: "Devices sync incrementally over public relays with end-to-end encrypted payloads. Relay acknowledgements are reported honestly (published to all/some relays), never as proof another device has merged your changes.",
      },
      {
        kind: "new",
        title: "Device pairing and revocation",
        body: "Pair new devices by QR (data key only — the root seed never leaves its device), authorize with device certificates or chained enrollments, and revoke lost devices. Revocation also rotates encryption-key epochs so a revoked paired device cannot read data encrypted afterwards.",
      },
      {
        kind: "new",
        title: "Attachments, backup and legacy import",
        body: "Attachments sync as encrypted 32 KiB chunks with SHA-256 integrity, encrypted backup files export/import by merge, and a validated importer migrates legacy Supabase exports without overwriting existing records.",
      },
      {
        kind: "new",
        title: "Legal pages and footer",
        body: "Privacy Policy, Terms of Service, Security, Accessibility and Licenses pages, linked from a proper site footer, with Terms acceptance required at signup.",
      },
      {
        kind: "fixed",
        title: "Sign-up no longer probes for existing accounts",
        body: "The previous sign-up flow included a password-based enumeration check that leaked whether an email was registered. It was replaced with generic responses.",
      },
    ],
  },
  {
    version: "0.4.0",
    date: "November 26, 2026",
    title: "Dashboard and habit streaks",
    summary: "A weekly dashboard, habit streaks and a faster way to move through the task list.",
    changes: [
      {
        kind: "new",
        title: "Weekly dashboard",
        body: "Completion rate, priority mix and workload for the current week, with text summaries next to each chart.",
      },
      {
        kind: "new",
        title: "Habit streaks",
        body: "Each habit shows its current streak and a 30-day grid, so a missed day is easy to see.",
      },
      {
        kind: "improved",
        title: "Faster keyboard flow in the task list",
        body: "Move between tasks, open one and close it again without reaching for the mouse.",
      },
    ],
  },
  {
    version: "0.3.0",
    date: "November 12, 2026",
    title: "Board, calendar and habits",
    summary: "The same tasks in three views, plus habit tracking and a dark theme.",
    changes: [
      {
        kind: "new",
        title: "Board view",
        body: "Drag tasks between To Do, In Progress and Done, or use the buttons on each card.",
      },
      {
        kind: "new",
        title: "Calendar view",
        body: "A month grid of tasks by their start and end dates, with a day list for the selected date.",
      },
      {
        kind: "new",
        title: "Habits",
        body: "Daily habits with a check-in for each day, kept beside your tasks.",
      },
      {
        kind: "improved",
        title: "Dark theme",
        body: "A dark palette for the whole app, remembered on this device.",
      },
    ],
  },
  {
    version: "0.2.0",
    date: "October 29, 2026",
    title: "Buckets, labels and subtasks",
    summary: "Group tasks into buckets, tag them with labels, and break a task into dated steps.",
    changes: [
      {
        kind: "new",
        title: "Buckets and labels",
        body: "Buckets group work by area (Work, Home, Health). Labels cut across buckets for anything you want to find again.",
      },
      {
        kind: "new",
        title: "Subtasks with their own dates",
        body: "A step can start and end on its own day, and the parent task shows the full span.",
      },
      {
        kind: "fixed",
        title: "Date picker kept the wrong day",
        body: "A task could land one day off when the device timezone differed from the stored date. Dates now save and read in local time.",
      },
    ],
  },
  {
    version: "0.1.0",
    date: "October 14, 2026",
    title: "First public build",
    summary: "The first working version: a task list with priorities and due dates.",
    changes: [
      {
        kind: "new",
        title: "Tasks with priorities and due dates",
        body: "Add a task, set a priority, give it a due date, and mark it done from the list.",
      },
      {
        kind: "new",
        title: "Today view",
        body: "Everything due today in one list, with overdue tasks kept at the top.",
      },
      {
        kind: "new",
        title: "Email and password sign-in",
        body: "The first account flow. It used a small hosted backend, which was replaced later by the local-first vault.",
      },
    ],
  },
];
