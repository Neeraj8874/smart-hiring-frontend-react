import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure Turbopack treats this directory as the workspace root
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`, // proxy to backend
      },
    ];
  },
  turbopack: {
    root: __dirname,
  },

  eslint: {

    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
