/** @type {import('next').NextConfig} */
const nextConfig = {
  // Empty base URL = same-origin: the browser calls /api/* on this domain,
  // which vercel.json routes to the backend service. Set NEXT_PUBLIC_BASE_URL
  // only to point at an external API host.
  env: {
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL ?? "",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: [
        {
          loader: "@svgr/webpack",
          options: {
            icon: true, // Optional: This enables viewBox for SVGs
          },
        },
      ],
    }
  );

    return config;
  },
};

export default nextConfig;
