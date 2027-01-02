const basePath = process.env.HUB_BASE_PATH ?? "/tools/repo-registry";

const nextConfig = {
  // The Hub strips this prefix on the way to Pages. Next must retain it in
  // client navigation, preload URLs and the chunk loader.
  basePath,
  env: {
    NEXT_PUBLIC_HUB_BASE_PATH: basePath,
  },
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
