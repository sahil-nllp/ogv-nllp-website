import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // /projects was renamed to /ventures
      { source: '/projects', destination: '/ventures', statusCode: 301 },
      { source: '/projects/:path*', destination: '/ventures/:path*', statusCode: 301 },
      // /about is hidden for now (its page stays in app/about). Temporary, so search engines drop it
      // without treating it as moved for good. Delete this line to bring it back.
      { source: '/about', destination: '/', permanent: false },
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
