# Development notes

Source-repo only. This file is intentionally **not** shipped in the npm
package; the published tarball is governed by the `files` allowlist in
`package.json` and enforced by `tests/pack-guard.mjs`.

## Architecture

| Layer | Location | Role |
|---|---|---|
| Host | `lib/index.mjs` | Registers the webServer routes: `/dsh-tts-api/speak` (synthesis / chunk queue, all providers), `/dsh-tts-audio/<id>` (audio bytes), `/dsh-tts-api/rvc-next` (next chunk / cancel), `/dsh-tts-api/rvc-files` + `/rvc-compact-index` + `/rvc-packs*` (RVC proxy / voice packs), `/dsh-tts-api/index-*`, `/dsh-tts-api/cosy-*` and `/dsh-tts-api/breeze-*` (local service proxy + config), `/dsh-tts-api/voice-pairs*` (paired audio + transcript library), `/dsh-tts-api/cloud-*` (Cloud key / usage / test), `/dsh-tts-api/gsv-*` (GPT-SoVITS config / test), `/dsh-tts-api/service-*` (local engine launcher), `/dsh-tts-api/discovery*` (model scan), `/dsh-tts-api/notify` (approval-alert queue), `/dsh-tts-api/diagnose` (one-click diagnostics). Runs the zero-dependency Edge worker via `node -e`. |
| Client | `lib/client.js` | Web Audio chunk player (sample-accurate joins, `<audio>` fallback) in `shell.overlay`, plus the UI entries (read-aloud button / auto-read toggle / settings panel). Talks to the Host over `fetch`. |

The Edge worker mirrors
[node-edge-tts@1.2.10](https://github.com/SchneeHertz/node-edge-tts):
`Sec-MS-GEC` query params (ticks rounded down to the 5-minute boundary),
`Sec-MS-GEC-Version=1-143.0.3650.75`, `Path:audio` binary framing, `xml:lang`
derived from the voice locale, one retry on abnormal (1006) closures. Audio is
`audio-24khz-48kbitrate-mono-mp3`.

## Tests

```sh
node tests/smoke.mjs    # route registration with a fake ctx + real Edge synthesis + audio serve
npm run test:all        # everything: smoke / live / patch / i18n / client / archive / gsv / gsv-e2e / pack / privacy / slots / audio
npm run test:pack       # guard on what `npm install` actually ships to users
npm run test:privacy    # guard against local usernames, absolute paths, GUI captures, credentials
```

Tests run from the source repo only. The published package is trimmed by the
`files` allowlist in `package.json`: `lib/`, `rvc-server.py`,
`cordis.patch.yml`, the user guide and per-backend guides under `docs/`, the
two READMEs and the license. Design notes, UI audit records, acceptance
checklists and the maintainer docs under `docs/maintainer/` stay in the source
repo; `test:pack` enforces that boundary. GPT-SoVITS talks straight to the
local `api_v2.py` — no gateway process, no Python adapter, no API key.

## Hot reload after editing `lib/`

On Windows a `file:` install is a copy, not a symlink, so the running dsh reads
the profile copy:

```powershell
Copy-Item lib/* $env:USERPROFILE\.dsh\profiles\web\node_modules\@memef1f1y\dsh-plugin-tts\lib\ -Recurse -Force
# then refresh the browser (bundles are re-read from disk per request; never use pnpm install --force)
```

Host-side changes (`lib/index.mjs`) need a `dsh web` restart; syncing only
`client.js` needs just a browser refresh.

## Known limits

- Audio reuse is in-session only; the synthesized files themselves live under
  the plugin data folder (default `<DSH_TTS_HOME>/cache/synth/`, 2 h / 200-file
  auto-prune, clearable from settings), so a full restart re-synthesizes the
  first read of each text. Settings themselves persist across restarts.
- **Breeze TTS 2** eager inference on a 12 GB consumer GPU is slower than real
  time; long reads may lag behind playback even with chunked streaming. A 24 GB
  GPU with `--fast-all` is the fast path.
- zh/en **layout** fitting (English runs longer and may wrap or overflow) has to
  be eyeballed in a real dsh UI with the plugin loaded. The plugin ships no
  standalone HTML — its UI is slot-injected by the dsh web host — so
  `tests/client-load.mjs` asserts the in-memory render only, not real DOM/CSS.

See [Host contract](../HOST-CONTRACT.md) for the route contract and
[adaptive chunked playback](../adaptive-chunked-playback.md) for the long-read
design.
