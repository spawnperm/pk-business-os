const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(__dirname, '../../'),
  async rewrites() {
    const apiUrl = process.env.CORE_API_URL || 'http://localhost:4000';
    return [
      { source: '/api/:path*', destination: `${apiUrl}/api/v1/:path*` },
    ];
  },
};

module.exports = nextConfig;
