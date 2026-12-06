
const isProd = process.env.NODE_ENV === "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: isProd ? "/Vlnexis-frontend" : "",
  trailingSlash: true,
  images: { unoptimized: true },
  reactCompiler: true,
  experimental: {
    agentUpgrade: "security",
  },
  env: {
    BACKEND_URL: process.env.BACKEND_URL,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;