"use client";

import { useEffect, useState } from "react";
import { contact } from "@/lib/content";

/** Copies the email address and confirms with "Copied" for two seconds. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // The clipboard API needs HTTPS; fall back for local network testing.
      const field = document.createElement("textarea");
      field.value = email;
      field.setAttribute("readonly", "");
      field.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 items-center gap-2 text-sm text-muted underline decoration-cream/30 underline-offset-4 transition-colors hover:text-aqua"
    >
      {contact.copyLink}
      <span aria-live="polite" className={`text-aqua transition-opacity duration-300 ${copied ? "opacity-100" : "opacity-0"}`}>
        {copied ? contact.copied : ""}
      </span>
    </button>
  );
}
