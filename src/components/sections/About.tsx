import { Split } from "../Split";
import { ProductCards } from "./ProductCards";

const STATEMENT =
  "Golicit was founded to simplify how institutions run. What began as a plan to build reliable ERP systems is now a technology company with its own platforms for education, healthcare and law, and a team that turns business requirements into software people rely on every working day.";

export function About() {
  return (
    <section id="about" className="relative overflow-hidden py-28 md:py-40">
      <div className="shell">
        <h2 className="h-section max-w-5xl" data-split>
          <Split text="More than technology. We build what comes next." />
        </h2>

        <div className="mt-20 grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <p className="font-display text-[clamp(1.45rem,2.5vw,2.35rem)] leading-[1.25] font-medium tracking-tight" data-scrub-words>
            <Split text={STATEMENT} scrub />
          </p>
          <ProductCards />
        </div>
      </div>
    </section>
  );
}
