import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  distDir: 'docs',
  basePath: '/kimini-adventure',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
