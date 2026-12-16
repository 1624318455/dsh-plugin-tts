// Loads lib/client.js in a mocked browser env, runs apply(), then renders each
// injected component with a minimal React shim to confirm the i18n refactor
// (t() everywhere + language switcher) does not crash at load/render time.
//   node tests/client-load.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const results = [];
function check(name, ok, detail) { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); }

// ---- minimal React shim (enough for client.js's createElement + hooks) ----
const states = new Map(); // hook memory keyed by componentId
function makeHookCtx() {
  let id = Math.random().toString(36).slice(2);
  let cursor = 0;
  const arr = states.get(id) || { mem: [] };
  states.set(id, arr);
  function useState(init) {
    const i = cursor++;
    if (!(i in arr.mem)) arr.mem[i] = typeof init === 'function' ? init() : init;
    const set = v => { arr.mem[i] = typeof v === 'function' ? v(arr.mem[i]) : v; };
    return [arr.mem[i], set];
  }
  const useEffect = (fn, deps) => { cursor += 1; return fn; }; // run nothing on demand
  const useRef = init => ({ current: init });
  const useMemo = (fn) => fn();
  const useStateForce = () => useState(0);
  return { id, useState, useEffect, useRef, useMemo, reset() { cursor = 0; } };
}

const react = {
  createElement(type, props, ...children) {
    // normalize children
    if (type === react.Fragment) return { type, props: props || {}, children };
    return { type, props: props || {}, children, $$node: true };
  },
  Fragment: Symbol('Fragment'),
  useState: () => { throw new Error('useState outside shim'); },
  useEffect: () => {},
  useRef: () => ({ current: undefined }),
  useMemo: f => f(),
};

// ---- browser globals ----
const injectedComponents = [];
const slots = {
  inject(slot, fn) { injectedComponents.push({ slot, fn }); },
  register(spec, component) { return component; }, // real host returns the registered component
};
// The style effect is the only one that runs at load: it is pure DOM
// construction and the one place the whole stylesheet can be silently lost.
// The others are recorded so a behavioural test can drive exactly one of them
// on demand (selection chip placement) against a deliberately small mock.
const injectedStyles = [];
const effects = [];
const ctx = {
  get(name) { if (name === 'slots') return slots; return undefined; },
  effect(fn, label) {
    effects.push({ fn, label: String(label) });
    if (typeof label === 'string' && label.endsWith(': styles')) fn();
  },
};
try { Object.defineProperty(globalThis, 'navigator', { value: { language: 'zh-CN' }, configurable: true }); }
catch (e) { /* already settable */ }
const pendingListeners = new Map();
const appendedNodes = [];
const addListener = (type, fn) => {
  const list = pendingListeners.get(type) || [];
  list.push(fn);
  pendingListeners.set(type, list);
};
globalThis.window = {
  addEventListener: addListener, removeEventListener() {},
  innerWidth: 1200, innerHeight: 800,
  AudioContext: function(){}, webkitAudioContext: function(){},
  confirm: () => true,
};
let mockBars = [];
globalThis.document = {
  documentElement: { clientWidth: 1200, clientHeight: 800 },
  createElement: tag => {
    const el = {
      tagName: String(tag).toUpperCase(), dataset: {}, style: {}, className: '', textContent: '',
      setAttribute(){}, appendChild(){}, removeChild(){}, pause(){}, removeAttribute(){},
      play: () => Promise.resolve(), addEventListener(){}, removeEventListener(){},
      contains() { return false; },
      getBoundingClientRect() {
        return this.__box || {
          left: 0, top: 0, width: this.tagName === 'DIV' ? 94 : 0,
          height: this.tagName === 'DIV' ? 32 : 0,
          right: this.tagName === 'DIV' ? 94 : 0,
          bottom: this.tagName === 'DIV' ? 32 : 0,
        };
      },
    };
    // insertCss builds a <style> then assigns textContent; capture the element
    // so the test can read back the sheet that would reach the document.
    if (el.tagName === 'STYLE') injectedStyles.push(el);
    return el;
  },
  addEventListener: addListener, removeEventListener() {},
  querySelectorAll() { return mockBars; },
  body: { appendChild(node) { appendedNodes.push(node); }, removeChild() {} },
  head: { appendChild() {}, removeChild() {} },
};
globalThis.Audio = function(){ this.play = () => Promise.resolve(); this.pause=()=>{}; this.setAttribute=()=>{}; this.removeAttribute=()=>{}; };
// in-memory localStorage so the i18n persistence (loadPersistedLang/setLang) works
const memStore = new Map();
globalThis.localStorage = {
  getItem: k => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => memStore.set(k, String(v)),
  removeItem: k => memStore.delete(k),
};

// ---- load the bundle ----
let failed = false;
const clientSrc = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'client.js'), 'utf8');
try {
  globalThis.window.__ModuleLoader__ = {
    load({ id, factory }) {
      // run factory with a require that returns our react shim
      const require_ = name => { if (name === 'react') return react; throw new Error('unknown require: ' + name); };
      const mod = factory(require_);
      if (!mod || !mod.apply) throw new Error('factory did not export apply');
      if (!Array.isArray(mod.inject) || !mod.inject.includes('slots'))
        throw new Error('factory must export inject including "slots" (fiber inject waiting)');
      globalThis.__dshTtsClientMod = mod;
      mod.apply(ctx);
    },
  };
  // evaluate client.js in this context
  const fn = new Function('window', 'navigator', 'document', 'Audio', clientSrc + '\n;return window.__ModuleLoader__;');
  globalThis.__dshTtsClientSrc = clientSrc;
  const ml = fn(globalThis.window, globalThis.navigator, globalThis.document, globalThis.Audio);
  check('client.js loads + apply() runs', injectedComponents.length > 0, `${injectedComponents.length} slot(s) injected`);
  check('client bundle exports inject with slots', Array.isArray(globalThis.__dshTtsClientMod?.inject) && globalThis.__dshTtsClientMod.inject.includes('slots'));

  // ---- the stylesheet that actually reaches the document ----
  // CSS is one `+`-joined literal. A stray double quote inside `content:""`
  // closes the string early, the rest of the line becomes a comment, and every
  // rule after it is dropped — while `node --check` stays green, because the
  // shortened literal is still valid JS. A regression here silently unstyles
  // the whole settings panel, so assert on the assembled sheet, not the source.
  const sheet = injectedStyles.length === 1 ? String(injectedStyles[0].textContent || '') : '';
  check('stylesheet is injected exactly once', injectedStyles.length === 1 && sheet.length > 0, `styles=${injectedStyles.length}`);
  check('stylesheet survives full concatenation', sheet.length > 20000, `len=${sheet.length}`);
  const openBraces = (sheet.match(/\{/g) || []).length;
  const closeBraces = (sheet.match(/\}/g) || []).length;
  check('stylesheet has no truncated rule', openBraces === closeBraces && sheet.trimEnd().endsWith('}'), `{=${openBraces} }=${closeBraces}`);
  check('stylesheet reaches its last rule', sheet.includes('.dsh-tts-nav-dd{flex-basis:132px;width:132px;min-width:104px}}') && sheet.includes('.dsh-tts-player-primary{'), sheet.slice(-60));
  check('stylesheet carries the picker and toast-layer rules', sheet.includes('.dsh-tts-dd-trigger{') && sheet.includes('overlayLayer'), undefined);

  // ---- i18n preference persistence (round-trip) ----
  try {
    const hooks = globalThis.window.__dshTtsI18n;
    check('i18n hook exposed for tests', !!hooks && typeof hooks.setLang === 'function');
    // switch to English -> must persist
    hooks.setLang('en');
    check('setLang("en") persists to localStorage', memStore.get('dsh-tts-lang') === 'en',
      'stored=' + memStore.get('dsh-tts-lang'));
    check('active locale resolves to en', hooks.current() === 'en', 'current()=' + hooks.current());
    // simulate reload by re-invoking the loader factory in a fresh module eval that
    // calls loadPersistedLang() from the same localStorage
    const src2 = globalThis.__dshTtsClientSrc;
    const fn2 = new Function('window', 'navigator', 'document', 'Audio', src2 + '\n;return window.__ModuleLoader__;');
    const ml2 = fn2(globalThis.window, globalThis.navigator, globalThis.document, globalThis.Audio);
    const I18N2 = globalThis.window.__dshTtsI18n;
    check('persisted language survives reload (lang=en)', I18N2.lang === 'en', 'lang=' + I18N2.lang);
    check('persisted language resolves to en after reload', I18N2.current() === 'en');
    // reset to auto for isolation
    hooks.setLang('auto');
  } catch (e) {
    check('i18n preference persistence round-trip', false, String(e && e.message || e));
  }

  // ---- settings persistence round-trip (voice/auto-read/provider/rvc) ----
  try {
    const S1 = globalThis.window.__dshTtsSettings;
    check('settings hook exposed for tests', !!S1 && typeof S1.get === 'function' && typeof S1.reset === 'function');
    // seed a "user-changed" snapshot into localStorage, then simulate a reload by
    // re-running the factory so loadSettings() applies it
    memStore.set('dsh-tts-settings', JSON.stringify({
      autoRead: true, voice: 'zh-CN-YunyangNeural', provider: 'rvc', rvcAutoFallback: true, rawMarkdown: true,
      notify: { enabled: true, approval: false, approvalResult: true, voice: 'zh-CN-YunxiNeural' },
      rvc: { baseUrl: 'http://127.0.0.1:9999', model: '/x.pth', indexRate: 0.5 },
    }));
    const srcS = globalThis.__dshTtsClientSrc;
    const fnS = new Function('window', 'navigator', 'document', 'Audio', srcS + '\n;return window.__ModuleLoader__;');
    const mlS = fnS(globalThis.window, globalThis.navigator, globalThis.document, globalThis.Audio);
    const S2 = globalThis.window.__dshTtsSettings;
    const s2 = S2.get();
    check('settings loaded from localStorage', s2.autoRead === true && s2.voice === 'zh-CN-YunyangNeural' && s2.provider === 'rvc', JSON.stringify(s2));
    check('rvcAutoFallback loaded from localStorage', s2.rvcAutoFallback === true, 'rvcAutoFallback=' + s2.rvcAutoFallback);
    check('notify settings loaded from localStorage', s2.notify.enabled === true && s2.notify.approval === false && s2.notify.approvalResult === true && s2.notify.voice === 'zh-CN-YunxiNeural', JSON.stringify(s2.notify));
    check('rvc settings loaded from localStorage', s2.rvc.baseUrl === 'http://127.0.0.1:9999' && s2.rvc.model === '/x.pth' && s2.rvc.indexRate === 0.5, JSON.stringify(s2.rvc));
    check('rawMarkdown loaded from localStorage', s2.rawMarkdown === true, 'rawMarkdown=' + s2.rawMarkdown);
    // layered storage: save() must NOT persist service-class keys to localStorage
    S2.save();
    try {
      const persisted = JSON.parse(memStore.get('dsh-tts-settings'));
      const hasService = persisted && persisted.rvc &&
        ('baseUrl' in persisted.rvc || 'model' in persisted.rvc || 'index' in persisted.rvc);
      check('save() strips Host service keys from localStorage', hasService === false, JSON.stringify(persisted.rvc));
      check('save() keeps UI prefs in localStorage', persisted.rawMarkdown === true && persisted.rvc.indexRate === 0.5, JSON.stringify(persisted));
    } catch (e) {
      check('save() strips Host service keys from localStorage', false, String(e && e.message || e));
    }
    // reset: restore defaults + drop stored settings
    S2.reset();
    const r = S2.get();
    check('reset restores defaults', r.autoRead === false && r.voice === 'zh-CN-XiaoxuanNeural' && r.provider === 'edge-tts' && r.rvcAutoFallback === false, JSON.stringify(r));
    check('reset restores notify defaults', r.notify.enabled === false && r.notify.approval === true && r.notify.approvalResult === false && r.notify.voice === 'zh-CN-XiaoxuanNeural', JSON.stringify(r.notify));
    check('reset clears stored settings', !memStore.has('dsh-tts-settings'));
    // corrupt stored JSON must not crash; falls back to defaults
    memStore.set('dsh-tts-settings', '{not json');
    const fnC = new Function('window', 'navigator', 'document', 'Audio', srcS + '\n;return window.__ModuleLoader__;');
    fnC(globalThis.window, globalThis.navigator, globalThis.document, globalThis.Audio);
    const S3 = globalThis.window.__dshTtsSettings;
    check('corrupt stored settings ignored (defaults)', S3.get().voice === 'zh-CN-XiaoxuanNeural');
    memStore.delete('dsh-tts-settings');
  } catch (e) {
    check('settings persistence round-trip', false, String(e && e.stack || e));
  }
} catch (e) {
  check('client.js loads + apply() runs', false, String(e && e.stack || e));
  failed = true;
}

// ---- render each injected component with the shim to catch t()/render errors ----
if (!failed) {
  for (const { slot, fn } of injectedComponents) {
    try {
      const Component = fn(); // fn returns a component function
      if (typeof Component !== 'function') { check(`render ${slot}`, false, 'slot fn did not return a component'); continue; }
      const h = makeHookCtx();
      let prev = react;
      // temporarily bind react hooks to the shim's hooks
      const originalReact = globalThis.__reactShim || react;
      // The component was defined against `react` from the factory closure. We can't
      // easily intercept that closure's react, but we CAN mock react's hooks via the
      // module-level `react` object we passed. Since useState threw by default, patch it:
      const orig = { useState: react.useState, useEffect: react.useEffect, useRef: react.useRef, useMemo: react.useMemo };
      react.useState = h.useState; react.useEffect = h.useEffect; react.useRef = h.useRef; react.useMemo = h.useMemo;
      const node = Component({
        useSession: sel => sel({ nodes: [] }),
        messageId: 'm1',
      });
      react.useState = orig.useState; react.useEffect = orig.useEffect; react.useRef = orig.useRef; react.useMemo = orig.useMemo;
      // `null` is a legitimate conditional render (e.g. the toast host when no
      // toast is active); only `undefined`/throw counts as broken.
      check(`render ${slot}`, node !== undefined, node === null ? '(conditional null)' : undefined);
    } catch (e) {
      check(`render ${slot}`, false, String(e && e.stack || e).slice(0, 200));
    }
  }
}

// P2-1: auto-read toggle is now a labeled pill (headphones + dot), distinct
// from a mic/speaker — verifies the reworked element structure renders.
{
  const comp = injectedComponents.find(c => c.slot === 'conversation.input.left');
  if (comp) {
    try {
      const h = makeHookCtx();
      const orig = { useState: react.useState, useEffect: react.useEffect, useRef: react.useRef, useMemo: react.useMemo };
      react.useState = h.useState; react.useEffect = h.useEffect; react.useRef = h.useRef; react.useMemo = h.useMemo;
      const node = comp.fn()({});
      react.useState = orig.useState; react.useEffect = orig.useEffect; react.useRef = orig.useRef; react.useMemo = orig.useMemo;
      const hasClass = (n, cls) => {
        if (!n) return false;
        if (n.props && n.props.className === cls) return true;
        const ch = n.children;
        if (Array.isArray(ch)) { for (const c of ch) { if (hasClass(c, cls)) return true; } }
        return false;
      };
      const pillRule = (clientSrc.match(/\.dsh-tts-auto-pill\{[^}]*\}/) || [''])[0];
      const seatOk = pillRule.includes('height:28px') && pillRule.includes('border-radius:var(--dsw-radius-sm)') &&
        pillRule.includes('background:transparent') && pillRule.includes('font-size:13px') &&
        !clientSrc.includes('dsh-tts-auto-dot') && /"aria-pressed": on \? "true" : "false"/.test(clientSrc);
      check('auto-read rendered as a 28px composer seat with explicit pressed state',
        hasClass(node, 'dsh-tts-auto-pill') && hasClass(node, 'dsh-tts-auto-label') && seatOk,
        seatOk ? undefined : pillRule.slice(0, 80));
    } catch (e) {
      check('auto-read rendered as a 28px composer seat with explicit pressed state', false, String(e && e.stack || e).slice(0, 200));
    }
  }
}

// Message action row: the read button is a stop toggle and the row never grows
// extra controls (pause/speed/progress moved to the floating player). Download
// failures use toasts instead of injecting an inline error into the host row.
{
  const start = clientSrc.indexOf('function ReadAloudButton(props)');
  const end = clientSrc.indexOf('slots.inject("conversation.chat.assistant-actions"', start);
  const body = start >= 0 && end > start ? clientSrc.slice(start, end) : '';
  const stableOk = !!body && !/const controls = isPlaying/.test(body) &&
    !/dsh-tts-mini-pause|dsh-tts-mini-speed|dsh-tts-chunk-pill|dsh-tts-dl-err/.test(body) &&
    (body.match(/className: "dsh-tts-action/g) || []).length === 2;
  const toggleOk = /if \(isPlaying\) \{\s*\/\/[^\n]*\n\s*stopSpeaking\(\);\s*return;/.test(body) || /if \(isPlaying\) \{\s*stopSpeaking\(\);\s*return;/.test(body);
  const toastOk = /const onDlError = msg => showToast\(/.test(body) && !/dlErr/.test(body);
  check('read-aloud action toggles stop without shifting the host action row', stableOk && toggleOk && toastOk,
    `stable=${stableOk} toggle=${toggleOk} toast=${toastOk}`);
}

// Toast: showToast() must render a visible toast node in shell.overlay with the
// message; dismissToast() must remove it. (This is the error-surfacing channel
// added for message read-aloud / auto-read failures + RVC fallback notices.)
{
  const toastApi = globalThis.window.__dshTtsToast;
  if (toastApi && typeof toastApi.show === 'function') {
    const hasClass = (n, cls) => {
      if (!n) return false;
      if (n.props && typeof n.props.className === "string" &&
          n.props.className.split(/\s+/).includes(cls)) return true;
      const ch = n.children;
      if (Array.isArray(ch)) { for (const c of ch) { if (hasClass(c, cls)) return true; } }
      return false;
    };
    const allText = n => {
      if (!n) return '';
      if (typeof n === 'string' || typeof n === 'number') return String(n);
      const ch = n.children;
      if (Array.isArray(ch)) return ch.map(allText).join('');
      return '';
    };
    const overlayComps = injectedComponents.filter(c => c.slot === 'shell.overlay');
    try {
      toastApi.show('语音合成失败：boom', 'error');
      // render with the shim hooks
      const h = makeHookCtx();
      const orig = { useState: react.useState, useEffect: react.useEffect, useRef: react.useRef, useMemo: react.useMemo };
      react.useState = h.useState; react.useEffect = h.useEffect; react.useRef = h.useRef; react.useMemo = h.useMemo;
      const rendered = overlayComps.map(({ fn }) => fn()({}));
      react.useState = orig.useState; react.useEffect = orig.useEffect; react.useRef = orig.useRef; react.useMemo = orig.useMemo;
      const toastNodes = rendered.filter(n => hasClass(n, 'dsh-tts-toast'));
      const withText = toastNodes.filter(n => allText(n).includes('语音合成失败：boom'));
      check('toast renders in shell.overlay with message', toastNodes.length >= 1 && withText.length >= 1,
        `toastNodes=${toastNodes.length} textFound=${withText.length}`);
      // dismiss -> no toast rendered anymore
      toastApi.dismiss();
      const h2 = makeHookCtx();
      const orig2 = { useState: react.useState, useEffect: react.useEffect, useRef: react.useRef, useMemo: react.useMemo };
      react.useState = h2.useState; react.useEffect = h2.useEffect; react.useRef = h2.useRef; react.useMemo = h2.useMemo;
      const rendered2 = overlayComps.map(({ fn }) => fn()({}));
      react.useState = orig2.useState; react.useEffect = orig2.useEffect; react.useRef = orig2.useRef; react.useMemo = orig2.useMemo;
      check('toast dismissed removes toast node', rendered2.filter(n => hasClass(n, 'dsh-tts-toast')).length === 0);
      // #13: only the stale *synthesis* toast is cleared by a later success.
      toastApi.showTagged('old failure', 'error', null, 'speak-error');
      const tagged = toastApi.current();
      toastApi.dismissTagged('other-tag');
      check('unrelated tag keeps the synthesis failure toast', toastApi.current() === tagged && !!tagged, '');
      toastApi.dismissTagged('speak-error');
      check('a later successful read clears the stale synthesis toast', toastApi.current() === null, '');
      toastApi.show('plain notice', 'warn');
      const notice = toastApi.current();
      toastApi.dismissTagged('speak-error');
      check('untagged notices are never cleared as stale synthesis errors', toastApi.current() === notice && !!notice, '');
      toastApi.dismiss();
    } catch (e) {
      check('toast renders + dismisses', false, String(e && e.stack || e).slice(0, 200));
    }
  } else {
    check('toast hook exposed (__dshTtsToast)', false, 'hook missing');
  }
}

// #12+ engine-agnostic per-session voice profiles: legacy migration, engine
// switching, explicit-fallback bypass, and global fallback when unbound.
{
  const api = globalThis.window.__dshTtsProfiles;
  if (api && typeof api.set === 'function') {
    // v0.12.0 shape ({ rvc }) must migrate to { provider: 'rvc', config }.
    api.set([{ id: 'old', name: 'legacy', sessionId: 's-legacy', rvc: { f0UpKey: -7 } }]);
    const legacy = api.active('s-legacy');
    check('legacy rvc-only profile migrates to provider+config',
      !!legacy && legacy.provider === 'rvc', JSON.stringify(legacy));

    // A profile may bind any engine, not just RVC.
    api.set([
      { id: 'g', name: 'gsv', sessionId: 's-g', provider: 'gpt-sovits', config: { refAudio: '/r.wav', speed: 1.2 } },
      { id: 'e', name: 'edge', sessionId: 's-e', provider: 'edge-tts', config: { voice: 'zh-CN-YunxiNeural' } },
    ]);
    const gp = api.active('s-g');
    const ep = api.active('s-e');
    const absent = api.active('s-none');
    check('profiles bind any engine and fall back to global when unbound',
      !!gp && gp.provider === 'gpt-sovits' &&
      !!ep && ep.provider === 'edge-tts' && absent === null,
      `g=${gp && gp.provider} e=${ep && ep.provider} absent=${absent}`);

    const listed = JSON.stringify(api.list());
    check('engine-agnostic profile list still hides session ids',
      listed.includes('s-g') === false && listed.includes('s-e') === false, listed);

    // Read-time merge: session profile overlays the effective engine config,
    // while an explicit provider override (RVC->Edge fallback) bypasses it.
    const profileMergeOk =
      clientSrc.includes('effectiveEngineConfig(useProvider, sid)') &&
      /function effectiveEngineConfig\(provider, sessionId\)/.test(clientSrc) &&
      /if \(!p \|\| p\.provider !== provider \|\| !p\.config\) return base/.test(clientSrc);
    const explicitBypassOk =
      /const useProvider = explicit/.test(clientSrc) &&
      /payload\.custom = Object\.assign\(\{\}, eff\)/.test(clientSrc);
    const engineBranchesOk =
      /payload\.custom = Object\.assign\(\{\}, eff, \{[\s\S]*?voice: eff\.voice \|\| voice/.test(clientSrc) &&
      clientSrc.includes('payload.voice = eff.voice || voice');
    check('engine-agnostic runtime override merges profile and bypasses on explicit fallback',
      profileMergeOk && explicitBypassOk && engineBranchesOk,
      `merge=${profileMergeOk} bypass=${explicitBypassOk} branches=${engineBranchesOk}`);

    // The profile manager lives outside the RVC section so every engine can see it.
    const panelOk = clientSrc.includes('profileSection,') &&
      clientSrc.includes('id: "dsh-tts-sec-profiles"') &&
      clientSrc.includes('t("rvc.profiles.sync")');
    check('voice-profile panel is engine-agnostic with a global-sync action', panelOk, '');

    // "Apply" must write the snapshot back into real global state. Edge and
    // Cloud hold the voice as a scalar (shared.voice / shared.cloud.voice), so
    // a generic object copy would silently do nothing for those two engines.
    const applyOk =
      /function applyProfileConfig\(provider, config\)/.test(clientSrc) &&
      /provider === "edge-tts"[\s\S]*?shared\.voice = config\.voice/.test(clientSrc) &&
      /const src = profileSource\(provider\);[\s\S]*?for \(const k in defs\) if \(k in config\) src\[k\] = config\[k\]/.test(clientSrc) &&
      clientSrc.includes('applyProfileConfig(target, p.config)') &&
      clientSrc.includes('t("rvc.profiles.apply")');
    check('apply profile writes Edge/Cloud scalar voices back to global settings', applyOk, '');

    // Download gate/file extension and the one-click Edge fallback must use the
    // session's effective engine, not the global provider picker.
    const effDecls = (clientSrc.match(/const effProvider = prof && PROFILE_PROVIDERS\.indexOf\(prof\.provider\)/g) || []).length;
    const downloadToastOk =
      /async function downloadText\(rawText, onError, sessionId\)/.test(clientSrc) &&
      effDecls >= 2 &&
      clientSrc.includes('downloadText(target, onDlError, sessionId)') &&
      /rpcSpeak\(plain, shared\.voice, null, \{ sessionId: sid \}\)/.test(clientSrc) &&
      /a\.download = effProvider/.test(clientSrc) &&
      /\["rvc", "index-tts2", "cosyvoice", "breeze-tts2", "google-cloud-tts", "gpt-sovits"\]\.indexOf\(effProvider\)/.test(clientSrc);
    check('download gate and Edge fallback toast use the effective session provider', downloadToastOk, `effDecls=${effDecls}`);

    api.save();
    let storedProfiles = null;
    try { storedProfiles = JSON.parse(localStorage.getItem('dsh-tts-settings') || 'null'); } catch (e) {}
    const saved = storedProfiles && storedProfiles.voiceProfiles;
    check('engine + config snapshot persist to settings storage',
      Array.isArray(saved) && saved.length === 2 &&
      saved[0].provider === 'gpt-sovits' && !!saved[0].config &&
      saved[1].provider === 'edge-tts' && saved[1].config.voice === 'zh-CN-YunxiNeural',
      JSON.stringify(saved));
    api.set([]);
  }
}

// #12: per-session RVC voice profiles resolve by opaque session id and fall
// back to the default when a session has no bound profile.
{
  const api = globalThis.window.__dshTtsProfiles;
  if (!api || typeof api.set !== 'function') {
    check('per-session voice profile hook exposed', false, 'hook missing');
  } else {
    api.set([
      { id: 'p1', name: 'A', sessionId: 's1', rvc: { f0UpKey: -4 } },
      { id: 'p2', name: 'B', sessionId: 's2', rvc: { f0UpKey: -2 } },
    ]);
    const a = api.active('s1');
    const b = api.active('s2');
    const none = api.active('s3');
    check('profiles resolve by session id with default fallback',
      !!a && a.id === 'p1' && !!b && b.id === 'p2' && none === null,
      `a=${a && a.id} b=${b && b.id} fallback=${none}`);
    check('profile rows never expose the raw session id',
      JSON.stringify(api.list()).includes('s1') === false, JSON.stringify(api.list()));
    api.save();
    let stored = null;
    try { stored = JSON.parse(localStorage.getItem('dsh-tts-settings') || 'null'); } catch (e) {}
    check('voice profiles persist to settings storage',
      !!stored && Array.isArray(stored.voiceProfiles) && stored.voiceProfiles.length === 2, '');
    api.set([]);
  }
}

// Settings tab renders the approval voice-alert module (title visible).
{
  const comp = injectedComponents.find(c => c.slot === 'settings.plugins.tab');
  if (comp) {
    try {
      const allText = n => {
        if (!n) return '';
        if (typeof n === 'string' || typeof n === 'number') return String(n);
        const ch = n.children;
        if (Array.isArray(ch)) return ch.map(allText).join('');
        return '';
      };
      const h = makeHookCtx();
      const orig = { useState: react.useState, useEffect: react.useEffect, useRef: react.useRef, useMemo: react.useMemo };
      react.useState = h.useState; react.useEffect = h.useEffect; react.useRef = h.useRef; react.useMemo = h.useMemo;
      const node = comp.fn()({ useSession: sel => sel({ nodes: [] }), messageId: 'm1' });
      react.useState = orig.useState; react.useEffect = orig.useEffect; react.useRef = orig.useRef; react.useMemo = orig.useMemo;
      // Boolean options are rendered as the shell's own switch (button[role=switch]),
      // never as a native checkbox whose label repeats the row title.
      const collectSwitches = n => {
        const out = [];
        const walk = x => {
          if (!x || typeof x !== 'object') return;
          // TtsSwitch is a plain function component with no hooks — evaluate it
          // so the assertion sees the real button[role=switch] it produces.
          if (typeof x.type === 'function' && x.props && x.props.checked !== undefined) {
            let sub = null;
            try { sub = x.type(x.props); } catch (e) { sub = null; }
            if (sub && sub.props && sub.props.role === 'switch') out.push({ props: sub.props, label: x.props.label });
            return;
          }
          if (x.props && x.props.role === 'switch') out.push(x);
          const ch = x.children;
          if (Array.isArray(ch)) ch.forEach(walk);
        };
        walk(n);
        return out;
      };
      const collectCheckboxes = n => {
        let count = 0;
        const walk = x => {
          if (!x || typeof x !== 'object') return;
          if (x.type === 'input' && x.props && x.props.type === 'checkbox') count += 1;
          const ch = x.children;
          if (Array.isArray(ch)) ch.forEach(walk);
        };
        walk(n);
        return count;
      };
      const switches = collectSwitches(node);
      const notifySwitch = switches.some(s => s.props['aria-label'] === '启用审批语音提醒');
      check('settings renders approval voice-alert module', allText(node).includes('事件语音提醒') && notifySwitch, `switches=${switches.length}`);
      check('settings uses switches instead of native checkboxes', switches.length >= 4 && collectCheckboxes(node) === 0, `switches=${switches.length} boxes=${collectCheckboxes(node)}`);
      check('switches expose aria-checked state', switches.every(s => s.props['aria-checked'] === 'true' || s.props['aria-checked'] === 'false'), undefined);
      // The switch is copied verbatim from primitives/lib/Switch.module.css. Without
      // box-sizing the 2px padding inflates the 36x20 track to 40x24, so the radius
      // reads as 12 instead of 10 and the thumb sits 2px off centre; without
      // corner-shape:round the capsule falls back to the shell's superellipse. Neither
      // regression is visible to a DOM assertion, hence the source check.
      const swRule = (clientSrc.match(/\.dsh-tts-switch\{[^}]*\}/) || [''])[0];
      check('switch copies the shell spec (border-box + corner-shape)', swRule.includes('box-sizing:border-box') && swRule.includes('corner-shape:round') && swRule.includes('width:36px') && swRule.includes('height:20px'), swRule.slice(0, 64));
      // Form controls take their corner from the shell's radius scale (4/8/12/16/20/28),
      // never from a hand-picked px value — the earlier 8px set read as a different product.
      const ctlClasses = ['ctl', 'dd-trigger', 'dd-item', 'dd-menu', 'rvc-input', 'preview-input', 'btn'];
      const ctlRules = ctlClasses.map(c => (clientSrc.match(new RegExp('\\.dsh-tts-' + c + '\\{[^}]*\\}')) || [''])[0]).filter(Boolean);
      check('controls take their radius from --dsw-radius-* tokens', ctlRules.length === ctlClasses.length && ctlRules.every(r => /border-radius:var\(--dsw-radius-/.test(r)), `rules=${ctlRules.length}`);
      // A picker on a settings row is PermissionRow's .selector, NOT the
      // composer's transparent 28px .trigger / AgentPresetSeat. The shell's
      // settings selector has a default --dsw-alias-bg-module-platform fill
      // (the light-grey block in the permission row), 36px height, radius-md,
      // 14px primary ink, padding 0 14px and a 12px label/chevron gap.
      // Copying the composer seat here made our picker read as bare text —
      // that regression is invisible to a DOM assertion, so pin it in source.
      const pickerRule = (clientSrc.match(/\.dsh-tts-dd-trigger\{[^}]*\}/) || [''])[0];
      check('settings-row picker copies PermissionRow.selector (filled 36px)',
        pickerRule.includes('height:36px') && pickerRule.includes('border:none') &&
        pickerRule.includes('background:var(--dsw-alias-bg-module-platform)') &&
        pickerRule.includes('border-radius:var(--dsw-radius-md)') &&
        pickerRule.includes('font-size:14px') && pickerRule.includes('gap:12px') &&
        pickerRule.includes('padding:0 14px') && !pickerRule.includes('background:0 0'),
        pickerRule.slice(0, 72));
      // :disabled only changes the cursor in the shell; clearing the fill there
      // (or on hover) is how the transparent seat crept back in twice.
      const disabledRule = (clientSrc.match(/\.dsh-tts-dd-trigger:disabled\{[^}]*\}/) || [''])[0];
      const hoverRule = (clientSrc.match(/\.dsh-tts-dd-trigger:hover:not\(:disabled\)\{[^}]*\}/) || [''])[0];
      check('picker keeps its fill when disabled and on hover',
        disabledRule.includes('cursor:default') && !disabledRule.includes('background:0 0') &&
        hoverRule.includes('background:var(--dsw-alias-interactive-bg-hover)'),
        `disabled=${disabledRule.slice(0, 48)} hover=${hoverRule.slice(0, 48)}`);
      // PermissionRow's PopupSelect uses align:"end": the surface grows left from
      // the trigger's right edge. left:0 made long option labels spill out of the
      // settings dialog on the right.
      const alignRule = (clientSrc.match(/\.dsh-tts-module>\.dsh-tts-dd \.dsh-tts-dd-menu\{[^}]*\}/) || [''])[0];
      check('settings-row menu is end-aligned like PopupSelect',
        alignRule.includes('left:auto') && alignRule.includes('right:0'), alignRule);
      // The provider card has its own 0.5px border and sits at gap:0 from the row
      // above it. Without this rule the row's bottom hairline and the card's top
      // stroke land on the same pixel and look like a broken/doubled border.
      const cardEdgeRule = (clientSrc.match(/\.dsh-tts-module:not\(\.dsh-tts-rvc\):has\(\+ \.dsh-tts-rvc\)\{[^}]*\}/) || [''])[0];
      check('row before a provider card drops its hairline',
        cardEdgeRule.includes('border-bottom:none'), cardEdgeRule);
      // RVC stacks two cards back to back. The :not() above keeps the first card's
      // bottom stroke; this gap stops that stroke from touching the next card's top.
      const cardGapRule = (clientSrc.match(/\.dsh-tts-rvc \+ \.dsh-tts-rvc\{[^}]*\}/) || [''])[0];
      check('stacked provider cards keep a gap', cardGapRule.includes('margin-top:12px'), cardGapRule);
      // ...while a picker inside a form field must keep the input's box, or the row
      // loses its shared baseline. Both field selectors also reset the selector's
      // roomy 12px gap back to the field's 4px.
      check('field-row picker shares the input box', /\.dsh-tts-rvc-row \.dsh-tts-dd-trigger\{[^}]*height:32px[^}]*gap:4px/.test(clientSrc) &&
        /\.dsh-tts-path \.dsh-tts-dd-trigger\{[^}]*height:32px[^}]*gap:4px/.test(clientSrc), undefined);
      // A path row holds only inputs / pickers / buttons, so every child takes the
      // field box. The previous rule targeted .dsh-tts-rvc-row, where no button
      // ever sits — it was dead CSS and the buttons stayed 28px beside a 32px
      // input. Pin the selector that actually matches.
      const pathBtn = (clientSrc.match(/\.dsh-tts-path \.dsh-tts-btn\{[^}]*\}/) || [''])[0];
      check('path-row buttons take the field height', pathBtn.includes('height:32px') && pathBtn.includes('border-radius:var(--dsw-radius-md)'), pathBtn.slice(0, 56));
      check('no dead button rule under a label row', !/\.dsh-tts-rvc-row \.dsh-tts-btn\{/.test(clientSrc), undefined);
      // Plugin-owned action buttons share one primitive: 4 tones + 3 sizes.
      const btnBase = (clientSrc.match(/"\.dsh-tts-btn\{[^}]*\}/) || [''])[0];
      const btnOk = clientSrc.includes('const TtsButton = props =>')
        && btnBase.includes('height:28px') && btnBase.includes('border-radius:var(--dsw-radius-sm)')
        && btnBase.includes('font-size:12px') && btnBase.includes('white-space:nowrap')
        && ['.dsh-tts-btn-primary{', '.dsh-tts-btn-secondary{', '.dsh-tts-btn-ghost{', '.dsh-tts-btn-danger{', '.dsh-tts-btn-xs{', '.dsh-tts-btn-field{', '.dsh-tts-btn-danger.dsh-tts-btn-armed{']
          .every(r => clientSrc.includes(r))
        && !/dsh-tts-(browse|disc-btn|compact-btn|pack-btn|pack-uninstall|errbox-btn|preview-btn)\b/.test(clientSrc)
        && /react\.createElement\(\s*TtsButton,\s*\{[\s\S]{0,200}?variant: "ghost",\s*size: "xs"/.test(clientSrc)
        && /react\.createElement\(\s*TtsButton,\s*\{[\s\S]{0,200}?variant: "primary"/.test(clientSrc);
      check('plugin-owned buttons share TtsButton tones/sizes and legacy button classes are gone', btnOk,
        `base=${btnBase.slice(0, 48)}`);
      // Plugin-owned cards/callouts reuse shell tokens instead of hand-picked
      // borders/radii: top cards = settings card, light readouts = callouts.
      const cardRule = (clientSrc.match(/"\.dsh-tts-card\{[^}]*\}/) || [''])[0];
      const calloutRule = (clientSrc.match(/"\.dsh-tts-callout\{[^}]*\}/) || [''])[0];
      const cardOk = cardRule.includes('var(--dsw-alias-settings-card-fill)') &&
        cardRule.includes('var(--dsw-alias-settings-card-stroke)') && cardRule.includes('var(--dsw-radius-xl)') &&
        calloutRule.includes('var(--dsw-alias-bg-module-platform)') && calloutRule.includes('var(--dsw-radius-lg)') &&
        clientSrc.includes('"dsh-tts-card dsh-tts-profile-panel"') &&
        clientSrc.includes('"dsh-tts-callout dsh-tts-prep-test"') &&
        clientSrc.includes('"dsh-tts-callout dsh-tts-disc-card"') &&
        !/\.dsh-tts-profile-panel\{[^}]*border/.test(clientSrc) &&
        !/\.dsh-tts-profile-panel\{[^}]*border-radius:10px/.test(clientSrc) &&
        !clientSrc.includes('dsh-tts-profile-title');
      check('plugin-owned cards/callouts share surface tokens; profile panel is no longer hand-styled', cardOk,
        `card=${cardRule.slice(0, 40)} callout=${calloutRule.slice(0, 40)}`);
      // A field note starts at the control column: label 110px + row gap 10px.
      // The old 110px left every hint 10px behind the input above it.
      const noteRule = (clientSrc.match(/\.dsh-tts-note\{[^}]*\}/) || [''])[0];
      const rowRule = (clientSrc.match(/\.dsh-tts-rvc-row\{[^}]*\}/) || [''])[0];
      const labelRule = (clientSrc.match(/\.dsh-tts-rvc-label\{[^}]*\}/) || [''])[0];
      const gap = Number((rowRule.match(/gap:(\d+)px/) || [])[1]);
      const label = Number((labelRule.match(/width:(\d+)px/) || [])[1]);
      const indent = Number((noteRule.match(/margin:[^;]*?\s(\d+)px/) || [])[1]);
      check('field notes align to the control column', indent === label + gap, `indent=${indent} label=${label} gap=${gap}`);
      // Settings rows use the shell's own rhythm: 16px block padding, a half-pixel
      // l2 rule, and secondary ink for the description.
      const modRule = (clientSrc.match(/\.dsh-tts-module\{[^}]*\}/) || [''])[0];
      check('settings rows copy the shell rhythm', modRule.includes('padding:16px 0') && modRule.includes('0.5px solid var(--dsw-alias-border-l2)') && modRule.includes('gap:24px'), modRule.slice(0, 56));
      check('settings renders export-diagnostic-log button', allText(node).includes('导出诊断日志') && allText(node).includes('运行诊断'), undefined);
      // Entry CTAs removed: provider switch is the only entry (no shortcut cards)
      check('settings hides removed entry CTAs (edge mode)', !allText(node).includes('需要克隆音色') && !allText(node).includes('Index-TTS2 音色'), undefined);
      check('settings shows rawMarkdown toggle', allText(node).includes('朗读原始'), undefined);
      check('settings bottom shows bug-report hint', allText(node).includes('导出诊断日志') && allText(node).includes('红色报错') && allText(node).includes('https://github.com/1624318455/dsh-plugin-tts/issues'), undefined);
    } catch (e) {
      check('settings renders approval voice-alert module', false, String(e && e.stack || e).slice(0, 200));
    }
  }
}

// Single-file (short-text) reads must seed chunkProgress/readingIndex so the
// overlay, scroll-follow and click-to-pause activate without the chunked path.
// Regression test for "朗读高度跟随有时不生效 / 点击朗读中按钮无反应".
{
  try {
    const src = globalThis.__dshTtsClientSrc || '';
    // 1) speakText seeds 1/1 progress right after readingSentenceIdx reset
    const seedOk = /shared\.readingSentenceIdx\s*=\s*0;[\s\S]{0,1200}?shared\.chunkProgress\s*=\s*\{\s*index:\s*1,\s*total:\s*1\s*\}[\s\S]{0,200}?shared\.readingIndex\s*=\s*1;/.test(src);
    check('speakText seeds 1/1 progress for single-file reads', seedOk);
    // 2) overlay visible gate accepts total >= 1 (not > 1)
    check('overlay visible accepts total >= 1', /cp\s*&&\s*cp\.total\s*>=\s*1/.test(src));
    // 3) hidden bar must not intercept clicks: pointer-events:none by default,
    //    auto only under [data-visible]
    const barDefaultNone = /\.dsh-tts-reading-bar\{[^}]*pointer-events:none/.test(src);
    const barVisibleAuto = /\.dsh-tts-reading-overlay\[data-visible\][^{]*\.dsh-tts-reading-bar\{[^}]*pointer-events:auto/.test(src);
    check('hidden bar does not intercept clicks', barDefaultNone && barVisibleAuto,
      `defaultNone=${barDefaultNone} visibleAuto=${barVisibleAuto}`);
    // 4) mini player uses direct controls (pause/speed/outline/stop) instead
    //    of making the whole status bar a click target.
    const clickOk = /role: "toolbar"/.test(src) &&
      /dsh-tts-player-primary/.test(src) && /dsh-tts-player-speed/.test(src) && /dsh-tts-player-stop/.test(src) &&
      /playerClick\(stopSpeaking\)/.test(src) && /playerClick\(cycleSpeed\)/.test(src) &&
      /playerClick\(\(\) => \{ if \(shared\.speaking\) togglePause\(\); \}\)/.test(src) &&
      !/onClick: onBarClick/.test(src);
    check('mini player exposes direct pause/speed/outline/stop controls', clickOk);
    // 5) scroll-follow v2: block-index stepwise signal, visibility-driven
    // minimal scrolling (no polling loop), latch-off with manual resume.
    const stepOk = /const ttsBlockIdx = \(\) =>/.test(src) && /ttsBlockHead/.test(src) &&
      !/ttsLiveRatio/.test(src) && !/chunkStartedAt \|\| Date\.now\(\)\)\) \/ 1000/.test(src);
    const noPoll = !/setInterval\(keepVisible/.test(src) && !/setInterval\(ttsFollowTick/.test(src);
    const latchOk = /ttsFollow\.latched = false/.test(src) && /follow\.resume/.test(src) &&
      !/ttsUserScrollAt\.t < 5000/.test(src) && !/autoTimer/.test(src) && !/setTimeout\([\s\S]{0,120}ttsFollow\.latched = true/.test(src);
    check('scroll-follow v2 stepwise signal, no poll, manual-only resume', stepOk && noPoll && latchOk,
      `step=${stepOk} noPoll=${noPoll} latch=${latchOk}`);
    // 5b) self-scroll fence via timestamp + scrollend (covers smooth-scroll
    // duration); takeover sources are wheel/touchmove/pointer-drag only, so
    // host autoscroll during streaming never latches follow off.
    const selfOk = /ttsFollow\.selfUntil = Date\.now\(\) \+ 600/.test(src) && /scrollend/.test(src);
    const takeOk = /onTouchMove/.test(src) && /onPointerMove/.test(src) && /onWheel/.test(src);
    check('follow self-fence + gesture takeover sources', selfOk && takeOk,
      `self=${selfOk} take=${takeOk}`);
    // 5c) message anchor: button click climbs to the message root (WeakRef),
    // fingerprint relocate survives re-renders; paragraph hits are never
    // cached as anchors (fragile, single-tick use).
    const anchorOk = /shared\.readingMsgEl = new WeakRef\(best\)/.test(src) &&
      /shared\.readingMsgEl \? shared\.readingMsgEl\.deref\(\) : null/.test(src);
    check('follow uses anchored message element', anchorOk);
    // 5d) anchor survives re-render (fingerprint relocate) + wrong-element
    // guard (never rubber-band on an absurd hit) + nearest-scroll.
    const relocOk = /shared\.readingMsgKey = \{ head/.test(src) && /mark\("relocated"\)/.test(src);
    const guardOk = /mark\("bad-target"\)/.test(src) && /block:"nearest"/.test(src);
    check('anchor relocates + bad target skipped', relocOk && guardOk,
      `reloc=${relocOk} guard=${guardOk}`);
    // 5e) reduced-motion respected: follow bails before touching the view.
    check('follow respects prefers-reduced-motion', /ttsReducedMotion\(\)/.test(src) && /mark\("reduced-motion"\)/.test(src));
    // 5f) exact server spans feed the block locator when present (P1-3),
    // equal-division fallback otherwise; spans reset per utterance.
    const spansOk = /shared\.chunkSpans = Array\.isArray\(result\.spans\)/.test(src) &&
      /shared\.chunkSpans = null/.test(src) && /sp\[idx - 1\]\[0\]/.test(src);
    check('follow consumes server block spans with fallback', spansOk);
    // 6) compact bar: no "n / total" counter in bar text (tooltip only)
    const noCounter = !/overlay\.reading"\)\) \+ "  " \+ idx/.test(src) && !/\("overlay\.paused"\) : t\("overlay\.reading"\)\) \+/.test(src);
    const pausedOk = /shared\.paused \? t\("overlay\.paused"\) : t\("overlay\.reading"\)(?!\) \+)/.test(src);
    check('bar compact: paused/reading text only, no counter', noCounter && pausedOk,
      `noCounter=${noCounter} pausedOk=${pausedOk}`);
    // 7) The sounding sentence is highlighted on the text range
    // (::highlight); the block itself stays unpainted so headings no longer
    // render as giant grey bars.
    const noBlockFill = /\.dsh-tts-sentence-active\{background:transparent/.test(src);
    const rangeCss = /::highlight\(dsh-tts-speak-hl\)/.test(src);
    const addActive = /classList\.add\("dsh-tts-sentence-active"\)/.test(src);
    check('sentence highlight painted on the range, no block fill', noBlockFill && rangeCss && addActive,
      `fill=${noBlockFill} range=${rangeCss} add=${addActive}`);
    // 8) playback mutual exclusion: playSeq generation guards all audio
    // callbacks; stop hard-aborts decode via load(); chunk queue is indexed
    // (no push-on-resolve reorder).
    const seqBump = /shared\.playSeq = \(shared\.playSeq \|\| 0\) \+ 1/.test(src);
    const seqGuard = (src.match(/shared\.playSeq === mySeq/g) || []).length >= 4;
    const loadAbort = /el\.load\(\);/.test(src);
    const indexedQ = /const queue = new Array\(total\)/.test(src) && /queue\[want\] = r\.url/.test(src) && /queue\[cursor\]/.test(src);
    const noPush = !/queue\.push\(r\.url\)/.test(src);
    check('playback generation guards callbacks (no overlap)', seqBump && seqGuard,
      `bump=${seqBump} guards=${(src.match(/shared\.playSeq === mySeq/g) || []).length}`);
    check('stop aborts decode via load()', loadAbort);
    check('chunk queue indexed by chunk idx (no reorder)', indexedQ && noPush,
      `indexed=${indexedQ} noPush=${noPush}`);
    // 9) fluency trio: skipped-slot advance, stall watchdog (text-only,
    // never touches playbackRate — varispeed would deepen the timbre).
    const skipSlot = /queue\[want\] = false/.test(src) && /queue\[cursor\] === false/.test(src);
    const stallDog = /shared\.stalling = true/.test(src) && /chunk\.stalling/.test(src)
      && !/stallStretch/.test(src) && !/\*\s*0\.85/.test(src);
    check('skipped chunks advance without gap', skipSlot);
    check('stall watchdog shows synthesizing, rate untouched', stallDog);
    // 10) starvation clamp: a chunk decoded late must start at now, never in
    // the past (past start plays immediately while bookkeeping lags, so the
    // next chunk overlaps the tail — sustained RTF > 1, e.g. local CosyVoice).
    const starveClamp = /Math\.max\(nextStart,\s*ctx\.currentTime/.test(src);
    check('starved chunk clamps to now (no tail overlap)', starveClamp);
  } catch (e) {
    check('single-file progress regression checks', false, String(e && e.stack || e).slice(0, 200));
  }
}

// Archived-session guard: archiving the session being read aloud must STOP
// the read (the session left the workspace, so speaking for it is nonsense).
// Regression test for "归档了正在朗读的会话，session 已从工作区消失但仍在读".
{
  const A = globalThis.window.__dshTtsArchive;
  if (!A || typeof A.sync !== 'function') {
    check('archive guard hook exposed (__dshTtsArchive)', false, 'hook missing');
  } else {
    // 1) the guard tracks the Host's archive set
    A.sync(['sess-a', 'sess-b']);
    check('archive guard tracks the host archive set',
      A.isArchived('sess-a') === true && A.isArchived('sess-b') === true && A.isArchived('sess-z') === false,
      'archived=' + JSON.stringify(A.archived()));
    // 2) an archived session may not start a new read
    check('archived session cannot start a read',
      A.canRead('sess-a') === false && A.canRead('sess-z') === true);
    // 3) a session-less read (settings preview / selection) is always allowed
    check('session-less read is always allowed', A.canRead(null) === true);
    // 4) unarchive removes the member again (the host set is authoritative)
    A.sync(['sess-b']);
    check('unarchive clears the archived member',
      A.isArchived('sess-a') === false && A.isArchived('sess-b') === true,
      'archived=' + JSON.stringify(A.archived()));
    // 5) syncing the set while nothing is playing must not report a stop
    check('archive sync without a read reports no stop', A.sync(['sess-b']) === false);
    // 6) source-level: the guard subscribes to the workspaces root hook and
    //    stops the read through stopSpeaking()
    const src = globalThis.__dshTtsClientSrc || '';
    const usesHook = /useWorkspaces/.test(src);
    const stopsRead = /if \(readArchived\) \{\s*stopSpeaking\(\);/.test(src);
    const tracksSession = /shared\.readSessionId = sessionId;/.test(src);
    const guardsStart = /if \(!canReadSession\(sessionId\)\) \{/.test(src);
    const clearsOnStop = /shared\.readSessionId = null;/.test(src);
    check('archive guard stops the read and refuses a new one',
      usesHook && stopsRead && tracksSession && guardsStart && clearsOnStop,
      `hook=${usesHook} stop=${stopsRead} track=${tracksSession} guard=${guardsStart} clear=${clearsOnStop}`);
  }
}

// ---- Text preprocessing rules (issue #6): functional contract ----
// Drives the __dshTtsPreprocess hook so the rule engine is exercised as code,
// not just as source text: order, flags, groups, invalid patterns, and the
// empty-output guard all live here.
{
  const P = globalThis.window.__dshTtsPreprocess;
  if (!P || typeof P.apply !== 'function') {
    check('preprocess hook exposed (__dshTtsPreprocess)', false, 'hook missing');
  } else {
    const saved = P.rules();
    P.set([]);
    check('no rules -> Markdown cleanup only, brackets untouched',
      P.plain('（笑）hello **bold**') === '（笑）hello bold');

    P.set([{ pattern: '（[^）]*）', replace: '', enabled: true }]);
    check('zh-bracket template strips interjections',
      P.plain('他嘿嘿一笑（笑），转身离开') === '他嘿嘿一笑，转身离开');
    check('rule replaces every occurrence (forced g flag)',
      P.plain('（笑）（叹气）好的') === '好的');

    P.set([{ pattern: '【(.+?)】', replace: '$1', enabled: true }]);
    check('replacement supports $1 group refs', P.plain('【重点】内容') === '重点内容');

    P.set([
      { pattern: '（[^）]*）', replace: '', enabled: false },
      { pattern: '省略', replace: '…', enabled: true },
    ]);
    check('disabled rule is skipped, enabled one still runs', P.plain('他（笑）说省略') === '他（笑）说…');

    P.set([{ pattern: '([unclosed', replace: '', enabled: true }]);
    let threw = false;
    try { P.plain('正常文本'); } catch (e) { threw = true; }
    check('invalid regex is flagged and skipped without throwing',
      !threw && P.valid({ pattern: '([unclosed' }) === false &&
      P.plain('正常文本') === '正常文本');

    P.set([
      { pattern: 'aaa', replace: 'bbb', enabled: true },
      { pattern: 'bbb', replace: 'ccc', enabled: true },
    ]);
    check('rules apply sequentially (later rule sees earlier output)',
      P.plain('aaa') === 'ccc');

    P.set([{ pattern: '.*', replace: '', enabled: true }]);
    check('a rule that erases everything yields empty output (read guard bails)',
      P.plain('whatever') === '');

    // rawMarkdown mode opts out of Markdown cleanup but NOT of user rules.
    const src = globalThis.__dshTtsClientSrc || '';
    check('rawMarkdown branch wraps in applyPreprocess too',
      /applyPreprocess\(\s*String\(text \|\| ""\)/.test(src) &&
      /\.trim\(\)\s*\);/.test(src));

    // persistence round-trip: rules survive save -> localStorage
    P.set([{ pattern: '（[^）]*）', replace: '', enabled: true }]);
    globalThis.window.__dshTtsSettings.save();
    let stored = null;
    try { stored = JSON.parse(memStore.get('dsh-tts-settings') || 'null'); } catch (e) {}
    check('rules persist to localStorage via saveSettings',
      stored && Array.isArray(stored.preprocess) && stored.preprocess.length === 1 &&
      stored.preprocess[0].pattern === '（[^）]*）');

    // settings UI: rule rows, add/template actions, live preview, guardrails
    const cssText = String((injectedStyles[0] && injectedStyles[0].textContent) || '');
    check('preprocess panel renders rule rows with template buttons and preview',
      src.includes('className: "dsh-tts-prep-list"') &&
      src.includes('className: "dsh-tts-prep-row"') &&
      src.includes('"dsh-tts-prep-pattern"') &&
      src.includes('"dsh-tts-prep-replace"') &&
      src.includes('t("prep.tplZh")') && src.includes('t("prep.tplEn")') &&
      src.includes('t("prep.testTitle")') &&
      /shared\.preprocess\.length < PREPROCESS_MAX_RULES/.test(src) &&
      /\.dsh-tts-prep-row\{[^}]*display:flex;align-items:center;gap:8px/.test(cssText) &&
      /\.dsh-tts-prep-row\[data-invalid='true'\] \.dsh-tts-textin/.test(cssText));
    P.set(saved);
  }
}

// ---- Index-TTS2 cleanText vs global rawMarkdown: conflict resolution ----
// The engine-side clean_text flag must be force-disabled while the global
// "read raw Markdown symbols" switch is on, in BOTH the speak payload and
// the settings switch (disabled + takeover hint).
{
  // The effective engine config (`eff`) starts as a copy of shared.index and
  // is overlaid by the session profile, then yields to the global raw switch.
  const payloadOk =
    /cleanText:\s*!!eff\.cleanText && !shared\.rawMarkdown/.test(clientSrc);
  const switchOk =
    /checked:\s*!!shared\.index\.cleanText && !shared\.rawMarkdown/.test(clientSrc) &&
    /disabled:\s*!!shared\.rawMarkdown/.test(clientSrc) &&
    clientSrc.includes('t("index.cleanText.raw")');
  const i18nOk =
    (clientSrc.match(/"index\.cleanText\.raw":/g) || []).length === 2; // zh + en
  check('index engine clean_text yields to global raw-Markdown switch',
    payloadOk && switchOk && i18nOk,
    `payload=${payloadOk} switch=${switchOk} i18n=${i18nOk}`);
}

// ---- upload drop zone: click-to-browse + drag & drop replaces raw file inputs ----
{
  const zoneOk =
    clientSrc.includes('const UploadZone = props =>') &&
    /onDragOver:\s*e => \{/.test(clientSrc) &&
    /onDrop:\s*e => \{/.test(clientSrc) &&
    clientSrc.includes('dsh-tts-dropzone-drag') &&
    clientSrc.includes('dataTransfer && e.dataTransfer.files');
  // the only remaining type:"file" input is the hidden one inside UploadZone
  const fileInputs = (clientSrc.match(/type: "file"/g) || []).length;
  const hiddenOk = fileInputs === 1 && /ref:\s*inputRef,\s*\n?\s*type: "file"/.test(clientSrc);
  const cssOk =
    /\.dsh-tts-dropzone\{[^}]*border:1px dashed/.test(clientSrc) &&
    /\.dsh-tts-dropzone\{[^}]*border-radius:var\(--dsw-radius-lg\)/.test(clientSrc) &&
    clientSrc.includes('.dsh-tts-dropzone-drag{border-color:var(--dsw-alias-brand-primary)');
  const wiredOk =
    /react\.createElement\(UploadZone,\s*\{[^}]*onFile:\s*uploadIndexVoice/.test(clientSrc) &&
    /react\.createElement\(UploadZone,\s*\{[^}]*onFile:\s*uploadCosyVoice/.test(clientSrc);
  const i18nOk = (clientSrc.match(/"upload\.drop\.bad":/g) || []).length === 2;
  check('upload zones replace raw file inputs with drag & drop + click',
    zoneOk && hiddenOk && cssOk && wiredOk && i18nOk,
    `zone=${zoneOk} hidden=${hiddenOk} css=${cssOk} wired=${wiredOk} i18n=${i18nOk}`);
}

// ---- unified TextInput: official focus ring + clear (×) + migrated fields ----
{
  const tiOk =
    clientSrc.includes('const TextInput = props =>') &&
    /outline:var\(--dsw-focus-ring-width\) solid var\(--dsw-focus-ring-color/.test(clientSrc) &&
    clientSrc.includes('"dsh-tts-textin-clear"') &&
    clientSrc.includes('textIn = (key, placeholder) =>') &&
    /react\.createElement\(TextInput/.test(clientSrc);
  check('unified TextInput: focus-ring token + clear button + migrated fields', tiOk, `ti=${tiOk}`);
}

// ---- sticky section nav + provider status dots ----
{
  const navOk =
    clientSrc.includes('const sectionNav = react.createElement(TtsSelect') &&
    clientSrc.includes('const jumpToSection = id =>') &&
    clientSrc.includes('"dsh-tts-sec-provider"') &&
    clientSrc.includes('"dsh-tts-sec-profiles"') &&
    clientSrc.includes('"dsh-tts-sec-diag"') &&
    clientSrc.includes('"dsh-tts-sec-follow"') &&
    clientSrc.includes('"dsh-tts-sec-notify"') &&
    clientSrc.includes('"dsh-tts-sec-disc"') &&
    clientSrc.includes('"dsh-tts-sec-prep"') &&
    clientSrc.includes('"dsh-tts-sec-data"') &&
    clientSrc.includes('const [activeSection, setActiveSection] = react.useState(') &&
    clientSrc.includes('className: "dsh-tts-toolbar"') &&
    /for \(const \[, id\] of navSections\) \{/.test(clientSrc) &&
    !/querySelectorAll\("\[id\^='dsh-tts-sec-'\]"\)/.test(clientSrc) &&
    !clientSrc.includes('className: "dsh-tts-nav-pill"') &&
    /el\.scrollIntoView\(\{ behavior: ttsPrefersReducedMotion\(\) \? "auto" : "smooth", block: "start" \}\)/.test(clientSrc);
  const dotOk =
    clientSrc.includes('const StatusDot = props =>') &&
    clientSrc.includes('const providerStatusFromChecks = checks =>') &&
    (clientSrc.match(/createElement\(StatusDot, \{ state: providerStatus/g) || []).length === 7 &&
    /\.dsh-tts-sticky\{[^}]*position:sticky/.test(clientSrc) &&
    /\.dsh-tts-dot\[data-st=ok\]\{background:var\(--dsw-alias-state-success-primary/.test(clientSrc);
  const probeOk =
    /probe: "light"/.test(clientSrc) &&
    /applyStatusFromChecks\(d\.checks \|\| \[\]\)/.test(clientSrc) &&
    clientSrc.includes('providerStatus: {}');
  const i18nOk =
    (clientSrc.match(/"status\.ok":/g) || []).length === 2 &&
    (clientSrc.match(/"nav\.follow":/g) || []).length === 2 &&
    (clientSrc.match(/"nav\.jump":/g) || []).length === 2 &&
    (clientSrc.match(/"nav\.profiles":/g) || []).length === 2;
  check('sticky section nav + provider status dots wired to light probe',
    navOk && dotOk && probeOk && i18nOk,
    `nav=${navOk} dots=${dotOk} probe=${probeOk} i18n=${i18nOk}`);
}

// ---- settings search: keyword filter collapses non-matching fields/modules ----
{
  const boxOk =
    clientSrc.includes('const searchBox = react.createElement(TextInput') &&
    clientSrc.includes('t("search.placeholder")') &&
    clientSrc.includes('className: "dsh-tts-search"') &&
    /\.dsh-tts-sticky\{[^}]*position:sticky/.test(clientSrc);
  const filterOk =
    /const searchHit = text =>/.test(clientSrc) &&
    /"dsh-tts-field" \+ \(searchHit\(label/.test(clientSrc) &&
    /dsh-tts-hidden"\)/.test(clientSrc) &&
    /\.dsh-tts-hidden\{display:none/.test(clientSrc) &&
    /\.dsh-tts-module-hidden\{display:none/.test(clientSrc);
  const i18nOk =
    (clientSrc.match(/"search\.placeholder":/g) || []).length === 2;
  check('settings search box filters fields + collapses empty modules',
    boxOk && filterOk && i18nOk,
    `box=${boxOk} filter=${filterOk} i18n=${i18nOk}`);
}

// ---- global drag & drop: window-level receiving onto the provider card ----
// The official composer receives files at the window level, so dropping a
// reference audio anywhere over the panel (not just the dedicated zone) must
// highlight the whole panel and upload it for Index-TTS2 / CosyVoice.
{
  const handlersOk =
    clientSrc.includes('const [dragOverProvider, setDragOverProvider] = react.useState(false)') &&
    clientSrc.includes('const onPanelDragOver = e =>') &&
    clientSrc.includes('const onPanelDragLeave = e =>') &&
    clientSrc.includes('const onPanelDrop = e =>') &&
    clientSrc.includes('const AUDIO_EXTS = AUDIO_UPLOAD_EXTS;');
  const wiredOk =
    /"div",\s*\{\s*className: "dsh-tts-settings",\s*onDragOver: onPanelDragOver,\s*onDragLeave: onPanelDragLeave,\s*onDrop: onPanelDrop,\s*\}/.test(clientSrc) &&
    clientSrc.includes('className: "dsh-tts-dropoverlay"') &&
    clientSrc.includes('className: "dsh-tts-dropoverlay-inner"') &&
    /dragOverProvider\s*\?\s*react\.createElement\(\s*"div",\s*\{\s*className: "dsh-tts-dropoverlay"/.test(clientSrc);
  const noDoubleFire =
    /onDrop: e => \{\s*e\.preventDefault\(\);\s*e\.stopPropagation\(\);\s*setDrag\(false\);/.test(clientSrc);
  const cssOk =
    /\.dsh-tts-settings\{[^}]*position:relative/.test(clientSrc) &&
    /\.dsh-tts-dropoverlay\{[^}]*position:absolute;inset:0/.test(clientSrc);
  const i18nOk =
    (clientSrc.match(/"upload\.dropHere":/g) || []).length === 2;
  check('global drag-and-drop onto provider card (window-level receive)',
    handlersOk && wiredOk && noDoubleFire && cssOk && i18nOk,
    `handlers=${handlersOk} wired=${wiredOk} noDoubleFire=${noDoubleFire} css=${cssOk} i18n=${i18nOk}`);
}

// ---- diagnostic report: one-click Copy (readable plain text for issues) ----
// Complements the JSON "Export diagnostic log": this copies a human-readable
// report (versions + per-check rows + in-flight jobs) so users can paste it
// straight into a bug report. Must not re-run diagnostics.
{
  const fnOk =
    clientSrc.includes('const buildDiagText = d =>') &&
    clientSrc.includes('const copyDiagReport = async () =>');
  const wiredOk =
    /onClick: copyDiagReport,\s*disabled: !diag \|\| !diag\.checks \|\| diag\.running/.test(clientSrc) &&
    clientSrc.includes('t("diag.copy")') &&
    clientSrc.includes('navigator.clipboard.writeText(text)');
  const textOk =
    clientSrc.includes('CLIENT_BUILD') &&
    /c\.name \+ \(c\.detail \? " — " \+ c\.detail : ""\)/.test(clientSrc) &&
    clientSrc.includes('t("diag.reportJobs")') &&
    clientSrc.includes('t("diag.reportTitle")') &&
    !/L\.push\("dsh-plugin-tts 诊断报告"\)/.test(clientSrc);
  const fallbackOk =
    clientSrc.includes('document.execCommand("copy")') &&
    clientSrc.includes('t("diag.copyNoResult")') &&
    clientSrc.includes('t("diag.copied")');
  const i18nOk =
    (clientSrc.match(/"diag\.copy":/g) || []).length === 2 &&
    (clientSrc.match(/"diag\.copied":/g) || []).length === 2 &&
    (clientSrc.match(/"diag\.copyNoResult":/g) || []).length === 2 &&
    (clientSrc.match(/"diag\.copyFail":/g) || []).length === 2;
  check('diagnostic report one-click Copy (readable text for issues)',
    fnOk && wiredOk && textOk && fallbackOk && i18nOk,
    `fn=${fnOk} wired=${wiredOk} text=${textOk} fallback=${fallbackOk} i18n=${i18nOk}`);
}

// ---- GPT-SoVITS settings polish: source-level contract ----
// Asserted on source + the ASSEMBLED stylesheet, so a later edit cannot
// silently re-merge the setup steps, restore the JSON blob, or copy a
// third-party slider spec back in.
{
  const src = globalThis.__dshTtsClientSrc || '';
  const cssText = String((injectedStyles[0] && injectedStyles[0].textContent) || '');

  check('setup steps are separate list rows, not one newline-joined paragraph',
    src.includes('className: "dsh-tts-steps"') &&
    src.includes('t("gsv.help.step1")') && src.includes('t("gsv.help.step4")') &&
    !src.includes('gsv.help.body') &&
    /\.dsh-tts-steps\{[^}]*flex-direction:column;gap:8px/.test(cssText) &&
    /\.dsh-tts-steps li::before\{[^}]*counter\(dsh-step\)[^}]*corner-shape:round/.test(cssText),
    'ol/li + numbered badge + 8px row gap');

  check('advanced params are a collapsible panel with one control per native /tts field',
    /"details",\s*\{ className: "dsh-tts-advanced" \},\s*react\.createElement\("summary", null, advSummary\(/.test(src) &&
    ['top_k', 'top_p', 'temperature', 'repetition_penalty', 'batch_size', 'seed', 'parallel_infer']
      .every(k => src.includes('"' + k + '"')) &&
    !src.includes('gsv.field.extra') && !src.includes('rows: 4'),
    '7 discrete fields, no JSON textarea');

  check('advanced panel keeps the host extraBody string contract intact',
    src.includes('setGsv("extraBody", JSON.stringify(o))') &&
    src.includes('JSON.parse(shared.gsv.extraBody || "{}")') &&
    src.includes('o[nativeKey] = value;'),
    'unknown keys survive; host /tts payload unchanged');

  const rangeCalls = (src.match(/rangeControl\(/g) || []).length;
  check('all four providers render the same rangeControl slider DOM',
    src.includes('const rangeControl = (value, onChange, min, max, step, fmt) =>') &&
    /const slider = \(key, min, max, step, fmt\) =>\s*rangeControl\(shared\.rvc\[key\]/.test(src) &&
    /const cosySlider = \(key, min, max, step, fmt\) =>\s*rangeControl\(shared\.cosy\[key\]/.test(src) &&
    /const indexSlider = \(key, min, max, step, fmt\) =>\s*rangeControl\(shared\.index\[key\]/.test(src) &&
    rangeCalls >= 6,
    rangeCalls + ' call sites, one DOM shape');

  check('speed and Index maxSeg are sliders, not number inputs',
    /t\("gsv\.field\.speed"\),\s*rangeControl\(/.test(src) &&
    /t\("index\.field\.maxSeg"\),\s*rangeControl\(/.test(src) &&
    !src.includes('indexNum("maxTextTokensPerSegment"'),
    'bounded numeric fields use sliders');

  check('slider rows use the same settings-row grid as dropdown rows',
    !/\.dsh-tts-rvc-row:has\(>\.dsh-tts-slider\)\{flex-direction:column/.test(cssText) &&
    !/\.dsh-tts-rvc-row:has\(>\.dsh-tts-slider\)>\.dsh-tts-rvc-label\{/.test(cssText) &&
    !/\.dsh-tts-field:has\(\.dsh-tts-slider\)>\.dsh-tts-note\{margin-left:0\}/.test(cssText) &&
    /\.dsh-tts-slider\{[^}]*min-height:32px/.test(cssText) &&
    /\.dsh-tts-slider input\[type=range\]\{[^}]*height:18px/.test(cssText) &&
    /\.dsh-tts-slider-scale\{[^}]*line-height:14px/.test(cssText),
    '110px label column / 120px control+hint column / 32px field box');

  check('slider round parts use official radius tokens and corner-shape:round',
    /\.dsh-tts-slider input\[type=range\]\{[^}]*corner-shape:round/.test(cssText) &&
    /::-webkit-slider-thumb\{[^}]*corner-shape:round/.test(cssText) &&
    /::-moz-range-thumb\{[^}]*corner-shape:round/.test(cssText) &&
    /\.dsh-tts-slider-value\{[^}]*border-radius:var\(--dsw-radius-sm\)/.test(cssText),
    'round parts opt out of the shell squircle');

  check('no third-party slider spec leaked into the design system',
    !src.includes('linxin666') && !src.includes('TJMolG_'),
    'only first-party @deepseek-ai tokens are referenced');
}

// ---- provider labels: one bare engine name per entry, in both locales ----
// The menu used to mix a Chinese description, full-width parentheses and an
// engine name (自定义音色（RVC）/ 本地音色（Index-TTS2）/ …). Now the label is
// just the engine name and the hint column (在线 / 本地) is the only secondary
// text, so six rows read as one list instead of six differently-shaped phrases.
{
  const src = globalThis.__dshTtsClientSrc || '';
  const expected = {
    'provider.rvc': 'RVC',
    'provider.index': 'IndexTTS-2',
    'provider.cosy': 'CosyVoice2.0',
    'provider.cloud': 'Cloud TTS',
    'provider.gsv': 'GPT-SoVITS',
  };
  const found = {};
  for (const key of Object.keys(expected)) {
    const re = new RegExp('"' + key.replace('.', '\\.') + '"\\s*:\\s*"([^"]*)"', 'g');
    found[key] = [...src.matchAll(re)].map(m => m[1]);
  }
  check('provider labels are bare engine names in zh and en',
    Object.entries(expected).every(([k, v]) =>
      found[k].length === 2 && found[k].every(x => x === v)) &&
    /\["edge-tts", "Edge TTS", t\("provider\.kind\.online"\)\]/.test(src),
    JSON.stringify(found));
  check('no legacy verbose provider label survives in client source',
    !/自定义音色（RVC）|本地音色（Index-TTS2）|本地克隆（CosyVoice）|Cloud TTS（谷歌付费）|本地音色（GPT-SoVITS）/.test(src) &&
    !/Custom voice \(RVC\)|Local voice \(Index-TTS2\)|Local clone \(CosyVoice\)|Cloud TTS \(Google, paid\)|Local voice \(GPT-SoVITS\)/.test(src),
    'descriptions stay in provider.help.*, not in the label');
}

// ---- shell drop overlay: capture-phase consume + synthetic reset ----------
// The shell's document-level overlay swallows drops and keeps its mask up
// until its own depth resets. The zone must (1) take the drop before the
// shell's bubble listener (capture + rect hit-test) and (2) send `dragend`
// so the mask clears even though we stopped propagation.
{
  const captureOk = /document\.addEventListener\("drop", onDropCapture, true\)/.test(clientSrc)
    && /getBoundingClientRect\(\)/.test(clientSrc);
  const resetCount = (clientSrc.match(/window\.dispatchEvent\(new Event\("dragend"\)\)/g) || []).length;
  check('DSH shell drop overlay: zone consumes the drop and clears the mask',
    captureOk && resetCount >= 2,
    `capture=${captureOk} resetSites=${resetCount}`);
}

// ---- directory picker: portal + non-shrinking rows ------------------------
// Inside the settings dialog the sticky sub-nav owns a higher stacking context,
// and a column flex list shrinks every row to a sliver (text clipped to dots).
// The picker must portal to <body> and keep items at their natural height.
{
  const cssOk = /\.dsh-tts-disc-picker-item\{[^}]*flex:none[^}]*min-height:32px;/.test(clientSrc)
    && /\.dsh-tts-disc-picker\{position:fixed;inset:0;z-index:2147483000;/.test(clientSrc)
    && /\.dsh-tts-disc-picker-drives\{/.test(clientSrc)
    && /\.dsh-tts-disc-picker-input\{/.test(clientSrc)
    && /\.dsh-tts-disc-picker-card\{[^}]*border-radius:var\(--dsw-radius-xl\)[^}]*box-shadow:var\(--dsw-elevation-prominent\)/.test(clientSrc);
  const portalOk = /reactDom\.createPortal\(layer, document\.body\)/.test(clientSrc);
  const dialogOk = clientSrc.includes('const TtsDialog = props =>')
    && /const focusables = \(\) => Array\.from\(card\.querySelectorAll\(/.test(clientSrc)
    && /if \(e\.key === "Escape"\) \{/.test(clientSrc)
    && /if \(e\.key !== "Tab"\) return;/.test(clientSrc)
    && /document\.addEventListener\("focusin", onFocusIn, true\)/.test(clientSrc)
    && /prev\.focus\(\{ preventScroll: true \}\)/.test(clientSrc)
    && (clientSrc.match(/react\.createElement\(\s*TtsDialog,/g) || []).length === 3
    && (clientSrc.match(/className: "dsh-tts-disc-picker"/g) || []).length === 1;
  check('directory picker: rows keep their height and the layer escapes the dialog stacking context',
    cssOk && portalOk, `css=${cssOk} portal=${portalOk}`);
  check('plugin dialogs share TtsDialog: focus trap, Esc close, focus return, modal surface',
    dialogOk, `dialog=${dialogOk}`);
}

// ---- scan results: installs separated, long weight lists folded -----------
{
  const ok = /disc\.section\.installs/.test(clientSrc)
    && /disc\.section\.weights/.test(clientSrc)
    && /weightGroups/.test(clientSrc)
    && /arr\.length <= 2/.test(clientSrc)
    && /disc\.groupMore/.test(clientSrc);
  check('scan results split installs from weight files and fold lists longer than two',
    ok, `sections=${ok}`);
}

// ---- discovery: every mutating action reports back ------------------------
{
  const ok = /disc\.toast\.saved/.test(clientSrc)
    && /const toastOk =/.test(clientSrc)
    && /disc\.libraryWhat/.test(clientSrc)
    && /id: "dsh-tts-sec-disc-library"/.test(clientSrc)
    && /disc\.toast\.verifyOk/.test(clientSrc)
    && /shared\.provider = cand\.provider/.test(clientSrc)
    && /shared\.applyProvider/.test(clientSrc)
    && /disc\.toast\.switchedModel/.test(clientSrc);
  check('model-scan actions toast + the candidate library explains itself and anchors', ok, `feedback=${ok}`);
}

// ---- discovery cards: quiet hierarchy + folded evidence/actions ------------
{
  const start = clientSrc.indexOf('const card = (c, index, primary, secondary) => {');
  const end = clientSrc.indexOf('const pickerModal = () => {', start);
  const body = start >= 0 && end > start ? clientSrc.slice(start, end) : '';
  const cardOk = !!body
    && (body.match(/badge\(/g) || []).length === 1
    && /dsh-tts-disc-meta/.test(body) && /providerLabel\(c\), kindLabel\(c\), statusLabel\(c\)/.test(body)
    && /dsh-tts-disc-ev-toggle/.test(body) && /openEvidence/.test(body)
    && /t\("disc\.more"\)/.test(body) && /t\("disc\.moreLess"\)/.test(body)
    && /dsh-tts-disc-more/.test(body) && /react\.createElement\(TtsButton, \{/.test(body)
    && /const \[openEvidence, setOpenEvidence\] = react\.useState\(\{\}\)/.test(clientSrc)
    && /const \[openMore, setOpenMore\] = react\.useState\(\{\}\)/.test(clientSrc)
    && (clientSrc.match(/"disc\.evidence":/g) || []).length === 2
    && (clientSrc.match(/"disc\.more":/g) || []).length === 2
    && (clientSrc.match(/"disc\.moreLess":/g) || []).length === 2;
  const cssOk = /\.dsh-tts-disc-path\{[^}]*-webkit-line-clamp:2/.test(clientSrc)
    && /\.dsh-tts-disc-more\{/.test(clientSrc)
    && /\.dsh-tts-disc-ev-toggle\[aria-expanded=true\]::before\{transform:rotate\(90deg\)\}/.test(clientSrc);
  check('discovery cards show one confidence badge, muted metadata, folded evidence and secondary actions',
    cardOk && cssOk, `card=${cardOk} css=${cssOk}`);
}

// ---- GSV voice library: health badges + record actions --------------------
{
  const healthOk = /const gsvVoiceHealth = v =>/.test(clientSrc)
    && /missingText: !String\(\(v && v\.promptText\) \|\| ""\)\.trim\(\)/.test(clientSrc)
    && /missingFile: !!\(v && v\.exists === false\)/.test(clientSrc)
    && /gsv\.voice\.health\.missingFile/.test(clientSrc)
    && /gsv\.voice\.health\.missingText/.test(clientSrc);
  const actionsOk = /gsv\.voice\.relocate/.test(clientSrc)
    && /const updateGsvVoiceById =/.test(clientSrc)
    && /const deleteGsvVoiceById =/.test(clientSrc)
    && /gsv\.voice\.filter\.missingText/.test(clientSrc)
    && /gsv\.voice\.filter\.missingFile/.test(clientSrc);
  // The library must not assume any specific speaker/voice names: the only
  // inputs are the stored records (name/path/promptText/promptLang/exists).
  const genericOk = !/azusa|hayami/i.test(clientSrc);
  // The reference dropdown and the folder picker must not duplicate each other:
  // the picker only picks folders, the dropdown lists that folder's audio.
  const splitOk = /const gsvDirVoices = \(\) =>/.test(clientSrc)
    && /const full = joinVoiceDirPath\(dir, f\.name\)/.test(clientSrc)
    && !/t\("dir\.picker\.files"\)/.test(clientSrc)
    && !/const pickGsvVoiceFile =/.test(clientSrc);
  const searchOk = /const \[gsvVoiceQuery, setGsvVoiceQuery\] = react\.useState\(""\)/.test(clientSrc)
    && clientSrc.includes('t("gsv.voice.search")')
    && /gsvDirVoices\(\)\.length > 12/.test(clientSrc)
    && /menuHeader: gsvDirVoices\(\)\.length > 12/.test(clientSrc)
    && /props\.menuHeader/.test(clientSrc)
    && /className: "dsh-tts-dd-header"/.test(clientSrc);
  check('voice picker is folder-only; the reference dropdown lists that folder',
    splitOk && searchOk, `split=${splitOk} search=${searchOk}`);

  check('voice library shows health badges + record actions with no hardcoded voice names',
    healthOk && actionsOk && genericOk, `health=${healthOk} actions=${actionsOk} generic=${genericOk}`);
}

// ---- weight picker: fold long epoch lists, search, startup weights -------
{
  const foldOk = /const WEIGHT_PREVIEW = 3;/.test(clientSrc)
    && /\["__act", t\("gsv\.models\.showLess"\)/.test(clientSrc)
    && /const toggleGsvWeightFold = key =>/.test(clientSrc)
    && /onAction: key => toggleGsvWeightFold\(key\)/.test(clientSrc)
    && /const gsvWeightDate = ms =>/.test(clientSrc);
  const searchOk = clientSrc.includes('t("gsv.models.search")')
    && clientSrc.includes('t("gsv.models.searchClear")')
    && /const \[gsvWeightQuery, setGsvWeightQuery\] = react\.useState\(""\)/.test(clientSrc);
  const currentOk = clientSrc.includes('t("gsv.models.currentLabel")')
    && clientSrc.includes('t("gsv.models.currentUnknown")')
    && /current: d\.current \|\| null/.test(clientSrc);
  // The fold key is the derived speaker stem, never a literal name.
  const genericOk = /const key = fieldKey \+ "\|" \+ speaker;/.test(clientSrc);
  check('weight picker folds long lists, searches, and shows startup weights',
    foldOk && searchOk && currentOk && genericOk,
    `fold=${foldOk} search=${searchOk} current=${currentOk} generic=${genericOk}`);
}

// ---- directory picker: middle-ellipsis paths, crumbs, counts, recents ----
{
  const shortOk = /const shortPath = \(value, emptyText\) =>/.test(clientSrc)
    && /shortPath\(shared\.index\.voicesDir/.test(clientSrc)
    && /shortPath\(shared\.cosy\.voicesDir/.test(clientSrc)
    && /shortPath\(shared\.gsv\.refsDir/.test(clientSrc)
    && /shortPath\(shared\.gsv\.modelDir/.test(clientSrc);
  const crumbOk = clientSrc.includes('className: "dsh-tts-disc-picker-crumbs"')
    && /c\.path/.test(clientSrc)
    && /const joinVoiceDirPath = \(base, name\) =>/.test(clientSrc);
  const countOk = clientSrc.includes('t("dir.picker.audioCount", { n })')
    && /dirAudio: d\.dirAudio \|\| \{\}/.test(clientSrc);
  const recentOk = clientSrc.includes('className: "dsh-tts-disc-recent"')
    && /const recent = p\.kind === "index"/.test(clientSrc);
  // Single click already opens a folder, so a real double click must not
  // descend two levels.
  const dblOk = /const voiceFolderNavAt = react\.useRef\(0\);/.test(clientSrc)
    && /now - voiceFolderNavAt\.current < 300/.test(clientSrc)
    && /onDoubleClick: \(\) => navVoiceFolder\(full\)/.test(clientSrc);
  check('directory picker: middle-ellipsis, breadcrumbs, audio counts, recents, safe double-click',
    shortOk && crumbOk && countOk && recentOk && dblOk,
    `short=${shortOk} crumbs=${crumbOk} counts=${countOk} recent=${recentOk} dbl=${dblOk}`);
}

// ---- advanced sections: changed-count in the title + per-section reset ------
{
  const helpersOk = /const advSame = \(a, b\) =>/.test(clientSrc)
    && /const advChangedCount = entries =>/.test(clientSrc)
    && /const advSummary = \(count, fallback\) =>/.test(clientSrc)
    && /const advResetRow = \(count, onReset\) =>/.test(clientSrc);
  // Every provider describes its own advanced fields; the summary/reset code
  // only consumes that list.
  const wiredOk = /advSummary\(advChangedCount\(rvcAdvEntries\(\)\)/.test(clientSrc)
    && /advResetRow\(advChangedCount\(rvcAdvEntries\(\)\)/.test(clientSrc)
    && /advSummary\(advChangedCount\(indexAdvEntries\(\)\)/.test(clientSrc)
    && /advResetRow\(advChangedCount\(indexAdvEntries\(\)\)/.test(clientSrc)
    && /advSummary\(advChangedCount\(gsvAdvEntries\(\)\)/.test(clientSrc)
    && /advResetRow\(advChangedCount\(gsvAdvEntries\(\)\), resetGsvAdv\)/.test(clientSrc);
  // GSV keeps hand-written extraBody keys on reset: only known native keys go.
  const gsvOk = /const GSV_ADV_NATIVE = \{/.test(clientSrc)
    && /for \(const k of Object\.keys\(GSV_ADV_NATIVE\)\) delete o\[k\];/.test(clientSrc)
    && /Object\.keys\(o\)\.length \? JSON\.stringify\(o\) : ""/.test(clientSrc);
  const i18nOk = clientSrc.includes('"adv.changed"') && clientSrc.includes('"adv.reset"');
  check('advanced sections report changed fields and reset only their own keys',
    helpersOk && wiredOk && gsvOk && i18nOk,
    `helpers=${helpersOk} wired=${wiredOk} gsv=${gsvOk} i18n=${i18nOk}`);
}

// ---- auto-save indicator -----------------------------------------------------
{
  const stampOk = /let lastSavedAt = 0;/.test(clientSrc)
    && /store\.setItem\(SETTINGS_KEY, JSON\.stringify\(data\)\);\s*lastSavedAt = Date\.now\(\);/.test(clientSrc);
  const uiOk = /const savedAtText = lastSavedAt/.test(clientSrc)
    && /className: "dsh-tts-saved"/.test(clientSrc)
    && /key: lastSavedAt \|\| 0/.test(clientSrc)
    && /\.dsh-tts-saved\{[^}]*position:absolute[^}]*top:calc\(100% \+ 8px\)/.test(clientSrc)
    && /dsh-tts-saved-pop 2\.6s ease forwards/.test(clientSrc)
    && !/savedJustNow|dsh-tts-saved-flash/.test(clientSrc)
    && /searchBox,[\s\S]{0,200}sectionNav,[\s\S]{0,300}saveIndicator,/.test(clientSrc);
  const scopeOk = /let lastSavedScope = "";/.test(clientSrc)
    && /function saveSettings\(scope\)/.test(clientSrc)
    && /const saveScopeText = \(\) =>/.test(clientSrc)
    && /saveSettings\("gsv"\)/.test(clientSrc)
    && /saveSettings\("preprocess"\)/.test(clientSrc)
    && /saveSettings\("display"\)/.test(clientSrc);
  const i18nOk = clientSrc.includes('"save.savedAt"')
    && clientSrc.includes('"save.savedWhat"')
    && clientSrc.includes('"save.tip"')
    && clientSrc.includes('"save.scope.gsv"')
    && /t\("save\.savedWhat", \{ scope, time \}\)/.test(clientSrc);
  check('sticky bar reports the last automatic save with a timestamp and scope',
    stampOk && uiOk && scopeOk && i18nOk, `stamp=${stampOk} ui=${uiOk} scope=${scopeOk} i18n=${i18nOk}`);
}

// ---- actionable error boxes + toast copy --------------------------------
{
  const boxOk = /const errorBox = \(message, opts\) =>/.test(clientSrc)
    && /dsh-tts-errbox-clamp/.test(clientSrc)
    && /const errorNextStep = message =>/.test(clientSrc)
    && /const jumpToDiagnose = \(\) =>/.test(clientSrc);
  const wiredOk = /indexVoices\.error\s*\?\s*errorBox\(/.test(clientSrc)
    && /cosyVoices\.error\s*\?\s*errorBox\(/.test(clientSrc)
    && /gsvDirList\.error\s*\?\s*errorBox\(/.test(clientSrc)
    && /gsvModels\.error\s*\?\s*errorBox\(/.test(clientSrc)
    && /cloudUsage\.error\s*\?\s*errorBox\(/.test(clientSrc);
  const copyOk = /function copyToClipboard\(text\)/.test(clientSrc)
    && /setCopied\(copyToClipboard\(toast\.text\)\)/.test(clientSrc);
  const i18nOk = ["err.copy", "err.copied", "err.expand", "err.collapse", "err.retry", "err.jump", "err.diagnose"]
    .every(k => clientSrc.includes('"' + k + '"'));
  check('errors clamp to two lines with copy / retry / jump / diagnostics actions',
    boxOk && wiredOk && copyOk && i18nOk,
    `box=${boxOk} wired=${wiredOk} copy=${copyOk} i18n=${i18nOk}`);
}

// ---- local service launcher -------------------------------------------------
{
  const panelOk = /const servicePanel = providerId =>/.test(clientSrc)
    && /servicePanel\("rvc"\)/.test(clientSrc)
    && /servicePanel\("index-tts2"\)/.test(clientSrc)
    && /servicePanel\("cosyvoice"\)/.test(clientSrc)
    && /servicePanel\("breeze-tts-2"\)/.test(clientSrc)
    && /servicePanel\("gpt-sovits"\)/.test(clientSrc);
  const routesOk = clientSrc.includes('"/dsh-tts-api/services"')
    && clientSrc.includes('"/dsh-tts-api/service-save"')
    && /"\/dsh-tts-api\/service-" \+ step/.test(clientSrc);
  const pollOk = /setInterval\(\(\) => \{ refreshServices\(\); \}, 6000\)/.test(clientSrc)
    && /return \(\) => clearInterval\(id\);/.test(clientSrc);
  const statusOk = /"data-st": running \|\| \(cfg\.portOpen && cfg\.port\) \? "ok" : \(cfg\.command \? "warn" : ""\)/.test(clientSrc)
    && /t\("svc\.external", \{ port: cfg\.port \}\)/.test(clientSrc)
    && /t\("svc\.startFail"\)/.test(clientSrc)
    && /t\("svc\.stopFail"\)/.test(clientSrc)
    && /t\("svc\.restartFail"\)/.test(clientSrc);
  check('local service launcher: config form, start/stop/restart, status polling',
    panelOk && routesOk && pollOk && statusOk,
    `panel=${panelOk} routes=${routesOk} poll=${pollOk} status=${statusOk}`);
}

// ---- long-text paragraph directory (locate only, never seek) ---------------
{
  const start = clientSrc.indexOf("const ttsLocateChunk = idx => {");
  const end = start >= 0 ? clientSrc.indexOf("\n        };", start) : -1;
  const body = start >= 0 && end > start ? clientSrc.slice(start, end) : "";
  // The locate path must stay read-only: no playback/queue mutation, no
  // synthesis call. That is what guarantees it can never drop a word.
  const ro = !!body && !/readingIndex\s*=|chunkProgress\s*=|playSeq\s*=|fetchNextChunk|playChunks\(|stopSpeaking\(/.test(body);
  const spansOk = /const ttsChunkText = \(idx, total\) =>/.test(clientSrc)
    && /const sp = shared\.chunkSpans;/.test(clientSrc)
    && /const ttsChunkItems = \(\) =>/.test(clientSrc);
  // Visible feedback: heading outline (indented by level) + a range
  // highlight on click; playback is never touched.
  const visibleOk = /const ttsOutlineItems = \(\) =>/.test(clientSrc)
    && /querySelectorAll\("h1,h2,h3,h4,h5,h6,p"\)/.test(clientSrc)
    && /const ttsOutlineCurrent = items =>/.test(clientSrc)
    && /_ttsSetHighlight\("dsh-tts-locate-hl", r\)/.test(clientSrc)
    && /const ttsLocateOutline = item =>/.test(clientSrc)
    && /data-level/.test(clientSrc);
  const uiOk = clientSrc.includes('className: "dsh-tts-reading-chunks"')
    && clientSrc.includes('dsh-tts-player-btn dsh-tts-player-text')
    && clientSrc.includes('"aria-expanded": chunkListOpen ? "true" : "false"')
    && clientSrc.includes('t("overlay.chunks")')
    && clientSrc.includes('t("overlay.chunkNote")')
    && /const \[chunkListOpen, setChunkListOpen\] = react\.useState\(false\)/.test(clientSrc);
  const dismissOk = /const outlinePanelRef = react\.useRef\(null\)/.test(clientSrc)
    && /document\.addEventListener\("pointerdown", onDown, true\)/.test(clientSrc)
    && /e\.key !== "Escape"/.test(clientSrc)
    && /const closeOutline = \(\) =>/.test(clientSrc)
    && /role: "dialog"/.test(clientSrc)
    && /"aria-current": isCur \? "location" : undefined/.test(clientSrc)
    && /if \(outlineOpen\) return;/.test(clientSrc);
  check('paragraph directory locates text from exact spans without touching playback',
    ro && spansOk && uiOk && visibleOk,
    `readonly=${ro} spans=${spansOk} ui=${uiOk} visible=${visibleOk}`);
  check('outline popover closes on Esc/outside and returns focus to its toggle', dismissOk);
}

// ---- small UX items: reset confirm, data folder, diag retry, preview memory
{
  const resetOk = /const \[resetArmed, setResetArmed\] = react\.useState\(false\)/.test(clientSrc)
    && /const onResetClick = \(\) =>/.test(clientSrc)
    && /settings\.resetConfirm/.test(clientSrc)
    && /settings\.resetWarn/.test(clientSrc)
    && /resetArmed \? t\("settings\.resetConfirm"\) : t\("settings\.reset"\)/.test(clientSrc);
  const dataOk = clientSrc.includes('"/dsh-tts-api/data-dir"')
    && clientSrc.includes('"/dsh-tts-api/open-data-dir"')
    && clientSrc.includes('t("settings.openDataDir")')
    && /settings\.dataDirFail/.test(clientSrc);
  const retryOk = /const retryDiagCheck = async id =>/.test(clientSrc)
    && /className: "dsh-tts-diag-retry"/.test(clientSrc)
    && /t\("diag\.retry"\)/.test(clientSrc)
    && /checks: prev && prev\.checks \? prev\.checks : null/.test(clientSrc);
  const previewOk = /const PREVIEW_TEXT_KEY = "dsh-tts-preview-text";/.test(clientSrc)
    && /localStorage\.getItem\(PREVIEW_TEXT_KEY\)/.test(clientSrc)
    && /localStorage\.setItem\(PREVIEW_TEXT_KEY, String\(v\)\)/.test(clientSrc);
  check('small UX: two-step reset, data folder, per-check retry, remembered preview text',
    resetOk && dataOk && retryOk && previewOk,
    `reset=${resetOk} data=${dataOk} retry=${retryOk} preview=${previewOk}`);
}

// ---- narrow screens ---------------------------------------------------------
{
  const mediaOk = /@media \(max-width:760px\)\{/.test(clientSrc)
    && /\.dsh-tts-rvc-row\{flex-direction:column;align-items:stretch/.test(clientSrc)
    && /\.dsh-tts-disc-picker-card\{width:100%;max-width:none;height:100%;max-height:100%/.test(clientSrc)
    && /\.dsh-tts-recent,\.dsh-tts-weights-actions,\.dsh-tts-weights-search,\.dsh-tts-weights-current,\.dsh-tts-note,\.dsh-tts-field-note,\.dsh-tts-svc-actions/.test(clientSrc)
    && /@media \(max-width:480px\)\{/.test(clientSrc)
    && /\.dsh-tts-reading-overlay\{top:auto;bottom:168px/.test(clientSrc);
  check('narrow screens stack labels, go full-screen in the picker, and move the reading bar',
    mediaOk, `media=${mediaOk}`);
}

// ---- scanned installs can start the engine; synth cache is visible ---------
{
  const startOk = clientSrc.includes('"/dsh-tts-api/service-suggest"')
    && /const suggestStartService = async cand =>/.test(clientSrc)
    && /svc\.confirmStart/.test(clientSrc)
    && /SERVICE_LOCAL\[c\.provider\]/.test(clientSrc)
    && /service-save/.test(clientSrc) && /service-start/.test(clientSrc);
  const cacheOk = clientSrc.includes('"/dsh-tts-api/cache-info"')
    && clientSrc.includes('"/dsh-tts-api/cache-clear"')
    && /t\("settings\.cacheLine", \{ files: cacheInfo\.files, size: fmtBytes\(cacheInfo\.bytes\) \}\)/.test(clientSrc)
    && /t\("settings\.cacheClear"\)/.test(clientSrc);
  const i18nOk = ["svc.startService", "svc.confirmStart", "settings.cacheLine", "settings.cacheClear"]
    .every(k => clientSrc.includes('"' + k + '"'));
  check('scan results can suggest+start a service; synth cache can be inspected and cleared',
    startOk && cacheOk && i18nOk, `start=${startOk} cache=${cacheOk} i18n=${i18nOk}`);
}

// ---- GSV apply UX: explain the wait, report when live, fresh preview ------
{
  const hintOk = ["gsv.models.whyApply", "gsv.models.applyWait", "gsv.models.waitApply", "gsv.models.applied"]
    .every(k => clientSrc.includes('"' + k + '"'));
  const previewOk = clientSrc.includes("fresh: true")
    && clientSrc.includes("payload.fresh = true")
    && clientSrc.includes('"gsv.models.waitApply"');
  const statusOk = clientSrc.includes("gsvApplySec")
    && clientSrc.includes("applied: {")
    && clientSrc.includes("gsv.models.applied");
  check('GSV weight apply explains the VRAM wait, shows elapsed/applied state, and previews fresh',
    hintOk && previewOk && statusOk, `hint=${hintOk} preview=${previewOk} status=${statusOk}`);
}

// ---- provider dots update on actions instead of waiting for a remount ------
{
  const syncOk = clientSrc.includes("const markProviderStatus = (key, state) =>")
    && /onServiceStarted: provider => markProviderStatus/.test(clientSrc)
    && /markProviderStatus\("gsv", "ok"\)/.test(clientSrc)
    && /markProviderStatus\(providerStatusKey\(providerId\), action === "stop" \? "fail" : "ok"\)/.test(clientSrc);
  const noteOk = clientSrc.includes("dsh-tts-field-note")
    && /\.dsh-tts-field-note\{margin-left:120px\}/.test(clientSrc)
    && /\.dsh-tts-note,\.dsh-tts-field-note/.test(clientSrc);
  check('service start / GSV probe update the provider dot immediately; field notes align',
    syncOk && noteOk, `sync=${syncOk} note=${noteOk}`);
}

// ---- directory picker copy path, opaque sticky nav, logo icon -------------
{
  const copyOk = clientSrc.includes('"dir.picker.copy"')
    && clientSrc.includes("const copyVoiceDir = () =>")
    && /onClick: copyVoiceDir/.test(clientSrc);
  const stickyOk = /\.dsh-tts-sticky\{[^}]*background:var\(--dsw-alias-bg-layer-1/.test(clientSrc)
    && !/\.dsh-tts-sticky\{[^}]*backdrop-filter/.test(clientSrc);
  const previewOk = clientSrc.includes('"dsh-tts-preview-input dsh-tts-preview-bar-input"')
    && clientSrc.includes('const previewSection = react.createElement(')
    && clientSrc.includes('t("preview.title")')
    && !clientSrc.includes('"dsh-tts-sec-preview"')
    && !/\.dsh-tts-sticky\{[^}]*preview/i.test(clientSrc);
  const iconOk = clientSrc.includes('settings.section.icon')
    && clientSrc.includes("data:image/png;base64,")
    && /id: "tts",\s*order: 25/.test(clientSrc);
  check('picker copies the current path, sticky nav is opaque, preview lives in its own card, logo icon registered',
    copyOk && stickyOk && previewOk && iconOk,
    `copy=${copyOk} sticky=${stickyOk} preview=${previewOk} icon=${iconOk}`);
}

// ---- selection chip must never cover DSH's own copy/quote toolbar (#14) ----
{
  const effect = effects.find(e => e.label === 'dsh-plugin-tts: selection read');
  check('selection-read effect registered', !!effect, `labels=${effects.map(e => e.label).join(' | ')}`);
  let dispose;
  try { dispose = effect && effect.fn(); } catch (e) { check('selection-read effect installs listeners', false, String(e && e.message || e)); }
  const mouseUp = pendingListeners.get('mouseup') || [];
  check('selection-read effect listens for mouseup', mouseUp.length === 1, `handlers=${mouseUp.length}`);
  const touchEnd = pendingListeners.get('touchend') || [];
  const chipStyleOk = /\.dsh-tts-sel-btn\{[^}]*background:var\(--dsw-menu-surface-fill\)/.test(clientSrc)
    && /\.dsh-tts-sel-btn\{[^}]*box-shadow:var\(--dsw-elevation-prominent\)/.test(clientSrc)
    && !/#0B1526|#16233A/.test(clientSrc)
    && clientSrc.includes('dsh-tts-sel-icon')
    && touchEnd.length === 1;
  check('selection chip is theme-aware, icon-labeled and supports touch selection', chipStyleOk,
    `touchHandlers=${touchEnd.length}`);

  const rafQueue = [];
  let rafId = 0;
  globalThis.window.requestAnimationFrame = cb => { rafQueue.push(cb); return ++rafId; };
  const flush = () => { const q = rafQueue.splice(0); for (const cb of q) cb(); };
  const rect = { left: 300, top: 130, width: 200, height: 20, right: 500, bottom: 150 };
  const selection = {
    toString: () => 'some selected text',
    anchorNode: { nodeType: 3, parentElement: { tagName: 'P' } },
    rangeCount: 1,
    getRangeAt: () => ({ getBoundingClientRect: () => rect }),
  };
  globalThis.window.getSelection = () => selection;
  const fire = () => { for (const fn of mouseUp) fn({ target: null }); };
  const chip = () => appendedNodes.find(n => n.className === 'dsh-tts-sel-wrap');
  const px = v => Number.parseFloat(String(v || '0'));
  const barBox = { left: 700, top: 100, width: 120, height: 30, right: 820, bottom: 130 };
  const bar = { style: { visibility: 'visible' }, getBoundingClientRect: () => barBox };

  // First gesture: the host toolbar mounts AFTER mouseup. The deferred pass
  // must move the chip beside it instead of leaving it on top.
  mockBars = [];
  fire();
  const wrapEl = chip();
  check('selection chip is built for a selection', !!wrapEl);
  mockBars = [bar];
  flush(); flush();
  check('chip sits to the right of the host toolbar',
    px(wrapEl.style.left) - 47 >= barBox.right + 10 - 1, `chipLeft=${px(wrapEl.style.left) - 47} toolbarRight=${barBox.right}`);
  check('chip is vertically centred on the toolbar',
    Math.abs(px(wrapEl.style.top) - (barBox.top + (barBox.height - 32) / 2)) <= 1, `top=${wrapEl.style.top}`);

  // No host toolbar: fall back to the right end of the selection.
  flush();
  mockBars = [];
  fire(); flush(); flush();
  check('chip falls back to the right of the selection without a toolbar',
    Math.abs(px(wrapEl.style.left) - (500 + 10 + 47)) <= 1 &&
    Math.abs(px(wrapEl.style.top) - (130 - 42)) <= 1, `left=${wrapEl.style.left} top=${wrapEl.style.top}`);

  // Near the viewport top it still goes below the selection, not off-screen.
  Object.assign(rect, { left: 300, top: 40, width: 200, height: 20, right: 500, bottom: 60 });
  fire(); flush(); flush();
  check('chip goes below a selection near the viewport top', Math.abs(px(wrapEl.style.top) - 70) <= 1, `top=${wrapEl.style.top}`);

  // Selection ending at the right edge is clamped inside the viewport.
  Object.assign(rect, { left: 1000, top: 130, width: 180, height: 20, right: 1180, bottom: 150 });
  fire(); flush(); flush();
  check('chip stays inside the viewport at the right edge', px(wrapEl.style.left) + 47 <= 1200 - 8 + 1, `right=${px(wrapEl.style.left) + 47}`);

  // A toolbar near the right edge must get the chip BELOW it, not clamped back
  // on top of it — this is the case a naive viewport clamp would break.
  const rightBar = { left: 1030, top: 100, width: 120, height: 30, right: 1150, bottom: 130 };
  mockBars = [{ style: { visibility: 'visible' }, getBoundingClientRect: () => rightBar }];
  Object.assign(rect, { left: 900, top: 130, width: 200, height: 20, right: 1100, bottom: 150 });
  fire(); flush(); flush();
  const leftEdge = px(wrapEl.style.left) - 47;
  const topEdge = px(wrapEl.style.top);
  check('chip drops below a toolbar near the right edge instead of overlapping',
    topEdge >= rightBar.bottom + 8 - 1 && !(leftEdge < rightBar.right && leftEdge + 94 > rightBar.left && topEdge < rightBar.bottom && topEdge + 32 > rightBar.top),
    `chip=[${leftEdge},${topEdge}] bar=[${rightBar.left},${rightBar.top},${rightBar.right},${rightBar.bottom}]`);

  // A hidden toolbar is not an anchor.
  mockBars = [{ style: { visibility: 'hidden' }, getBoundingClientRect: () => barBox }];
  Object.assign(rect, { left: 300, top: 130, width: 200, height: 20, right: 500, bottom: 150 });
  fire(); flush(); flush();
  check('a hidden host toolbar is ignored', Math.abs(px(wrapEl.style.left) - 557) <= 1, `left=${wrapEl.style.left}`);

  if (typeof dispose === 'function') { try { dispose(); } catch (e) {} }
}

// ---- motion + focus polish: reduced-motion fallbacks and focus-visible coverage ----
{
  const rmOk = /@media \(prefers-reduced-motion:reduce\)\{/.test(clientSrc)
    && /\.dsh-tts-eq-bar\{animation:none !important;height:9px\}/.test(clientSrc)
    && /\.dsh-tts-spinner\{animation:dsh-tts-spin 1\.6s linear infinite !important\}/.test(clientSrc)
    && /\.dsh-tts-saved\{animation:dsh-tts-saved-hold 2\.6s linear forwards !important\}/.test(clientSrc)
    && /function ttsPrefersReducedMotion\(\)/.test(clientSrc)
    && (clientSrc.match(/ttsPrefersReducedMotion\(\) \? "auto" : "smooth"/g) || []).length >= 4;
  const focusOk = ['.dsh-tts-action:focus-visible{', '.dsh-tts-follow-pill:focus-visible{', '.dsh-tts-toast-action:focus-visible,.dsh-tts-toast-close:focus-visible{', '.dsh-tts-diag-retry:focus-visible{', '.dsh-tts-btn:focus-visible{', '.dsh-tts-player-btn:focus-visible{', '.dsh-tts-auto-pill:focus-visible{', '.dsh-tts-outline-close:focus-visible{', '.dsh-tts-sel-btn:focus-visible{']
    .every(r => clientSrc.includes(r));
  check('reduced-motion fallbacks + focus-visible rings cover custom interactive controls', rmOk && focusOk,
    `reducedMotion=${rmOk} focus=${focusOk}`);
}

// ---- chunk-progress notifications are isolated from the heavy settings tree ----
{
  const statusStart = clientSrc.indexOf('function TtsPreviewStatus(props)');
  const statusEnd = clientSrc.indexOf('// ---------- 1) input.left', statusStart);
  const statusBody = statusStart >= 0 && statusEnd > statusStart ? clientSrc.slice(statusStart, statusEnd) : '';
  const ok = /function notify\(topic\)/.test(clientSrc)
    && /fn\.__ttsIgnore && fn\.__ttsIgnore\.indexOf\(topic\) >= 0/.test(clientSrc)
    && (clientSrc.match(/notify\("chunk"\)/g) || []).length >= 4
    && /useSharedForce\(\{ ignore: \["chunk"\] \}\)/.test(clientSrc)
    && !!statusBody && /useSharedForce\(\)/.test(statusBody) && /shared\.chunkProgress/.test(statusBody)
    && clientSrc.includes('react.createElement(TtsPreviewStatus, { playing: isPreviewPlaying })');
  check('chunk progress isolates re-renders to a tiny preview status subscriber', ok, `isolated=${ok}`);
}

// ---- shared tooltip layer: hover + keyboard focus, no CSS pseudo / clipping ----
{
  const cssOk = /"\.dsh-tts-tooltip\{[^}]*position:fixed[^}]*z-index:4000/.test(clientSrc)
    && /role", "tooltip"/.test(clientSrc)
    && !/\[data-tts-tip\]:hover::after/.test(clientSrc)
    && !/\[data-tts-tip\]:hover::before/.test(clientSrc);
  const jsOk = /ctx\.effect\(setupTtsTooltips, "dsh-plugin-tts: tooltips"\)/.test(clientSrc)
    && /document\.addEventListener\("pointerover", onOver, true\)/.test(clientSrc)
    && /document\.addEventListener\("focusin", onFocusIn, true\)/.test(clientSrc)
    && /document\.addEventListener\("focusout", onFocusOut, true\)/.test(clientSrc)
    && /el\.setAttribute\("aria-describedby", "dsh-tts-tooltip"\)/.test(clientSrc)
    && /Date\.now\(\) - lastPointerAt < 600/.test(clientSrc)
    && /if \(e\.key === "Escape"\) hide\(\);/.test(clientSrc)
    && /window\.addEventListener\("scroll", onScroll, true\)/.test(clientSrc)
    && !/title: t\("follow\.resumeTip"\)/.test(clientSrc);
  check('tooltips use a fixed portal layer for hover/focus, clamp to viewport and retire the CSS pseudo tooltip',
    cssOk && jsOk, `css=${cssOk} js=${jsOk}`);
}

const failedCount = results.filter(r => !r.ok).length;
console.log(`\n${results.length - failedCount}/${results.length} client-load checks passed`);
process.exit(failedCount === 0 ? 0 : 1);
