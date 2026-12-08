import type { Metadata } from "next";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { Products } from "@/components/sections/Products";
import { Solutions } from "@/components/sections/Solutions";
import { Technology } from "@/components/sections/Technology";
import { Why } from "@/components/sections/Why";
import { Work } from "@/components/sections/Work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Solutions />
      <Products />
      <Work />
      <Technology />
      <Process />
      <Why />
      <Contact />
    </>
  );
}
