import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure Turbopack treats this directory as the workspace root
  turbopack: {
    root: __dirname,
  },

  eslint: {

    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
