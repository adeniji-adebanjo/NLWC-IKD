"use client";

import { useState } from "react";
import { X, LifeBuoy, Copy, MessageCircle, Check } from "lucide-react";
import { toast } from "sonner";
import { ModalShell } from "@/components/shared/ModalShell";
import { IssuedRecovery } from "@/components/quiz/admin/types";

/** Shows a newly issued recovery code and link, which are displayed only once. */
export function RecoveryCodeModal({
  issued,
  onClose,
}: {
  issued: IssuedRecovery;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  const copy = async (what: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(
        what === "code" ? issued.code : issued.link,
      );
      setCopied(what);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error("Couldn't copy — select the text and copy it manually.");
    }
  };

  const expires = new Date(issued.expiresAt).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const shareText =
    `Hi ${issued.username}, here's your NLWC quiz recovery link — open it on the device you want to continue on: ${issued.link}\n\n` +
    `If the link doesn't work, tap "Recover your progress" on the quiz page and enter this code: ${issued.code}. ` +
    `It works once and expires ${expires}.`;

  return (
    <ModalShell onClose={onClose} className="max-w-lg">
      <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10 rounded-t-sm">
        <h2 className="font-display text-2xl text-gray-900 flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-primary" />
          Recovery code for {issued.username}
        </h2>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 hover:border-primary hover:text-primary transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div className="p-6 space-y-5">
        <p className="text-sm text-gray-600">
          Pass one of these to the player. Either works once and expires on{" "}
          <span className="font-semibold text-gray-900">{expires}</span>. This
          is the only time it will be shown — issuing again replaces it.
        </p>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
            Code — they type it under &ldquo;Recover your progress&rdquo;
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 h-12 flex items-center justify-center rounded-sm border border-gray-200 bg-gray-50 text-gray-900 font-mono text-xl tracking-[0.3em] select-all">
              {issued.code}
            </code>
            <button
              onClick={() => copy("code")}
              className="h-12 px-4 rounded-full border border-gray-300 bg-white text-gray-700 text-xs font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary flex items-center gap-1.5 cursor-pointer"
            >
              {copied === "code" ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              Copy
            </button>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-2">
            Link — opening it restores progress automatically
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={issued.link}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 h-12 px-3 rounded-sm border border-gray-200 bg-gray-50 text-xs font-mono text-gray-700 truncate"
            />
            <button
              onClick={() => copy("link")}
              className="h-12 px-4 rounded-full border border-gray-300 bg-white text-gray-700 text-xs font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary flex items-center gap-1.5 cursor-pointer"
            >
              {copied === "link" ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              Copy
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 h-11 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Share via WhatsApp
          </a>
          <button
            onClick={onClose}
            className="h-11 px-5 rounded-full text-xs font-semibold uppercase tracking-[0.15em] text-gray-500 hover:text-primary cursor-pointer"
          >
            Done
          </button>
        </div>

        <p className="text-[11px] text-gray-400">
          Redeeming clears any old security question, and the player is asked to
          set a new one immediately. Use this for players who chose a name
          before security questions existed, or who forgot their answer.
        </p>
      </div>
    </ModalShell>
  );
}
