import Link from "next/link";
import { company, nav, products } from "@/content/site";
import { Logo } from "./brand/Logo";

export function Footer() {
  return (
    <footer className="relative z-[1] overflow-hidden border-t border-line pt-20 pb-8">
      <div className="shell relative">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display max-w-sm text-2xl leading-snug font-semibold">
              Software platforms and technology solutions, built in {company.address.region}.
            </p>
            <a href="/#contact" className="btn btn-primary mt-6">
              Start a Project <span className="arrow" aria-hidden>→</span>
            </a>
          </div>
          <Column title="Company">
            {nav.slice(1).map((n) => (
              <li key={n.id}>
                <Link href={`/#${n.id}`} className="link-line">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/careers" className="link-line">
                Careers
              </Link>
            </li>
          </Column>
          <Column title="Products">
            {products.map((p) => (
              <li key={p.id}>
                <Link href={`/#product-${p.id}`} className="link-line">
                  {p.name}
                </Link>
              </li>
            ))}
          </Column>
          <Column title="Connect">
            <li>
              <a href={`mailto:${company.email}`} className="link-line">
                {company.email}
              </a>
            </li>
            <li>
              <a href={company.phoneHref} className="link-line">
                {company.phoneDisplay}
              </a>
            </li>
            {company.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="link-line">
                  {s.label}
                </a>
              </li>
            ))}
          </Column>
        </div>

        <div data-parallax="8">
          <Logo className="mt-24 h-auto w-full text-white/[0.92]" />
        </div>

        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-6 font-mono text-xs text-mute">
          <p>
            © {new Date().getFullYear()} {company.legalName}
          </p>
          <p>CIN {company.cin}</p>
          <Link href="/privacy" className="link-line">
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-mono text-xs text-mute">{title}</h2>
      <ul className="mt-5 grid justify-items-start gap-3 text-fg/85">{children}</ul>
    </div>
  );
}
