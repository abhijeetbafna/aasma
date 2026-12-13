import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AasmaLogo } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  createIdentity,
  currentUser,
  hasCatchphrase,
  hasVault,
  IdentityError,
  lock,
  restoreFromDataKey,
  restoreFromPhrase,
  restoreFromSeedBytes,
  setCatchphrase,
  unlock,
  unlockWithCatchphrase,
  type LocalUser,
} from "@/lib/identity/identity";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  Moon,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sun,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { prefetchDocEngine } from "@/lib/sync/doc";
import { ensureSeeded, replaceDoc, unloadDoc } from "@/lib/sync/store";
import { initSync, syncNow } from "@/lib/sync/sync";
import {
  assertInviteUsable,
  createDeviceKeypair,
  parsePairingInvite,
  unwrapSeedWithPrivkey,
  type WrappedSeed,
} from "@/lib/sync/pairing";
import { PairingChannel } from "@/lib/sync/webrtc";
import { DEFAULT_RELAYS, fetchSyncEventsByTag, publishSyncEvent } from "@/lib/sync/nostr";
import { decodeDoc } from "@/lib/sync/doc";
import { finalizeEvent, nip44 } from "nostr-tools";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { mode?: "signin" | "signup" } =>
    search.mode === "signup"
      ? { mode: "signup" }
      : search.mode === "signin"
        ? { mode: "signin" }
        : {},
  head: () => ({
    meta: [
      { title: "Sign in · Aasma" },
      {
        name: "description",
        content:
          "Sign in or create your local Aasma vault. Your tasks, habits and timeline stay in this browser.",
      },
      { property: "og:title", content: "Sign in · Aasma" },
      {
        property: "og:description",
        content:
          "Sign in or create your local Aasma vault. Your tasks, habits and timeline stay in this browser.",
      },
    ],
    scripts: [
      {
        children:
          'try{var t=localStorage.getItem("nextonlist.theme")||localStorage.getItem("tasknest.theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}',
      },
    ],
  }),
  component: AuthPage,
});

type AuthMode = "signin" | "signup" | "phrase" | "restore" | "pair" | "catchphrase";

// Theme is read after mount so the server and first client render agree.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function AuthPage() {
  const navigate = useNavigate();
  const { mode: entryMode } = Route.useSearch();
  const [mode, setMode] = useState<AuthMode>(entryMode === "signup" ? "signup" : "signin");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signupCatchphrase, setSignupCatchphrase] = useState("");
  const [hasCatch, setHasCatch] = useState(false);
  const [name, setName] = useState("");
  const [phrase, setPhrase] = useState("");
  const [savedPhrase, setSavedPhrase] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  // Pairing (new-device enrollment) state
  const [inviteText, setInviteText] = useState("");
  const [pairStatus, setPairStatus] = useState("");
  const [pairStep, setPairStep] = useState<"invite" | "waiting" | "password">("invite");
  const [pairPassword, setPairPassword] = useState("");
  const [pairConfirm, setPairConfirm] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [scanning, setScanning] = useState(false);
  const pairChannelRef = useRef<PairingChannel | null>(null);
  const pairPrivRef = useRef<Uint8Array | null>(null);
  const pairSeedRef = useRef<Uint8Array | null>(null);
  const pairDataKeyRef = useRef<Uint8Array | null>(null);
  const pairEpochRef = useRef(0);
  const pairAccountPubRef = useRef<string>("");
  const pairSnapshotRef = useRef<Uint8Array | null>(null);
  const pairNonceRef = useRef<string>("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  const themeApplied = useRef(false);

  useIsomorphicLayoutEffect(() => {
    if (!themeApplied.current) {
      themeApplied.current = true;
      const stored =
        (localStorage.getItem("nextonlist.theme") as "light" | "dark") ||
        (localStorage.getItem("tasknest.theme") as "light" | "dark") ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      setTheme(stored);
      document.documentElement.classList.toggle("dark", stored === "dark");
      return;
    }
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // Keep overscroll and the document canvas on the same cool surface.
  useEffect(() => {
    const previous = document.body.style.backgroundColor;
    document.body.style.backgroundColor = theme === "dark" ? "#070f1e" : "#f6f9fe";
    return () => {
      document.body.style.backgroundColor = previous;
    };
  }, [theme]);

  // Keep the visible mode in step with footer links such as ?mode=signin.
  useEffect(() => {
    if (entryMode === "signup") setMode("signup");
    else if (entryMode === "signin") setMode("signin");
  }, [entryMode]);

  useEffect(() => {
    if (currentUser()) navigate({ to: "/dashboard", replace: true });
  }, [navigate]);

  useEffect(() => {
    void hasCatchphrase()
      .then(setHasCatch)
      .catch(() => {});
  }, []);

  // Warm the Automerge engine while the user is still typing their password,
  // so post-unlock navigation doesn't pay the full WASM init inline.
  useEffect(() => {
    const id = setTimeout(() => {
      void prefetchDocEngine().catch(() => {});
    }, 1500);
    return () => clearTimeout(id);
  }, []);

  async function enterApp(user: LocalUser) {
    initSync();
    // Navigate immediately — dashboard hooks load the doc themselves.
    // Seeding + first sync run in the background instead of blocking the
    // transition on engine init and relay round-trips.
    navigate({ to: "/dashboard", replace: true });
    void (async () => {
      try {
        await ensureSeeded(user.id, user.email, name || undefined);
        await syncNow();
        // Optional cloud auto-backup (no-op unless enabled + connected).
        const cloud = await import("@/lib/cloud/engine").catch(() => null);
        cloud?.initCloudAutoBackup();
      } catch {
        // Dashboard surfaces doc-load errors itself; sync retries on change.
      }
    })();
  }

  /* ---------------- device pairing (new device) ---------------- */

  function hexToBytes(hexStr: string): Uint8Array {
    const out = new Uint8Array(hexStr.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hexStr.slice(i * 2, i * 2 + 2), 16);
    return out;
  }

  function maybeReadyForPassword() {
    if ((pairSeedRef.current || pairDataKeyRef.current) && pairSnapshotRef.current)
      setPairStep("password");
  }

  async function startPairing(codeText: string) {
    try {
      const invite = parsePairingInvite(codeText);
      await assertInviteUsable(invite);
      pairNonceRef.current = invite.nonceHex;
      const device = createDeviceKeypair();
      const devicePriv = hexToBytes(device.privHex);
      pairPrivRef.current = devicePriv;
      const channel = new PairingChannel();
      pairChannelRef.current = channel;
      channel.onOpen = () =>
        setPairStatus("Connected securely — waiting for approval on your other device…");
      channel.onClose = (r) =>
        setPairStatus(
          `Connection closed (${r}). You can retry or restore with your recovery phrase.`,
        );
      channel.onJson = async (body) => {
        try {
          const msg = JSON.parse(body) as {
            type?: string;
            wrapped?: WrappedSeed;
            wrappedDataKey?: WrappedSeed;
            accountPubHex?: string;
            epoch?: number;
          };
          if (msg.type === "enroll" && msg.wrappedDataKey && msg.accountPubHex) {
            // New handoff: current-epoch data key only — never the root seed.
            pairDataKeyRef.current = await unwrapSeedWithPrivkey(msg.wrappedDataKey, devicePriv);
            pairEpochRef.current = typeof msg.epoch === "number" && msg.epoch >= 0 ? msg.epoch : 0;
            pairAccountPubRef.current = msg.accountPubHex;
            maybeReadyForPassword();
          } else if (msg.type === "seed-wrap" && msg.wrapped) {
            // Legacy handoff from older builds (root seed) — still accepted.
            pairSeedRef.current = await unwrapSeedWithPrivkey(msg.wrapped, devicePriv);
            maybeReadyForPassword();
          }
        } catch {
          setPairStatus("Received invalid pairing data — ignoring.");
        }
      };
      channel.onBytes = (bytes) => {
        pairSnapshotRef.current = bytes;
        maybeReadyForPassword();
      };
      const offerCode = await channel.createOffer({
        v: 1,
        nonceHex: invite.nonceHex,
        devicePubHex: device.pubHex,
        accountPubHex: invite.pubkeyHex,
      });
      const offerEvent = finalizeEvent(
        {
          kind: 30078,
          content: nip44.encrypt(
            JSON.stringify({
              nonceHex: invite.nonceHex,
              devicePubHex: device.pubHex,
              deviceId: device.deviceId,
              offerCode,
            }),
            nip44.getConversationKey(devicePriv, invite.enrollerPubHex ?? invite.pubkeyHex),
          ),
          tags: [
            ["d", "pairing-offer"],
            ["nonce", invite.nonceHex],
          ],
          created_at: Math.floor(Date.now() / 1000),
        },
        devicePriv,
      );
      await publishSyncEvent(offerEvent, DEFAULT_RELAYS);
      setPairStep("waiting");
      setPairStatus(
        "Offer sent. Approve on your existing device (Settings → Add device), then this device connects automatically. Relay delivery can take a few seconds.",
      );
      // Poll for the answer (encrypted to this device key).
      const poll = async () => {
        if (!pairPrivRef.current) return;
        const { events } = await fetchSyncEventsByTag("d", "pairing-answer", DEFAULT_RELAYS);
        for (const ev of events) {
          if (ev.tags.find(([k]) => k === "nonce")?.[1] !== invite.nonceHex) continue;
          try {
            const answer = nip44.decrypt(
              ev.content,
              nip44.getConversationKey(devicePriv, ev.pubkey),
            );
            await channel.acceptAnswer(answer);
            setPairStatus("Answer received — connecting…");
            return;
          } catch {
            // Not ours / corrupt — keep polling.
          }
        }
      };
      await poll();
      const timer = setInterval(() => void poll(), 5000);
      setTimeout(() => clearInterval(timer), 3 * 60 * 1000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Pairing failed to start");
    }
  }

  async function scanQr() {
    const Detector = (window as unknown as { BarcodeDetector?: unknown }).BarcodeDetector as
      | (new (opts?: unknown) => {
          detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
        })
      | undefined;
    if (!Detector)
      return toast.error(
        "QR scanning isn't supported in this browser — paste the invite code instead.",
      );
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();
      setScanning(true);
      const detector = new Detector({ formats: ["qr_code"] });
      const tick = async () => {
        if (!videoRef.current) return;
        try {
          const codes = await detector.detect(video);
          if (codes[0]?.rawValue) {
            stream.getTracks().forEach((t) => t.stop());
            setScanning(false);
            setInviteText(codes[0].rawValue);
            void startPairing(codes[0].rawValue);
            return;
          }
        } catch {
          /* keep scanning */
        }
        setTimeout(tick, 300);
      };
      void tick();
    } catch {
      toast.error("Camera unavailable — paste the invite code instead.");
    }
  }

  async function finishPairing() {
    const seed = pairSeedRef.current;
    const dataKey = pairDataKeyRef.current;
    if (!seed && !dataKey) return;
    if (pairPassword.length < 12) return toast.error("Password must be at least 12 characters");
    if (pairPassword !== pairConfirm) return toast.error("Passwords don't match");
    try {
      const user = dataKey
        ? await restoreFromDataKey({
            dataKey,
            accountPubHex: pairAccountPubRef.current,
            email,
            password: pairPassword,
            epoch: pairEpochRef.current,
          })
        : await restoreFromSeedBytes({ seed: seed!, email, password: pairPassword });
      if (pairSnapshotRef.current) {
        await replaceDoc(await decodeDoc(pairSnapshotRef.current));
      }
      pairChannelRef.current?.close();
      toast.success("Device paired — welcome to your account");
      await enterApp(user);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not finish pairing");
    }
  }

  function validEmail(v: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim().toLowerCase());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!validEmail(cleanEmail)) return toast.error("Please enter a valid email address");

    if (mode === "signin" && !password) return toast.error("Please enter your password");
    if (mode === "catchphrase") {
      if (!password) return toast.error("Please enter your catchphrase");
      if (password.length < 8) return toast.error("Catchphrase must be at least 8 characters");
    }
    if (mode === "signup" && signupCatchphrase && signupCatchphrase.length < 8) {
      return toast.error("Catchphrase must be at least 8 characters (or leave it blank)");
    }

    if (mode === "signup" || mode === "restore") {
      if (!password || password.length < 12) {
        return toast.error("Password must be at least 12 characters long");
      }
      if (password !== confirmPassword) return toast.error("Passwords don't match");
      if (mode === "signup" && !agreeTerms) {
        return toast.error("Please agree to the Terms of Service and Privacy Policy");
      }
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        if (await hasVault()) {
          return toast.error(
            "This device already has a local account. Sign in instead, or restore a different account below.",
          );
        }
        const created = await createIdentity({ email: cleanEmail, password });
        if (signupCatchphrase) {
          await setCatchphrase(signupCatchphrase, password);
          setHasCatch(true);
        }
        setPhrase(created.mnemonic);
        setMode("phrase");
        return;
      }
      if (mode === "restore") {
        if (!phrase.trim()) return toast.error("Paste your 24-word recovery phrase");
        const user = await restoreFromPhrase({ phrase, email: cleanEmail, password });
        toast.success("Account restored on this device");
        await enterApp(user);
        return;
      }
      // signin: unlock the local vault. Email+password alone can only unlock a
      // device that already holds the account — a new device needs the phrase.
      try {
        const user =
          mode === "catchphrase"
            ? await unlockWithCatchphrase({ email: cleanEmail, catchphrase: password })
            : await unlock({ email: cleanEmail, password });
        toast.success("Unlocked — welcome back");
        await enterApp(user);
      } catch (err) {
        if (err instanceof IdentityError && err.code === "NO_VAULT" && mode !== "catchphrase") {
          unloadDoc();
          lock();
          toast.error(
            "No account on this device yet. Create one, or choose “Restore account” and enter your recovery phrase.",
          );
          setMode("restore");
          return;
        }
        throw err;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const heading =
    mode === "signin" || mode === "catchphrase"
      ? "Welcome back"
      : mode === "signup"
        ? "Create your vault"
        : mode === "phrase"
          ? "Save your recovery phrase"
          : mode === "pair"
            ? "Pair this device"
            : "Restore your account";

  const subheading =
    mode === "catchphrase"
      ? "Unlock this device with your catchphrase. Your 24 words still restore you anywhere."
      : mode === "signin"
        ? "Unlock the account stored in this browser."
        : mode === "signup"
          ? "Your tasks, habits and timeline stay on this device. No account server."
          : mode === "phrase"
            ? "These 24 words are the only way back in on a new device."
            : mode === "pair"
              ? "Approve this device from one you already use."
              : "Enter your recovery phrase to move your account to this device.";

  const eyebrow =
    mode === "signup"
      ? "New account"
      : mode === "phrase"
        ? "One last step"
        : mode === "restore"
          ? "Account recovery"
          : mode === "pair"
            ? "New device"
            : mode === "catchphrase"
              ? "Quick unlock"
              : "Local account";

  const fieldLabel = "text-[13px] font-medium text-foreground";
  const hintClass = "text-[12px] leading-5 text-muted-foreground";
  const sectionLabel =
    "text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground";
  const inputClass =
    "h-11 rounded-xl border-input bg-background px-3.5 text-[14px] shadow-none placeholder:text-muted-foreground/55 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";
  const textareaClass =
    "rounded-xl border-input bg-background px-3.5 py-3 text-[14px] shadow-none placeholder:text-muted-foreground/55 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";

  const emailInvalid = emailTouched && email.trim() !== "" && !validEmail(email);
  const passwordMismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const passwordMatch = confirmPassword.length > 0 && password === confirmPassword;

  const emailHint =
    mode === "signup"
      ? "A label for this device. It isn't sent anywhere."
      : mode === "restore"
        ? "A label for this device after the restore."
        : "The email you signed up with on this device.";

  const otherWays: Array<{
    title: string;
    body: string;
    icon: LucideIcon;
    onClick: () => void;
  }> = [
    {
      title: "Restore with 24 words",
      body: "Move an existing account to this device.",
      icon: RotateCcw,
      onClick: () => setMode("restore"),
    },
    {
      title: "Pair this device",
      body: "Approve from a device you already use.",
      icon: ScanLine,
      onClick: () => setMode("pair"),
    },
    ...(hasCatch
      ? [
          {
            title: "Use catchphrase",
            body: "Unlock this device without your password.",
            icon: KeyRound,
            onClick: () => {
              setPassword("");
              setMode("catchphrase");
            },
          },
        ]
      : []),
  ];

  return (
    <div className="auth-cool relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* Quiet cool-paper field: a dot grid and two soft light sources. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(var(--auth-dot) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "radial-gradient(ellipse at 50% 0%, black, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 0%, black, transparent 72%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10rem] size-[38rem] rounded-full opacity-70 blur-3xl"
        style={{
          backgroundImage: "radial-gradient(circle, var(--auth-glow-blue), transparent 65%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-14rem] left-[-12rem] size-[34rem] rounded-full opacity-70 blur-3xl"
        style={{
          backgroundImage: "radial-gradient(circle, var(--auth-glow-cyan), transparent 65%)",
        }}
      />

      <div className="relative flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="/" className="flex items-center gap-2.5" aria-label="Aasma home">
            <span className="grid size-9 place-items-center rounded-[11px] bg-primary text-primary-foreground shadow-sm">
              <AasmaLogo className="size-[18px]" />
            </span>
            <span className="font-display text-[20px] font-semibold tracking-[-0.03em]">
              Aasma<span className="text-[#0891b2]">.</span>
            </span>
          </a>
          <div className="flex items-center gap-1.5">
            <a
              href="/"
              className="hidden items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" />
              Back to site
            </a>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                const next = theme === "dark" ? "light" : "dark";
                setTheme(next);
                localStorage.setItem("nextonlist.theme", next);
              }}
              aria-label="Toggle theme"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="cursor-pointer text-muted-foreground"
            >
              {theme === "dark" ? (
                <Sun className="size-[18px]" />
              ) : (
                <Moon className="size-[18px]" />
              )}
            </Button>
          </div>
        </header>

        <main className="relative flex-1">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pt-2 pb-16 sm:px-8 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-16 lg:pt-10">
            <div className="mx-auto w-full max-w-[27rem] lg:mx-0">
              <div className="rounded-[26px] border border-border bg-card p-5 shadow-[0_28px_70px_-46px_rgba(15,23,42,0.45)] sm:p-7 dark:shadow-[0_28px_70px_-40px_rgba(0,0,0,0.8)]">
                {(mode === "signin" || mode === "signup") && (
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted/70 p-1">
                    {(
                      [
                        ["signin", "Sign in"],
                        ["signup", "Create account"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMode(id)}
                        aria-pressed={mode === id}
                        className={cn(
                          "cursor-pointer rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1 focus-visible:ring-offset-card focus-visible:outline-none",
                          mode === id
                            ? "bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.1)]"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                {mode !== "signin" && mode !== "signup" && mode !== "phrase" && (
                  <button
                    type="button"
                    onClick={() => {
                      pairChannelRef.current?.close();
                      setMode("signin");
                    }}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
                  >
                    <ArrowLeft className="size-3.5" /> All sign-in options
                  </button>
                )}

                <div className="mt-6">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                    {eyebrow}
                  </p>
                  <h1 className="mt-2.5 text-balance font-display text-[2rem] leading-[1.05] font-bold tracking-[-0.03em] sm:text-[2.35rem]">
                    {heading}
                  </h1>
                  <p className="mt-3 text-[13.5px] leading-6 text-muted-foreground">{subheading}</p>
                </div>

                {mode === "pair" ? (
                  <div className="mt-6 grid gap-4">
                    {pairStep === "invite" && (
                      <>
                        <div className="rounded-xl border border-border bg-background p-4">
                          <div className="flex items-start gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                              <ScanLine className="size-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium">
                                Scan the invite from your other device
                              </p>
                              <p className={cn("mt-0.5", hintClass)}>
                                Open Settings → Add device there, then point your camera here.
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            className="mt-3 h-10 w-full cursor-pointer rounded-xl"
                            onClick={scanQr}
                          >
                            <ScanLine className="size-4" /> Scan QR code
                          </Button>
                        </div>
                        {scanning && (
                          <video
                            ref={videoRef}
                            className="w-full rounded-xl border border-border bg-black"
                            playsInline
                            muted
                            aria-label="Camera preview for scanning the pairing QR code"
                          />
                        )}
                        <div className="grid gap-2">
                          <Label className={fieldLabel} htmlFor="invite-code">
                            Or paste the invite code
                          </Label>
                          <Textarea
                            id="invite-code"
                            value={inviteText}
                            onChange={(e) => setInviteText(e.target.value)}
                            className={cn(
                              textareaClass,
                              "min-h-24 font-mono text-[12px] break-all",
                            )}
                            placeholder="Paste the code from your other device"
                          />
                        </div>
                        <Button
                          type="button"
                          className="h-11 w-full cursor-pointer gap-2 rounded-xl text-[14px] font-semibold"
                          disabled={!inviteText.trim()}
                          onClick={() => void startPairing(inviteText)}
                        >
                          Continue pairing
                          <ArrowRight className="size-4" />
                        </Button>
                      </>
                    )}

                    {pairStep === "waiting" && (
                      <>
                        <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3.5">
                          <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-primary" />
                          <p className="text-[13px] leading-6 text-muted-foreground">
                            {pairStatus || "Waiting for your other device…"}
                          </p>
                        </div>
                        <div className="grid gap-2">
                          <Label className={fieldLabel} htmlFor="answer-code">
                            If the relay stalls, paste the answer code from your other device
                          </Label>
                          <Textarea
                            id="answer-code"
                            value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                            className={cn(
                              textareaClass,
                              "min-h-16 font-mono text-[12px] break-all",
                            )}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            className="w-fit cursor-pointer rounded-xl"
                            onClick={async () => {
                              try {
                                await pairChannelRef.current?.acceptAnswer(answerText.trim());
                                setPairStatus("Answer accepted — connecting…");
                              } catch (err) {
                                toast.error(
                                  err instanceof Error ? err.message : "Invalid answer code",
                                );
                              }
                            }}
                          >
                            Use answer code
                          </Button>
                        </div>
                      </>
                    )}

                    {pairStep === "password" && (
                      <>
                        <p className="text-[13px] leading-6 text-muted-foreground">
                          Your other device approved this one and sent your account securely. Choose
                          a password and email label for this device.
                        </p>
                        <div className="grid gap-2">
                          <Label className={fieldLabel} htmlFor="pair-email">
                            Email
                          </Label>
                          <Input
                            id="pair-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            autoComplete="email"
                            className={inputClass}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label className={fieldLabel} htmlFor="pair-pass">
                            Password for this device
                          </Label>
                          <Input
                            id="pair-pass"
                            type="password"
                            value={pairPassword}
                            onChange={(e) => setPairPassword(e.target.value)}
                            autoComplete="new-password"
                            className={inputClass}
                            placeholder="At least 12 characters"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label className={fieldLabel} htmlFor="pair-confirm">
                            Confirm password
                          </Label>
                          <Input
                            id="pair-confirm"
                            type="password"
                            value={pairConfirm}
                            onChange={(e) => setPairConfirm(e.target.value)}
                            autoComplete="new-password"
                            className={inputClass}
                            placeholder="••••••••"
                          />
                        </div>
                        <Button
                          type="button"
                          className="h-11 w-full cursor-pointer gap-2 rounded-xl text-[14px] font-semibold"
                          onClick={() => void finishPairing()}
                        >
                          Finish pairing
                          <ArrowRight className="size-4" />
                        </Button>
                      </>
                    )}

                    <p className="text-[12px] leading-5 text-muted-foreground">
                      No QR? Restore with your recovery phrase instead. The phrase is never sent
                      during pairing — only an encrypted copy of your account key for this device is
                      transferred after you approve on the existing device.
                    </p>
                  </div>
                ) : mode === "phrase" ? (
                  <div className="mt-6 grid gap-5">
                    <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <p className="text-[13px] leading-6 text-amber-950/90 dark:text-amber-100">
                        Write these 24 words down somewhere safe and offline. Anyone with them can
                        restore your account. Aasma has no copy and can't recover it for you.
                      </p>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-border bg-background">
                      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
                        <span className={sectionLabel}>Recovery phrase</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-8 gap-1.5 px-2 text-[12px]"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(phrase);
                              toast.success("Recovery phrase copied");
                            } catch {
                              toast.error("Copy failed — select the words and copy them manually");
                            }
                          }}
                        >
                          <Copy className="size-3.5" />
                          Copy
                        </Button>
                      </div>
                      <ol className="grid select-all grid-cols-2 gap-x-5 gap-y-1.5 p-4 font-mono text-[13px] sm:grid-cols-3">
                        {phrase.split(/\s+/).map((word, i) => (
                          <li key={`${word}-${i}`} className="flex items-baseline gap-2">
                            <span className="w-4 text-right text-[10px] tabular-nums text-muted-foreground">
                              {i + 1}
                            </span>
                            <span>{word}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <label
                      htmlFor="saved-phrase"
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-3.5 text-[13px] leading-5 text-muted-foreground transition-colors duration-150 hover:bg-muted/50"
                    >
                      <Checkbox
                        id="saved-phrase"
                        className="mt-0.5 h-[18px] w-[18px] rounded-[5px]"
                        checked={savedPhrase}
                        onCheckedChange={(v) => setSavedPhrase(v === true)}
                      />
                      I've saved my recovery phrase somewhere safe.
                    </label>

                    <Button
                      type="button"
                      disabled={!savedPhrase || busy}
                      className="group h-11 w-full gap-2 rounded-xl text-[14px] font-semibold"
                      onClick={async () => {
                        setBusy(true);
                        try {
                          const user = currentUser();
                          if (user) await enterApp(user);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Continue to Aasma
                      <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </Button>

                    <p className="text-[12px] leading-5 text-muted-foreground">
                      Forgot your password later? Restore with this phrase on any device and set a
                      new password. Without the phrase and without an unlocked device, the account
                      can't be recovered.
                    </p>
                  </div>
                ) : (
                  <form className="mt-6 grid gap-5" onSubmit={submit}>
                    {mode === "signup" && (
                      <div className="grid gap-2">
                        <Label className={fieldLabel} htmlFor="name">
                          Name <span className="font-normal text-muted-foreground">(optional)</span>
                        </Label>
                        <Input
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex"
                          autoComplete="name"
                          className={inputClass}
                        />
                      </div>
                    )}

                    <div className="grid gap-2">
                      <Label className={fieldLabel} htmlFor="email">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setEmailTouched(true)}
                        aria-invalid={emailInvalid}
                        aria-describedby={emailInvalid ? "email-error" : "email-hint"}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className={cn(
                          inputClass,
                          emailInvalid && "border-destructive focus-visible:border-destructive",
                        )}
                      />
                      {emailInvalid ? (
                        <p id="email-error" className="text-[12px] leading-5 text-destructive">
                          Add a complete email, like you@example.com.
                        </p>
                      ) : (
                        <p id="email-hint" className={hintClass}>
                          {emailHint}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <span className={sectionLabel}>Security</span>
                      <span className="h-px flex-1 bg-border" />
                    </div>

                    {mode === "restore" && (
                      <div className="grid gap-2">
                        <Label className={fieldLabel} htmlFor="phrase">
                          Recovery phrase
                        </Label>
                        <Textarea
                          id="phrase"
                          required
                          value={phrase}
                          onChange={(e) => setPhrase(e.target.value)}
                          placeholder="word1 word2 … word24"
                          className={cn(textareaClass, "min-h-24 font-mono text-[13px]")}
                          autoComplete="off"
                          spellCheck={false}
                        />
                        <p className={hintClass}>All 24 words, separated by spaces.</p>
                      </div>
                    )}

                    <div className="grid gap-2">
                      <div className="flex items-center justify-between gap-3">
                        <Label className={fieldLabel} htmlFor="password">
                          {mode === "restore"
                            ? "New password"
                            : mode === "catchphrase"
                              ? "Catchphrase"
                              : "Password"}
                        </Label>
                        {mode === "signin" && (
                          <button
                            type="button"
                            className="cursor-pointer rounded text-[12px] font-medium text-primary transition-colors duration-150 hover:text-primary/80 hover:underline focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
                            onClick={() => setMode("restore")}
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Input
                          id="password"
                          className={cn(inputClass, "pr-11")}
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={mode === "catchphrase" ? 8 : mode === "signin" ? 1 : 12}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          autoComplete={
                            mode === "catchphrase"
                              ? "off"
                              : mode === "signin"
                                ? "current-password"
                                : "new-password"
                          }
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          aria-pressed={showPassword}
                          className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:outline-none"
                        >
                          {showPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      </div>
                      {mode === "catchphrase" && (
                        <p className={hintClass}>
                          At least 8 characters. This unlocks this device only; a new device still
                          needs your 24-word recovery phrase.
                        </p>
                      )}
                      {mode === "signup" && (
                        <p
                          className={cn(
                            "flex items-center gap-1.5 text-[12px] transition-colors duration-150",
                            password.length >= 12 ? "text-success" : "text-muted-foreground",
                          )}
                        >
                          <Check className="size-3.5" />
                          Use at least 12 characters.
                        </p>
                      )}
                      {mode === "restore" && (
                        <p className={hintClass}>Use at least 12 characters.</p>
                      )}
                    </div>

                    {(mode === "signup" || mode === "restore") && (
                      <div className="grid gap-2">
                        <Label className={fieldLabel} htmlFor="confirm">
                          Confirm password
                        </Label>
                        <Input
                          id="confirm"
                          type="password"
                          required
                          minLength={12}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          autoComplete="new-password"
                          aria-invalid={passwordMismatch}
                          aria-describedby={
                            passwordMismatch
                              ? "confirm-error"
                              : passwordMatch
                                ? "confirm-ok"
                                : undefined
                          }
                          className={cn(
                            inputClass,
                            passwordMismatch &&
                              "border-destructive focus-visible:border-destructive",
                          )}
                        />
                        {passwordMismatch && (
                          <p id="confirm-error" className="text-[12px] text-destructive">
                            Passwords don't match yet.
                          </p>
                        )}
                        {passwordMatch && (
                          <p
                            id="confirm-ok"
                            className="flex items-center gap-1.5 text-[12px] text-success"
                          >
                            <Check className="size-3.5" /> Passwords match.
                          </p>
                        )}
                      </div>
                    )}

                    {mode === "signup" && (
                      <details className="group rounded-xl border border-border bg-background">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                          <span className="flex items-center gap-2">
                            <KeyRound className="size-4 text-primary" />
                            Quick-unlock catchphrase
                            <span className="font-normal text-muted-foreground">optional</span>
                          </span>
                          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180" />
                        </summary>
                        <div className="grid gap-2 border-t border-border px-3.5 py-3">
                          <Label className={fieldLabel} htmlFor="signup-catchphrase">
                            Catchphrase
                          </Label>
                          <Input
                            id="signup-catchphrase"
                            type="password"
                            minLength={8}
                            value={signupCatchphrase}
                            onChange={(e) => setSignupCatchphrase(e.target.value)}
                            placeholder="8+ characters"
                            autoComplete="off"
                            className={inputClass}
                          />
                          <p className={hintClass}>
                            Unlocks this device only. Your 24 words are still the way to restore on
                            a new device.
                          </p>
                        </div>
                      </details>
                    )}

                    {mode === "signup" && (
                      <label
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3.5 text-[13px] leading-5 text-muted-foreground transition-colors duration-150 hover:bg-muted/50"
                        htmlFor="agree-terms"
                      >
                        <Checkbox
                          id="agree-terms"
                          className="mt-0.5 h-[18px] w-[18px] rounded-[5px]"
                          checked={agreeTerms}
                          onCheckedChange={(v) => setAgreeTerms(v === true)}
                        />
                        <span>
                          I agree to the{" "}
                          <a
                            className="font-medium text-primary underline underline-offset-2"
                            href="/terms"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Terms of Service
                          </a>{" "}
                          and{" "}
                          <a
                            className="font-medium text-primary underline underline-offset-2"
                            href="/privacy"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Privacy Policy
                          </a>
                          .
                        </span>
                      </label>
                    )}

                    <Button
                      type="submit"
                      disabled={busy || (mode === "signup" && !agreeTerms)}
                      className="group h-11 w-full gap-2 rounded-xl text-[14px] font-semibold"
                    >
                      {busy ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          {mode === "signin" || mode === "catchphrase"
                            ? "Unlocking…"
                            : mode === "signup"
                              ? "Creating…"
                              : "Restoring…"}
                        </>
                      ) : (
                        <>
                          {mode === "catchphrase"
                            ? "Unlock with catchphrase"
                            : mode === "signin"
                              ? "Unlock"
                              : mode === "signup"
                                ? "Create account"
                                : "Restore account"}
                          <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </div>

              {mode === "signin" && (
                <section className="mt-5" aria-labelledby="other-ways">
                  <h2
                    id="other-ways"
                    className="px-1 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
                  >
                    Other ways in
                  </h2>
                  <div className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                    {otherWays.map((way) => (
                      <button
                        key={way.title}
                        type="button"
                        onClick={way.onClick}
                        className="group flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-inset focus-visible:outline-none"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
                          <way.icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] font-medium text-foreground">
                            {way.title}
                          </span>
                          <span className="mt-0.5 block text-[12px] leading-5 text-muted-foreground">
                            {way.body}
                          </span>
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="relative hidden lg:block" aria-label="About your vault">
              <div className="sticky top-10 overflow-hidden rounded-[28px] border border-[#173a63] bg-[#081a33] p-7 text-white shadow-[0_40px_90px_-50px_rgba(8,26,51,0.8)]">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 88% 0%, rgba(8,145,178,0.30), transparent 55%), radial-gradient(circle at 0% 100%, rgba(37,99,235,0.35), transparent 60%)",
                  }}
                />
                <div className="relative">
                  <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10.5px] font-semibold tracking-[0.16em] text-[#a9c3e3] uppercase">
                    <LockKeyhole className="size-3.5" /> On this device
                  </p>
                  <h2 className="mt-5 font-display text-[1.6rem] leading-[1.15] font-semibold tracking-[-0.03em]">
                    Your account lives in this browser.
                  </h2>
                  <p className="mt-3 text-[13.5px] leading-6 text-[#a9c3e3]">
                    No account server and no central database. Sync stays off until you pair a
                    device, and the relay only ever carries ciphertext.
                  </p>

                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[12.5px] font-semibold">Local vault</p>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-emerald-300 uppercase">
                        <span className="size-1.5 rounded-full bg-emerald-400" /> Encrypted
                      </span>
                    </div>
                    <dl className="mt-3 grid gap-2 text-[12px]">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#8aa6c8]">Stored</dt>
                        <dd className="font-medium text-white">In this browser</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#8aa6c8]">Sync</dt>
                        <dd className="font-medium text-white">Off until you pair</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#8aa6c8]">Quick unlock</dt>
                        <dd className="font-medium text-white">
                          {hasCatch ? "Catchphrase set" : "Not set"}
                        </dd>
                      </div>
                    </dl>

                    <div className="my-4 h-px bg-white/10" />
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8aa6c8] uppercase">
                      Recovery phrase
                    </p>
                    <ol
                      aria-hidden
                      className="mt-2 grid grid-cols-3 gap-x-3 gap-y-1 font-mono text-[11px] text-[#a9c3e3]"
                    >
                      {Array.from({ length: 24 }, (_, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="w-3 text-right text-[9px] tabular-nums opacity-50">
                            {i + 1}
                          </span>
                          <span className="tracking-[0.15em]">••••</span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-3 text-[11px] leading-4 text-[#8aa6c8]">
                      A redacted preview. The 24 words appear once, when you create the account.
                    </p>
                  </div>

                  <ul className="mt-5 grid gap-2.5 text-[12px] leading-5 text-[#a9c3e3]">
                    <li className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#67e8f9]" />
                      The 24 words are the only way back in on a new device.
                    </li>
                    <li className="flex items-start gap-2.5">
                      <KeyRound className="mt-0.5 size-3.5 shrink-0 text-[#67e8f9]" />
                      Aasma can't reset your password for you.
                    </li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </main>

        <footer className="relative mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 pb-8 text-[12px] text-muted-foreground sm:px-8">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" />
            Nothing leaves this device unless you sync it.
          </p>
          <p className="flex items-center gap-2">
            <a href="/terms" className="transition-colors duration-150 hover:text-foreground">
              Terms
            </a>
            <span aria-hidden>·</span>
            <a href="/privacy" className="transition-colors duration-150 hover:text-foreground">
              Privacy
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
