import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.15', '192.168.1.19', '192.168.1.3', '192.168.1.8', '192.168.1.14'],
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendUrl || process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
      return [];
    }
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${backendUrl}/api/main-platform/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
