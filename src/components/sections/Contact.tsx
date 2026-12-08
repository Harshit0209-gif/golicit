import { company } from "@/content/site";
import { Split } from "../Split";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const { address } = company;
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate overflow-hidden py-28 md:py-40">
      <div aria-hidden className="grid-bg absolute inset-0 -z-10 opacity-60" />
      <div className="shell grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div>
          <h2 id="contact-title" className="h-section" data-split>
            <Split text="Have an idea? Let's build something great." />
          </h2>
          <p className="lede mt-8 text-mute" data-reveal>
            Tell us what you are trying to do. A few lines about the problem is enough to start the conversation.
          </p>
          <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line" data-reveal>
            {[
              ["Email", <a key="e" href={`mailto:${company.email}`} className="link-line">{company.email}</a>],
              ["Phone", <a key="p" href={company.phoneHref} className="link-line">{company.phoneDisplay}</a>],
              [
                "Office",
                <address key="a" className="not-italic">
                  {address.street}, {address.locality}, {address.region} {address.postalCode}
                </address>,
              ],
            ].map(([k, v]) => (
              <div key={k as string} className="grid gap-1 bg-bg/80 px-6 py-5 backdrop-blur sm:grid-cols-[6rem_1fr] sm:items-center">
                <dt className="font-mono text-xs text-mute">{k}</dt>
                <dd className="text-lg font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-6 flex gap-2" data-reveal>
            {company.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="btn btn-ghost !min-h-10 !px-4 text-sm">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
