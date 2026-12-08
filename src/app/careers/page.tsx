import type { Metadata } from "next";
import { company, openings } from "@/content/site";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at Golicit Services Pvt. Ltd. and how to apply.",
  alternates: { canonical: "/careers" },
};

const apply = (role: string) => `mailto:${company.email}?subject=${encodeURIComponent(`Application: ${role}`)}`;

export default function Careers() {
  return (
    <div className="shell pt-36 pb-24">
      <h1 className="h-section">Build with us</h1>
      <p className="lede mt-6 text-mute">
        We are a small team, so your work shows up in the product quickly. Apply by email with your resume.
      </p>

      <ul className="mt-14 border-t border-line">
        {openings.map((o) => (
          <li key={o.title} className="grid gap-6 border-b border-line py-10 md:grid-cols-[1fr_1.3fr_auto]">
            <div>
              <h2 className="text-2xl font-semibold">{o.title}</h2>
              <p className="mt-2 font-semibold text-mute">
                {o.location}, {o.type.toLowerCase()}
              </p>
            </div>
            <ul className="grid gap-2">
              {o.requirements.map((r) => (
                <li key={r} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 bg-violet" />
                  {r}
                </li>
              ))}
            </ul>
            <div>
              <a href={apply(o.title)} className="btn btn-primary">
                Apply by email
              </a>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-16 rounded-3xl border border-line bg-surface p-8 md:p-12">
        <h2 className="text-2xl font-semibold">Don&apos;t see your role?</h2>
        <p className="lede mt-3 text-mute">Send us your resume and we will keep you in mind for future openings.</p>
        <a href={apply("General")} className="btn btn-quiet mt-6">
          Send your resume
        </a>
      </div>
    </div>
  );
}
