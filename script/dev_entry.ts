// These are injected at build time via defines in script/dev.ts
declare const WS_URL: string;
declare const INITIAL_HASH: string;
declare const INITIAL_CODE: string;

(() => {
  let ws: WebSocket | undefined;
  let inst: any | undefined;
  let currentHash = INITIAL_HASH;

  async function injectFromCode(code: string) {
    try { inst?.cleanup?.(); } catch { }
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    try {
      const mod = await import(url + '#' + Date.now());
      const Cls = mod.default;
      inst = new Cls();
      await inst.init?.();
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // Immediately inject the initial code without waiting for WS
  void injectFromCode(INITIAL_CODE);

  function connect() {
    ws = new WebSocket(WS_URL);
    ws.onopen = () => { };
    ws.onclose = () => { setTimeout(connect, 1000); };
    ws.onmessage = async (ev) => {
      try {
        const msg = JSON.parse(ev.data as string) as { type?: string; code?: string; hash?: string };
        if (msg && msg.type === 'update' && typeof msg.code === 'string' && typeof msg.hash === 'string') {
          if (msg.hash === currentHash) return; // skip identical
          await injectFromCode(msg.code);
          currentHash = msg.hash;
        }
      } catch { }
    };
  }

  connect();
})();


