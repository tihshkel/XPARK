import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@xpark/shared"],
  async redirects() {
    return [
      { source: "/app", destination: "/app/dashboard", permanent: false },
      { source: "/dashboard", destination: "/app/dashboard", permanent: false },
      { source: "/find", destination: "/app/find", permanent: false },
      { source: "/login", destination: "/auth/login", permanent: false },
      { source: "/register", destination: "/auth/register", permanent: false },
    ]
  },
};

export default nextConfig;
