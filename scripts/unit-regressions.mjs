// Bundles scripts/unit/regressions.test.ts with esbuild (shipped with Vite)
// and runs it in Node. No browser or build step required.
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const outfile = path.resolve('.gauntlet/unit/regressions.mjs');
await mkdir(path.dirname(outfile), { recursive: true });
await build({
  entryPoints: ['scripts/unit/regressions.test.ts'],
  bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'warning',
  // Vite-only features: `?raw` markdown imports and import.meta.env.
  loader: { '.md': 'text' },
  define: { 'import.meta.env.BASE_URL': '"/"' },
  plugins: [{ name: 'raw', setup(b) { b.onResolve({ filter: /\?raw$/ }, args => ({ path: path.resolve(args.resolveDir, args.path.replace(/\?raw$/, '')) })); } }],
});
await import(pathToFileURL(outfile).href);
