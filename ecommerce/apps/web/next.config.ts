import type { NextConfig } from "next";
import { STATIC_IMAGE_WIDTHS } from "./src/lib/static-images";

/** Loja pronta, só arquivos (pnpm build:static). Sem isso, a loja completa com servidor. */
const staticSite = process.env.NEXT_PUBLIC_STATIC_SITE === "true";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
];

const common: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ["@lojas-tropical/shared", "@lojas-tropical/database"],
  serverExternalPackages: ["pg", "@prisma/adapter-pg"],
};

/**
 * Arquivos "*.server.ts(x)" são rotas que precisam de servidor (API, checkout, filtros no servidor);
 * "*.static.ts(x)" são as versões delas para a loja pronta. Cada build só enxerga as suas.
 */
const serverConfig: NextConfig = {
  ...common,
  pageExtensions: ["server.tsx", "server.ts", "tsx", "ts"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // Endereços do site anterior que ainda podem estar no Google ou em links compartilhados
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      {
        source: "/:page(politica-de-privacidade|politica-de-cookies|politica-de-trocas-e-reembolso|termos-de-uso).html",
        destination: "/:page",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

/** Cabeçalhos e endereços antigos da loja pronta ficam em static-site/_headers (Cloudflare Pages). */
const staticConfig: NextConfig = {
  ...common,
  output: "export",
  pageExtensions: ["static.tsx", "static.ts", "tsx", "ts"],
  images: {
    loader: "custom",
    loaderFile: "./src/lib/static-image-loader.ts",
    imageSizes: STATIC_IMAGE_WIDTHS.slice(0, 1),
    deviceSizes: STATIC_IMAGE_WIDTHS.slice(1),
  },
};

export default staticSite ? staticConfig : serverConfig;
