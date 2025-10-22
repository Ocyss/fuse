import { build } from 'bun';
import type { ServerWebSocket } from 'bun';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { watch } from 'node:fs';
import crypto from 'node:crypto';

const ENTRY = join(process.cwd(), 'src', 'script', 'index.ts');
const OUT_DIR = join(process.cwd(), 'dist', 'script');
const LOADER_FILE = join(OUT_DIR, 'inject.user.js');
const WS_PORT = Number(process.env.SCRIPT_WS_PORT || 5178);
const DEV_ENTRY = join(process.cwd(), 'script', 'dev_entry.ts');

type HotMessage = { type: 'update'; code: string; hash: string };

async function buildLoader(wsUrl: string, initialCode: string, initialHash: string) {
  const result = await build({
    entrypoints: [DEV_ENTRY],
    target: 'browser',
    minify: false,
    sourcemap: 'inline',
    format: 'esm',
    define: {
      WS_URL: JSON.stringify(wsUrl),
      INITIAL_HASH: JSON.stringify(initialHash),
      INITIAL_CODE: JSON.stringify(initialCode),
      'process.env.NODE_ENV': JSON.stringify('development'),
    },
  });
  const js = result.outputs.find((o) => o.path.endsWith('.js'));
  if (!js) throw new Error('No JS output from dev entry');
  return await js.text();
}

async function bundleDev() {
  const result = await build({
    entrypoints: [ENTRY],
    target: 'browser',
    minify: false,
    sourcemap: 'inline',
    format: 'esm',
    define: { 'process.env.NODE_ENV': JSON.stringify('development') },
  });
  const js = result.outputs.find((o) => o.path.endsWith('.js'));
  if (!js) throw new Error('No JS output');
  return await js.text();
}

function startWsServer(onOpenSend: () => { code: string; hash: string } | undefined) {
  const clients = new Set<ServerWebSocket<unknown>>();
  const server = Bun.serve({
    port: WS_PORT,
    fetch(req, server) {
      if (server.upgrade(req, { data: undefined })) return undefined as unknown as Response;
      return new Response('Upgrade Required', { status: 426 });
    },
    websocket: {
      open(ws) {
        clients.add(ws);
        const payload = onOpenSend();
        if (payload && payload.code.length > 0) {
          const msg: HotMessage = { type: 'update', code: payload.code, hash: payload.hash };
          try { ws.send(JSON.stringify(msg)); } catch {}
        }
      },
      close(ws) { clients.delete(ws); },
      message() { /* ignore */ },
    },
  });
  console.log(`[script:dev] ws listening ws://127.0.0.1:${server.port}`);
  return { server, clients } as const;
}

async function pushUpdate(ctx: ReturnType<typeof startWsServer>, code: string, hash: string) {
  const msg: HotMessage = { type: 'update', code, hash };
  for (const ws of ctx.clients) {
    try { ws.send(JSON.stringify(msg)); } catch {}
  }
}

async function main() {
  let latestCode = '';
  let latestHash = '';
  const ctx = startWsServer(() => ({ code: latestCode, hash: latestHash }));
  const wsUrl = `ws://127.0.0.1:${Number(ctx.server.port ?? WS_PORT)}`;
  latestCode = await bundleDev();
  latestHash = crypto.createHash('sha1').update(latestCode).digest('hex');
  const loaderJs = await buildLoader(wsUrl, latestCode, latestHash);
  await mkdir(dirname(LOADER_FILE), { recursive: true });
  await writeFile(LOADER_FILE, loaderJs, 'utf8');
  await pushUpdate(ctx, latestCode, latestHash);

  const watcher = watch(join(process.cwd(), 'src', 'script'), { recursive: true });
  let debounceTimer: ReturnType<typeof setTimeout> | undefined;
  const rebuild = async () => {
    try {
      latestCode = await bundleDev();
      latestHash = crypto.createHash('sha1').update(latestCode).digest('hex');
      const loaderJs2 = await buildLoader(wsUrl, latestCode, latestHash);
      await writeFile(LOADER_FILE, loaderJs2, 'utf8');
      await pushUpdate(ctx, latestCode, latestHash);
    } catch (e) {
      console.error('[script:dev] build error', e);
    }
  };
  watcher.on('change', () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(rebuild, 150);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


