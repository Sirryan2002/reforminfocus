import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

// Supabase serves the database, auth and image storage.
const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
  : "https://*.supabase.co";

/**
 * Content Security Policy. Scripts may only come from this site. Inline
 * scripts are still allowed because Turbopack adds a small inline loader to
 * every page whose contents change between builds; locking that down would
 * need per-request nonces, which would stop pages from being served statically.
 * Vercel Analytics and Speed Insights load from this site's own /_vercel path.
 * Images may come from any https host, since articles can embed images by URL.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseOrigin} ${supabaseOrigin.replace("https://", "wss://")}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // The dev server needs eval and websockets for hot reload, so the CSP is production only.
  ...(isProduction ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }] : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Machine-readable files, generated from the database by API routes.
  async rewrites() {
    return [
      { source: "/sitemap.xml", destination: "/api/sitemap.xml" },
      { source: "/feed.xml", destination: "/api/feed.xml" },
      { source: "/llms.txt", destination: "/api/llms.txt" },
      { source: "/.well-known/security.txt", destination: "/api/security.txt" },
      // Plain Markdown copy of an article, for AI agents: /articles/<slug>.md
      { source: "/articles/:slug([a-z0-9-]+)\\.md", destination: "/api/article-markdown/:slug" },
    ];
  },
};

export default nextConfig;
