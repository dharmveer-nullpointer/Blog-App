const nextConfig = {
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `http://127.0.0.1:${process.env.BLOG_API_PORT || 4310}/api/:path*`,
      },
    ];
  },
};
export default nextConfig;
