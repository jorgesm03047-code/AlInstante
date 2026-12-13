import type { NextConfig } from "next";

const lanHost = process.env.ALINSTANTE_DEV_HOST;
const isDev = process.env.NODE_ENV === "development";

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'" + (isDev ? " 'unsafe-eval'" : ""),
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const noStoreHeader = [{ key: "Cache-Control", value: "no-store, max-age=0" }];

const config: NextConfig = {
  poweredByHeader: false,
  ...(lanHost ? { allowedDevOrigins: [lanHost] } : {}),
  redirects() {
    return [{ source: "/demo/:path*", destination: "/login", permanent: false }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/panel", headers: noStoreHeader },
      { source: "/login", headers: noStoreHeader },
      { source: "/registro", headers: noStoreHeader },
      { source: "/api/pey", headers: noStoreHeader },
      { source: "/api/pago/:token", headers: noStoreHeader },
      { source: "/pagar/:token", headers: [
        ...noStoreHeader,
        { key: "Referrer-Policy", value: "no-referrer" },
      ] },
    ];
  },
};

export default config;
