const nextConfig = {
  async redirects() {
    return [
      {
        source: "/llm-full.txt",
        destination: "/llms-full.txt",
        permanent: true,
      },
    ];
  },
  async headers() {
    const noindexHeaders = [{ key: "X-Robots-Tag", value: "noindex" }];
    const edgeCacheHeaders = [
      {
        key: "Cache-Control",
        value: "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    ];
    return [
      { source: "/api/v1/:path*", headers: noindexHeaders },
      { source: "/llms.txt", headers: noindexHeaders },
      { source: "/llms-full.txt", headers: noindexHeaders },
      { source: "/", headers: edgeCacheHeaders },
      { source: "/daily", headers: edgeCacheHeaders },
      { source: "/research", headers: edgeCacheHeaders },
      { source: "/quality", headers: edgeCacheHeaders },
      { source: "/repo/:path*", headers: edgeCacheHeaders },
      { source: "/compare", headers: edgeCacheHeaders },
      { source: "/search", headers: edgeCacheHeaders },
    ];
  },
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/*": ["./data/repositories.json", "./data/momentum.json", "./config.json"],
  },
};

export default nextConfig;
