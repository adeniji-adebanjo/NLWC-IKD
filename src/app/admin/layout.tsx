"use client";

import React, { useState, useEffect, createContext, useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  browserSessionPersistence,
  signOut,
  User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";
import {
  beginTabSession,
  endTabSession,
  checkSession,
} from "@/lib/adminSession";
import { reportAudit } from "@/lib/auditClient";
import { resolveAdminIdentity } from "@/lib/adminProfile";
import {
  BookOpen,
  Church,
  Home,
  Menu,
  X,
  LayoutDashboard,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  MessageCircleHeart,
  BrainCircuit,
  Settings,
  Timer,
} from "lucide-react";
import { m as motion, AnimatePresence } from "framer-motion";
import {
  AdminThemeToggle,
  useAdminTheme,
} from "@/components/admin/AdminThemeToggle";
import "./admin-theme.css";

// ──────────────────────────────────────────────
// Auth Context — shared across all /admin routes
// ──────────────────────────────────────────────
const AdminAuthContext = createContext<{
  user: User | null;
  logout: () => void;
}>({
  user: null,
  logout: () => {},
});

export const useAdminAuth = () => useContext(AdminAuthContext);

// ──────────────────────────────────────────────
// Nav items
// ──────────────────────────────────────────────
const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    description: "Analytics across all sections",
  },
  {
    label: "Church Content",
    href: "/admin/content",
    icon: Church,
    description: "Sermons, Transcripts & Manuals",
  },
  {
    label: "Devotionals",
    href: "/admin/devotionals",
    icon: BookOpen,
    description: "Daily Devotionals Management",
  },
  {
    label: "Testimonies",
    href: "/admin/testimonies",
    icon: MessageCircleHeart,
    description: "Review & Verify Testimonies",
  },
  {
    label: "Quiz",
    href: "/admin/quiz",
    icon: BrainCircuit,
    description: "Manage Quiz Questions & Stats",
  },
  {
    label: "House Fellowship",
    href: "/admin/fellowship",
    icon: Home,
    description: "Fellowship centers & coordinators",
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    description: "Schedule, Pop-ups & Audit Log",
  },
];

// ──────────────────────────────────────────────
// Firebase error messages
// ──────────────────────────────────────────────
interface FirebaseAuthError {
  code?: string;
  message?: string;
}

function getFriendlyErrorMessage(err: FirebaseAuthError): string {
  const code = err?.code;
  const message = err?.message || "";

  switch (code) {
    case "auth/invalid-email":
      return "The email address is not valid. Please check and try again.";
    case "auth/user-disabled":
      return "This administrator account has been disabled.";
    case "auth/user-not-found":
      return "No account found with this email address.";
    case "auth/wrong-password":
      return "The password you entered is incorrect.";
    case "auth/invalid-credential":
      return "Invalid login credentials. Please check your email and password.";
    case "auth/too-many-requests":
      return "Too many failed login attempts. Please try again in a few minutes.";
    case "auth/operation-not-allowed":
      return "This sign-in method is currently disabled.";
    case "auth/popup-closed-by-user":
      return "The login window was closed before completion.";
    case "auth/cancelled-popup-request":
      return "The login request was cancelled. Please try again.";
    case "auth/network-request-failed":
      return "A network error occurred. Please check your internet connection.";
    case "auth/internal-error":
      return "An internal server error occurred. Please try again later.";
    default:
      if (message.includes("Firebase:")) {
        return message.split("Firebase:")[1].split("(")[0].trim();
      }
      return "An unexpected error occurred during login. Please try again.";
  }
}

// ══════════════════════════════════════════════
// Layout
// ══════════════════════════════════════════════
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Light / dark / system, admin pages only (see AdminThemeToggle).
  const theme = useAdminTheme();

  // ── Auth state ──
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    // Keep the credential in sessionStorage rather than localStorage, so closing
    // the tab ends the session instead of parking it on disk indefinitely.
    // Fire-and-forget: the tab-marker check below is the real guarantee, and it
    // holds even if this call loses a race with onAuthStateChanged.
    setPersistence(auth, browserSessionPersistence).catch(() => {
      // Non-fatal — a browser that refuses sessionStorage still gets the
      // marker check, which fails closed when storage is unavailable.
    });

    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        // A user here did NOT necessarily just sign in — Firebase also replays
        // a credential restored from storage. Only a sign-in in this tab writes
        // the marker, so anything without one is a stale restore and is
        // rejected. This is what stops "close the tab, come back, still in".
        const check = checkSession();
        if (!check.ok) {
          endTabSession();
          void signOut(auth);
          setUser(null);
          setChecking(false);
          return;
        }
      }
      setUser(u);
      setChecking(false);
    });
    return unsub;
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      // Claim the tab session BEFORE signing in: onAuthStateChanged fires
      // synchronously off the sign-in and would otherwise find no marker and
      // immediately reject the credential we just obtained.
      beginTabSession();
      const cred = await signInWithEmailAndPassword(auth, email, password);
      // A correct password isn't enough: anyone can create an account with
      // the public API key. Only accounts with the admin claim get in (the
      // API and firestore.rules check the same claim).
      const { claims } = await cred.user.getIdTokenResult(true);
      if (claims.admin !== true) {
        endTabSession();
        await signOut(auth);
        setLoginError(
          "This account doesn't have admin access. Ask an existing administrator to grant it.",
        );
        return;
      }
      setSessionExpired(false);
      void reportAudit({ action: "login", resource: "session" });
    } catch (err: unknown) {
      endTabSession();
      setLoginError(getFriendlyErrorMessage(err as FirebaseAuthError));
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    // Report before signing out — reportAudit needs a live token to prove who
    // is leaving, and auth.currentUser is null the moment signOut resolves.
    await reportAudit({ action: "logout", resource: "session" });
    endTabSession();
    await signOut(auth);
  };

  // Session timeout hook — show overlay instead of immediate logout
  useSessionTimeout(() => {
    setSessionExpired(true);
  }, !!user && !sessionExpired);

  const handleSessionRelogin = async () => {
    setSessionExpired(false);
    await logout();
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  // Name shown in the sidebar. Falls back to a name derived from the email when
  // the account has no displayName, so this reads as a person either way.
  const identity = resolveAdminIdentity({
    displayName: user?.displayName,
    email: user?.email,
  });

  // ════════════════════════════════════════════
  // Loading State
  // ════════════════════════════════════════════
  if (checking) {
    return (
      <div className="-mt-16 min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="font-display text-lg italic text-gray-500">
          Checking access…
        </p>
      </div>
    );
  }

  // ════════════════════════════════════════════
  // Login Gate — blocks ALL /admin/* routes
  // ════════════════════════════════════════════
  if (!user) {
    return (
      <div className="-mt-16 min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="relative rounded-sm border border-gray-200 bg-white overflow-hidden">
            {/* Top accent */}
            <span
              aria-hidden
              className="absolute left-0 top-0 h-0.5 w-24 bg-primary"
            />

            <div className="p-8 sm:p-10">
              {/* Church emblem: on a fixed white tile (bg-[#fff], not
                  bg-white) so its black tree stays visible in dark mode. */}
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-[#fff] ring-1 ring-black/5 flex items-center justify-center">
                  <Image
                    src="/nlwc-emblem.png"
                    alt="The New & Living Way Church, Ikorodu"
                    width={172}
                    height={208}
                    priority
                    className="h-14 w-auto"
                  />
                </div>
              </div>

              <p className="mb-3 flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                <span aria-hidden className="h-px w-6 bg-primary" />
                NLWC Admin
                <span aria-hidden className="h-px w-6 bg-primary" />
              </p>
              <h1 className="font-display text-4xl text-center text-gray-900 mb-2">
                Admin <em className="italic text-primary">Access</em>
              </h1>
              <p className="text-sm text-center text-gray-500 mb-8">
                Sign in to manage church content
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-12 pl-11 pr-4 rounded-sm border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                      placeholder="admin@nlwc.church"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-12 pl-11 pr-12 rounded-sm border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {loginError && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-red-600 bg-red-50 border-l-2 border-red-500 px-4 py-3 rounded-sm"
                    >
                      {loginError}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full h-12 rounded-full bg-primary cursor-pointer text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loggingIn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                  {loggingIn ? "Signing in…" : "Sign In"}
                </button>
              </form>
            </div>
          </div>

          <p className="text-center font-display text-base italic text-gray-500 mt-6">
            <Link href="/" className="hover:text-primary transition-colors">
              ← Back to website
            </Link>
          </p>
        </motion.div>
      </div>
    );
  }

  // ════════════════════════════════════════════
  // Authenticated Layout — sidebar + content
  // ════════════════════════════════════════════
  return (
    <AdminAuthContext.Provider value={{ user, logout }}>
      <div className="-mt-16 min-h-screen bg-gray-50 flex">
        {/* ── Desktop Sidebar ── */}
        <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-gray-200 fixed inset-y-0 left-0 z-40">
          {/* Brand */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-gray-200">
            <div className="w-9 h-9 rounded-full border border-primary/40 flex items-center justify-center">
              <LayoutDashboard
                className="w-4 h-4 text-primary"
                strokeWidth={1.75}
              />
            </div>
            <div>
              <p className="font-display text-lg text-gray-900 leading-tight">
                NLWC <em className="italic text-primary">Admin</em>
              </p>
              <p className="text-[10px] text-gray-500 font-semibold tracking-[0.2em] uppercase">
                Content Hub
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-3 py-5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-3 px-4 py-3 border-l-2 text-sm transition-colors ${
                    active
                      ? "border-primary bg-gray-50 text-primary font-semibold"
                      : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <item.icon
                    className={`w-5 h-5 ${active ? "text-primary" : "text-gray-400 group-hover:text-gray-600"}`}
                  />
                  <div>
                    <p
                      className={`leading-tight ${active ? "font-display text-base italic" : ""}`}
                    >
                      {item.label}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 ${active ? "text-primary/60" : "text-gray-400"}`}
                    >
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* User info + footer */}
          <div className="p-4 border-t border-gray-200 space-y-3">
            <AdminThemeToggle mode={theme.mode} setMode={theme.setMode} />
            {/* Logged-in user */}
            <div className="flex items-center gap-3 px-3 py-2">
              {user.photoURL ? (
                // comes from an arbitrary provider host; not worth a
                // next.config remotePatterns entry for one 32px image.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.photoURL}
                  alt=""
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-[11px]">
                  {identity.initials}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">
                  {identity.name}
                </p>
                <p
                  className="text-[10px] text-gray-400 truncate"
                  title={user.email ?? undefined}
                >
                  {user.email}
                </p>
              </div>
              <button
                onClick={logout}
                title="Sign Out"
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>

            <a
              href="/wp-admin"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 rounded-sm text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-500 hover:bg-gray-50 hover:text-primary transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              WordPress Dashboard
            </a>
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2.5 rounded-sm text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-500 hover:bg-gray-50 hover:text-primary transition-colors"
            >
              ← Back to Website
            </Link>
          </div>
        </aside>

        {/* ── Mobile Top Bar ── */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-white/90 backdrop-blur-xl border-b border-gray-200 flex items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full border border-primary/40 flex items-center justify-center">
              <LayoutDashboard
                className="w-4 h-4 text-primary"
                strokeWidth={1.75}
              />
            </div>
            <span className="font-display text-lg text-gray-900">
              NLWC <em className="italic text-primary">Admin</em>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <AdminThemeToggle
              mode={theme.mode}
              setMode={theme.setMode}
              compact
            />
            <button
              onClick={logout}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5 text-gray-600" />
              ) : (
                <Menu className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile Sidebar Overlay ── */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                exit={{ opacity: 0 }}
                className="lg:hidden fixed inset-0 bg-black z-40"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl"
              >
                <div className="h-14 flex items-center justify-between px-5 border-b border-gray-200">
                  <span className="font-display text-lg text-gray-900">
                    Navigation
                  </span>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                <nav className="px-3 py-4 space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 border-l-2 text-sm transition-colors ${
                          active
                            ? "border-primary bg-gray-50 text-primary font-semibold"
                            : "border-transparent text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 space-y-2">
                  <div className="flex items-center gap-2.5 px-1 min-w-0">
                    {user.photoURL ? (
                      // eslint-disable-next-line @next/next/no-img-element -- see desktop sidebar
                      <img
                        src={user.photoURL}
                        alt=""
                        className="w-7 h-7 rounded-full object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-7 h-7 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-[10px]">
                        {identity.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-800 truncate">
                        {identity.name}
                      </p>
                      <p className="text-[10px] text-gray-400 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/"
                    className="text-xs text-gray-500 hover:text-primary transition-colors"
                  >
                    ← Back to Website
                  </Link>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ── Main Content ── */}
        <div className="flex-1 min-w-0 lg:ml-72 pt-14 lg:pt-0 min-h-screen overflow-x-hidden">
          {children}
        </div>

        {/* ── Session Expired Overlay ── */}
        <AnimatePresence>
          {sessionExpired && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative w-full max-w-sm rounded-sm border border-gray-200 bg-white shadow-2xl overflow-hidden"
              >
                <span
                  aria-hidden
                  className="absolute left-0 top-0 h-0.5 w-20 bg-primary"
                />
                <div className="p-8 text-center">
                  <div className="w-16 h-16 rounded-full border border-amber-200 bg-amber-50 flex items-center justify-center mx-auto mb-5">
                    <Timer
                      className="w-7 h-7 text-amber-600"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h2 className="font-display text-3xl text-gray-900 mb-2">
                    Session <em className="italic text-primary">Expired</em>
                  </h2>
                  <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                    You&apos;ve been inactive for 30 minutes and your session
                    has expired for security reasons.
                  </p>
                  <button
                    onClick={handleSessionRelogin}
                    className="w-full h-12 rounded-full bg-primary cursor-pointer text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    Login Again
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AdminAuthContext.Provider>
  );
}
