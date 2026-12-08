import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell flex min-h-[80svh] flex-col items-start justify-center pt-28 pb-20">
      <Logo markOnly className="h-24 w-auto" />
      <h1 className="h-section mt-10">This page isn&apos;t here</h1>
      <p className="lede mt-5 text-mute">The address may be old or mistyped. These will get you back on track.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          Go to the home page
        </Link>
        <Link href="/#products" className="btn btn-quiet">
          Explore our products
        </Link>
      </div>
    </div>
  );
}
