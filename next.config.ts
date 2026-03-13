import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Avoid static prerendering issues with Supabase during build
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        pathname: '/7.x/**',
      },
    ],
  },
}

export default nextConfig
