import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { Cursor } from "@/components/Cursor";
import { Intro, introScript } from "@/components/Intro";
import { Motion } from "@/components/Motion";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Spark } from "@/components/spark/Spark";
import { company, description, siteUrl } from "@/content/site";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const title = "Golicit | Software products and technology solutions";

/**
 * Every refresh starts at the top of the page: the browser is told not to restore the old scroll position,
 * and a section link left in the address bar (such as #products) is dropped on reload. Following a link
 * to a section from another page still lands on that section.
 */
const scrollTopScript = `try{history.scrollRestoration="manual";var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"&&location.hash)history.replaceState(null,"",location.pathname+location.search);if(!location.hash)scrollTo(0,0)}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Golicit" },
  description,
  applicationName: company.name,
  openGraph: { type: "website", locale: "en_IN", siteName: company.name, title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#07060f", colorScheme: "dark" };

const organisation = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.name,
  legalName: company.legalName,
  url: siteUrl,
  logo: `${siteUrl}/brand/golicit-logo.svg`,
  foundingDate: String(company.foundedYear),
  email: company.email,
  telephone: company.phoneDisplay,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    addressLocality: company.address.locality,
    addressRegion: company.address.region,
    postalCode: company.address.postalCode,
    addressCountry: company.address.country,
  },
  sameAs: company.socials.map((s) => s.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scrollTopScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      {/* Browser extensions (for example ColorZilla) add attributes to <body> before React loads. */}
      <body suppressHydrationWarning>
        <Intro />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-fg focus:px-4 focus:py-3 focus:text-bg">
          Skip to content
        </a>
        <Header />
        <main id="main" className="relative z-[1]">
          {children}
        </main>
        <Footer />
        <Motion />
        <Spark />
        <Cursor />
        <div className="grain" aria-hidden />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }} />
      </body>
    </html>
  );
}
