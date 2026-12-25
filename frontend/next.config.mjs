import { apiOrigin } from "./lib/api-origin.mjs";

const nextConfig = {
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin()}/api/:path*`,
      },
    ];
  },
};
export default nextConfig;
