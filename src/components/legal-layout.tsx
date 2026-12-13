import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, ChevronUp, Clock3 } from "lucide-react";
import { AasmaLogo } from "@/components/bits";
import { PublicHeader } from "@/components/public-header";
import { cn } from "@/lib/utils";

type RelatedLink = {
  label: string;
  to: "/privacy" | "/terms" | "/security" | "/accessibility" | "/releases";
};

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Shared reading layout for policy pages. The contents rail is built from the
 * rendered headings, so the copy can change without touching a list of ids.
 */
export function LegalLayout({
  title,
  eyebrow = "Policy",
  updated,
  summary,
  children,
}: {
  title: string;
  eyebrow?: string;
  updated: string;
  summary?: string;
  children: ReactNode;
}) {
  const articleRef = useRef<HTMLDivElement>(null);
  const [toc, setToc] = useState<Array<{ id: string; text: string }>>([]);
  const [active, setActive] = useState("");
  const [progress, setProgress] = useState(0);
  const [minutes, setMinutes] = useState(1);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const headings = Array.from(article.querySelectorAll<HTMLHeadingElement>("h2"));
    const seen = new Map<string, number>();
    const items = headings.map((heading, index) => {
      const base = slug(heading.textContent ?? "") || `section-${index + 1}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count + 1}`;
      heading.id = id;
      return { id, text: heading.textContent ?? "" };
    });
    setToc(items);
    setActive(items[0]?.id ?? "");
    const words = article.textContent?.trim().split(/\s+/).length ?? 0;
    setMinutes(Math.max(1, Math.round(words / 220)));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const article = articleRef.current;
      if (!article) return;
      const headings = Array.from(article.querySelectorAll<HTMLHeadingElement>("h2"));
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 160) current = heading.id;
      }
      setActive(current);

      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [toc.length]);

  const related: RelatedLink[] = [
    { label: "Privacy Policy", to: "/privacy" },
    { label: "Terms of Service", to: "/terms" },
    { label: "Security", to: "/security" },
    { label: "Accessibility", to: "/accessibility" },
    { label: "Release notes", to: "/releases" },
  ].filter(
    (link) => !title.toLowerCase().startsWith(link.label.toLowerCase().split(" ")[0]),
  ) as RelatedLink[];

  return (
    <div className="site-public min-h-screen bg-background text-foreground">
      <div
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-primary transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
      <PublicHeader back />

      <header className="relative overflow-hidden bg-[#050d1a] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 82% 12%, rgba(8,145,178,0.45), transparent 55%), radial-gradient(circle at 8% 110%, rgba(63,78,145,0.65), transparent 60%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage: "linear-gradient(180deg, black, transparent 85%)",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-10 hidden -translate-y-1/2 text-white/[0.06] sm:block lg:right-20"
        >
          <AasmaLogo className="size-56" />
        </span>

        <div className="relative mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10.5px] font-semibold tracking-[0.16em] text-[#a9c3e3] uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-5 max-w-3xl text-balance font-display text-[2.2rem] leading-[1.05] font-bold tracking-[-0.035em] sm:text-[2.9rem]">
            {title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#a9c3e3]">
            <span>Last updated {updated}</span>
            <span aria-hidden className="hidden size-1 rounded-full bg-white/25 sm:block" />
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5" />
              {minutes} min read
            </span>
          </div>
          {summary && (
            <p className="mt-6 max-w-2xl text-[14.5px] leading-7 text-[#c7d7ec]">{summary}</p>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_248px] lg:gap-14">
          {toc.length > 1 && (
            <details className="group rounded-xl border border-border bg-card px-4 py-3 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12.5px] font-medium [&::-webkit-details-marker]:hidden">
                On this page
                <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <nav className="mt-2 border-t border-border pt-2">
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block rounded-md px-1 py-1.5 text-[12.5px] leading-5 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.text}
                  </a>
                ))}
              </nav>
            </details>
          )}
          <article
            ref={articleRef}
            className={cn(
              "min-w-0 rounded-2xl border border-border bg-card p-6 shadow-[0_1px_0_rgba(20,20,16,0.03),0_24px_50px_-44px_rgba(20,20,16,0.28)]",
              "sm:p-9",
              "[&_h2]:mt-10 [&_h2]:border-t [&_h2]:border-border/70 [&_h2]:pt-8 [&_h2]:font-display [&_h2]:text-[1.35rem] [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2:first-child]:mt-0 [&_h2:first-child]:border-0 [&_h2:first-child]:pt-0",
              "[&_p]:mt-3.5 [&_p]:text-[14.5px] [&_p]:leading-[1.75] [&_p]:text-muted-foreground",
              "[&_ul]:mt-4 [&_ul]:space-y-2.5 [&_ul]:pl-0 [&_ul]:list-none",
              "[&_li]:relative [&_li]:pl-5 [&_li]:text-[14.5px] [&_li]:leading-[1.7] [&_li]:text-muted-foreground",
              "[&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.7em] [&_li]:before:size-1.5 [&_li]:before:rounded-full [&_li]:before:bg-primary/45",
              "[&_strong]:font-semibold [&_strong]:text-foreground",
              "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:decoration-primary/30 [&_a]:underline-offset-2 hover:[&_a]:decoration-primary",
              "[&_em]:italic",
            )}
          >
            {children}
          </article>

          <aside className="hidden lg:block" aria-label="On this page">
            <div className="sticky top-24">
              <p className="px-1 text-[10.5px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                On this page
              </p>
              <nav className="mt-3 border-l border-border">
                {toc.map((item) => {
                  const isActive = item.id === active;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      className={cn(
                        "-ml-px block border-l-2 py-1.5 pl-3.5 text-[12.5px] leading-5 transition-colors duration-150",
                        isActive
                          ? "border-primary font-medium text-foreground"
                          : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                      )}
                    >
                      {item.text}
                    </a>
                  );
                })}
              </nav>
              <a
                href="#top"
                onClick={(event) => {
                  event.preventDefault();
                  window.scrollTo({
                    top: 0,
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                      ? "auto"
                      : "smooth",
                  });
                }}
                className="mt-5 inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ChevronUp className="size-3.5" />
                Back to top
              </a>
            </div>
          </aside>
        </div>

        <nav
          aria-label="Related pages"
          className="mt-10 rounded-2xl border border-border bg-card p-2 sm:mt-12"
        >
          <ul className="grid gap-1 sm:grid-cols-2">
            {related.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="group flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-[13.5px] font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:outline-none"
                >
                  {link.label}
                  <ArrowRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
}
