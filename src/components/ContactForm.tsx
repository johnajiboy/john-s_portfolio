"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { contact, emailHref, whatsappHref, writeMessage, type Enquiry } from "@/lib/content";
import { ButtonArrow, magnetic } from "./StartButton";
import { CopyEmail } from "./CopyEmail";

type Key = keyof Enquiry;
const ORDER: Key[] = ["name", "need", "when", "link", "message"];
const REQUIRED = ["name", "need", "message"] as const;
type Required = (typeof REQUIRED)[number];
const EMPTY: Enquiry = { name: "", need: "", when: "", link: "", message: "" };
// Kept in this browser tab only, so nothing typed is lost when the visitor
// switches to WhatsApp or Mail and comes back. Nothing is sent to a server.
const STORE = "enquiry-draft";

const buttonPull = magnetic<HTMLButtonElement>();

/** Contact: heading and line, a form that writes the message, and send buttons. */
export function ContactForm() {
  const root = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<Enquiry>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Required, boolean>>>({});
  const [sending, setSending] = useState<null | "whatsapp" | "email">(null);
  const [restored, setRestored] = useState(false);

  // Bring back a draft from earlier in this tab.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORE);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after hydration
      if (saved) setFields({ ...EMPTY, ...JSON.parse(saved) });
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify(fields));
    } catch {}
  }, [fields, restored]);

  // Coming back from WhatsApp or Mail (Safari may restore the page from memory).
  useEffect(() => {
    const reset = () => setSending(null);
    window.addEventListener("pageshow", reset);
    window.addEventListener("focus", reset);
    return () => {
      window.removeEventListener("pageshow", reset);
      window.removeEventListener("focus", reset);
    };
  }, []);

  const done = (k: Key) => fields[k].trim() !== "";
  const ready = REQUIRED.every(done);
  const doneCount = ORDER.filter(done).length;
  const message = writeMessage(fields);

  const set = (k: Key) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setFields((f) => ({ ...f, [k]: value }));
    if (k in errors && value.trim()) setErrors((er) => ({ ...er, [k]: false }));
  };

  const send = (via: "whatsapp" | "email") => {
    const missing = REQUIRED.filter((k) => !done(k));
    if (missing.length) {
      setErrors(Object.fromEntries(missing.map((k) => [k, true])));
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        for (const k of missing) {
          root.current
            ?.querySelector(`[data-field="${k}"] .cf-shakeable`)
            ?.animate(
              [0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translate3d(${x}px,0,0)` })),
              { duration: 380, easing: "ease-out" },
            );
        }
      }
      root.current?.querySelector<HTMLElement>(`[data-field="${missing[0]}"] input, [data-field="${missing[0]}"] textarea`)?.focus();
      return;
    }
    const href = via === "whatsapp" ? whatsappHref(message) : emailHref(message);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSending(via);
    // Still inside the tap's short permission window, so Safari lets the app open.
    window.setTimeout(() => window.location.assign(href), reduce ? 0 : 320);
    window.setTimeout(() => setSending(null), 1500);
  };

  // Coming into view: heading wipes up, fields cut in one by one, pills pop in.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top 78%", once: true },
          defaults: { ease: "power3.out" },
        });
        tl.from(".cf-line", { yPercent: 110, duration: 0.7, stagger: 0.08 })
          .from(".cf-sub", { opacity: 0, y: 12, duration: 0.5 }, "-=0.45")
          .from(".cf-timeline", { opacity: 0, scaleX: 0.6, transformOrigin: "left", duration: 0.45 }, "-=0.35")
          .from(".cf-field", { opacity: 0, y: 14, duration: 0.32, stagger: 0.09, ease: "steps(3)" }, "-=0.25")
          .from(".cf-pill", { opacity: 0, scale: 0.6, duration: 0.4, stagger: 0.05, ease: "back.out(2.2)" }, "-=0.55")
          .from(".cf-actions", { opacity: 0, y: 12, duration: 0.4 }, "-=0.2");
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(root.current, {
          opacity: 0,
          duration: 0.5,
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const err = (k: Required) => errors[k] && (
    <span id={`cf-${k}-error`} className="cf-error">
      {contact.errors[k]}
    </span>
  );

  const textField = (k: "name" | "when" | "link" | "message", optional = false) => {
    const required = (REQUIRED as readonly string[]).includes(k);
    const invalid = required && errors[k as Required];
    const Tag = k === "message" ? "textarea" : "input";
    return (
      <div className="cf-field" data-field={k}>
        <div className="cf-box cf-shakeable">
          <Tag
            id={`cf-${k}`}
            name={k}
            value={fields[k]}
            onChange={set(k)}
            placeholder=" "
            required={required}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `cf-${k}-error` : undefined}
            autoComplete={k === "name" ? "name" : "off"}
            {...(k === "link" ? { inputMode: "url" as const, autoCapitalize: "none", spellCheck: false } : {})}
            {...(k === "message" ? { rows: 5 } : { type: "text" })}
            className="cf-input peer"
          />
          <label htmlFor={`cf-${k}`} className="cf-label">
            {contact.fields[k]}
            {optional && <span className="text-muted/70"> {contact.fields.optional}</span>}
          </label>
          <span aria-hidden="true" className="cf-underline" />
        </div>
        <div className="cf-error-row">{required && err(k as Required)}</div>
      </div>
    );
  };

  return (
    <div
      ref={root}
      className="grid gap-x-12 gap-y-8 [grid-template-areas:'head'_'form'_'bubble'] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:[grid-template-areas:'head_form'_'bubble_form']"
    >
      <div className="[grid-area:head]">
        <h2 id="hire-title" className="text-[clamp(2rem,4.5vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.045em]">
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="cf-line block">{contact.heading[0]}</span>
          </span>
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="cf-line block">{contact.heading[1]}</span>
          </span>
        </h2>
        <p className="cf-sub mt-5 max-w-[30rem] text-lg leading-snug text-muted">{contact.line}</p>
      </div>

      <form
        noValidate
        onSubmit={(e) => e.preventDefault()}
        aria-labelledby="hire-title"
        className="flex flex-col [grid-area:form]"
        data-sending={sending ?? undefined}
      >
        {/* Timeline: one clip per field; the playhead moves on as fields are completed. */}
        <div aria-hidden="true" className="cf-timeline relative mb-7 h-6">
          <div className="absolute inset-x-0 top-1/2 flex h-2.5 -translate-y-1/2 gap-1">
            {ORDER.map((k) => (
              <span key={k} className="relative flex-1 overflow-hidden rounded-[3px] bg-cream/10">
                <span className={`cf-clip-fill${done(k) ? " is-done" : ""}`} />
              </span>
            ))}
          </div>
          <div className="cf-playhead-track" style={{ transform: `translate3d(${(doneCount / ORDER.length) * 100}%,0,0)` }}>
            <span className="cf-playhead" />
          </div>
        </div>

        {textField("name")}

        <fieldset
          className="cf-field mb-1"
          data-field="need"
          aria-invalid={errors.need || undefined}
          aria-describedby={errors.need ? "cf-need-error" : undefined}
        >
          <legend className="mb-3 text-base text-cream">{contact.fields.need}</legend>
          <div className="cf-shakeable flex flex-wrap gap-2">
            {contact.needs.map((n) => (
              <label key={n} className="cf-pill">
                <input
                  type="radio"
                  name="need"
                  value={n}
                  checked={fields.need === n}
                  onChange={set("need")}
                  required
                  className="sr-only"
                />
                <span aria-hidden="true" className="cf-pill-fill" />
                <span className="relative">{n}</span>
              </label>
            ))}
          </div>
          <div className="cf-error-row">{err("need")}</div>
        </fieldset>

        {textField("when", true)}
        {textField("link", true)}
        {textField("message")}

        <div className="cf-actions mt-2 flex flex-wrap items-center gap-3">
          {(["whatsapp", "email"] as const).map((via) => (
            <button
              key={via}
              type="button"
              onClick={() => send(via)}
              {...buttonPull}
              data-ready={ready || undefined}
              data-fly={sending === via || undefined}
              className={`btn-start cf-send${via === "email" ? " btn-start-ghost" : ""}`}
            >
              <span aria-hidden="true" className="cf-sweep" />
              {via === "whatsapp" ? contact.whatsappButton : contact.emailButton}
              <ButtonArrow />
            </button>
          ))}
        </div>
      </form>

      <div className="flex flex-col items-start gap-4 [grid-area:bubble] md:self-start">
        {/* Live preview of the message (the form itself is what screen readers use). */}
        <div aria-hidden="true" className={`cf-bubble${sending ? " is-leaving" : ""}`}>
          {message ? (
            <p className="whitespace-pre-wrap">{message}</p>
          ) : (
            <span className="flex gap-1.5 py-1.5">
              <span className="cf-dot" />
              <span className="cf-dot [animation-delay:0.15s]" />
              <span className="cf-dot [animation-delay:0.3s]" />
            </span>
          )}
        </div>
        <CopyEmail />
      </div>
    </div>
  );
}
