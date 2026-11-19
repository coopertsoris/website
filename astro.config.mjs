// @ts-check
import { execFileSync } from 'node:child_process';

import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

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

const commitCount = runGit(['rev-list', '--count', 'HEAD']);
const articleUpdateCount = runGit(['rev-list', '--count', 'HEAD', '--', 'src/content/blog']);
const siteVersion = `v0.${commitCount}.${articleUpdateCount}`;

// https://astro.build/config
export default defineConfig({
  adapter: cloudflare(),
  vite: {
    define: {
      'import.meta.env.SITE_VERSION': JSON.stringify(siteVersion),
    },
  },
});