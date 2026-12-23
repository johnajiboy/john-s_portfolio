"use client";

import { useEffect, useState } from "react";
import { contact } from "@/lib/content";

/** Copies the email address and confirms with "Copied" for two seconds. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      // The clipboard API needs HTTPS; fall back for local network testing.
      const field = document.createElement("textarea");
      field.value = contact.email;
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
    <button type="button" onClick={copy} className="btn btn-ghost min-w-[8.5rem]">
      <span aria-live="polite">{copied ? contact.copied : contact.copyButton}</span>
    </button>
  );
}
