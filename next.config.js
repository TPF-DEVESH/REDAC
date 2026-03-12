/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['mongoose', 'canvas', 'pdfkit', 'sharp'],
  },
  images: {
    domains: ['localhost'],
  },
  // Allow serving uploaded files
  async headers() {
    return [
      {
        source: '/uploads/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000' }],
      },
    ];
  },
};

module.exports = nextConfig;
