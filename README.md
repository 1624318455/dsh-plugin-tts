<p align="center">
  <img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/logo.png" alt="dsh-plugin-tts" width="104" />
</p>

<h1 align="center">dsh-plugin-tts</h1>

<p align="center">
  Read every DeepSeek Harness reply aloud — <b>7 TTS backends, one settings panel</b>.<br />
  Start free with Edge; clone any voice locally when you want one.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="license" /></a>
  <a href="https://github.com/1624318455/dsh-plugin-tts/actions/workflows/test.yml"><img src="https://github.com/1624318455/dsh-plugin-tts/actions/workflows/test.yml/badge.svg" alt="tests" /></a>
  <a href="https://www.npmjs.com/package/@memef1f1y/dsh-plugin-tts"><img src="https://img.shields.io/npm/v/@memef1f1y/dsh-plugin-tts" alt="npm" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-22%2B-blue" alt="node" /></a>
  <a href="https://awesome-dsh-plugin.com"><img src="https://awesome-dsh-plugin.com/badge.svg" alt="Awesome" /></a>
  <a href="https://github.com/1624318455/dsh-plugin-tts/stargazers"><img src="https://img.shields.io/github/stars/1624318455/dsh-plugin-tts" alt="stars" /></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.zh.md">简体中文</a>
</p>

## Preview

<p align="center">
  <br />
  <a href="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/social-preview.png">
    <img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/social-preview.png"
         alt="dsh-plugin-tts — the voice settings panel inside DSH (Settings → dsh-plugin-tts)" width="800" />
  </a>
  <br /><br />
  <a href="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/preview-reading.png">
    <img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/preview-reading.png"
         alt="dsh-plugin-tts — reading a long reply aloud in DSH with the per-message controls" width="800" />
  </a>
  <br />
</p>

---

A dual-sided plugin (Host + Web UI) that adds read-aloud to every assistant
message in the DSH web UI. Edge TTS works with zero setup; local engines give
you trained RVC models, reference-audio cloning or text-described voice design.
Long replies stream with gapless chunked playback instead of waiting for the
whole synthesis to finish.

Whichever engine you pick, the experience is the same: the same read button,
auto-read toggle, selection read and settings panel. Switching backends only
changes where the voice comes from.

## Install

```sh
# npm package (recommended)
dsh plugin --profile web add "@memef1f1y/dsh-plugin-tts"

# or straight from GitHub
dsh plugin --profile web add "github:1624318455/dsh-plugin-tts#main"

# or from a local checkout
dsh plugin --profile web add "file:/path/to/dsh-plugin-tts"
```

Restart `dsh web`; the plugin loads automatically as a profile bundle. The
dsh-market UI works too — search for the package name.

> Uninstall any existing copy before switching source. All three methods
> register the same loader entry id (`tts`), and the installer rolls back on a
> duplicate instead of overwriting.

**Requirements**: DeepSeek Harness `web` profile and Node.js ≥ 22. Edge and
Cloud need nothing else; each local backend needs its own service package
running. **Breeze TTS 2** additionally needs an NVIDIA CUDA GPU (≈12 GB VRAM
recommended; 24 GB for `--fast-all`) — the other local engines run on CPU.

## Screenshot

<table align="center" width="100%">
  <tr>
    <td align="center" width="50%">
      <b>Voice settings</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/voice-panel.png" width="100%" alt="Edge TTS voice settings" /></kbd>
    </td>
    <td align="center" width="50%">
      <b>Seven engines, one picker</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-providers.png" width="100%" alt="TTS provider picker with seven backends" /></kbd>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>Per-session voice profiles</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-profiles.png" width="100%" alt="Per-session voice profiles panel" /></kbd>
    </td>
    <td align="center" width="50%">
      <b>Auto-read in chat</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-auto-read.png" width="100%" alt="Auto-read toggle in the chat composer" /></kbd>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>Reading a reply</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-reading.png" width="100%" alt="Read-aloud controls on an assistant reply" /></kbd>
    </td>
    <td align="center" width="50%">
      <b>Breeze voice design</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-breeze.png" width="100%" alt="Breeze TTS 2 voice design settings" /></kbd>
    </td>
  </tr>
</table>

## Features

Switch provider in **Settings → dsh-plugin-tts** (older dsh builds: Settings →
Plugins → dsh-plugin-tts). Only the first row needs nothing installed.

| Backend | Synthesis runs | Prerequisite | Voice comes from |
|---|---|---|---|
| **Edge TTS** (default) | Microsoft, online, free | — nothing | 22 live-verified voices |
| **Google Cloud TTS** | Google, online, pay-as-you-go | your API key | 8 cmn-CN voices, or any voice id |
| **RVC** | your machine | RVC portable runtime + `rvc-server.py` (4892) | models you trained yourself (`.pth`) |
| **Index-TTS2** | your machine | local `index-tts2` API service (7880) | a reference-audio clip |
| **Breeze TTS 2** | your machine | local `breeze_infer.api` service (7860) | a reference clip + transcript, or a voice description |
| **CosyVoice 2.0** | your machine | local `cosy-server.py` (7890) | a prompt clip + its transcript |
| **GPT-SoVITS** | your machine | local `api_v2.py` (9880) | a reference clip |

Ports are defaults and editable in the panel. Each backend has its own guide —
see [Documentation](#documentation).

- **Reading**: per-message read button with animated equalizer, auto-read toggle,
  read-selection chip, mini player (pause / resume, 1x / 1.25x / 1.5x), audio
  download, `Esc` / `S` to stop. Highlight & follow is opt-in.
- **Long replies**: probe-calibrated gapless chunked playback — the first chunk
  plays while the rest are still being synthesized. Sentence splitting keeps
  URLs, emails, decimals and version numbers intact.
- **Voices**: one-click [voice packs](https://github.com/1624318455/rvc-for-tts),
  paired reference-audio + transcript library, Breeze voice design, preview and
  sound tuning. **Per-session voice profiles** let each conversation keep its
  own engine and settings; unconfigured sessions simply use the global ones.
- **Setup helpers**: content-based model scan (recognizes renamed `.pth` and
  rejects unrelated ones), an optional local service launcher for all five local
  engines, and a panel search box with 中文 / English / Auto interface language.
- **Safety & diagnostics**: clean Markdown reads (raw-symbol mode is opt-in),
  one-click diagnostics with copy/export, and opt-in approval voice alerts.

Step-by-step instructions and edge cases live in the
[user guide](docs/USER-GUIDE.md).

## FAQ

**Is it big?** The plugin is MB-scale; custom voices are opt-in separate
downloads. RVC portable ranges from ~660 MB (Apple Silicon) to ~6 GB (GPU);
Breeze TTS 2 is ~7.7 GB of weights plus a CUDA runtime.
[Full answer](docs/FAQ.md#is-it-big).

**Is installing painful?** One command for the plugin. Local engines follow
bundle → keep the service running → point the panel at a reference clip; no
compiling or manual Python/ffmpeg installs.
[Full answer](docs/FAQ.md#is-installing-painful).

**Do I need a paid API or a local model?** Edge is free; the five local engines
are free but self-hosted; Google Cloud is pay-as-you-go with your own key.
[Full answer](docs/FAQ.md#do-i-need-a-paid-api-or-a-local-model).

**Does it modify DSH or send my audio out?** It is an independent plugin and
doesn't touch DSH itself. Local engines convert on your machine; Edge and Cloud
send the text to their online endpoints for synthesis.
[Full answer](docs/FAQ.md#does-this-modify-dsh-itself).

## Documentation

| Doc | What's in it |
|---|---|
| [User guide](docs/USER-GUIDE.md) | Step-by-step first-time setup, daily usage, behaviour details and symptom-based troubleshooting |
| [FAQ](docs/FAQ.md) | Full answers to the questions above |
| [Edge guide](docs/EDGE-GUIDE.md) | The default online path, verified voice list, Edge troubleshooting |
| [RVC guide](docs/RVC-GUIDE.md) | Custom voices, chunked playback, compact index, voice packs, portable runtime |
| [Index-TTS2 guide](docs/INDEX-TTS2-GUIDE.md) | Local reference-audio voices |
| [Breeze TTS 2 guide](docs/BREEZE-GUIDE.md) | Local reference cloning / voice design |
| [CosyVoice guide](docs/COSYVOICE-GUIDE.md) | Local zero-shot prompt cloning |
| [GPT-SoVITS guide](docs/GPT-SOVITS-GUIDE.md) | Direct local `api_v2.py /tts`, reference cloning, payload contract |
| [Cloud guide](docs/CLOUD-GUIDE.md) | Paid Google voices, API key, usage and billing |
| [Development notes](https://github.com/1624318455/dsh-plugin-tts/blob/main/docs/maintainer/DEVELOPMENT.md) | Architecture, tests, hot reload, known limits (source repo only) |
| [Changelog](https://github.com/1624318455/dsh-plugin-tts/blob/main/CHANGELOG.md) | Release notes (source repo only) |

## Community

- [Discussions](https://github.com/1624318455/dsh-plugin-tts/discussions) —
  setup help, voice packs, show and tell.
- [Issues](https://github.com/1624318455/dsh-plugin-tts/issues) — reproducible
  bugs. Attach the diagnostic JSON (设置 → dsh-plugin-tts → 诊断) and the `dsh web`
  console lines.

## License

MIT
