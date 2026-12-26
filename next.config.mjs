const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: { "/*": ["./data/repositories.json", "./data/momentum.json", "./config.json"] },
};

export default nextConfig;
