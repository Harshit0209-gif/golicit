import { Split } from "../Split";
import { ProductShowcase } from "./ProductLaunch";

export function Products() {
  return (
    <section id="products" className="relative">
      <div className="relative overflow-hidden pt-28 pb-6 md:pt-40 md:pb-8">
        <div className="shell relative text-center">
          <h2 className="h-section mx-auto max-w-5xl" data-split>
            <Split text="We don't only build for others. We build our own." />
          </h2>
          <p className="lede mx-auto mt-8 text-mute" data-reveal>
            Three management platforms for the sectors we know best, each running on our own cloud architecture.
          </p>
        </div>
      </div>

      <ProductShowcase />
    </section>
  );
}
