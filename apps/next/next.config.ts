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
        source: "/worli-mahim/future-of-fishers",
        destination: "/stories/future-of-fishers",
        permanent: true,
      },
      {
        source: "/worli-mahim/koliwada-market",
        destination: "/stories/koliwada-market",
        permanent: true,
      },
      {
        source: "/worli-mahim/compensation",
        destination: "/stories/compensation",
        permanent: true,
      },
      {
        source: "/trombay-thane/natures-clock",
        destination: "/stories/natures-clock",
        permanent: true,
      },
      {
        source: "/trombay-thane/icebox-mystery",
        destination: "/stories/icebox-mystery",
        permanent: true,
      },
      {
        source: "/trombay-thane/muddy-futures",
        destination: "/stories/muddy-futures",
        permanent: true,
      },
      {
        source: "/trombay-thane/daily-dance-fish-market",
        destination: "/stories/daily-dance-fish-market",
        permanent: true,
      },
      {
        source: "/trombay-thane/marketplace",
        destination: "/stories/marketplace",
        permanent: true,
      },
      {
        source: "/trombay-thane/rhythms-of-the-:name(fish|sea)",
        destination: "/stories/rhythms-of-the-:name",
        permanent: true,
      },
      {
        source: "/video-essays/dolphins-remember",
        destination: "/stories/dolphins-remember",
        permanent: true,
      },
      {
        source: "/video-essays/bharpi-compensation",
        destination: "/stories/bharpai-compensation",
        permanent: true,
      },
      {
        // Photo essays keep the last part of their old address.
        source: "/trombay-photo-essays/:slug",
        destination: "/stories/:slug",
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
