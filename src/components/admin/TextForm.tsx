"use client";

import { useState, useTransition } from "react";
import { saveText } from "@/app/admin/actions";
import { TEXT_FIELDS, type TextField, type TextSection } from "@/lib/admin-text";
import { SaveBar } from "./ListForm";
import { useNotice } from "./Notice";
import { Row } from "./Row";
import { useUnsaved } from "./useUnsaved";

/** One section of the Home text. Each section saves on its own. */
export function TextForm({ section, values }: { section: TextSection; values: Record<string, string> }) {
  const notice = useNotice();
  const [busy, start] = useTransition();
  const [saved, setSaved] = useState(values);
  const [now, setNow] = useState(values);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fields: TextField[] = TEXT_FIELDS[section];
  const changed = fields.some((f) => now[f.key] !== saved[f.key]);
  useUnsaved(changed);

  // The server's tidied copy arrives after a save.
  const [seen, setSeen] = useState(values);
  if (seen !== values) {
    setSeen(values);
    setSaved(values);
    if (!changed) setNow(values);
  }

  const submit = () =>
    start(async () => {
      const result = await saveText(section, now).catch(() => null);
      if (!result?.ok) {
        setErrors(result?.fields ?? {});
        const first = fields.find((f) => result?.fields?.[f.key]);
        if (first) document.getElementById(first.key)?.focus();
        else notice(result?.error ?? "Couldn't save. Check your connection and try again.", true);
        return;
      }
      setErrors({});
      setSaved(now);
      notice(result.message!);
    });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {fields.map((f) => {
        const Tag = f.rows ? "textarea" : "input";
        return (
          <Row key={f.key} label={f.label} htmlFor={f.key} hint={f.hint} error={errors[f.key]} errorId={`${f.key}-error`}>
            <Tag
              id={f.key}
              value={now[f.key]}
              onChange={(e) => {
                const { value } = e.target;
                setNow((n) => ({ ...n, [f.key]: value }));
                setErrors((er) => ({ ...er, [f.key]: "" }));
              }}
              aria-invalid={!!errors[f.key] || undefined}
              aria-describedby={errors[f.key] ? `${f.key}-error` : undefined}
              autoComplete="off"
              {...(f.rows ? { rows: f.rows } : {})}
              {...(f.kind === "link" || f.kind === "email" ? { autoCapitalize: "none", spellCheck: false } : {})}
              className="cf-input"
            />
          </Row>
        );
      })}
      <SaveBar
        changed={changed}
        busy={busy}
        onUndo={() => {
          setNow(saved);
          setErrors({});
        }}
      />
    </form>
  );
}
