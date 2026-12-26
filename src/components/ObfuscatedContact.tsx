"use client";

import { useMemo, type ReactNode } from "react";
import { useHydrated } from "@/hooks/useHydrated";

type ContactType = "email" | "phone";

interface ObfuscatedContactProps {
  value: string;
  type: ContactType;
  className?: string;
  iconBefore?: ReactNode;
}

function encode(str: string): string {
  return btoa(
    str
      .split("")
      .map((c) => String.fromCharCode(c.charCodeAt(0) + 3))
      .join(""),
  );
}

function decode(encoded: string): string {
  return atob(encoded)
    .split("")
    .map((c) => String.fromCharCode(c.charCodeAt(0) - 3))
    .join("");
}

const ENCODED_EMAIL = encode("ikoroduchurchadmin@nlwc.church");
const ENCODED_PHONE = encode("+234 813 743 6770");
const PHONE_RAW = encode("+2348137436770");

export function useDecodedContact(type: ContactType) {
  // Decoded only in the browser, so the server's HTML never contains it.
  const hydrated = useHydrated();

  return useMemo(() => {
    if (!hydrated) return null;
    if (type === "email") {
      const val = decode(ENCODED_EMAIL);
      return { display: val, raw: val };
    }
    return { display: decode(ENCODED_PHONE), raw: decode(PHONE_RAW) };
  }, [hydrated, type]);
}

export default function ObfuscatedContact({
  type,
  className,
  iconBefore,
}: Omit<ObfuscatedContactProps, "value">) {
  const contact = useDecodedContact(type);

  if (!contact) {
    return (
      <span className={className}>
        {iconBefore}
        {type === "email" ? "Loading email..." : "Loading phone..."}
      </span>
    );
  }

  const href =
    type === "email" ? `mailto:${contact.raw}` : `tel:${contact.raw}`;

  return (
    <a href={href} className={className}>
      {iconBefore}
      {contact.display}
    </a>
  );
}
