/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  outputFileTracingExcludes: {
    "*": ["./docs/"],
  },
  // Configuração explícita para o servidor
  experimental: {
    serverOptions: {
      hostname: '0.0.0.0',
      port: 3094,
    },
  },
};

export default nextConfig;
