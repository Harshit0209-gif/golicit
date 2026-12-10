"use client";

import { useEffect, useRef, useState } from "react";
import { company, projectTypes } from "@/content/site";
import { LIMITS, validateEnquiry, type Enquiry, type EnquiryErrors } from "@/lib/enquiry";
import { PROJECT_EVENT } from "../DemoLink";
import { FILL_EVENT } from "../spark/events";

const EMPTY: Enquiry = { name: "", email: "", company: "", projectType: "", message: "" };

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string };

const field =
  "w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-base text-fg outline-none transition-[border-color,background-color,box-shadow] placeholder:text-mute/60 focus:border-peri focus:bg-white/[0.06] focus:shadow-[0_0_0_4px_rgb(140_155_255/0.15)]";

export function ContactForm() {
  const [values, setValues] = useState<Enquiry>(EMPTY);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const choose = (e: Event) => {
      setValues((v) => ({ ...v, projectType: (e as CustomEvent<string>).detail }));
      setStatus((s) => (s.state === "sent" ? { state: "idle" } : s));
    };
    // Spark, the site guide, can collect the answers in a chat and hand them over here.
    const fill = (e: Event) => {
      const got = (e as CustomEvent<Partial<Enquiry>>).detail || {};
      setValues((v) => ({ ...v, ...got }));
      setErrors({});
      setStatus({ state: "idle" });
    };
    window.addEventListener(PROJECT_EVENT, choose);
    window.addEventListener(FILL_EVENT, fill);
    return () => {
      window.removeEventListener(PROJECT_EVENT, choose);
      window.removeEventListener(FILL_EVENT, fill);
    };
  }, []);

  useEffect(() => {
    if (status.state === "sent") done.current?.focus();
  }, [status.state]);

  const set = (key: keyof Enquiry) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const focusFirst = (found: EnquiryErrors) => {
    const key = (Object.keys(EMPTY) as (keyof Enquiry)[]).find((k) => found[k]);
    if (key) (form.current?.elements.namedItem(key) as HTMLElement | null)?.focus();
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status.state === "sending") return;
    const { errors: found } = validateEnquiry(values);
    setErrors(found);
    if (Object.keys(found).length) return focusFirst(found);

    setStatus({ state: "sending" });
    const website = (form.current?.elements.namedItem("website") as HTMLInputElement | null)?.value;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website }),
        signal: AbortSignal.timeout(15_000),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        setValues(EMPTY);
        setStatus({ state: "sent" });
        return;
      }
      if (res.status === 422 && body.errors) {
        setErrors(body.errors);
        setStatus({ state: "idle" });
        focusFirst(body.errors);
        return;
      }
      setStatus({ state: "error", message: body.error || "Your message could not be sent." });
    } catch {
      setStatus({ state: "error", message: "We could not reach the server. Check your connection and try again." });
    }
  }

  // If sending fails, the visitor can send the same details from their own email app.
  const mailto = `mailto:${company.email}?subject=${encodeURIComponent(
    `Project enquiry: ${values.projectType || "General"}`
  )}&body=${encodeURIComponent(
    `Name: ${values.name}\nCompany: ${values.company}\nEmail: ${values.email}\n\n${values.message.slice(0, 1500)}`
  )}`;

  if (status.state === "sent")
    return (
      <div ref={done} tabIndex={-1} role="status" className="screen-in rounded-3xl border border-line bg-surface/80 p-8 backdrop-blur-xl md:p-12">
        <h3 className="text-3xl font-semibold">Message sent</h3>
        <p className="lede mt-3 text-mute">
          Thank you. Your enquiry is on its way to {company.email} and we will reply to the address you gave.
        </p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => setStatus({ state: "idle" })}>
          Send another message
        </button>
      </div>
    );

  const props = (key: keyof Enquiry) => ({
    id: `f-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `f-${key}-error` : undefined,
    className: `${field} ${errors[key] ? "border-[#ff6b81]" : "border-white/12"}`,
  });

  const label = (key: keyof Enquiry, text: string, optional = false) => (
    <label htmlFor={`f-${key}`} className="mb-2 block text-sm font-medium text-mute">
      {text}
      {optional && <span className="font-medium"> (optional)</span>}
    </label>
  );

  const error = (key: keyof Enquiry) =>
    errors[key] && (
      <p id={`f-${key}-error`} className="mt-1.5 text-sm font-medium text-[#ff8a9a]">
        {errors[key]}
      </p>
    );

  return (
    <form ref={form} onSubmit={submit} noValidate className="relative grid gap-x-5 gap-y-6 rounded-3xl border border-line bg-surface/95 p-6 shadow-[0_40px_120px_-40px_rgb(102_126_234/0.5)] backdrop-blur-xl sm:grid-cols-2 sm:p-10">
      <div>
        {label("name", "Name")}
        <input {...props("name")} autoComplete="name" maxLength={LIMITS.name} required />
        {error("name")}
      </div>
      <div>
        {label("email", "Work email")}
        <input {...props("email")} type="email" autoComplete="email" maxLength={LIMITS.email} required />
        {error("email")}
      </div>
      <div>
        {label("company", "Company", true)}
        <input {...props("company")} autoComplete="organization" maxLength={LIMITS.company} />
        {error("company")}
      </div>
      <div>
        {label("projectType", "Project type")}
        <select {...props("projectType")} required>
          <option value="">Choose one</option>
          {projectTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {error("projectType")}
      </div>
      <div className="sm:col-span-2">
        {label("message", "Project description")}
        <textarea {...props("message")} rows={4} maxLength={LIMITS.message} required />
        {error("message")}
      </div>

      <div className="absolute -left-[9999px]" aria-hidden>
        <label htmlFor="f-website">Leave this empty</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="sm:col-span-2">
        {status.state === "error" && (
          <div role="alert" className="mb-5 rounded-xl border border-[#ff6b81]/40 bg-[#ff6b81]/10 p-4 text-sm">
            <p>{status.message}</p>
            <p className="mt-1">
              Your details are still in the form.{" "}
              <a href={mailto} className="font-bold underline">
                Send them by email
              </a>{" "}
              or call{" "}
              <a href={company.phoneHref} className="font-bold underline">
                {company.phoneDisplay}
              </a>
              .
            </p>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button type="submit" className="btn btn-primary min-w-52" disabled={status.state === "sending"}>
            {status.state === "sending" ? "Sending message" : "Send message"}{status.state !== "sending" && <span className="arrow" aria-hidden>→</span>}
          </button>
          <p className="text-sm text-mute">
            We use your details only to respond. <a href="/privacy" className="underline">Privacy policy</a>
          </p>
        </div>
      </div>
    </form>
  );
}
