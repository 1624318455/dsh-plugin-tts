// Host-backed UI preference persistence regression test (issue #16).
// Part A: Host routes + config/settings.json ui mirror.
// Part B: client boot/host-priority/migration/save/reset behavior with a
// mocked browser + fetch wired to the same contract.
//   node tests/ui-prefs.mjs
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.DSH_TTS_HOME = mkdtempSync(path.join(os.tmpdir(), 'dsh-ui-prefs-home-'));
const HOME = process.env.DSH_TTS_HOME;
try { Object.defineProperty(globalThis, 'navigator', { value: { language: 'zh-CN' }, configurable: true }); } catch (e) {}
const plugin = await import('../lib/index.mjs');

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

// ---------------- Part A: Host routes / file mirror ----------------
const routes = [];
const hostCtx = {
  get(name) {
    if (name === 'webServer') return { register(route) { routes.push(route); return () => {}; } };
    return undefined;
  },
  // Like cordis, run effect callbacks immediately (route registration now goes
  // through ctx.effect so route disposers are bound on the spot); skip the Edge
  // worker warm-up which is unrelated to this Host contract test.
  effect(fn, label) {
    if (typeof label === 'string' && /edge pool/.test(label)) return;
    fn?.();
  },
  on() { return () => {}; },
};
plugin.apply(hostCtx);
const uiGet = routes.find((r) => r.kind === 'exact' && r.path === '/dsh-tts-api/ui-prefs');
const uiSave = routes.find((r) => r.kind === 'exact' && r.path === '/dsh-tts-api/ui-prefs-save');

function mockReq(url, body) {
  const chunks = body === undefined ? [] : [Buffer.from(body)];
  return {
    url,
    method: body === undefined ? 'GET' : 'POST',
    [Symbol.asyncIterator]() {
      let i = 0;
      return { next: () => (i < chunks.length ? Promise.resolve({ value: chunks[i++], done: false }) : Promise.resolve({ done: true })) };
    }
  };
}
function mockRes() {
  return { headersSent: false, head: null, body: null, writeHead(code, headers) { this.head = { code, headers }; }, end(b) { this.body = b; } };
}
async function callHost(route, body) {
  const res = mockRes();
  await route.handler(mockReq(route.path, body === undefined ? undefined : JSON.stringify(body)), res);
  return { code: res.head && res.head.code, json: (() => { try { return JSON.parse(res.body); } catch (e) { return null; } })() };
}

let hostUi = null; // shared mock Host state for Part B
let calls = [];
try {
  check('ui-prefs routes registered', !!uiGet && !!uiSave);
  const g0 = await callHost(uiGet);
  check('ui-prefs GET starts null (never saved)', g0.code === 200 && g0.json && g0.json.ui === null, JSON.stringify(g0));
  const bad = await callHost(uiSave, { ui: ['not', 'an', 'object'] });
  check('ui-prefs-save rejects arrays/bad payloads', bad.code === 400, JSON.stringify(bad));
  const big = await callHost(uiSave, { ui: { x: 'a'.repeat(600 * 1024) } });
  check('ui-prefs-save rejects oversized snapshots', big.code === 400 || big.code === 413, String(big.code));
  const seed = {
    autoRead: true,
    voice: 'zh-CN-YunyangNeural',
    preprocess: [{ pattern: '（[^）]*）', replace: '', enabled: true }],
    voiceProfiles: [{ id: 'p1', name: 'A', sessionId: 'sess-1', provider: 'rvc', config: { model: '/m.pth' } }],
    rvc: { indexRate: 0.5 },
    notify: { enabled: true },
  };
  const s1 = await callHost(uiSave, { ui: seed });
  check('ui-prefs-save persists snapshot', s1.code === 200 && s1.json && s1.json.ok === true, JSON.stringify(s1));
  const g1 = await callHost(uiGet);
  check('ui-prefs GET returns persisted preprocess + voiceProfiles',
    g1.json && g1.json.ui && g1.json.ui.preprocess && g1.json.ui.preprocess[0].pattern === seed.preprocess[0].pattern &&
    g1.json.ui.voiceProfiles && g1.json.ui.voiceProfiles[0].sessionId === 'sess-1' && g1.json.ui.autoRead === true,
    JSON.stringify(g1.json).slice(0, 240));
  const file = path.join(HOME, 'config', 'settings.json');
  const onDisk = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  check('snapshot lives in config/settings.json under ui', !!onDisk && onDisk.ui && onDisk.ui.voice === 'zh-CN-YunyangNeural');
  const rvcSave = routes.find((r) => r.kind === 'exact' && r.path === '/dsh-tts-api/rvc-config-save');
  const rvcPrev = JSON.parse(readFileSync(file, 'utf8')).rvc || {};
  await callHost(rvcSave, { rvc: { baseUrl: 'http://127.0.0.1:4899' } });
  const g2 = await callHost(uiGet);
  check('saving service config keeps ui mirror intact', g2.json && g2.json.ui && g2.json.ui.voice === 'zh-CN-YunyangNeural');
  await callHost(rvcSave, { rvc: { baseUrl: rvcPrev.baseUrl || '', model: rvcPrev.model || '', index: rvcPrev.index || '' } });

  // ---------------- Part B: client persistence behavior ----------------
  const clientSrc = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'client.js'), 'utf8');

  const makeReact = () => ({
    createElement(type, props, ...children) { return { type, props: props || {}, children }; },
    Fragment: Symbol('Fragment'),
    useState: () => [undefined, () => {}],
    useEffect: () => {},
    useRef: () => ({ current: undefined }),
    useMemo: (f) => f(),
  });

  function makeBrowser(hostState, localSeed) {
    const memStore = new Map();
    if (localSeed) memStore.set('dsh-tts-settings', JSON.stringify(localSeed));
    const injected = [];
    const slots = {
      inject(slot, fn) { injected.push({ slot, fn }); },
      register(spec, component) { return component; },
    };
    const ctx = {
      get(name) { if (name === 'slots') return slots; return undefined; },
      effect(fn, label) {
        if (typeof label === 'string' && label.endsWith(': styles')) {
          try { fn(); } catch (e) {}
        }
      },
    };
    const win = {
      addEventListener() {}, removeEventListener() {},
      innerWidth: 1200, innerHeight: 800,
      AudioContext: function () {}, webkitAudioContext: function () {},
      confirm: () => true,
    };
    const doc = {
      documentElement: { clientWidth: 1200, clientHeight: 800 },
      createElement() { return { tagName: 'STYLE', style: {}, dataset: {}, textContent: '', setAttribute() {}, appendChild() {}, removeAttribute() {} }; },
      addEventListener() {}, removeEventListener() {},
      querySelectorAll() { return []; },
      body: { appendChild() {}, removeChild() {} },
      head: { appendChild() {}, removeChild() {} },
    };
    globalThis.document = doc;
    globalThis.window = win;
    globalThis.localStorage = {
      getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
      setItem: (k, v) => memStore.set(k, String(v)),
      removeItem: (k) => memStore.delete(k),
    };
    const fetchCalls = [];
    globalThis.fetch = (url, opts) => {
      const u = String(url);
      const method = (opts && opts.method) || 'GET';
      let body = null;
      if (opts && typeof opts.body === 'string') { try { body = JSON.parse(opts.body); } catch (e) {} }
      fetchCalls.push({ url: u, method, body });
      let data = {};
      if (u === '/dsh-tts-api/ui-prefs') data = { ui: hostState.ui };
      else if (u === '/dsh-tts-api/ui-prefs-save') {
        hostState.ui = body && body.ui ? body.ui : hostState.ui;
        data = { ok: true };
      } else if (u === '/dsh-tts-api/rvc-config') data = { rvc: {} };
      else if (u === '/dsh-tts-api/index-config') data = { index: {} };
      else if (u === '/dsh-tts-api/cosy-config') data = { cosy: {} };
      else if (u === '/dsh-tts-api/breeze-config') data = { breeze: {} };
      else if (u === '/dsh-tts-api/gsv-config') data = { gsv: {} };
      else if (u === '/dsh-tts-api/voice-pairs') data = { pairs: [] };
      else if (u === '/dsh-tts-api/cloud-config') data = { cloud: {} };
      return Promise.resolve({ json: () => Promise.resolve(data) });
    };
    win.__ModuleLoader__ = {
      load({ factory }) {
        const require_ = (name) => { if (name === 'react') return makeReact(); throw new Error('unknown require: ' + name); };
        const mod = factory(require_);
        mod.apply(ctx);
      },
    };
    const fn = new Function('window', 'navigator', 'document', 'Audio', clientSrc + '\n;return window.__ModuleLoader__;');
    fn(win, globalThis.navigator, doc, function Audio() {});
    return { win, memStore, fetchCalls };
  }
  const settle = async (win) => {
    try { await win.__dshTtsSettings.flushHost(); } catch (e) {}
    await new Promise((r) => setTimeout(r, 20));
    try { await win.__dshTtsSettings.flushHost(); } catch (e) {}
  };

  // A. localStorage wiped, Host snapshot present -> Host restores everything.
  hostUi = seed;
  calls = [];
  {
    const b = makeBrowser({ ui: seed }, null);
    await settle(b.win);
    const s = b.win.__dshTtsSettings.get();
    const ls = b.memStore.get('dsh-tts-settings');
    check('A. host snapshot restores settings after localStorage loss',
      s.autoRead === true && s.voice === 'zh-CN-YunyangNeural' && s.preprocess[0].pattern === seed.preprocess[0].pattern &&
      s.voiceProfiles[0].sessionId === 'sess-1' && !!ls,
      JSON.stringify({ autoRead: s.autoRead, voice: s.voice, preprocess: s.preprocess, ls: !!ls }));
  }
  // B. Host snapshot wins over stale localStorage (file first, localStorage fallback).
  hostUi = { autoRead: true, voice: 'zh-CN-YunyangNeural', preprocess: [{ pattern: 'HOST_RULE', replace: '', enabled: true }] };
  {
    const b = makeBrowser({ ui: hostUi }, { autoRead: false, voice: 'zh-CN-XiaoxuanNeural', preprocess: [{ pattern: 'LOCAL_RULE', replace: '', enabled: true }] });
    await settle(b.win);
    const s = b.win.__dshTtsSettings.get();
    const ls = JSON.parse(b.memStore.get('dsh-tts-settings'));
    check('B. host file takes priority over stale localStorage',
      s.autoRead === true && s.voice === 'zh-CN-YunyangNeural' && s.preprocess[0].pattern === 'HOST_RULE' && ls.preprocess[0].pattern === 'HOST_RULE',
      JSON.stringify({ s: { autoRead: s.autoRead, voice: s.voice, rule: s.preprocess[0] }, lsRule: ls.preprocess[0] }));
  }
  // C. Host has no snapshot yet -> migrate existing localStorage prefs to Host.
  {
    const hostState = { ui: null };
    const local = { autoRead: true, voice: 'zh-CN-YunxiNeural', preprocess: [{ pattern: 'OLD_RULE', replace: '', enabled: true }] };
    const b = makeBrowser(hostState, local);
    await settle(b.win);
    const post = b.fetchCalls.find((c) => c.url === '/dsh-tts-api/ui-prefs-save' && c.method === 'POST');
    check('C. first run migrates localStorage snapshot to Host',
      !!post && post.body.ui.autoRead === true && post.body.ui.voice === 'zh-CN-YunxiNeural' &&
      !!hostState.ui && Array.isArray(hostState.ui.preprocess) && !!hostState.ui.preprocess[0] && hostState.ui.preprocess[0].pattern === 'OLD_RULE',
      JSON.stringify({ postUi: post && post.body.ui, hostUi: hostState.ui }));
  }
  // D. save() writes both localStorage and Host, and strips Host service keys / secrets.
  hostUi = null;
  {
    const b = makeBrowser({ ui: null }, null);
    await settle(b.win);
    b.win.__dshTtsPreprocess.set([{ pattern: '（[^）]*）', replace: '', enabled: true }]);
    b.win.__dshTtsSettings.save('preprocess');
    await settle(b.win);
    const ls = JSON.parse(b.memStore.get('dsh-tts-settings'));
    const post = [...b.fetchCalls].reverse().find((c) => c.url === '/dsh-tts-api/ui-prefs-save' && c.method === 'POST');
    const ui = post && post.body && post.body.ui;
    check('D. save() mirrors UI prefs to both localStorage and Host',
      ls.preprocess[0].pattern === '（[^）]*）' && ui && ui.preprocess && ui.preprocess[0].pattern === '（[^）]*）' &&
      ui.rvc && !('baseUrl' in ui.rvc) && !('model' in ui.rvc) && !('index' in ui.rvc) && !('apiKey' in (ui.cloud || {})),
      JSON.stringify({ lsRule: ls.preprocess[0], uiRule: ui && ui.preprocess && ui.preprocess[0], rvc: ui && ui.rvc, cloud: ui && ui.cloud }));
  }
  // E. reset() clears localStorage and overwrites Host with defaults (no stale resurrection).
  hostUi = seed;
  {
    const b = makeBrowser({ ui: seed }, null);
    await settle(b.win);
    check('E0. host prefs loaded before reset', b.win.__dshTtsSettings.get().autoRead === true);
    b.win.__dshTtsSettings.reset();
    await settle(b.win);
    const post = [...b.fetchCalls].reverse().find((c) => c.url === '/dsh-tts-api/ui-prefs-save' && c.method === 'POST');
    const ui = post && post.body && post.body.ui;
    check('E. reset() mirrors default snapshot to Host and clears localStorage',
      !b.memStore.has('dsh-tts-settings') && ui && ui.autoRead === false &&
      ui.voice === 'zh-CN-XiaoxuanNeural' && Array.isArray(ui.preprocess) && ui.preprocess.length === 0,
      JSON.stringify({ ls: b.memStore.has('dsh-tts-settings'), autoRead: ui && ui.autoRead, voice: ui && ui.voice, preprocess: ui && ui.preprocess }));
  }
} catch (e) {
  check('ui-prefs test completed without unexpected error', false, String(e && e.stack || e));
} finally {
  try { rmSync(HOME, { recursive: true, force: true }); } catch (e) {}
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} ui-prefs checks passed`);
process.exit(failed === 0 ? 0 : 1);
