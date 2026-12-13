import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { AasmaLogo } from "@/components/bits";
import { SiteFooter } from "@/components/site-footer";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="site-public flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="flex items-center justify-center gap-2.5">
          <AasmaLogo className="size-7 text-[#08101f]" />
          <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-foreground">
            Aasma<span className="text-primary">.</span>
          </span>
        </p>
        <h1 className="mt-8 text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="site-public flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="flex items-center justify-center gap-2.5">
          <AasmaLogo className="size-7 text-[#08101f]" />
          <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-foreground">
            Aasma<span className="text-primary">.</span>
          </span>
        </p>
        <h1 className="mt-8 text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Aasma — Plan what's next, real timelines" },
      {
        name: "description",
        content:
          "Aasma keeps big goals and their sub-tasks on one timeline, with buckets, a board, habits and a dashboard that shows where your week went.",
      },
      { property: "og:title", content: "Aasma — Plan what's next, real timelines" },
      {
        property: "og:description",
        content:
          "Aasma keeps big goals and their sub-tasks on one timeline, with buckets, a board, habits and a dashboard that shows where your week went.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#2563eb" },
      { name: "twitter:title", content: "Aasma — Plan what's next, real timelines" },
      {
        name: "twitter:description",
        content:
          "Aasma keeps big goals and their sub-tasks on one timeline, with buckets, a board, habits and a dashboard that shows where your week went.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg?v=4", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico?v=4", sizes: "any" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=4" },
      { rel: "manifest", href: "/site.webmanifest?v=4" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const APP_PATH_PREFIXES = [
  "/dashboard",
  "/tasks",
  "/board",
  "/calendar",
  "/habits",
  "/trash",
  "/settings",
  "/labels",
];

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAppRoute = APP_PATH_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  // Auth is a focused, full-screen surface with its own footer.
  const isAuthRoute = pathname === "/auth";

  return (
    <QueryClientProvider client={queryClient}>
      <div id="top" className="flex min-h-screen flex-col">
        <div className="flex-1">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </div>
        {!isAppRoute && !isAuthRoute && <SiteFooter tone="cool" />}
      </div>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
