// Edge TTS socket-reuse pool regression test (issue #17).
// Exercises the real Edge TTS endpoint through the Host route:
//   - consecutive utterances reuse one warm WebSocket (connections < sent)
//   - an in-flight pool request that loses its worker falls back to the stock
//     spawn path and still returns audio
//   node tests/edge-pool.mjs
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.DSH_TTS_HOME = mkdtempSync(path.join(os.tmpdir(), 'dsh-edge-pool-home-'));
const plugin = await import('../lib/index.mjs');

const routes = [];
const disposers = [];
function fakeCtx() {
  return {
    get(name) {
      if (name === 'webServer') {
        return {
          register(route) {
            routes.push(route);
            return () => {
              const i = routes.indexOf(route);
              if (i >= 0) routes.splice(i, 1);
            };
          }
        };
      }
      return undefined;
    },
    effect(fn) {
      const d = fn();
      if (typeof d === 'function') disposers.push(d);
    },
    on() { return () => {}; }
  };
}

function mockReq(url, body) {
  const chunks = body === undefined ? [] : [Buffer.from(body)];
  return {
    url,
    method: 'POST',
    [Symbol.asyncIterator]() {
      let i = 0;
      return {
        next: () => (i < chunks.length
          ? Promise.resolve({ value: chunks[i++], done: false })
          : Promise.resolve({ done: true }))
      };
    }
  };
}
function mockRes() {
  return {
    headersSent: false,
    head: null,
    body: null,
    writeHead(code, headers) { this.head = { code, headers }; },
    end(body) { this.body = body; }
  };
}
async function call(route, req) {
  const res = mockRes();
  await route.handler(req, res);
  return { code: res.head && res.head.code, body: res.body || '', json: (() => { try { return JSON.parse(res.body); } catch (e) { return null; } })() };
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

let exitCode = 0;
try {
  plugin.apply(fakeCtx());
  const speakRoute = routes.find((r) => r.kind === 'exact' && r.path === '/dsh-tts-api/speak');
  check('speak route registered', !!speakRoute);
  check('__test exposes edge pool diagnostics',
    plugin.__test && typeof plugin.__test.edgePoolInfo === 'function' && typeof plugin.__test.edgePoolStop === 'function');

  const callSpeak = async (text) => {
    const res = await call(speakRoute, mockReq('/dsh-tts-api/speak', JSON.stringify({
      text, voice: 'zh-CN-XiaoxuanNeural', provider: 'edge-tts', fresh: true
    })));
    return res;
  };

  // three real utterances in a row; the first queues behind apply()'s warm.
  const texts = ['池化测试第一句。', '池化测试第二句。', '池化测试第三句。'];
  const responses = [];
  for (const t of texts) responses.push(await callSpeak(t + Date.now()));
  check('three pooled Edge syntheses succeed',
    responses.every((r) => r.code === 200 && r.json && typeof r.json.url === 'string'),
    JSON.stringify(responses.map((r) => ({ code: r.code, url: r.json && r.json.url, error: r.json && r.json.error }))));

  const info = plugin.__test.edgePoolInfo();
  check('pool reuses a warm websocket across utterances (issue #17 fix)',
    info.active === true && info.connections >= 1 && info.sent >= 3 && info.connections < info.sent,
    JSON.stringify(info));

  // Force an in-flight pool failure: the request must fall back to the stock
  // spawn path, still return audio, and leave a diagnostic breadcrumb.
  const pending = callSpeak('兜底路径测试句子。' + Date.now());
  setTimeout(() => { try { plugin.__test.edgePoolStop('test: kill in-flight pool'); } catch (e) {} }, 60);
  const fallbackRes = await pending;
  check('in-flight pool loss falls back to stock spawn and still returns audio',
    fallbackRes.code === 200 && fallbackRes.json && typeof fallbackRes.json.url === 'string',
    JSON.stringify({ code: fallbackRes.code, body: fallbackRes.body.slice(0, 200) }));
  const after = plugin.__test.edgePoolInfo();
  check('fallback request did not silently use the stopped pool', after.active === false, JSON.stringify(after));
  try {
    const recentFile = path.join(process.env.DSH_TTS_HOME, 'cache', 'diag-recent.json');
    const recent = existsSync(recentFile) ? JSON.parse(readFileSync(recentFile, 'utf8')) : [];
    const hit = Array.isArray(recent) && recent.some((e) => e && e.stage === 'edge-pool' && /spawn fallback/.test(String(e.error || '')));
    check('fallback breadcrumb recorded in host diagnostics', hit, JSON.stringify(recent.slice(-3)));
  } catch (e) {
    check('fallback breadcrumb recorded in host diagnostics', false, String(e && e.message || e));
  }
} catch (e) {
  check('edge-pool test completed without unexpected error', false, String(e && e.stack || e));
} finally {
  for (const d of disposers) { try { d(); } catch (e) {} }
  try { rmSync(process.env.DSH_TTS_HOME, { recursive: true, force: true }); } catch (e) {}
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} edge-pool checks passed`);
exitCode = failed === 0 ? 0 : 1;
process.exit(exitCode);
