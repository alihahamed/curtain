import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge would show inside every preview frame on the home page.
  devIndicators: false,
  // Films, stills and pictures keep their names when they are made again, so not for ever:
  // a day without asking, then the old one is shown while the new one is fetched.
  headers: async () => [
    {
      source: '/:dir(thumbs|demo|brands)/:file*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }],
    },
  ],
};

export default nextConfig;
