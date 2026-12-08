import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import "@asvath/design-tokens/tokens.css";
import "@/styles/admin.css";
import { AdminShell } from "@/components/AdminShell";
import { currentSession } from "@/lib/server/context";
import { logoutAction } from "@/app/login/actions";

const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ASVATH — Administração", template: "%s · ASVATH Administração" },
  description: "Painel administrativo ASVATH (acesso restrito).",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#101010", width: "device-width", initialScale: 1 };

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await currentSession();
  return (
    <html lang="pt-PT" className={`${body.variable} ${mono.variable}`}>
      <body>
        {session ? (
          <AdminShell user={{ name: session.user.name, role: session.user.role }} csrf={session.csrfToken} logoutAction={logoutAction}>
            {children}
          </AdminShell>
        ) : (
          <div data-theme="light">
            <main id="conteudo" tabIndex={-1}>{children}</main>
          </div>
        )}
      </body>
    </html>
  );
}
