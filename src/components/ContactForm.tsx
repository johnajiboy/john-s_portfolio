"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { contact, mailtoHref, whatsappHref, writeMessage, type Enquiry, type SiteContent } from "@/lib/content";
import { ButtonArrow, magnetic } from "./StartButton";
import { CopyEmail } from "./CopyEmail";
import { MaskHeading } from "./MaskHeading";

type Key = keyof Enquiry;
const REQUIRED = ["name", "need", "message"] as const;
type Required = (typeof REQUIRED)[number];
const EMPTY: Enquiry = { name: "", need: "", when: "", link: "", message: "" };
// Kept in this browser tab only, so nothing typed is lost when the visitor
// switches to WhatsApp or Mail and comes back. Nothing is sent to a server.
const STORE = "enquiry-draft";

const buttonPull = magnetic<HTMLButtonElement>();

/** A gap in the letter: a ruled blank until its field is filled in. */
function Blank({ value, wide = false }: { value: string; wide?: boolean }) {
  const text = value.trim();
  if (text) return <span className="cf-filled">{text}</span>;
  return <span className={`cf-blank${wide ? " cf-blank-wide" : ""}`} />;
}

/** The message as it will be sent, with blanks for what is still missing. */
function Letter({ fields }: { fields: Enquiry }) {
  const m = contact.message;
  const [before, after] = m.greeting("\n").split("\n");
  const lines = [
    [m.need, fields.need],
    [m.when, fields.when],
    [m.link, fields.link],
  ];
  return (
    <div aria-hidden="true" className="cf-letter">
      <p className="cf-letter-label">{contact.letterLabel}</p>
      <div className="cf-bubble">
      <p>
        {before}
        <Blank value={fields.name} />
        {after}
      </p>
      <p>
        {lines.map(([label, value]) => (
          <span key={label} className="block">
            {label} <Blank value={value} />
          </span>
        ))}
      </p>
      <p className="whitespace-pre-wrap">
        <Blank value={fields.message} wide />
      </p>
      </div>
    </div>
  );
}

/** Contact: heading, a ruled form that writes the message, and send buttons. */
export function ContactForm({ details }: { details: SiteContent["contact"] }) {
  const root = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<Enquiry>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Required, boolean>>>({});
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

  const set = (k: Key) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setFields((f) => ({ ...f, [k]: value }));
    if (k in errors && value.trim()) setErrors((er) => ({ ...er, [k]: false }));
  };

  const send = (via: "whatsapp" | "email") => {
    const missing = REQUIRED.filter((k) => !fields[k].trim());
    if (missing.length) {
      setErrors(Object.fromEntries(missing.map((k) => [k, true])));
      root.current?.querySelector<HTMLElement>(`[data-field="${missing[0]}"] :is(input, textarea)`)?.focus();
      return;
    }
    const message = writeMessage(fields);
    window.location.assign(via === "whatsapp" ? whatsappHref(details.whatsapp, message) : mailtoHref(details.email, message));
  };

  // Coming into view: the rules draw across one after another and each row fades up.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: ".cf-form", start: "top 82%", once: true } })
          .from(".cf-rule", { scaleX: 0, duration: 0.8, ease: "expo.out", stagger: 0.07 }, 0)
          .from(".cf-rise", { opacity: 0, y: 24, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 0.05);
        gsap.from(".cf-bubble", {
          scale: 0.6,
          opacity: 0,
          duration: 0.6,
          ease: "back.out(1.5)",
          scrollTrigger: { trigger: ".cf-bubble", start: "top 88%", once: true },
        });
        // The panel opens to the full width as it arrives.
        gsap.fromTo(
          ".hire-panel",
          { scaleX: () => 1 - 64 / window.innerWidth },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 35%", scrub: true, invalidateOnRefresh: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const error = (k: Key) =>
    errors[k as Required] && (
      <span id={`cf-${k}-error`} className="cf-error">
        {contact.errors[k as Required]}
      </span>
    );

  const textField = (k: "name" | "when" | "link" | "message", optional = false) => {
    const invalid = !!errors[k as Required];
    const Tag = k === "message" ? "textarea" : "input";
    return (
      <div className="cf-row" data-field={k}>
        <div className="cf-side cf-rise">
          <label htmlFor={`cf-${k}`}>
            {contact.fields[k]}
            {optional && <span className="text-muted"> {contact.fields.optional}</span>}
          </label>
          {error(k)}
        </div>
        <Tag
          id={`cf-${k}`}
          name={k}
          value={fields[k]}
          onChange={set(k)}
          required={!optional}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `cf-${k}-error` : undefined}
          autoComplete={k === "name" ? "name" : "off"}
          {...(k === "link" ? { inputMode: "url" as const, autoCapitalize: "none", spellCheck: false } : {})}
          {...(k === "message" ? { rows: 4 } : { type: "text" })}
          className="cf-input"
        />
        <span aria-hidden="true" className="cf-rule" />
      </div>
    );
  };

  return (
    <div ref={root} className="hire container-full">
      <span aria-hidden="true" className="hire-panel" />
      <MaskHeading id="hire-title" lines={details.heading} className="mb-[var(--h2-gap)]" />

      <div className="grid gap-x-[6vw] gap-y-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div className="contents lg:block">
          <p className="max-w-[26rem] text-xl leading-snug text-balance md:text-2xl">{details.line}</p>
          {/* What the form writes (screen readers use the form itself). */}
          <div className="order-3 flex flex-col items-start gap-6 lg:mt-12">
            <Letter fields={fields} />
            <CopyEmail email={details.email} />
          </div>
        </div>

        <form noValidate onSubmit={(e) => e.preventDefault()} aria-labelledby="hire-title" className="cf-form order-2 lg:-mt-5">
          {textField("name")}

          <fieldset
            className="cf-row"
            data-field="need"
            aria-invalid={errors.need || undefined}
            aria-describedby={errors.need ? "cf-need-error" : undefined}
          >
            <legend className="sr-only">{contact.fields.need}</legend>
            <div className="cf-side cf-rise">
              <span aria-hidden="true">{contact.fields.need}</span>
              {error("need")}
            </div>
            <div className="cf-rise flex flex-wrap gap-2 py-3 lg:py-5">
              {contact.needs.map((n) => (
                <label key={n} className="cf-choice">
                  <input
                    type="radio"
                    name="need"
                    value={n}
                    checked={fields.need === n}
                    onChange={set("need")}
                    required
                    className="sr-only"
                  />
                  {n}
                </label>
              ))}
            </div>
            <span aria-hidden="true" className="cf-rule" />
          </fieldset>

          {textField("when", true)}
          {textField("link", true)}
          {textField("message")}

          <div className="cf-rise mt-8 flex flex-wrap items-center gap-3">
            {(["whatsapp", "email"] as const).map((via) => (
              <button
                key={via}
                type="button"
                onClick={() => send(via)}
                {...buttonPull}
                className={`btn-start${via === "email" ? " btn-start-ghost" : ""}`}
              >
                {via === "whatsapp" ? contact.whatsappButton : contact.emailButton}
                <ButtonArrow />
              </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}
