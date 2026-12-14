import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

await build({
  entryPoints: [path.join(ROOT, 'src/playground/app.ts')],
  bundle: true,
  format: 'iife',
  target: ['es2022'],
  minify: true,
  sourcemap: false,
  outfile: path.join(ROOT, 'docs/playground.js'),
  platform: 'browser',
});

const outBytes = readFileSync(path.join(ROOT, 'docs/playground.js')).byteLength;
console.log(`Built docs/playground.js (${(outBytes / 1024).toFixed(1)} KB, zero external runtime dependencies)`);
