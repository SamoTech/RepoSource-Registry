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
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/*": ["./data/repositories.json", "./data/momentum.json", "./config.json"],
  },
};

export default nextConfig;
