import { type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Download,
  HardDrive,
  LockKeyhole,
  Scale,
} from "lucide-react";
import { AasmaLogo } from "@/components/bits";

type FooterTo =
  | "/"
  | "/auth"
  | "/dashboard"
  | "/releases"
  | "/privacy"
  | "/terms"
  | "/security"
  | "/accessibility"
  | "/licenses";

type FooterLink =
  | {
      label: string;
      to: FooterTo;
      hash?: string;
      search?: { mode?: "signin" | "signup" };
    }
  | { label: string; href: string };

type InternalFooterLink = Extract<FooterLink, { to: FooterTo }>;

const EXPLORE_LINKS: ReadonlyArray<FooterLink> = [
  { label: "Product tour", to: "/", hash: "product" },
  { label: "How it works", to: "/", hash: "how-it-works" },
  { label: "Privacy", to: "/", hash: "privacy" },
  { label: "Open source", to: "/", hash: "ownership" },
];

const ACCOUNT_LINKS: ReadonlyArray<FooterLink> = [
  { label: "Create account", to: "/auth", search: { mode: "signup" } },
  { label: "Sign in", to: "/auth", search: { mode: "signin" } },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Release notes", to: "/releases" },
];

const PROJECT_LINKS: ReadonlyArray<FooterLink> = [
  { label: "Source code", href: "https://github.com/abhijeetbafna/aasma" },
  {
    label: "Security policy",
    href: "https://github.com/abhijeetbafna/aasma/blob/aasma/SECURITY.md",
  },
  {
    label: "Report a vulnerability",
    href: "https://github.com/abhijeetbafna/aasma/security/advisories/new",
  },
  { label: "Open-source licenses", to: "/licenses" },
];

const LEGAL_LINKS: ReadonlyArray<InternalFooterLink> = [
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
  { label: "Security", to: "/security" },
  { label: "Accessibility", to: "/accessibility" },
];

const LEDGER = [
  { icon: HardDrive, label: "Storage", value: "On this device" },
  { icon: LockKeyhole, label: "Sync", value: "Off by default" },
  { icon: Download, label: "Backups", value: "Encrypted export" },
  { icon: Scale, label: "License", value: "MIT" },
] as const;

type FooterTone = "default" | "paper" | "cool";

const linkClass =
  "group/link relative inline-flex max-w-full items-start gap-1.5 rounded-sm py-0.5 text-left text-[13px] leading-5 text-[var(--footer-muted)] transition-colors duration-200 hover:text-[var(--footer-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-bg)]";

function LinkLabel({ link }: { link: FooterLink }) {
  return (
    <>
      <span className="relative">
        {link.label}
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[var(--footer-accent)] transition-transform duration-300 ease-out group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100"
        />
      </span>
      {"href" in link && (
        <>
          <ArrowUpRight
            aria-hidden
            className="mt-0.5 size-3 shrink-0 text-[var(--footer-muted)] transition-[color,transform] duration-200 group-hover/link:-translate-y-px group-hover/link:translate-x-px group-hover/link:text-[var(--footer-accent)]"
          />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </>
  );
}

function FooterColumn({
  title,
  links,
  wideOnMobile = false,
}: {
  title: string;
  links: ReadonlyArray<FooterLink>;
  wideOnMobile?: boolean;
}) {
  return (
    <div className={wideOnMobile ? "col-span-2 min-w-0 sm:col-span-1" : "min-w-0"}>
      <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[var(--footer-muted)] uppercase">
        <span aria-hidden className="size-1 rounded-full bg-[var(--footer-spark)]" />
        {title}
      </h3>
      <ul
        className={
          wideOnMobile
            ? "mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:block sm:space-y-2.5"
            : "mt-4 space-y-2.5"
        }
      >
        {links.map((link) =>
          "to" in link ? (
            <li key={link.label}>
              <Link
                to={link.to}
                hash={link.hash}
                search={link.search}
                activeOptions={link.hash ? { includeHash: true } : undefined}
                activeProps={{ style: { color: "var(--footer-ink)" } }}
                className={linkClass}
              >
                <LinkLabel link={link} />
              </Link>
            </li>
          ) : (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noreferrer" className={linkClass}>
                <LinkLabel link={link} />
              </a>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

export function SiteFooter({ tone = "default" }: { tone?: FooterTone }) {
  const year = new Date().getFullYear();

  const onBackToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <footer
      data-tone={tone}
      aria-label="Site footer"
      className="site-footer relative overflow-hidden border-t border-[var(--footer-border)] bg-[var(--footer-bg)] text-[var(--footer-ink)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--footer-accent),var(--footer-spark),transparent)] opacity-50"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-44 right-[-8%] h-[30rem] w-[44rem]"
        style={{
          backgroundImage: "radial-gradient(closest-side, var(--footer-glow-a), transparent)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-52 left-[-14%] h-[28rem] w-[40rem]"
        style={{
          backgroundImage: "radial-gradient(closest-side, var(--footer-glow-b), transparent)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-12 right-[-1rem] hidden select-none font-display text-[14rem] font-semibold leading-none tracking-[-0.07em] text-[var(--footer-ink)] opacity-[0.028] lg:block"
      >
        Aasma.
      </span>

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6">
        <div className="grid gap-10 py-12 sm:gap-12 sm:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] lg:items-center lg:gap-16 lg:py-16">
          <div className="min-w-0">
            <Link
              to="/"
              aria-label="Aasma home"
              className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--footer-bg)]"
            >
              <span className="grid size-11 place-items-center rounded-[14px] bg-[var(--footer-accent)] text-[var(--footer-on-accent)] shadow-[0_12px_26px_-14px_rgba(15,23,42,0.55)] transition-transform duration-300 group-hover:-translate-y-0.5">
                <AasmaLogo className="size-5" />
              </span>
              <span className="font-display text-[23px] font-semibold tracking-[-0.03em] text-[var(--footer-ink)]">
                Aasma<span className="text-[var(--footer-spark)]">.</span>
              </span>
            </Link>

            <p className="mt-6 max-w-[30ch] font-display text-[21px] font-semibold leading-[1.25] tracking-[-0.025em] text-[var(--footer-ink)] sm:text-[23px]">
              A calm home for tasks, habits and timelines.
            </p>
            <p className="mt-2.5 max-w-[34ch] text-[13px] leading-6 text-[var(--footer-muted)]">
              On your device. Encrypted when it syncs. Never for sale.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="group inline-flex h-10 items-center gap-2 rounded-full bg-[var(--footer-accent)] px-4 text-[13px] font-medium text-[var(--footer-on-accent)] shadow-[0_14px_30px_-20px_rgba(15,23,42,0.65)] transition-[background-color,transform] duration-200 hover:bg-[var(--footer-accent-strong)] active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-bg)]"
              >
                Create your vault
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/auth"
                className="group inline-flex items-center gap-1 rounded-sm px-1 py-2 text-[13px] font-medium text-[var(--footer-muted)] transition-colors duration-200 hover:text-[var(--footer-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-bg)]"
              >
                Sign in
                <ArrowRight className="size-3.5 text-[var(--footer-accent)] transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-6 inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-[var(--footer-border)] bg-[var(--footer-chip)] px-3 py-1.5 text-[11.5px] font-medium text-[var(--footer-muted)] shadow-[0_1px_0_rgba(255,255,255,0.45)_inset]">
              <span className="relative flex size-2" aria-hidden>
                <span className="status-breathe absolute inline-flex size-2 rounded-full bg-[#10b981]" />
                <span className="relative inline-flex size-2 rounded-full bg-[#10b981]" />
              </span>
              <span className="text-[var(--footer-ink)]">Vault on this device</span>
              <span aria-hidden className="h-3 w-px bg-[var(--footer-border)]" />
              <span>Sync off by default</span>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-9"
          >
            <FooterColumn title="Explore" links={EXPLORE_LINKS} />
            <FooterColumn title="Get started" links={ACCOUNT_LINKS} />
            <FooterColumn title="Project" links={PROJECT_LINKS} wideOnMobile />
          </nav>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--footer-border)] py-4 sm:grid-cols-4 sm:gap-x-0 sm:py-6">
          {LEDGER.map((item, index) => (
            <div
              key={item.label}
              className={
                index === 0
                  ? "min-w-0"
                  : "min-w-0 sm:border-l sm:border-[var(--footer-border)] sm:pl-6"
              }
            >
              <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.15em] text-[var(--footer-muted)] uppercase">
                <item.icon aria-hidden className="size-3 text-[var(--footer-accent)]" />
                {item.label}
              </dt>
              <dd className="mt-1.5 text-[13px] leading-5 font-medium text-[var(--footer-ink)]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-3 border-t border-[var(--footer-border)] py-5 text-[12px] leading-5 text-[var(--footer-muted)] sm:gap-4 sm:py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p>© {year} Aasma contributors</p>
            <span
              aria-hidden
              className="hidden size-1 rounded-full bg-[var(--footer-border)] sm:block"
            />
            <p>No tracking. No ads. No sale of personal information.</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {LEGAL_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="rounded-sm transition-colors duration-200 hover:text-[var(--footer-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-bg)]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <a
              href="#top"
              onClick={onBackToTop}
              aria-label="Back to top"
              className="group inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full border border-[var(--footer-border)] bg-[var(--footer-chip)] p-0 font-medium text-[var(--footer-muted)] transition-colors duration-200 hover:border-[var(--footer-accent)]/35 hover:text-[var(--footer-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--footer-bg)] sm:h-auto sm:w-auto sm:px-3 sm:py-1.5"
            >
              <span className="hidden sm:inline">Back to top</span>
              <ArrowUp className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function MiniFooter() {
  return (
    <footer
      className="mx-auto w-full max-w-6xl px-4 pt-2 pb-6 text-xs text-muted-foreground"
      aria-label="Site footer"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-4">
        <span>© {new Date().getFullYear()} Aasma</span>
        <Link to="/privacy" className="transition-colors hover:text-foreground hover:underline">
          Privacy
        </Link>
        <Link to="/terms" className="transition-colors hover:text-foreground hover:underline">
          Terms
        </Link>
        <Link to="/security" className="transition-colors hover:text-foreground hover:underline">
          Security
        </Link>
        <Link
          to="/accessibility"
          className="transition-colors hover:text-foreground hover:underline"
        >
          Accessibility
        </Link>
        <Link to="/releases" className="transition-colors hover:text-foreground hover:underline">
          Releases
        </Link>
        <span className="ml-auto">
          Your data is stored locally on this device and synced encrypted.
        </span>
      </div>
    </footer>
  );
}
