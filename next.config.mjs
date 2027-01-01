import createMDX from '@next/mdx';

/**
 * Static export config for GitHub Pages.
 *
 * The site is served from its own domain (`public/CNAME`), at the root, so `BASE_PATH`
 * is empty. Without the custom domain Pages would serve this repo as a project page
 * under `/maitrongthinh`; setting `BASE_PATH` in the deploy workflow covers that.
 *
 * `basePath` only rewrites what Next itself emits. Anything in `public/` referenced by
 * hand goes through `src/lib/asset.ts`.
 */
const basePath = process.env.BASE_PATH ?? '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath || undefined,
  // Notes are authored as `page.mdx` route files, so MDX has to be a page extension.
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  // GitHub Pages has no image optimization server.
  images: { unoptimized: true },
  // Emit `about/index.html` instead of `about.html` so static hosts resolve
  // clean URLs without a rewrite layer.
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

// No remark/rehype plugins: they would force the MDX loader out of its fast path
// and nothing here needs them yet.
const withMDX = createMDX({});

export default withMDX(nextConfig);
