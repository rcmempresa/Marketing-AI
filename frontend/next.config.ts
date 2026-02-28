import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  },
  images: {
    domains: ["placehold.co", "oaidalleapiprodscus.blob.core.windows.net"],
  },
};

export default nextConfig;
