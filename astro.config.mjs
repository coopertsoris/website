// @ts-check
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

/** @param {string[]} args */
const runGit = (args) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    throw new Error(`Unable to generate the site version from Git history: ${error}`);
  }
};

if (runGit(['rev-parse', '--is-shallow-repository']) === 'true') {
  try {
    execFileSync('git', ['fetch', '--unshallow', '--tags', '--prune', 'origin'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw new Error(`Unable to load complete Git history for the site version: ${error}`);
  }
}

const commitCount = runGit(['rev-list', '--count', 'HEAD']);
const articleUpdateCount = runGit(['rev-list', '--count', 'HEAD', '--', 'src/content/blog']);
const majorRevision = 1;
const configuredVersion = process.env.SITE_VERSION?.trim();
const siteVersion = configuredVersion || `v${majorRevision}.${commitCount}.${articleUpdateCount}`;

/** @param {string} directory @param {string} base @returns {string[]} */
const getPrivateBlogSlugs = (directory, base = directory) => {
  const slugs = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      slugs.push(...getPrivateBlogSlugs(path, base));
      continue;
    }

    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;

    const source = readFileSync(path, 'utf8');
    if (!/^publicOrPrivate:\s*private\s*$/m.test(source)) continue;

    const slug = relative(base, path)
      .replace(/\.md$/, '')
      .replaceAll('\\', '/');
    slugs.push(slug);
  }

  return slugs;
};

const privateBlogSlugs = getPrivateBlogSlugs('src/content/blog');

// https://astro.build/config
export default defineConfig({
  site: 'https://tsoris.com',
  integrations: [
    sitemap({
      filter: (page) => {
        const url = new URL(page);
        return !privateBlogSlugs.some((slug) =>
          url.pathname === `/blog/${slug}/` || url.pathname === `/blog/${slug}`,
        );
      },
    }),
  ],
  vite: {
    define: {
      'import.meta.env.SITE_VERSION': JSON.stringify(siteVersion),
    },
    server: {
      proxy: {
        '/api/fetchSystemStatus': {
          target: 'https://status.tsoris.com',
          changeOrigin: true,
          rewrite: () => '/api/status-summary',
        },
      },
    },
  },
});