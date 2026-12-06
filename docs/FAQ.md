# FAQ

Short answers live in the [README](../README.md). This file keeps the full
answers so the project front page stays scannable.

## Is it big?

The plugin itself is tiny (MB scale) — no service, no model. Custom voices are
where size comes from, and only if you opt in. Each local engine is a separate
download; the RVC portable package is one example and bundles an offline Python
runtime, inference deps and pretrained models:

| Platform | Archive | Extracted |
|---|---:|---:|
| macOS (Apple Silicon) | ~660 MB | ~1.3 GB |
| Windows (CPU-minimal) | ~1–2 GB | ~2–3 GB |
| Windows (with NVIDIA GPU) | ~6 GB | ~7 GB |

For comparison, the full RVC WebUI is 7.8 GB — we ship only what reading
actually needs.

Index-TTS2 / Breeze TTS 2 / CosyVoice / GPT-SoVITS are local bundles too; sizes
vary by release, see each guide's preparation section. Breeze TTS 2 is the
heavyweight: ~7.7 GB of weights plus a CUDA PyTorch runtime.

The plugin itself stays MB-scale regardless of which backend you pick — the
models are always separate downloads you opt into.

## Is installing painful?

The plugin installs like any other:

```sh
dsh plugin --profile web add "@memef1f1y/dsh-plugin-tts"
```

For a custom voice: download the portable package for your platform → unzip →
run the launcher (double-click `.command` on macOS, `.bat` on Windows) → drop
your `.pth` into `assets/weights` → pick it in the panel. Index-TTS2 /
Breeze TTS 2 / CosyVoice / GPT-SoVITS follow the same three beats: bundle →
keep its service running → point the panel at a reference clip.

No compiling, no manual Python or ffmpeg install. Note the **first macOS
launch is slow** (tens of seconds) while macOS scans the extracted runtimes;
later launches take a few seconds.

## Do I need a paid API or a local model?

- **Edge TTS**: free, no API key, no model.
- **RVC / Index-TTS2 / Breeze TTS 2 / CosyVoice / GPT-SoVITS**: fully local and
  free, but each needs its service package running. GPT-SoVITS needs **no**
  OpenAI or third-party API key either. Breeze TTS 2 needs an NVIDIA GPU; the
  rest run on CPU.
- **Google Cloud TTS**: pay-as-you-go with your own key. Chinese Standard voices
  are free for the first 4M chars/month, Wavenet / Neural2 / Chirp for the
  first 1M (local counters; Google Cloud Billing is authoritative). See the
  [Cloud guide](CLOUD-GUIDE.md).
- For reference-only backends you provide a few seconds of clear speech, not a
  trained model.

## Does this modify DSH itself?

No. It is an independent plugin loaded through dsh's plugin mechanism. It
doesn't touch the DSH main program and can be installed, paused or removed at
any time without affecting DSH or other plugins.

## Other questions

**GPU needed?** Only for Breeze TTS 2 (NVIDIA CUDA, ≈12 GB VRAM). RVC /
Index-TTS2 / CosyVoice / GPT-SoVITS run on CPU; Apple Silicon MPS or an NVIDIA
GPU (Windows, needs the CUDA torch build) just makes them faster.

**Privacy?** RVC / Index-TTS2 / Breeze TTS 2 / CosyVoice / GPT-SoVITS convert
locally — audio never leaves the machine. Edge TTS and Cloud TTS send the text
to their online endpoints for synthesis.

**Intel Macs?** The macOS build is arm64 (M1–M5); Intel would need a separate
x86_64 build.

**Where do settings live?** Two layers: service-class config (URLs, model/index
paths, Cloud key, paired voice library) in the Host file
`~/.dsh/dsh-plugin-tts/config/settings.json`; UI preferences in browser
`localStorage`. See [User guide](USER-GUIDE.md) §10 for details.
