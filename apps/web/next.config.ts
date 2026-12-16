import type { NextConfig } from "next";

// CSP em modo REPORT-ONLY (Fase 3, etapa D). Não bloqueia nada: só reporta violações a /api/csp-report.
// Limitação conhecida: 'unsafe-inline' em script-src é necessário enquanto não houver nonce/hash para o script
// inline da introdução e para os scripts de hidratação do Next. A passagem a política estrita (nonce) tem custo
// de desempenho (renderização dinâmica) e exige validação visual: decisão a tomar com os relatórios reais.
const cspReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "media-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "report-uri /api/csp-report",
].join("; ");

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@asvath/design-tokens"],
  // «Rolote» deixou de ser um universo: o Restaurante é o serviço aprovado. Redirecção permanente (308).
  async redirects() {
    return [{ source: "/rolote", destination: "/restaurante", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy-Report-Only", value: cspReportOnly },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
        ],
      },
    ];
  },
};

export default config;
