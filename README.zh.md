<p align="center">
  <img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/logo.png" alt="dsh-plugin-tts" width="104" />
</p>

<h1 align="center">dsh-plugin-tts</h1>

<p align="center">
  给 DeepSeek Harness 的每条回复加朗读——<b>7 种 TTS 后端，一个设置面板</b>。<br />
  先用免费的 Edge 开箱即用，想要谁的音色再在本机克隆。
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
  <a href="README.md">English</a> · <b>简体中文</b>
</p>

## 预览

<p align="center">
  <br />
  <a href="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/social-preview.png">
    <img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/social-preview.png"
         alt="dsh-plugin-tts —— DSH 里的语音设置面板（设置 → dsh-plugin-tts）" width="800" />
  </a>
  <br /><br />
  <a href="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/preview-reading.png">
    <img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/preview-reading.png"
         alt="dsh-plugin-tts —— 在 DSH 中朗读一条长回复，以及消息下方的朗读控件" width="800" />
  </a>
  <br />
</p>

---

一个 Host + Web UI 双侧插件，给 DSH web 界面里的每条 AI 回复加朗读。默认走
Edge TTS，**零配置**就能用；想要特定音色时，可以一路走到纯本地：RVC 自训模型、
Index-TTS2 / Breeze TTS 2 / CosyVoice / GPT-SoVITS 的参考音频克隆，或只用文字描述
设计音色。长回复**自适应分块渐进播放**，不必等整段合成完才出声。

不管选哪个后端，体验是同一套：朗读按钮、自动朗读、选区朗读、设置面板都一样；
换引擎只改设置里的「提供者」，使用习惯不用重新学。

## 安装

```sh
# npm 包（推荐）
dsh plugin --profile web add "@memef1f1y/dsh-plugin-tts"

# 或直接用 GitHub 源码
dsh plugin --profile web add "github:1624318455/dsh-plugin-tts#main"

# 或本地检出
dsh plugin --profile web add "file:/path/to/dsh-plugin-tts"
```

重启 `dsh web` 后作为 profile bundle 自动加载，无需手动启用。dsh-market 界面里搜包名安装也行。

> 换来源前先卸载已有的：三种方式注册的是同一个 loader 条目 id（`tts`），
> 安装器遇到重复 id 会直接回滚，不会覆盖。

**环境要求**：DeepSeek Harness `web` 与 Node.js ≥ 22。Edge / 云端不需要别的；
本地后端各自需要自己的服务包跑起来。**Breeze TTS 2 例外**，需要 NVIDIA CUDA 显卡
（建议约 12 GB 显存，`--fast-all` 需 24 GB）；其余本地引擎 CPU 就能跑。

## 截图

<table align="center" width="100%">
  <tr>
    <td align="center" width="50%">
      <b>语音设置</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/voice-panel.png" width="100%" alt="Edge TTS 语音设置" /></kbd>
    </td>
    <td align="center" width="50%">
      <b>七种引擎，一个选择器</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-providers.png" width="100%" alt="TTS 提供者下拉，七种后端" /></kbd>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>按会话音色配置</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-profiles.png" width="100%" alt="按会话音色配置面板" /></kbd>
    </td>
    <td align="center" width="50%">
      <b>聊天里的自动朗读</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-auto-read.png" width="100%" alt="输入框下方的自动朗读开关" /></kbd>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>朗读一条回复</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-reading.png" width="100%" alt="助手回复下方的朗读控件" /></kbd>
    </td>
    <td align="center" width="50%">
      <b>Breeze 声音设计</b><br/><br/>
      <kbd><img src="https://raw.githubusercontent.com/1624318455/dsh-plugin-tts/main/assets/shot-breeze.png" width="100%" alt="Breeze TTS 2 声音设计设置" /></kbd>
    </td>
  </tr>
</table>

## 功能

在 **设置 → dsh-plugin-tts**（新版 dsh；老版本：设置 → 插件 → dsh-plugin-tts）里切换。
只有第一行不需要装任何东西。端口都是默认值，可在面板里改。

| 后端 | 合成在哪 | 前置条件 | 音色来源 |
|---|---|---|---|
| **Edge TTS**（默认） | 微软，在线，免费 | —— 什么都不用 | 22 个实测可用音色 |
| **Google Cloud TTS** | 谷歌，在线，按量付费 | 自备 API Key | 8 个 cmn-CN 音色，也可手输任意 voice id |
| **RVC** | 本机 | RVC 便携运行时 + `rvc-server.py`（4892） | 你自己训练的模型（`.pth`） |
| **Index-TTS2** | 本机 | 本机 `index-tts2` API 服务（7880） | 一段参考音频 |
| **Breeze TTS 2** | 本机 | 本机 `breeze_infer.api`（7860） | 参考音频 + 文字稿，或一段声音描述 |
| **CosyVoice 2.0** | 本机 | 本机 `cosy-server.py`（7890） | 提示音频 + 对应文字稿 |
| **GPT-SoVITS** | 本机 | 本机 `api_v2.py`（9880） | 一段参考音频 |

**不知道选哪个？** 现在就想听 → Edge；已有自训模型 → RVC；有音频想克隆 →
Index-TTS2 / Breeze / GPT-SoVITS；只给文字描述 → Breeze；不想本机装 → 云端。

- **朗读**：每条回复的朗读按钮、输入框自动朗读开关、选中文字浮出「朗读选中」、
  mini 播放器（暂停 / 继续、1x / 1.25x / 1.5x）、音频下载、`Esc` / `S` 停止。
  高亮与跟随默认关闭，可按需开启。
- **长回复**：探测校准的分块无缝播放，第一块先响、其余边播边合成；智能分句不会
  切断 URL、邮箱、小数和版本号。
- **音色**：[音色包](https://github.com/1624318455/rvc-for-tts)一键安装、参考音频 +
  文字稿成对音色库、Breeze 声音设计、试听与声音调节。**按会话音色配置**让每条会话
  用自己的引擎和参数；没配置的会话照常用全局设置。
- **配置辅助**：基于内容的模型扫描（改过名的 `.pth` 也认得出，别家的不会误认）、
  5 个本地引擎通用的服务启动器、设置搜索框与 中文 / English / 自动界面语言。
- **安全与诊断**：默认清洗 Markdown（逐字朗读原始符号可按需开启）、一键诊断可复制
  与导出、可选的审批语音提醒。

每一步操作与边界行为见 [使用手册](docs/USER-GUIDE.md)。

## 常见问题

**体积大吗？** 插件本身 MB 级；音色是可选的单独下载。RVC 便携包约 660 MB（Apple
Silicon）到 6 GB（GPU），Breeze TTS 2 约 7.7 GB 权重外加 CUDA 运行时。
[完整回答](docs/FAQ.md#is-it-big)。

**安装麻烦吗？** 插件一条命令；本地引擎都是「下载整合包 → 保持服务运行 → 面板里指一个参考音频」，
不用编译，也不用手动装 Python / ffmpeg。[完整回答](docs/FAQ.md#is-installing-painful)。

**要付费 API 或本地模型吗？** Edge 免费；五个本地引擎免费但自托管；Google Cloud
按量付费、自备 Key。[完整回答](docs/FAQ.md#do-i-need-a-paid-api-or-a-local-model)。

**会改 DSH 或上传音频吗？** 它是独立插件，不动 DSH 本体。本地引擎在本机转换；Edge /
云端会把文本发到在线端点合成。[完整回答](docs/FAQ.md#does-this-modify-dsh-itself)。

## 文档

| 文档 | 内容 |
|---|---|
| [使用手册](docs/USER-GUIDE.md) | 从零上手、日常用法、行为细节、按症状排查（中文） |
| [常见问题](docs/FAQ.md) | 上面问题的完整版（英文） |
| [Edge 指南](docs/EDGE-GUIDE.md) | 默认在线路径、实测音色表、Edge 排查 |
| [RVC 指南](docs/RVC-GUIDE.md) | 自定义音色、分块播放、紧凑索引、音色包、便携运行时 |
| [Index-TTS2 指南](docs/INDEX-TTS2-GUIDE.md) | 本地参考音频音色 |
| [Breeze TTS 2 指南](docs/BREEZE-GUIDE.md) | 本地克隆 / 声音设计 |
| [CosyVoice 指南](docs/COSYVOICE-GUIDE.md) | 本地零样本提示克隆 |
| [GPT-SoVITS 指南](docs/GPT-SOVITS-GUIDE.md) | 直连 `api_v2.py /tts`、参考克隆、payload 契约 |
| [云端指南](docs/CLOUD-GUIDE.md) | 付费音色、API Key、用量与计费 |
| [开发说明](https://github.com/1624318455/dsh-plugin-tts/blob/main/docs/maintainer/DEVELOPMENT.md) | 架构、测试、热更新、已知限制（仅源码仓库） |
| [更新日志](https://github.com/1624318455/dsh-plugin-tts/blob/main/CHANGELOG.md) | 各版本更新点（仅源码仓库） |

## 社区

- [Discussions](https://github.com/1624318455/dsh-plugin-tts/discussions) —— 安装求助、音色包、使用展示。
- [Issues](https://github.com/1624318455/dsh-plugin-tts/issues) —— 可复现的 bug。请附上诊断 JSON
  （设置 → dsh-plugin-tts → 诊断）与 `dsh web` 控制台里 `[tts]` 开头的日志。

## License

MIT
