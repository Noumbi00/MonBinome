/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: {
    outputFileTracingIncludes: {
      "/": ["./data/private/**/*", "./data/mock/**/*"],
      "/api/lookup": ["./data/private/**/*", "./data/mock/**/*"],
      "/api/whatsapp": ["./data/private/**/*", "./data/mock/**/*"],
      "/api/photo": ["./joel.jpg"],
      "/api/icon": ["./icon.jpg", "./icon.png", "./icon.svg"],
      "/api/helper-bot": ["./data/public/**/*"],
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none';",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
