import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Scans of the articles in the Worli Newspaper Archive.
    remotePatterns: [new URL("https://pad.ma/documents/**")],
  },
  // Addresses from the old Webflow site.
  async redirects() {
    return [
      {
        source: "/dahisar/a-walk-in-the-forest",
        destination: "/stories/a-walk-in-the-forest",
        permanent: true,
      },
      {
        source: "/dahisar-stories/:piece",
        destination: "/stories/a-walk-in-the-forest/:piece",
        permanent: true,
      },
      {
        source: "/dahisar/graph",
        destination: "/stories/ganpat-patil-life-cycle",
        permanent: true,
      },
      {
        source: "/worli-mahim/coast",
        destination: "/stories/accreting-mahim",
        permanent: true,
      },
      {
        source: "/worli-mahim/newspaper-articles",
        destination: "/stories/worli-newspaper-archive",
        permanent: true,
      },
      {
        source: "/worli-mahim/navigating-seascapes",
        destination: "/stories/navigating-seascapes",
        permanent: true,
      },
      {
        // Spelled like this on the old site.
        source: "/worli-mahim/navigating-seascapes-contet",
        destination: "/stories/navigating-seascapes",
        permanent: true,
      },
      {
        source: "/trombay-thane/bridges-that-disconnect",
        destination: "/stories/bridges-that-disconnect",
        permanent: true,
      },
      {
        // Old article addresses were numbered by import order, which can't be matched up.
        source: "/newspaper-archive-articles/:article",
        destination: "/stories/worli-newspaper-archive",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
