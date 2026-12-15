"use client";

import Link from "next/link";
import { m as motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Home, WifiOff, RotateCw, HelpCircle } from "lucide-react";
import { logDebug } from "@/lib/devLog";
import { useEffect, useState } from "react";

/**
 * Helper function to verify actual internet connectivity
 */
async function verifyConnectivity(): Promise<boolean> {
  try {
    const response = await fetch("/", {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return response.ok || response.type === "opaque";
  } catch (error) {
    return false;
  }
}

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(true);
  const [showAnimation, setShowAnimation] = useState(false);
  const [checkingConnection, setCheckingConnection] = useState(false);
  const [previousPage, setPreviousPage] = useState<string>("/");

  useEffect(() => {
    setShowAnimation(true);
    setIsOnline(navigator.onLine);

    // Retrieve the previous page from sessionStorage
    const stored = sessionStorage.getItem("previousPage");
    if (stored) {
      setPreviousPage(stored);
    }

    // Poll for connectivity every 3 seconds when offline
    let connectivityCheckInterval: NodeJS.Timeout | null = null;

    const startConnectivityCheck = () => {
      if (connectivityCheckInterval) return;
      connectivityCheckInterval = setInterval(async () => {
        const isConnected = await verifyConnectivity();
        if (isConnected) {
          logDebug(
            `Connection restored - navigating to ${previousPage || previousPage}`,
          );
          setIsOnline(true);
          if (connectivityCheckInterval) {
            clearInterval(connectivityCheckInterval);
          }
          setTimeout(() => {
            sessionStorage.removeItem("previousPage");
            window.location.href = previousPage || "/";
          }, 1000);
        }
      }, 3000);
    };

    const handleOnline = async () => {
      logDebug("Online event detected, verifying connectivity...");
      setCheckingConnection(true);
      const isConnected = await verifyConnectivity();
      setCheckingConnection(false);

      if (isConnected) {
        setIsOnline(true);
        logDebug(`Connection verified - navigating to ${previousPage}`);
        setTimeout(() => {
          sessionStorage.removeItem("previousPage");
          window.location.href = previousPage || "/";
        }, 1500);
      } else {
        // Start polling if connection is not yet verified
        startConnectivityCheck();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      if (connectivityCheckInterval) {
        clearInterval(connectivityCheckInterval);
        connectivityCheckInterval = null;
      }
    };

    // If currently offline, start connectivity polling
    if (!navigator.onLine) {
      startConnectivityCheck();
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (connectivityCheckInterval !== null) {
        clearInterval(connectivityCheckInterval);
      }
    };
  }, [previousPage]);

  const handleRetry = async () => {
    setCheckingConnection(true);
    const isConnected = await verifyConnectivity();
    setCheckingConnection(false);

    if (isConnected) {
      sessionStorage.removeItem("previousPage");
      window.location.href = previousPage || "/";
    } else {
      // Just reload the page to retry
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center px-5 py-20 overflow-hidden bg-paper">
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-24 w-px -translate-x-1/2 bg-primary/60"
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
        {/* Icon */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={showAnimation ? { y: 0, opacity: 1 } : {}}
          transition={{ duration: 0.6, type: "spring" }}
          className="mb-8"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-ink/15 bg-white">
            <motion.div
              animate={{
                y: [0, -4, 0],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <WifiOff className="h-8 w-8 text-primary" strokeWidth={1.5} />
            </motion.div>
          </div>
        </motion.div>

        {/* Main Heading */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={showAnimation ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center mb-5"
        >
          <div className="mb-4 flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55">
            <span className="h-px w-8 bg-primary" />
            Internet Offline
            <span className="h-px w-8 bg-primary" />
          </div>
          <h1 className="font-display text-5xl md:text-6xl leading-[1.05] text-ink">
            No <em className="italic text-primary">Connection</em>
          </h1>
        </motion.div>

        {/* Description */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={showAnimation ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center mb-8"
        >
          <p className="mx-auto max-w-md text-base leading-relaxed text-ink/65 mb-4">
            It looks like you&apos;ve lost your internet connection. Please
            check your network and try again.
          </p>
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
            <HelpCircle className="h-3.5 w-3.5" />
            Connection Status: <span className="text-red-600">Offline</span>
          </p>
        </motion.div>

        {/* Status Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={showAnimation ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 rounded-full border border-ink/15 bg-white px-5 py-2.5">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.2,
                    repeat: Infinity,
                  }}
                  className="h-2 w-2 rounded-full bg-red-500"
                />
              ))}
            </div>
            <span className="font-display text-base italic text-ink">
              {isOnline
                ? "✓ Connection Restored!"
                : "Waiting for connection..."}
            </span>
          </div>
        </motion.div>

        {/* Troubleshooting Tips */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={showAnimation ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="relative w-full mb-10 rounded-sm border border-ink/10 bg-white p-6 sm:p-8"
        >
          <span
            aria-hidden
            className="absolute left-0 top-0 h-0.5 w-16 bg-primary"
          />
          <h3 className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55">
            <span className="h-px w-8 bg-primary" />
            Troubleshooting Steps
          </h3>
          <ul className="divide-y divide-ink/10 text-sm text-ink/75">
            <li className="flex gap-4 py-3">
              <span className="shrink-0 font-display text-lg italic leading-none text-primary lining-nums">
                1.
              </span>
              <span>Check your WiFi or mobile data connection</span>
            </li>
            <li className="flex gap-4 py-3">
              <span className="shrink-0 font-display text-lg italic leading-none text-primary lining-nums">
                2.
              </span>
              <span>Turn off Airplane mode if it&apos;s enabled</span>
            </li>
            <li className="flex gap-4 py-3">
              <span className="shrink-0 font-display text-lg italic leading-none text-primary lining-nums">
                3.
              </span>
              <span>Restart your router or mobile device</span>
            </li>
            <li className="flex gap-4 py-3">
              <span className="shrink-0 font-display text-lg italic leading-none text-primary lining-nums">
                4.
              </span>
              <span>Check if other apps can access the internet</span>
            </li>
          </ul>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={showAnimation ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center"
        >
          <Button
            size="lg"
            onClick={handleRetry}
            disabled={checkingConnection}
            className="h-12 rounded-full bg-primary px-7 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-none hover:bg-ink flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {checkingConnection ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4"
                >
                  <RotateCw className="w-4 h-4" />
                </motion.div>
                Checking Connection...
              </>
            ) : (
              <>
                <RotateCw className="w-4 h-4" />
                Try Again
              </>
            )}
          </Button>
          <Link href={previousPage || "/"}>
            <Button
              size="lg"
              variant="outline"
              className="h-12 w-full sm:w-auto rounded-full border border-ink/20 bg-transparent px-7 text-xs font-semibold uppercase tracking-[0.15em] text-ink shadow-none hover:border-primary hover:bg-transparent hover:text-primary flex items-center gap-2 justify-center"
            >
              <Home className="w-4 h-4" />
              Go Back
            </Button>
          </Link>
        </motion.div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={showAnimation ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-10 border-t border-dashed border-ink/15 pt-6 text-center font-display text-sm italic text-ink/50"
        >
          <p>
            Once your connection is restored, you can continue browsing. This
            page will automatically redirect you.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
