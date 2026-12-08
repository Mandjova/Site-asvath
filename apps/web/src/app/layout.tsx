import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Manrope } from "next/font/google";
import "@asvath/design-tokens/tokens.css";
import "@/styles/base.css";
import "@/styles/layout.css";
import "@/styles/sections.css";
import "@/styles/form.css";
import "@/styles/motion.css";
import "@/styles/intro.css";
import "@/styles/transition.css";
import "@/styles/particles.css";
import "@/styles/units.css";
import { SiteShell } from "@/components/SiteShell";
import { company, siteUrl } from "@/lib/site";

/** Tipografia: PROPOSTA (docs v0.9) — famílias candidatas, escolha final pendente de aprovação. */
const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "ASVATH — Architecture of Possibilities", template: "%s · ASVATH" },
  description: "ASVATH, Namibe, Angola: impressão e materiais promocionais, e aplicação de vinil em viaturas, vitrines e fachadas.",
  openGraph: { siteName: "ASVATH", locale: "pt_PT", type: "website" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
};

/** Decide, antes da pintura, a abertura: "skip" (movimento reduzido ou já vista), "lite" (equipamento limitado / poupança de dados) ou completa. */
const introScript = `(function(){try{var d=document.documentElement,m=matchMedia("(prefers-reduced-motion: reduce)").matches;if(m||sessionStorage.getItem("asv-intro")==="1"){d.setAttribute("data-intro","skip")}else{var n=navigator,c=n.connection;if((n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(c&&c.saveData)){d.setAttribute("data-intro","lite")}}}catch(e){}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.brand,
  legalName: company.legalName,
  url: siteUrl,
  email: company.email,
  telephone: company.phones.map((p) => p.tel),
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    addressLocality: company.address.locality,
    addressCountry: "AO",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <SiteShell>{children}</SiteShell>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
