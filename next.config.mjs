/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "consoft.vn",
      },
      {
        protocol: "https",
        hostname: "*.consoft.vn",
      },
      {
        protocol: "https",
        hostname: "cic.com.vn",
      },
      {
        protocol: "https",
        hostname: "*.cic.com.vn",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "16mb",
    },
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/vn/index.html", destination: "/", permanent: true },
      { source: "/en/index.html", destination: "/en", permanent: true },
      { source: "/tin-tuc.html", destination: "/tin-tuc", permanent: true },
      { source: "/lien-he.html", destination: "/lien-he", permanent: true },
      { source: "/contact.html", destination: "/en/contact", permanent: true },
      { source: "/dao-tao.html", destination: "/dao-tao", permanent: true },
      { source: "/tim-kiem.html", destination: "/tim-kiem", permanent: true },
      { source: "/cis.html", destination: "/san-pham/csi", permanent: true },
      { source: "/csi.html", destination: "/san-pham/csi", permanent: true },
      { source: "/plaxis.html", destination: "/san-pham/plaxis", permanent: true },
      { source: "/adapt.html", destination: "/san-pham/adapt", permanent: true },
      { source: "/autodesk.html", destination: "/san-pham/autodesk", permanent: true },
      { source: "/cad-cam.html", destination: "/san-pham/cad-cam", permanent: true },
      { source: "/san-pham-khac.html", destination: "/san-pham/sp-khac", permanent: true },
      { source: "/tuyen-dung.html", destination: "/gioi-thieu/tuyen-dung", permanent: true },
      { source: "/dich-vu-bao-tri.html", destination: "/dich-vu/bao-tri", permanent: true },
      { source: "/bang-gia.html", destination: "/lien-he", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' data: blob: https://*.supabase.co https:; font-src 'self' data:; frame-src 'self' https://maps.google.com https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com https://challenges.cloudflare.com; connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://*.google-analytics.com https://challenges.cloudflare.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
