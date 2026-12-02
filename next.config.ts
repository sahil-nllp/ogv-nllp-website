import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // /projects was renamed to /ventures
      { source: '/projects', destination: '/ventures', statusCode: 301 },
      { source: '/projects/:path*', destination: '/ventures/:path*', statusCode: 301 },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
