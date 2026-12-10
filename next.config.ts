import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Cache Components dimatikan: layout aplikasi membaca sesi dari cookie,
     sehingga route harus dirender dinamis seperti pada Next.js klasik. */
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
