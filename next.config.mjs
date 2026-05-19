/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ["framer-motion", "lucide-react"],
    serverComponentsExternalPackages: ["node:sqlite"],
  },
};

export default nextConfig;
