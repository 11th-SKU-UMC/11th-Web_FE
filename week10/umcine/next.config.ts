import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  async rewrites() {
    return [
      {
        source: "/backend-api/:path*",
        destination: "http://16.178.41.221:8080/:path*",
      },
    ];
  },
};

export default nextConfig;