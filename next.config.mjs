const nextConfig = {
  // The Hub strips this prefix on the way to Pages. Next must retain it in
  // client navigation, preload URLs and the chunk loader.
  basePath: process.env.CF_PAGES === "1" ? "/tools/repo-registry" : "",
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
