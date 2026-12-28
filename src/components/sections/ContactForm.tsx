"use client";

import { useCallback, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import FoldSend from "@/components/ui/FoldSend";
import {
  CONTACT_LIMITS,
  validateContactFields,
  type ContactFieldErrors,
} from "@/lib/contact-validation";

type FormValues = {
  name: string;
  email: string;
  message: string;
  companyFax: string;
};

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  message: "",
  companyFax: "",
};

const fieldClassName =
  "w-full rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] px-3.5 py-2.5 text-[14px] text-[var(--text)] placeholder:text-[var(--muted)]/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--accent-ink)] focus-visible:border-[var(--accent-ink)] aria-[invalid=true]:border-[var(--danger,light-dark(#b91c1c,#f87171))]";

const errorTextClassName = "m-0 text-[12px] text-[var(--danger,light-dark(#b91c1c,#f87171))]";

export function ContactForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [statusTone, setStatusTone] = useState<"idle" | "error" | "success">("idle");

  const valuesRef = useRef<FormValues>(INITIAL_VALUES);
  const formRef = useRef<HTMLFormElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const submitTriggerRef = useRef<(() => void) | null>(null);

  const focusFirstError = useCallback((nextErrors: ContactFieldErrors) => {
    if (nextErrors.name) {
      nameRef.current?.focus();
    } else if (nextErrors.email) {
      emailRef.current?.focus();
    } else if (nextErrors.message) {
      messageRef.current?.focus();
    }
  }, []);

  const updateField = (field: keyof FormValues, value: string) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      valuesRef.current = next;
      return next;
    });
    if (field !== "companyFax" && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (statusTone === "error") {
      setStatusMessage("");
      setStatusTone("idle");
    }
  };

  const validate = useCallback(() => {
    const nextErrors = validateContactFields(valuesRef.current);
    setErrors(nextErrors);
    const messages = Object.values(nextErrors).filter(Boolean);
    if (messages.length > 0) {
      setStatusTone("error");
      setStatusMessage(messages[0] ?? "Please check the highlighted fields.");
      focusFirstError(nextErrors);
      return false;
    }
    setStatusTone("idle");
    setStatusMessage("");
    return true;
  }, [focusFirstError]);

  const handleSend = useCallback(async () => {
    const payload = valuesRef.current;
    const signal =
      typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
        ? AbortSignal.timeout(15000)
        : undefined;

    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });

    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      fieldErrors?: ContactFieldErrors;
    };

    if (!response.ok) {
      if (data.fieldErrors) {
        setErrors(data.fieldErrors);
        focusFirstError(data.fieldErrors);
      }
      throw new Error(
        data.error || "Could not send your message right now. Please try again."
      );
    }
  }, [focusFirstError]);

  const handleSuccess = useCallback(() => {
    setValues(INITIAL_VALUES);
    valuesRef.current = INITIAL_VALUES;
    setErrors({});
    setStatusTone("success");
    setStatusMessage("Message sent. Thanks for reaching out.");
  }, []);

  const handleError = useCallback((reason: unknown) => {
    if (reason instanceof DOMException && reason.name === "TimeoutError") {
      setStatusTone("error");
      setStatusMessage("Request timed out. Please try again or email directly.");
      return;
    }
    const message =
      reason instanceof Error && reason.message
        ? reason.message
        : "Could not send your message right now. Please try again.";
    setStatusTone("error");
    setStatusMessage(message);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitTriggerRef.current?.();
  };

  const handleMessageKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const messageLength = values.message.length;
  const showCharCount = messageLength >= 1400;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_78%,transparent)] p-5 backdrop-blur-[4px] sm:p-6"
    >
      {/* Hidden honeypot field with a non-autofill name */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-company-fax">Leave this field empty</label>
        <input
          id="contact-company-fax"
          name="companyFax"
          type="text"
          tabIndex={-1}
          autoComplete="new-password"
          value={values.companyFax}
          onChange={(event) => updateField("companyFax", event.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-name"
            className="text-[12px] font-semibold tracking-[-0.01em] text-[var(--text)]"
          >
            Name
          </label>
          <input
            ref={nameRef}
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            maxLength={CONTACT_LIMITS.MAX_NAME_LENGTH}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            className={fieldClassName}
          />
          {errors.name ? (
            <p id="contact-name-error" className={errorTextClassName}>
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-email"
            className="text-[12px] font-semibold tracking-[-0.01em] text-[var(--text)]"
          >
            Email
          </label>
          <input
            ref={emailRef}
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={CONTACT_LIMITS.MAX_EMAIL_LENGTH}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            className={fieldClassName}
          />
          {errors.email ? (
            <p id="contact-email-error" className={errorTextClassName}>
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="contact-message"
            className="text-[12px] font-semibold tracking-[-0.01em] text-[var(--text)]"
          >
            Message
          </label>
          {showCharCount ? (
            <span className="text-[11px] tabular-nums text-[var(--muted)]">
              {messageLength.toLocaleString()} / {CONTACT_LIMITS.MAX_MESSAGE_LENGTH.toLocaleString()}
            </span>
          ) : null}
        </div>
        <textarea
          ref={messageRef}
          id="contact-message"
          name="message"
          rows={4}
          placeholder="Tell me about the role, project, or idea."
          maxLength={CONTACT_LIMITS.MAX_MESSAGE_LENGTH}
          required
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          onKeyDown={handleMessageKeyDown}
          className={`${fieldClassName} resize-y min-h-[112px]`}
        />
        {errors.message ? (
          <p id="contact-message-error" className={errorTextClassName}>
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div
          id="contact-form-status"
          aria-live="polite"
          className="min-h-[1.25rem] flex-1 text-[12px] font-medium"
        >
          {statusMessage ? (
            <span
              className={
                statusTone === "error"
                  ? "text-[var(--danger,light-dark(#b91c1c,#f87171))]"
                  : statusTone === "success"
                    ? "text-[var(--success,light-dark(#166534,#86efac))]"
                    : "text-[var(--muted)]"
              }
            >
              {statusMessage}
            </span>
          ) : (
            <span className="text-[var(--muted)]">
              Press Ctrl/Cmd + Enter or click to send.
            </span>
          )}
        </div>

        <FoldSend
  buttonType="submit"
  triggerRef={submitTriggerRef}
  validate={validate}
  onSend={handleSend}
  onSuccess={handleSuccess}
  onError={handleError}
  background="var(--button)"
  color="var(--button-text)"
  successColor="var(--success)"
  errorColor="var(--danger)"
  className="!transition-none"
  label="Send message"
  pendingLabel="Sending"
  successLabel="Sent"
  retryLabel="Try again"
  width={170}
  height={46}
  radius={23}
/>
      </div>
    </form>
  );
}