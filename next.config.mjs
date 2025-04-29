/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  outputFileTracingExcludes: {
    "*": ["./docs/"],
  },
};

export default nextConfig;
