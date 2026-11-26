import type { NextConfig } from "next";

// Anti-clickjacking : seul le site lui-même et le Studio Sanity (Presentation / preview) peuvent l'afficher en iframe
const frameAncestors = [
  "'self'",
  "https://backoffice--rita.sanity.studio",
  // Studio ouvert depuis le dashboard Sanity : frame-ancestors vérifie toute la chaîne de parents
  "https://www.sanity.io",
  ...(process.env.NODE_ENV === "development" ? ["http://localhost:3333"] : []),
].join(" ");

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["192.168.1.64"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: `frame-ancestors ${frameAncestors}` },
          // Fallback navigateurs anciens ; ignoré par les navigateurs modernes quand frame-ancestors est présent
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { hostname: "cdn.sanity.io" },
      // { hostname: "source.unsplash.com" },
    ],
  },
};

export default nextConfig;
