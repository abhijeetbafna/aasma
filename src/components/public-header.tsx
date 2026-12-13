import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AasmaLogo } from "@/components/bits";

/**
 * Header for pages outside the app (legal, releases). Shows the mark with the
 * name wherever it fits; the bare mark is reserved for the tight 40px tile,
 * the favicon and the collapsed app sidebar.
 */
export function PublicHeader({ back = false }: { back?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e2e9f3] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-5 sm:px-8">
        <Link
          to="/"
          aria-label="Aasma home"
          className="group flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <AasmaLogo className="size-6 text-[#08101f] transition-transform duration-300 group-hover:-translate-y-0.5" />
          <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-foreground">
            Aasma<span className="text-primary">.</span>
          </span>
        </Link>

        <span aria-hidden className="mx-1 hidden h-4 w-px bg-border sm:block" />

        <nav aria-label="Secondary" className="hidden items-center gap-1 text-[13px] sm:flex">
          <Link
            to="/releases"
            className="rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Release notes
          </Link>
          <Link
            to="/security"
            className="rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Security
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {back ? (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Back to site</span>
              <span className="sm:hidden">Back</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              Sign in
            </Link>
          )}
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#2563eb] px-3 text-[12.5px] font-medium text-white shadow-[0_10px_24px_-14px_rgba(37,99,235,0.9)] transition-[background-color,transform] duration-200 hover:bg-[#1d4ed8] active:translate-y-px focus-visible:ring-2 focus-visible:ring-[#2563eb]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-none sm:pr-3 sm:pl-4 sm:text-[13px]"
          >
            <span className="hidden sm:inline">Get started</span>
            <span className="sm:hidden">Start</span>
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
