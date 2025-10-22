import { build } from 'bun';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const PROD_ENTRY = join(process.cwd(), 'script', 'prod_entry.ts');
const OUT_FILE = join(process.cwd(), 'dist', 'script', 'inject.user.js');

async function main() {
  const result = await build({
    entrypoints: [PROD_ENTRY],
    target: 'browser',
    minify: true,
    sourcemap: 'external',
    naming: { entry: 'client.js' },
    format: 'iife',
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
    plugins: [],
  });

  const outfile = OUT_FILE;
  await mkdir(dirname(outfile), { recursive: true });
  const js = result.outputs.find((o) => o.path.endsWith('.js'));
  if (!js) throw new Error('No JS output');
  await writeFile(outfile, await js.text(), 'utf8');
  const map = result.outputs.find((o) => o.path.endsWith('.js.map'));
  if (map) await writeFile(outfile + '.map', await map.text(), 'utf8');
  console.log(`[script:build] wrote ${outfile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


