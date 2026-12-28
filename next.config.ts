import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const dev = process.env.NODE_ENV === "development";

// Inline scripts stay allowed, because Next.js puts them in the ready-made pages.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Hostinger sets this itself; keeping it here makes local builds match.
  output: "standalone",
  poweredByHeader: false,
  images: { minimumCacheTTL: 60 * 60 * 24 * 31 },
  experimental: {
    // Room for one image or CV; the limits themselves are in lib/limits.ts.
    serverActions: { bodySizeLimit: "9mb" },
    // Hostinger blocks the local connections that the default strategy uses.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  // English pages have no prefix. This is done here and not in a proxy, because
  // a proxy rewrite loops when the host starts the server on 127.0.0.1.
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: false },
      { source: "/en/:path+", destination: "/:path+", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      { source: "/:path((?!(?:ar|en|admin|api|files|_next)(?:/|$)|.*\\..*).*)", destination: "/en/:path" },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default createNextIntlPlugin()(nextConfig);
