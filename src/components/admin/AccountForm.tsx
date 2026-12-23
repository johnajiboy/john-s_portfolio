"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestReset, setPassword, signIn } from "@/app/admin/account-actions";
import { Row } from "./Row";

const FORMS = {
  signIn: {
    action: signIn,
    button: "Sign in",
    busy: "Signing in…",
    link: { href: "/admin/forgot", label: "Forgotten your password?" },
    fields: [
      { name: "email", label: "Email", type: "email", autoComplete: "username" },
      { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
    ],
  },
  reset: {
    action: requestReset,
    button: "Send the link",
    busy: "Sending…",
    link: { href: "/admin/login", label: "Back to sign in" },
    fields: [{ name: "email", label: "Email", type: "email", autoComplete: "username" }],
  },
  password: {
    action: setPassword,
    button: "Save password",
    busy: "Saving…",
    link: { href: "/admin", label: "Not now" },
    fields: [
      { name: "password", label: "New password", type: "password", autoComplete: "new-password" },
      { name: "again", label: "Same password again", type: "password", autoComplete: "new-password" },
    ],
  },
};

/** Sign in, ask for a reset link, or set a new password. Works before the page's scripts have loaded. */
export function AccountForm({ kind }: { kind: keyof typeof FORMS }) {
  const { action, button, busy: working, link, fields } = FORMS[kind];
  const [result, submit, busy] = useActionState(action, null);
  const [email, setEmail] = useState(""); // a wrong password should not mean typing the email again
  const [shown, setShown] = useState<string | null>(null); // the password being shown, if any
  return (
    <form
      action={submit}
      onSubmit={(e) => {
        setEmail(String(new FormData(e.currentTarget).get("email") ?? ""));
        setShown(null);
      }}
    >
      {fields.map((f) => (
        <Row key={f.name} label={f.label} htmlFor={f.name}>
          <div className="ad-enter-field">
            <input
              id={f.name}
              name={f.name}
              type={shown === f.name ? "text" : f.type}
              defaultValue={f.type === "email" ? email : undefined}
              autoComplete={f.autoComplete}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              className="cf-input"
            />
            {f.type === "password" && (
              <button
                type="button"
                aria-label={`${shown === f.name ? "Hide" : "Show"} ${f.label.toLowerCase()}`}
                aria-controls={f.name}
                onClick={() => setShown(shown === f.name ? null : f.name)}
                className="ad-quiet ad-enter-show"
              >
                {shown === f.name ? "Hide" : "Show"}
              </button>
            )}
          </div>
        </Row>
      ))}
      <p role="status" className={result && !result.ok ? "ad-answer ad-form-error" : "ad-answer"}>
        {!busy && result && (result.ok ? result.message : result.error)}
      </p>
      <button type="submit" disabled={busy} className="btn btn-primary ad-enter-button">
        {busy ? working : button}
      </button>
      <Link href={link.href} className="ad-quiet ad-enter-link">
        {link.label}
      </Link>
    </form>
  );
}
