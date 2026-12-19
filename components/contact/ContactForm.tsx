"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CheckIcon, SpinnerIcon } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { siteConfig } from "@/data/site.config";
import {
  CONTACT_PROJECT_TYPES,
  validateContact,
  type ContactData,
  type ContactErrors,
} from "@/lib/validation";

type Status = "idle" | "submitting" | "success" | "error";

type ApiResponse = {
  ok?: boolean;
  code?: string;
  error?: string;
  errors?: ContactErrors;
};

const FIELD_ORDER: Array<keyof ContactData> = ["name", "email", "projectType", "budget", "message"];

export function ContactForm() {
  const uid = useId();
  const [values, setValues] = useState({
    name: "",
    email: "",
    projectType: "",
    budget: siteConfig.budgetOptions[0] ?? "",
    message: "",
  });
  const [company, setCompany] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Submitting happens at the bottom of the form, so the success card or a
  // server-error banner can render above the fold. Bring it into view.
  useEffect(() => {
    if (status !== "success" && !(status === "error" && serverError)) return;
    const node = statusRef.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }, 90);
    return () => window.clearTimeout(timer);
  }, [status, serverError]);

  const setField = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const resetForm = () => {
    setValues({ name: "", email: "", projectType: "", budget: siteConfig.budgetOptions[0] ?? "", message: "" });
    setCompany("");
    setErrors({});
    setServerError(null);
    setErrorCode(null);
    setStatus("idle");
    window.setTimeout(() => nameRef.current?.focus(), 60);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    setServerError(null);
    setErrorCode(null);

    const payload = { ...values, company };
    const local = validateContact(payload);
    if (!local.ok) {
      setErrors(local.errors);
      const firstInvalid = FIELD_ORDER.find((field) => local.errors[field]);
      if (firstInvalid) {
        document.getElementById(`${uid}-${firstInvalid}`)?.focus();
      }
      return;
    }

    setErrors({});
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as ApiResponse;

      if (response.ok && data.ok) {
        setSubmittedName(values.name.trim().split(/\s+/)[0] ?? "");
        setStatus("success");
        return;
      }

      if (data.errors && Object.keys(data.errors).length > 0) {
        setErrors(data.errors);
        const firstInvalid = FIELD_ORDER.find((field) => data.errors?.[field]);
        if (firstInvalid) document.getElementById(`${uid}-${firstInvalid}`)?.focus();
        setServerError(data.error ?? "Please check the highlighted fields and try again.");
        setStatus("error");
        return;
      }

      setErrorCode(data.code ?? "server_error");
      setServerError(
        data.error ??
          `Something went wrong sending your message. Please email ${siteConfig.email} instead — I'll reply from there.`,
      );
      setStatus("error");
    } catch {
      setErrorCode("network");
      setServerError(
        `The message couldn't be sent — check your connection and try again, or email ${siteConfig.email} directly.`,
      );
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div ref={statusRef} className="contact-success" role="status" aria-live="polite">
        <span
          aria-hidden="true"
          className="grid h-12 w-12 place-items-center rounded-full"
          style={{ background: "var(--on-surface)", color: "var(--surface)" }}
        >
          <CheckIcon size={22} />
        </span>
        <h2 className="display-s">Message received{submittedName ? `, ${submittedName}` : ""}.</h2>
        <p className="lead" style={{ fontSize: "1rem" }}>
          Thanks for reaching out. I&rsquo;ll read it properly and reply to <strong style={{ color: "var(--on-surface)", fontWeight: 500 }}>{values.email}</strong>{" "}
          — {siteConfig.responseTime.charAt(0).toLowerCase() + siteConfig.responseTime.slice(1)}.
        </p>
        <p style={{ color: "var(--on-surface-2)", fontSize: "0.9375rem", lineHeight: 1.5, maxWidth: "48ch" }}>
          In the meantime, the Lab is a good place to see how I think about interaction and motion.
        </p>
        <div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetForm}>
            Send another message
          </button>
        </div>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-busy={submitting} aria-label="Contact form">
      {serverError ? (
        <div ref={statusRef} className="form-status" data-kind="error" role="alert">
          <span aria-hidden="true" className="mt-0.5">
            ●
          </span>
          <div>
            <p>{serverError}</p>
            {errorCode === "unconfigured" || errorCode === "network" || errorCode === "server_error" ? (
              <p className="mt-2">
                <a
                  href={`mailto:${siteConfig.email}`}
                  style={{
                    color: "var(--on-surface)",
                    textDecorationLine: "underline",
                    textUnderlineOffset: "3px",
                    textDecorationColor: "var(--on-surface)",
                  }}
                >
                  Email {siteConfig.email} →
                </a>
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="form-row form-row-2">
        <div className="field" data-invalid={Boolean(errors.name)}>
          <label className="field-label label" htmlFor={`${uid}-name`}>
            Name
          </label>
          <input
            ref={nameRef}
            id={`${uid}-name`}
            name="name"
            type="text"
            className="field-input"
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
            placeholder="Your name"
            autoComplete="name"
            maxLength={80}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            disabled={submitting}
          />
          {errors.name ? (
            <p className="field-error" id={`${uid}-name-error`}>
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field" data-invalid={Boolean(errors.email)}>
          <label className="field-label label" htmlFor={`${uid}-email`}>
            Email
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            className="field-input"
            value={values.email}
            onChange={(event) => setField("email", event.target.value)}
            placeholder="you@company.com"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
            disabled={submitting}
          />
          {errors.email ? (
            <p className="field-error" id={`${uid}-email-error`}>
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="form-row form-row-2">
        <div className="field" data-invalid={Boolean(errors.projectType)}>
          <label className="field-label label" htmlFor={`${uid}-projectType`}>
            What do you need?
          </label>
          <select
            id={`${uid}-projectType`}
            name="projectType"
            className="field-select"
            value={values.projectType}
            onChange={(event) => setField("projectType", event.target.value)}
            required
            aria-invalid={Boolean(errors.projectType)}
            aria-describedby={errors.projectType ? `${uid}-projectType-error` : undefined}
            disabled={submitting}
          >
            <option value="" disabled>
              Choose one
            </option>
            {CONTACT_PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.projectType ? (
            <p className="field-error" id={`${uid}-projectType-error`}>
              {errors.projectType}
            </p>
          ) : null}
        </div>

        <div className="field" data-invalid={Boolean(errors.budget)}>
          <label className="field-label label" htmlFor={`${uid}-budget`}>
            Budget <span className="optional">Optional</span>
          </label>
          <select
            id={`${uid}-budget`}
            name="budget"
            className="field-select"
            value={values.budget}
            onChange={(event) => setField("budget", event.target.value)}
            aria-invalid={Boolean(errors.budget)}
            aria-describedby={errors.budget ? `${uid}-budget-error` : undefined}
            disabled={submitting}
          >
            {siteConfig.budgetOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.budget ? (
            <p className="field-error" id={`${uid}-budget-error`}>
              {errors.budget}
            </p>
          ) : null}
        </div>
      </div>

      <div className="field" data-invalid={Boolean(errors.message)}>
        <label className="field-label label" htmlFor={`${uid}-message`}>
          Project <span className="optional">{values.message.length} / 3000</span>
        </label>
        <textarea
          id={`${uid}-message`}
          name="message"
          className="field-textarea"
          value={values.message}
          onChange={(event) => setField("message", event.target.value)}
          placeholder="What are you building, who is it for, and where are you stuck? Timelines and links are welcome."
          rows={7}
          maxLength={3000}
          required
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${uid}-message-error` : undefined}
          disabled={submitting}
        />
        {errors.message ? (
          <p className="field-error" id={`${uid}-message-error`}>
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Honeypot — hidden from people and assistive tech; bots that fill it are ignored. */}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor={`${uid}-company`}>Company</label>
        <input
          id={`${uid}-company`}
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <Magnetic strength={8}>
          <button type="submit" className="btn btn-primary" disabled={submitting} data-cursor="link">
            {submitting ? (
              <>
                <SpinnerIcon size={15} />
                Sending…
              </>
            ) : (
              <>Send message →</>
            )}
          </button>
        </Magnetic>
        <p style={{ color: "var(--text-3)", fontSize: "0.9375rem", maxWidth: "34ch", lineHeight: 1.5 }}>
          Your details are only used to reply. No lists, no newsletters.
        </p>
      </div>
    </form>
  );
}
