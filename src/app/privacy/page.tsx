import type { Metadata } from "next";
import { company } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Golicit Services Private Limited collects, uses and protects your information.",
  alternates: { canonical: "/privacy" },
};

// Carried over from the previous golicit.in policy.
const sections: { title: string; intro?: string; items?: string[]; after?: string }[] = [
  {
    title: "Information we collect",
    intro: "We may collect personal and non-personal information from you, including but not limited to:",
    items: ["Name, email address, contact details", "Organisation or institution information", "IP address and browser type", "Usage data and cookies", "Any data submitted via forms or communications"],
  },
  {
    title: "How we use your information",
    intro: "We use the information collected to:",
    items: ["Provide, maintain and improve our services", "Respond to inquiries or support requests", "Send administrative or promotional communications (with consent)", "Ensure security and prevent fraud", "Comply with legal obligations"],
  },
  {
    title: "Data sharing and disclosure",
    intro: "We do not sell your personal information. We may share your data with:",
    items: ["Trusted third-party service providers assisting with operations", "Legal authorities if required by law or regulation", "Internal teams for customer support and service delivery"],
  },
  { title: "Data security", intro: "We implement appropriate technical and organisational measures to safeguard your data against unauthorised access, alteration or disclosure." },
  { title: "Cookies and tracking", intro: "We use cookies and similar technologies to enhance your user experience, analyse site traffic and provide personalised content. You can manage cookie preferences through your browser settings." },
  {
    title: "Your rights",
    intro: "Depending on your jurisdiction, you may have rights to:",
    items: ["Access or update your personal data", "Request data deletion", "Withdraw consent at any time"],
    after: `To exercise these rights, contact us at ${company.email}.`,
  },
  { title: "Third-party links", intro: "Our website may contain links to third-party websites. We are not responsible for their content or privacy practices. We recommend reviewing their privacy policies separately." },
  { title: "Children's privacy", intro: "Our services are not directed to individuals under the age of 18. We do not knowingly collect personal data from children." },
  { title: "Updates to this policy", intro: "We may update this policy from time to time. The current version is always published on this page." },
];

export default function Privacy() {
  const { address } = company;
  return (
    <div className="shell pt-36 pb-24">
      <article className="max-w-2xl">
        <h1 className="h-section">Privacy policy</h1>
        {sections.map((s) => (
          <section key={s.title} className="mt-10 leading-relaxed">
            <h2 className="text-xl font-semibold">{s.title}</h2>
            {s.intro && <p className="mt-3">{s.intro}</p>}
            {s.items && (
              <ul className="mt-3 list-disc pl-5">
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            )}
            {s.after && <p className="mt-3">{s.after}</p>}
          </section>
        ))}
        <section className="mt-10 leading-relaxed">
          <h2 className="text-xl font-semibold">Contact us</h2>
          <p className="mt-3">
            {company.legalName}
            <br />
            {address.street}, {address.locality}, {address.region} {address.postalCode}
            <br />
            <a href={`mailto:${company.email}`} className="font-bold underline">
              {company.email}
            </a>
            <br />
            <a href={company.phoneHref} className="font-bold underline">
              {company.phoneDisplay}
            </a>
          </p>
        </section>
      </article>
    </div>
  );
}
