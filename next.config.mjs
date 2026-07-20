/** @type {import('next').NextConfig} */

// The live KOKO HMS backend. Override with API_PROXY_TARGET if it changes.
const API_ORIGIN =
  process.env.API_PROXY_TARGET || "https://api-kokostandard.calmglobal.com";

const nextConfig = {
  async rewrites() {
    // Dev proxy: the browser calls same-origin /api/portal/... (no CORS),
    // and Next forwards server-side to the real backend.
    return [
      {
        source: "/api/portal/:path*",
        destination: `${API_ORIGIN}/api/portal/:path*`,
      },
      {
        source: "/api/auth/:path*",
        destination: `${API_ORIGIN}/api/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
