/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        // 1. Catch any request starting with /api/v1
        source: '/api/v1/:path*',
        // 2. Proxy it to the real backend target (defaults to localhost if env is missing)
        destination: `${process.env.BACKEND_PROXY_TARGET || 'http://localhost:3001'}/api/v1/:path*`,
      },
    ];
  },
}

export default nextConfig;