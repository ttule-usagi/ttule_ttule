import path from 'path';

import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  webpack(config) {
    // SVGR 로더 추가
    config.module.rules.push({
      test: /\.svg$/,
      include: [path.resolve(__dirname, 'assets')],
      use: [
        {
          loader: '@svgr/webpack',
          options: {
            icon: true,
            typescript: true,
          },
        },
      ],
    });
    return config;
  },

  turbopack: {
    rules: {
      './assets/**/*.svg': {
        loaders: [
          {
            loader: require.resolve('@svgr/webpack'),
            options: {
              icon: true,
              typescript: true,
            },
          },
        ],
        as: '*.js',
      },
    },
  },

  images: {
    localPatterns: [
      {
        pathname: '/images/**',
      },
      {
        pathname: '/api/map/**',
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
        port: '',
        pathname: '/ttule-media/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'maps.googleapis.com',
        port: '',
      },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/sourcemaps/uploading/bundler-plugin-options/

  org: 'leaf-4t',

  project: 'ttule',

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Uncomment to route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  // tunnelRoute: "/monitoring",

  webpack: {
    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  },
});
