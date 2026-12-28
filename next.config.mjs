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
    const headers = [{ key: "X-Robots-Tag", value: "noindex" }];
    return [
      { source: "/api/v1/:path*", headers },
      { source: "/llms.txt", headers },
      { source: "/llms-full.txt", headers },
    ];
  },
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/*": ["./data/repositories.json", "./data/momentum.json", "./config.json"],
  },
};

export default nextConfig;
