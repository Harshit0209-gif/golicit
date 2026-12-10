"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { projectTypes } from "@/content/site";
import { validateEnquiry, type Enquiry } from "@/lib/enquiry";
import { SparkBody, type Face } from "./SparkBody";
import { FILL_EVENT } from "./events";
import { STOPS } from "./stops";

type Mode = "tip" | "tour" | "chat" | "done";
type Msg = { from: "spark" | "you"; text: string };
type Question = {
  key: keyof Enquiry;
  ask: (a: Partial<Enquiry>) => string;
  optional?: boolean;
  choices?: readonly string[];
  long?: boolean;
  type?: string;
  placeholder: string;
};

const first = (name?: string) => (name || "").trim().split(/\s+/)[0] || "there";

const QUESTIONS: Question[] = [
  { key: "name", ask: () => "Great! What's your name?", placeholder: "Your name" },
  { key: "email", ask: (a) => `Nice to meet you, ${first(a.name)}! Which email should we reply to?`, type: "email", placeholder: "name@company.com" },
  { key: "company", ask: () => "Which company or institution are you with? You can skip this one.", optional: true, placeholder: "Company or institution" },
  { key: "projectType", ask: () => "What would you like to build?", choices: projectTypes, placeholder: "" },
  { key: "message", ask: () => "Tell me a little about it: what should it do, and who will use it?", long: true, placeholder: "A few lines about your project" },
];

// Checks one answer with the same rules the form uses, by filling the other fields with valid values.
const SAMPLE: Enquiry = { name: "Ab", email: "a@b.co", company: "", projectType: projectTypes[0], message: "x".repeat(40) };
const errorFor = (key: keyof Enquiry, value: string) => validateEnquiry({ ...SAMPLE, [key]: value }).errors[key];

const lenisTo = (target: HTMLElement | number) => {
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement | number, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: typeof target === "number" ? 0 : -8 });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else target.scrollIntoView({ behavior: "smooth" });
};

/**
 * Spark, the site guide. A small orb that floats beside the page as you scroll, moves to a free spot in each
 * section and says what that section is about. It can take you on a tour, and at the end it offers to fill in
 * the contact form by asking a few questions. It never sends anything itself: the visitor presses Send.
 */
export function Spark() {
  const home = usePathname() === "/";
  const [ready, setReady] = useState(false);
  const [stop, setStop] = useState(0);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("tip");
  const [typed, setTyped] = useState(0);
  const [sleepy, setSleepy] = useState(false);
  const [phone, setPhone] = useState(false);

  // Chat
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Enquiry>>({});
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | undefined>();

  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const closedHere = useRef(-1);
  const stopRef = useRef(0);
  const modeRef = useRef<Mode>("tip");
  modeRef.current = mode;

  const s = STOPS[stop];
  const tipText =
    mode === "done" ? "All done! I've filled in the form for you. Check it over and press Send message when you're happy." : s.text;

  /* Appear once the opening curtain has lifted. */
  useEffect(() => {
    if (!home) return;
    const delay = document.documentElement.classList.contains("no-intro") ? 900 : 3600;
    const t = setTimeout(() => {
      setReady(true);
      setOpen(true);
    }, delay);
    return () => clearTimeout(t);
  }, [home]);

  /* Follow the page: work out the current section, and move towards its spot with a soft spring. */
  useEffect(() => {
    if (!ready) return;
    const el = box.current!;
    const faceEl = () => el.querySelector<SVGGElement>(".spark-face");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = { x: window.innerWidth - 70, y: window.innerHeight * 0.86 };
    const vel = { x: 0, y: 0 };
    const pointer = { x: pos.x - 200, y: pos.y - 80 };
    let lastY = window.scrollY;
    let scrollV = 0;
    let lastActive = performance.now();
    let last = performance.now();
    let raf = 0;
    let lookX = 0;
    let lookY = 0;

    const current = () => {
      const line = window.innerHeight * 0.45;
      let found = 0;
      STOPS.forEach((st, i) => {
        const node = document.getElementById(st.id);
        if (node && node.getBoundingClientRect().top <= line) found = i;
      });
      return found;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const small = W < 768;

      const sy = window.scrollY;
      scrollV += ((sy - lastY) / dt - scrollV) * Math.min(1, dt * 6);
      if (sy !== lastY) lastActive = now;
      lastY = sy;

      const idx = current();
      if (idx !== stopRef.current) {
        stopRef.current = idx;
        setStop(idx);
      }
      const st = STOPS[idx];

      // Target spot, trailing a little behind fast scrolling.
      let tx: number;
      let ty: number;
      if (small) {
        tx = W - 44;
        ty = H - 78;
      } else {
        tx = st.side === "right" ? W - 72 : 72;
        ty = Math.min(H - 76, Math.max(120, st.y * H));
      }
      const bob = still ? 0 : Math.sin(now / 700) * 5;
      ty += bob - Math.max(-36, Math.min(36, scrollV * 0.02));

      if (still) {
        pos.x = tx;
        pos.y = ty;
      } else {
        const ax = (tx - pos.x) * 26 - vel.x * 8.5;
        const ay = (ty - pos.y) * 26 - vel.y * 8.5;
        vel.x += ax * dt;
        vel.y += ay * dt;
        pos.x += vel.x * dt;
        pos.y += vel.y * dt;
      }
      const tilt = still ? 0 : Math.max(-18, Math.min(18, vel.x * 0.025));
      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      el.dataset.side = small ? "up" : pos.x > W / 2 ? "left" : "right";

      // Eyes follow the pointer.
      const dx = pointer.x - pos.x;
      const dy = pointer.y - pos.y;
      const d = Math.hypot(dx, dy) || 1;
      lookX += ((dx / d) * 2.6 - lookX) * Math.min(1, dt * 8);
      lookY += ((dy / d) * 2.2 - lookY) * Math.min(1, dt * 8);
      const f = faceEl();
      if (f) f.style.transform = `translate(${lookX.toFixed(2)}px, ${lookY.toFixed(2)}px)`;

      const asleep = now - lastActive > 40000 && modeRef.current !== "chat";
      setSleepy((was) => (was === asleep ? was : asleep));
      setPhone((was) => (was === small ? was : small));
    };

    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      lastActive = performance.now();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [ready]);

  /* A new section opens its tip, unless the visitor is chatting or closed the tip in this section. */
  useEffect(() => {
    if (!ready || mode === "chat") return;
    if (mode === "done") setMode("tip");
    if (closedHere.current !== stop) setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stop, ready]);

  /* Type the tip out, then tuck it away after a while if it asks nothing. */
  useEffect(() => {
    if (!open || mode === "chat") return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTyped(still ? tipText.length : 0);
    if (still) return;
    const id = setInterval(() => {
      setTyped((n) => {
        if (n >= tipText.length) clearInterval(id);
        return Math.min(tipText.length, n + 2);
      });
    }, 28);
    return () => clearInterval(id);
  }, [open, tipText, mode]);

  useEffect(() => {
    // Tips that ask something stay open on wide screens; on phones every tip tucks away so it never blocks the page.
    const asks = mode === "tour" || mode === "done" || (!!s.offer && !phone);
    if (!open || asks || typed < tipText.length) return;
    const t = setTimeout(() => setOpen(false), phone ? 8000 : 9000);
    return () => clearTimeout(t);
  }, [open, mode, s.offer, typed, tipText.length, phone]);

  /* Keep the chat scrolled to the newest message and the answer box focused. */
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
    if (mode === "chat") field.current?.focus({ preventScroll: true });
  }, [msgs, mode]);

  const close = useCallback(() => {
    closedHere.current = stopRef.current;
    setOpen(false);
    if (modeRef.current !== "tip") setMode("tip");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const next = () => {
    const i = Math.min(STOPS.length - 1, stop + 1);
    const node = document.getElementById(STOPS[i].id);
    if (node) lenisTo(node);
  };

  const startTour = () => {
    setMode("tour");
    next();
  };

  const startChat = () => {
    setMode("chat");
    setOpen(true);
    setStep(0);
    setAnswers({});
    setInput("");
    setError(undefined);
    setMsgs([{ from: "spark", text: QUESTIONS[0].ask({}) }]);
  };

  const toForm = (focusKey: keyof Enquiry | "submit") => {
    const form = document.querySelector<HTMLFormElement>("#contact form");
    if (!form) return;
    lenisTo(form);
    setTimeout(() => {
      const target = focusKey === "submit" ? form.querySelector<HTMLElement>("button[type=submit]") : (form.elements.namedItem(focusKey) as HTMLElement | null);
      target?.focus({ preventScroll: true });
    }, 1300);
  };

  const answer = (raw: string) => {
    const q = QUESTIONS[step];
    const value = raw.trim();
    if (q.optional && !value) {
      // Skipped
    } else {
      const problem = errorFor(q.key, value);
      if (problem) {
        setError(problem);
        return;
      }
    }
    const got = { ...answers, [q.key]: value };
    setAnswers(got);
    setError(undefined);
    setInput("");
    const said: Msg[] = [{ from: "you", text: value || "Skip" }];
    if (step + 1 < QUESTIONS.length) {
      setMsgs((m) => [...m, ...said, { from: "spark", text: QUESTIONS[step + 1].ask(got) }]);
      setStep(step + 1);
      return;
    }
    // Finished: hand the answers to the form and show it.
    window.dispatchEvent(new CustomEvent<Partial<Enquiry>>(FILL_EVENT, { detail: got }));
    setMsgs((m) => [...m, ...said]);
    setMode("done");
    setOpen(true);
    toForm("submit");
  };

  if (!home || !ready) return null;

  const q = QUESTIONS[step];
  const face: Face = sleepy && !open ? "sleep" : open && mode !== "chat" && typed < tipText.length ? "talk" : mode === "done" ? "excited" : s.face;

  return (
    <div ref={box} className="spark" data-open={open} data-mode={mode}>
      <button
        type="button"
        className="spark-blob"
        aria-label={open ? "Hide Spark's tip" : "Show Spark's tip"}
        aria-expanded={open}
        onClick={() => {
          if (open) close();
          else {
            closedHere.current = -1;
            setOpen(true);
          }
        }}
      >
        <SparkBody face={face} />
      </button>

      {open && (
        <div className={`spark-bubble ${mode === "chat" ? "spark-chat" : ""}`} role="dialog" aria-label="Spark, the site guide">
          <button type="button" className="spark-x" aria-label="Close" onClick={close}>
            ×
          </button>

          {mode === "chat" ? (
            <>
              <div ref={log} className="spark-log" aria-live="polite">
                {msgs.map((m, i) => (
                  <p key={i} className={m.from === "you" ? "spark-you" : "spark-me"}>
                    {m.text}
                  </p>
                ))}
              </div>
              {q.choices ? (
                <div className="spark-choices">
                  {q.choices.map((c) => (
                    <button key={c} type="button" onClick={() => answer(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  className="spark-ask"
                  onSubmit={(e) => {
                    e.preventDefault();
                    answer(input);
                  }}
                >
                  <label htmlFor="spark-answer" className="sr-only">
                    {q.ask(answers)}
                  </label>
                  {q.long ? (
                    <textarea
                      id="spark-answer"
                      ref={field}
                      rows={3}
                      value={input}
                      placeholder={q.placeholder}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          answer(input);
                        }
                      }}
                      aria-invalid={!!error}
                      aria-describedby={error ? "spark-error" : undefined}
                    />
                  ) : (
                    <input
                      id="spark-answer"
                      ref={field}
                      type={q.type || "text"}
                      value={input}
                      placeholder={q.placeholder}
                      autoComplete={q.key === "name" ? "name" : q.key === "email" ? "email" : q.key === "company" ? "organization" : "off"}
                      onChange={(e) => setInput(e.target.value)}
                      aria-invalid={!!error}
                      aria-describedby={error ? "spark-error" : undefined}
                    />
                  )}
                  <div className="spark-actions">
                    {q.optional && (
                      <button type="button" className="spark-btn spark-btn-ghost" onClick={() => answer("")}>
                        Skip
                      </button>
                    )}
                    <button type="submit" className="spark-btn">
                      {step + 1 < QUESTIONS.length ? "Next" : "Fill in the form"}
                    </button>
                  </div>
                </form>
              )}
              {error && (
                <p id="spark-error" className="spark-error" role="alert">
                  {error}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="spark-text">
                <span aria-hidden>{tipText.slice(0, typed)}</span>
                <span className="sr-only">{tipText}</span>
              </p>
              {mode === "tour" && (
                <div className="spark-actions">
                  {stop < STOPS.length - 1 ? (
                    <button type="button" className="spark-btn" onClick={next}>
                      Next
                    </button>
                  ) : (
                    <button type="button" className="spark-btn" onClick={startChat}>
                      Yes, let&apos;s chat
                    </button>
                  )}
                  <button type="button" className="spark-btn spark-btn-ghost" onClick={close}>
                    {stop < STOPS.length - 1 ? "Stop the tour" : "I'll type it"}
                  </button>
                </div>
              )}
              {mode === "tip" && s.offer === "tour" && (
                <div className="spark-actions">
                  <button type="button" className="spark-btn" onClick={startTour}>
                    Yes, show me!
                  </button>
                  <button type="button" className="spark-btn spark-btn-ghost" onClick={close}>
                    I&apos;ll explore
                  </button>
                </div>
              )}
              {mode === "tip" && s.offer === "chat" && (
                <div className="spark-actions">
                  <button type="button" className="spark-btn" onClick={startChat}>
                    Yes, let&apos;s chat
                  </button>
                  <button
                    type="button"
                    className="spark-btn spark-btn-ghost"
                    onClick={() => {
                      close();
                      toForm("name");
                    }}
                  >
                    I&apos;ll type it
                  </button>
                </div>
              )}
              {mode === "done" && (
                <div className="spark-actions">
                  <button type="button" className="spark-btn" onClick={startChat}>
                    Start over
                  </button>
                  <button type="button" className="spark-btn spark-btn-ghost" onClick={close}>
                    Thanks, Spark
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
