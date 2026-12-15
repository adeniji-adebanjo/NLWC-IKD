import Link from "next/link";
import { AlertCircle, Library } from "lucide-react";

/** A devotional id that does not exist (or was removed). */
export default function DevotionalNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 bg-paper">
      <div className="w-16 h-16 rounded-full border border-red-200 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-red-500" strokeWidth={1.5} />
      </div>
      <h2 className="font-display text-4xl text-ink mt-4">
        Devotional not found
      </h2>
      <p className="text-ink/60 mb-6">It might have been moved or removed.</p>
      <Link
        href="/devotionals"
        className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink active:scale-95 transition-colors"
      >
        <Library className="w-5 h-5" />
        Browse Archive
      </Link>
    </div>
  );
}
