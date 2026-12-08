import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@api-universe/curriculum', '@api-universe/design-tokens'],
  async redirects() {
    return [
      {
        source: '/3d-world',
        destination: '/2.5d-world',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
