"use client";

import React from "react";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Status pill + submit button that closes every create form. */
export function SubmitBar({
  statusField,
  publishing,
  label,
}: {
  statusField: React.ReactNode;
  publishing: boolean;
  label: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 border-t border-gray-100">
      {statusField}
      <Button
        type="submit"
        variant="brand"
        size="none"
        disabled={publishing}
        className="flex-1 sm:flex-none sm:min-w-[200px] py-4 rounded-full shadow-none hover:scale-100 active:scale-100 hover:bg-primary/90 text-xs font-semibold uppercase tracking-[0.15em]"
      >
        {publishing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Publishing…
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            {label}
          </>
        )}
      </Button>
    </div>
  );
}
