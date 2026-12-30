import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Both pages were folded into /offerings; old links should still reach booking.
  async redirects() {
    return ['/schedule', '/classes'].map((source) => ({
      source,
      destination: '/offerings',
      permanent: false,
    }));
  },
};

export default nextConfig;
