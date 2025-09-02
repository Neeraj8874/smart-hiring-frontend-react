import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`,
      },
    ];
  },

  turbopack: {

    root: path.resolve(__dirname),
  },

  eslint: {

    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
