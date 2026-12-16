// @memef1f1y/dsh-plugin-tts — Client half (browser bundle).
// Hand-written in the harness module-loader format; `require` answers the
// platform externals (react), everything else is inlined.
window.__ModuleLoader__.load({
  id: "@memef1f1y/dsh-plugin-tts",
  factory: require => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    let react = require("react");
    // Optional: the directory picker portals out of the settings dialog so the
    // dialog's sticky sub-nav cannot paint over it. Older/mocked hosts may not
    // expose react-dom — then it degrades to an inline (still fixed) layer.
    let reactDom = null;
    try { reactDom = require("react-dom"); } catch (e) { reactDom = null; }

    // Service dependencies (fiber inject waiting): the client runner creates
    // the entry as ctx.plugin({ inject, apply }), so apply only runs after
    // `slots` is available. Without this declaration, ctx.get("slots") can be
    // undefined at apply time and the whole UI silently no-ops (no read-aloud
    // buttons, no auto-read toggle, no voice settings tab).
    const inject = ["slots"];

    // Bundle build tag: bump on every client fix so a console line proves
    // WHICH code is actually running (rules out stale-bundle confusion).
    const CLIENT_BUILD = "2026-12-16.01-host-ui-prefs-edge-pool";
    const apply = ctx => {
      const slots = ctx.slots ?? (typeof ctx.get === "function" ? ctx.get("slots") : undefined);
      if (!slots) throw new Error("[dsh-plugin-tts] slots service unavailable");
      try {
        console.info("[tts] client build " + CLIENT_BUILD + " loaded");
      } catch (e) {}

      // ------------------------------------------------------------------
      // i18n — full zh/en coverage for the whole plugin UI. The plugin is a
      // legacy hand-written bundle, so i18n is a minimal t() over two inline
      // dictionaries (zh / en) with a language setting: "auto" follows the
      // browser/host locale, "zh" and "en" force a language. `t(key, params)`
      // resolves key -> string, substitutes {name} placeholders, and falls
      // back to en then to the key itself so the UI never blanks.
      // ------------------------------------------------------------------
      const UI_LOCALES = { zh: "zh", en: "en" }; // canonical values
      function resolveLocale(pref) {
        if (pref === "zh" || pref === "en") return pref;
        let code = "";
        try { code = (navigator && navigator.language) || ""; } catch (e) {}
        if (/^zh/i.test(code)) return "zh";
        return "en";
      }
      // Language preference is persisted in localStorage (same pattern as the
      // voice-pack settings below) so the chosen UI language survives reloads.
      const LANG_KEY = "dsh-tts-lang";
      function loadPersistedLang() {
        try {
          const v = localStorage.getItem(LANG_KEY);
          if (v === "zh" || v === "en" || v === "auto") return v;
        } catch (e) { /* non-fatal */ }
        return "auto";
      }
      const I18N = {
        lang: loadPersistedLang(), // "auto" | "zh" | "en" (persisted via localStorage)
        dict: {
          zh: {
            "autoRead.on": "自动朗读已开启",
            "autoRead.off": "自动朗读已关闭",
            "autoRead.label": "自动朗读",
            "autoRead.on.title": "自动朗读：开启（点击关闭）",
            "autoRead.off.title": "自动朗读：关闭（点击开启）",
            "stopRead.part.lead": "停止朗读（第 ",
            "stopRead.part.tail": " 段播放中）",
            "stopRead": "停止朗读",
            "readThisMessage": "朗读本条消息",
            "emptyText": "暂无可朗读的文本",
            "mini.pause": "暂停",
            "mini.resume": "继续播放",
            "mini.speed": "播放速度",
            "mini.speedTip": "切换朗读速度（1x / 1.25x / 1.5x）",
            "download.audio": "下载音频",
            "download.notSupported": "长文本分段朗读暂不支持导出为单个音频文件",
            "download.fail": "下载失败：",
            "sel.read": "朗读选中文本",
            "voice.xiaoxuan": "晓萱（zh-CN-XiaoxuanNeural）",
            "voice.xiaoyi": "晓伊（zh-CN-XiaoyiNeural）",
            "voice.yunxi": "云希（zh-CN-YunxiNeural）",
            "voice.yunyang": "云扬（zh-CN-YunyangNeural）",
            "voice.xiaoxiao": "晓晓（zh-CN-XiaoxiaoNeural）",
            "voice.yunjian": "云健（zh-CN-YunjianNeural）",
            "voice.yunxia": "云夏（zh-CN-YunxiaNeural）",
            "voice.xiaobei": "晓北·辽宁（zh-CN-liaoning-XiaobeiNeural）",
            "voice.xiaoni": "晓妮·陕西（zh-CN-shaanxi-XiaoniNeural）",
            "voice.hsiaochen": "曉臻（zh-TW-HsiaoChenNeural）",
            "voice.hsiaoyu": "曉雨（zh-TW-HsiaoYuNeural）",
            "voice.yunjhe": "雲哲（zh-TW-YunJheNeural）",
            "voice.hiugaai": "曉佳（zh-HK-HiuGaaiNeural）",
            "voice.hiumaan": "曉曼（zh-HK-HiuMaanNeural）",
            "voice.wanlung": "雲龍（zh-HK-WanLungNeural）",
            "voice.nanami": "七海（ja-JP-NanamiNeural）",
            "voice.svetlana": "斯韦特兰娜（ru-RU-SvetlanaNeural）",
            "voice.dmitry": "德米特里（ru-RU-DmitryNeural）",
            "preview.defaultText": "你好，这是一个语音测试。",
            "preview.emptyError": "请输入要试听的内容",
            "synthFail": "语音合成失败：",
            "fileListFail": "读取文件列表失败：",
            "tab.index": "索引",
            "tab.model": "模型",
            "busy.preparing": "准备中…",
            "packs.needUrl": "请先填写音色包仓库地址",
            "packs.listFail": "获取列表失败：",
            "packs.waitingStart": "等待开始",
            "packs.done": "完成",
            "packs.installedEnabled": "已安装并启用「",
            "packs.alreadyLatest": "（已是最新版本）",
            "packs.installFail": "安装失败：",
            "packs.unknownError": "未知错误",
            "packs.confirmUninstall.lead": "确定卸载音色包「",
            "packs.confirmUninstall.tail": "」？将删除已下载的模型与索引文件。",
            "packs.uninstalled": "已卸载「",
            "packs.uninstallFail": "卸载失败：",
            "diag.httpUnavailable": "诊断接口不可用（HTTP ",
            "diag.httpUnavailable.tail": "）：插件 Host 已更新但 dsh web 未重启，请重启 dsh web 后重试",
            "diag.httpFail": "诊断失败（HTTP ",
            "diag.httpFail.tail": "），请稍后重试",
            "diag.title": "诊断",
            "diag.desc": "逐项检查各提供者的服务连通与合成（Edge / RVC / Index-TTS2 / Breeze TTS 2 / CosyVoice / GPT-SoVITS / Cloud）",
            "diag.running": "检查中…（约 1-2 秒）",
            "diag.run": "运行诊断",
            "diag.retry": "重试",
            "diag.retryTip": "重新运行诊断并刷新这一项（其他项也会一并更新）",
            "diag.fail": "诊断失败：",
            "diag.exportLog": "导出诊断日志",
            "diag.exported": "诊断日志已导出（JSON 文件，失败时已改为复制到剪贴板）",
            "diag.exportFail": "导出失败，请手动截图诊断区：",
            "diag.copy": "复制诊断结果",
            "diag.copied": "诊断结果已复制到剪贴板",
            "diag.copyNoResult": "请先运行诊断，再复制结果",
            "diag.copyFail": "复制失败，请手动截图诊断区：",
            "diag.reportTitle": "dsh-plugin-tts 诊断报告",
            "diag.reportAt": "导出时间:",
            "diag.reportVersions": "版本:",
            "diag.reportClientBuild": "  客户端构建:",
            "diag.reportPlugin": "  插件版本:",
            "diag.reportWorker": "  Worker 版本:",
            "diag.reportUnknown": "(未知)",
            "diag.reportError": "诊断错误:",
            "diag.reportChecks": "逐项检查:",
            "diag.reportNoResult": "  (未运行或无结果)",
            "diag.reportJobs": "正在进行的任务:",
            "packs.title": "音色包",
            "packs.desc": "从网上（或朋友的分享）一键下载现成音色，下载好自动启用，不用自己找文件",
            "packs.installTo": "下载后安装到：",
            "packs.installTo.tail": "（模型与索引会自动填入上方 RVC 配置）",
            "packs.registryUrl": "仓库地址",
            "packs.loading": "加载中…",
            "packs.fetchList": "获取列表",
            "packs.registryHelp": "音色作者会给你一个网址（仓库地址），填进去点「获取列表」就能看到有哪些音色。下载和文件校验由插件自动完成",
            "packs.proxy": "代理地址（可选）",
            "packs.proxyPlaceholder": "http://127.0.0.1:7897（Clash 等本地代理）",
            "packs.proxyHelp": "直连 GitHub raw 较慢时，填本地代理（如 Clash 的 http://127.0.0.1:7897）可提速到十几 MB/s；留空 = 直连",
            "packs.fetching": "正在获取清单…",
            "packs.installedV": "已安装 v",
            "packs.uninstall": "卸载",
            "packs.downloading": "下载中…",
            "packs.downloadEnable": "下载并启用",
            "packs.indexVersion": "索引版本：",
            "packs.modelSep": " ｜ 模型 ",
            "packs.plusIdx": " + 可选索引 ",
            "packs.count": " 个（",
            "packs.plusIndex": " + 索引 ",
            "packs.noIndex": "（免索引）",
            "packs.licenseSep": " ｜ 许可 ",
            "packs.unknown": "未知",
            "packs.authorSep": " ｜ 作者 ",
            "packs.copyright": "只能安装版权允许分发的音色（注意看每个包的「许可」）。受版权限制的示例音色不会出现在公开仓库里。",
            "compact.size2k": "2k（约 6 MB）",
            "compact.size5k": "5k（约 15 MB）",
            "compact.size10k": "10k（约 30 MB）",
            "compact.size20k": "20k（约 60 MB）",
            "compact.needIndex": "请先填写或选择要压缩的索引路径",
            "compact.fail": "生成失败：",
            "compact.noIndex": "（未填写索引路径）",
            "compact.desc": "生成紧凑索引 —— 把大索引变小：从原索引中抽样重建，音色还原度基本不变。索引越小，加载越快、越容易分享",
            "compact.source": "来源：",
            "compact.building": "构建中…",
            "compact.generate": "生成",
            "compact.close": "关闭",
            "compact.reading": "正在读取大索引并抽样重建…（约几秒到几十秒，内存峰值 ~1GB）",
            "compact.alreadySmall.lead": "原索引已足够小（",
            "compact.alreadySmall.tail": "），无需压缩。",
            "compact.generated": "已生成：",
            "compact.orig": "，原 ",
            "compact.autoFill": "%），已自动填入索引路径。",
            "picker.readingFiles": "正在读取文件列表…",
            "picker.found": "发现 ",
            "picker.foundTail": " 个文件（点击选择）",
            "picker.none": "未发现文件（可手动输入路径）",
            "f0.default": "默认",
            "f0.semitones": " 半音",
            "baseVoice.yunyang": "云扬（男声）",
            "baseVoice.yunxi": "云希（男声）",
            "baseVoice.yunxia": "云夏（男声）",
            "baseVoice.xiaoxiao": "晓晓（女声）",
            "baseVoice.xiaoyi": "晓伊（女声）",
            "baseVoice.guy": "Guy（en 男声）",
            "baseVoice.jenny": "Jenny（en 女声）",
            "f0.rmvpe": "rmvpe（效果最好）",
            "f0.pm": "pm（最快）",
            "f0.harvest": "harvest（低音好但慢）",
            "f0.crepe": "crepe（吃 GPU）",
            "section.voiceTuning": "声音调节",
            "voiceTuning.desc": "调整朗读的语气和速度（转换前生效，最终音色会保留这些语调）",
            "voiceTuning.edgeDesc": "直接作用于 Edge TTS 朗读（0 = 默认）",
            "field.rate": "语速",
            "field.rate.tip": "朗读快慢：向左慢、向右快，0 为默认",
            "field.pitch": "音调",
            "field.pitch.tip": "声音高低：负值更低沉，正值更明亮",
            "field.volume": "音量",
            "field.volume.tip": "朗读响度：负值更轻，正值更响",
            "section.rvc": "RVC 配置",
            "rvc.desc": "用你自己训练好的音色模型来朗读。首次使用先启动本地 RVC 服务（macOS/Windows/Linux 命令见使用手册 §4.2 / RVC 指南）；服务没启动时点「浏览」会看到具体启动步骤。启动后再在这里填模型路径",
            "onboard.title": "首次使用 RVC？三步上手",
            "onboard.desc": "用自定义音色朗读需要：① 模型文件 (.pth)；② 本机正在运行的转换服务。",
            "onboard.steps": "① 先启动本地 RVC 服务（保持终端/窗口运行）；\n② 在下方「模型路径」选择或粘贴 .pth 文件；\n③ 索引可选；点「一键诊断」确认服务在线、模型已加载。",
            "onboard.cmd": "# Windows（PowerShell/CMD，<你的RVC目录> 换成实际路径）\n<你的RVC目录>/runtime/python.exe rvc-server.py --port 4892\n\n# macOS / Linux\n<你的RVC目录>/runtime/bin/python rvc-server.py --port 4892\n# 便携运行时：解压后运行 ./start-rvc-server.sh",
            "field.baseUrl": "服务地址",
            "field.baseUrl.tip": "一般保持默认即可：这是你电脑上那个转换服务的地址（默认 4892 端口）",
            "field.baseVoice": "原声音色",
            "field.baseVoice.tip": "转换前由 Edge TTS 用哪个声音读（决定语气和停顿）；转换后说话人声音会变成你模型的音色",
            "field.modelPath": "模型路径 (.pth)",
            "field.browse": "浏览",
            "field.modelPath.tip": "你的音色模型文件（.pth），通常叫 xxx.pth。用「浏览」从电脑上选，或直接粘贴路径",
            "field.indexPath": "索引路径 (.index)",
            "indexPath.empty": "留空 = 免索引",
            "indexPath.compactTip": "生成紧凑索引：把几百 MB 的索引缩到几 MB（音色还原度基本不变）",
            "indexPath.compact": "压缩索引",
            "indexPath.tip": "可选。留空 = 免索引（效果略降但能用）；「浏览」选 .index 文件；「压缩索引」把大索引缩到几 MB",
            "section.advanced": "高级参数（一般不用改）",
            "adv.changed": "高级参数（{n} 项已修改）",
            "adv.reset": "恢复本节默认",
            "adv.resetTip": "只重置这一节的高级参数，不影响音色、目录和其他设置",
            "field.spkId": "说话人 ID",
            "field.spkId.tip": "多说话人模型选择说话人；单说话人模型保持 0",
            "field.f0Method": "f0 方法",
            "field.f0Method.tip": "音高检测算法：rmvpe 效果最好，pm 最快，harvest 低音好但慢",
            "field.f0UpKey": "变调",
            "field.f0UpKey.tip": "整体升降调：负值更低沉、正值更尖锐（可当声线调节）",
            "field.indexRate": "索引权重",
            "field.indexRate.tip": "越高越像模型原来的声音，越低越像你输入的原始声音（0 = 完全不用索引）",
            "field.resampleSr": "输出采样率",
            "field.resampleSr.tip": "输出音频采样率：越高细节越好、文件越大",
            "field.rmsMixRate": "响度混合",
            "field.rmsMixRate.tip": "输出音量包络混合比例：越高越接近模型训练者的响度习惯",
            "field.protect": "辅音保护",
            "field.protect.tip": "保护清辅音与呼吸声；过高会保留更多原声细节",
            "field.filterRadius": "滤波半径",
            "field.filterRadius.tip": "音高平滑滤波（仅 harvest 有效）：越大曲线越平滑",
            "field.f0File": "F0 曲线文件",
            "f0File.empty": "留空 = 自动提取音高",
            "f0File.tip": "手动指定音高曲线文件；留空自动提取",
            "provider.label": "TTS提供者",
            "provider.help.edge": "免费在线音色，无需配置",
            "provider.help.rvc": "自训模型换声，需转换服务",
            "provider.help.index": "本机参考音频音色（7880）",
            "provider.help.cosy": "提示音频零样本克隆（7890）",
            "provider.help.cloud": "谷歌付费音色，需 API Key",
            "provider.help.gsv": "本地 api_v2.py · 参考音频音色",
            "provider.kind.online": "在线",
            "provider.kind.local": "本地",
            "help.setup": "怎么用？需要先准备什么？（点开）",
            "rvc.short": "用你自己训练的模型换声 · 需先启动本地服务",
            "rvc.profiles": "音色配置（按会话）",
            "rvc.profiles.tip": "同一宿主跑多条鱼时，给每条会话绑定一套音色配置（可选任意引擎）；自动朗读、手动朗读和选区朗读都会按当前会话取用，取不到就回落到全局配置。不配置的话所有会话都用全局设置，无需改动。",
            "rvc.profiles.engine": "引擎",
            "rvc.profiles.sync": "同步全局配置",
            "rvc.profiles.toast.synced": "已把当前全局配置同步到该音色配置",
            "rvc.profiles.save": "保存为当前会话配置",
            "rvc.profiles.namePh": "配置名称，例如 鱼A",
            "rvc.profiles.bind": "绑定当前会话",
            "rvc.profiles.bound": "已绑定当前会话",
            "rvc.profiles.boundOther": "已绑定其他会话",
            "rvc.profiles.unbound": "未绑定",
            "rvc.profiles.apply": "套用",
            "rvc.profiles.remove": "删除",
            "rvc.profiles.empty": "还没有保存的配置。先调好一套参数，再点「保存为当前会话配置」。",
            "rvc.profiles.active": "当前会话正在使用：{name}",
            "rvc.profiles.untitled": "未命名配置",
            "rvc.profiles.toast.saved": "已保存音色配置并绑定当前会话",
            "rvc.profiles.toast.bound": "已绑定到当前会话",
            "rvc.profiles.toast.applied": "已套用配置",
            "rvc.profiles.toast.removed": "已删除配置",
            "index.short": "用参考音频的音色朗读 · 需先启动本地 API 服务",
            "cosy.short": "用提示音频零样本克隆 · 需先启动本地 cosy 服务",
            "cloud.short": "谷歌付费音色 · 需自备 API Key",
            "provider.rvc": "RVC",
            "provider.index": "IndexTTS-2",
            "provider.cosy": "CosyVoice2.0",
            "provider.cloud": "Cloud TTS",
            "section.cloud": "Cloud TTS 配置",
            "cloud.desc": "谷歌 Cloud Text-to-Speech 付费音色：中文标准音色每月前 400 万字符免费，Wavenet/Neural2 每月前 100 万字符免费，超出后按量计费。Key 只保存在本机 Host 文件（~/.dsh/tts-rvc/settings.json），不会进浏览器存储",
            "cloud.onboard.title": "首次使用 Cloud TTS？三步上手",
            "cloud.onboard.desc": "用谷歌付费音色朗读需要：① 在 Google Cloud Console 建项目并启用 Text-to-Speech API；② 创建 API Key 并粘贴到下方保存；③ 选音色后点「测试连接」确认。",
            "cloud.voice": "Cloud 音色",
            "cloud.voice.tip": "决定朗读是谁的声音：cmn-CN 中文组（推荐 Wavenet-A）；也可直接输入其他 voice id（如 Neural2/Chirp），Host 按名称自动归档计费",
            "cloud.voice.custom": "直接输入 voice id…",
            "cloud.key": "API Key",
            "cloud.key.tip": "Google Cloud Console → API 和服务 → 凭据 → 创建 API Key；输入后点「保存配置」，输入框会清空（Key 只存本机文件，不回显）",
            "cloud.key.placeholder": "AIza…（粘贴后点保存配置）",
            "cloud.key.saved": "已保存",
            "cloud.project": "Project ID（可选）",
            "cloud.project.tip": "Google Cloud 项目 ID；当前版本仅做记录（官方额度查询需服务账号，默认不启用），不填也能用",
            "cloud.save": "保存配置",
            "cloud.saving": "保存中…",
            "cloud.saved": "已保存。",
            "cloud.clear": "清除 Key",
            "cloud.cleared": "已清除 Key。",
            "cloud.confirmClear.lead": "确定清除已保存的 API Key",
            "cloud.confirmClear.tail": "？清除后 Cloud 朗读不可用。",
            "cloud.test": "测试连接",
            "cloud.testing": "测试中…",
            "cloud.test.ok": "连接正常（已合成一句测试语音，字符已计入本月用量）。",
            "cloud.usage.title": "本月用量（本地计数）",
            "cloud.usage.refresh": "刷新用量",
            "cloud.usage.loading": "读取中…",
            "cloud.usage.standard": "Standard（免费额度 400 万/月）",
            "cloud.usage.wavenet": "Wavenet（免费额度 100 万/月）",
            "cloud.usage.neural2": "Neural2（免费额度 100 万/月）",
            "cloud.usage.chirp3": "Chirp 3（免费额度 100 万/月）",
            "cloud.usage.unit": "字符",
            "cloud.usage.localNote": "本地按发送字符计数（含 SSML 标签），每月 1 号自动清零；官方控制台用量以 Google Cloud Billing 为准。",
            "host.cloudNoKey": "未配置 Google Cloud TTS API Key",
            "host.cloudKeyBad": "API Key 看起来太短，请检查是否粘贴完整",
            "host.cloudKeyInvalid": "Cloud TTS Key 无效或未启用 Text-to-Speech API",
            "host.cloudBadRequest": "Cloud TTS 拒绝请求（单包可能超限或 voice 无效）",
            "host.cloudHttpFail": "Cloud TTS 合成失败",
            "host.cloudNoAudio": "Cloud TTS 返回的音频异常",
            "section.cosy": "CosyVoice 配置",
            "cosy.desc": "连接本机 CosyVoice-2.0-0.5B 服务（默认 http://127.0.0.1:7890），用提示音频零样本克隆朗读。先双击本地包里的「启动cosy服务.bat」（保持窗口运行），再点「刷新音色」选提示音频试听",
            "cosy.onboard.title": "首次使用 CosyVoice？三步上手",
            "cosy.onboard.desc": "用本地提示音频克隆朗读需要：① 本机正在运行的 cosy-server.py 服务；② prompts 目录里有提示音频（5-20 秒人声最佳）。",
            "cosy.onboard.steps": "① 双击本地包里的「启动cosy服务.bat」（保持窗口运行，默认 7890 端口）；\n② 在下方点「刷新音色」，确认能看到提示音频列表；\n③ 选一个提示音频，点「一键诊断」确认服务在线。",
            "cosy.field.baseUrl": "服务地址",
            "cosy.field.baseUrl.tip": "一般保持默认：本地 CosyVoice 服务的地址（默认 7890 端口）",
            "cosy.field.dir": "提示音频目录",
            "cosy.field.dir.tip": "留空则使用服务端提示音频列表（默认路径：<安装目录>\\prompts）。手动选择后由插件直接扫描该目录，插件会读取其中的提示音频（wav/mp3/flac/m4a/ogg）。",
            "cosy.dir.missing": "目录不存在：{dir} —— 请创建该文件夹并放入 wav/mp3 后点「刷新音色」。",
            "cosy.dir.empty": "提示音频目录为空：{dir} —— 放入 wav/mp3 后点「刷新音色」。",
            "cosy.field.voice": "提示音频",
            "cosy.field.voice.tip": "决定朗读是谁的声音：来自服务端或上方「提示音频目录」；点「刷新音色」同步最新列表，也可直接粘贴文件名或上传新音频",
            "cosy.refresh": "刷新音色",
            "cosy.refreshing": "刷新中…",
            "cosy.voices.none": "暂无提示音频：请往服务端的提示音频目录放 wav/mp3，或在上方填写本机「提示音频目录」，也可用下方上传",
            "cosy.voices.fail": "提示音频列表读取失败：",
            "cosy.upload": "上传提示音频",
            "cosy.uploading": "上传中…",
            "cosy.upload.ok": "已上传：",
            "cosy.upload.fail": "上传失败：",
            "cosy.upload.tip": "支持 wav/mp3/flac/m4a/ogg，建议 5-20 秒清晰人声，会存入「提示音频目录」（未填写时存入服务端目录）并可直接选用",
            "cosy.field.speed": "语速",
            "cosy.field.speed.tip": "0.5 慢速 ~ 2.0 快速，1.0 为正常",
            "cosy.field.seed": "随机种子",
            "cosy.field.seed.tip": "0 = 每次随机；填固定值可复现同一次合成",
            "cosy.field.promptText": "提示音频文字稿",
            "cosy.field.promptText.tip": "提示音频里说的内容，按顺序全文填写（多语 prompt 必须中英日三段全写，否则模型会把缺的那段复读一遍再读新文字）",
            "cosy.field.promptText.placeholder": "如：大家好我是… Please subscribe… 私の…",
            "host.cosyUnreachable": "无法连接本地 CosyVoice 服务",
            "host.cosyHttpFail": "CosyVoice 接口失败",
            "host.cosyNoAudio": "CosyVoice 返回的音频异常",
            "host.cosyNeedsServer": "无法连接本地 CosyVoice 服务",
            "host.cosyNoVoice": "还没有选择提示音频",
            "host.cosyNoPromptText": "还没有填写提示音频文字稿",
            "host.cosyVoicesFail": "CosyVoice 提示音频列表接口异常",
            "host.cosyUploadFail": "提示音频上传失败",
            "section.breeze": "Breeze TTS 2 配置",
            "provider.breeze": "Breeze TTS 2",
            "provider.help.breeze": "本地参考音频克隆 / 声音描述（7860）",
            "save.scope.breeze": "Breeze TTS 2 设置",
            "pair.missingText": "缺文本",
            "pair.hasText": "已配对",
            "pair.currentGroup": "当前音色",
            "pair.search": "搜索音色（文件名）",
            "host.voicePairBad": "音色条目无效",
            "breeze.short": "参考音频克隆或声音描述 · 需先启动本地 Breeze 服务",
            "breeze.desc": "连接本机 Breeze TTS 2 服务（默认 http://127.0.0.1:7860）：给它一段参考音频 + 文字稿就能克隆音色，也可以只用一段「声音描述」凭空设计音色。全程本地合成，不联网、不上传文本。",
            "breeze.onboard.title": "首次使用 Breeze TTS 2？三步上手",
            "breeze.onboard.desc": "先准备：① Breeze 模型已下载；② 在 Breeze 目录启动 API 服务（breeze_infer.api，默认 7860 端口）；③ 参考音频目录里放几段干净人声。",
            "breeze.onboard.steps": "① 在 Breeze 仓库目录运行 .venv\\Scripts\\python.exe -m breeze_infer.api <模型目录> --port 7860（保持窗口运行）；\n② 点「一键诊断」确认「本地 Breeze TTS 2 服务」在线；\n③ 选参考音频并填写它的文字稿（或用「声音描述」），再试听一句。",
            "breeze.field.baseUrl": "服务地址",
            "breeze.field.baseUrl.tip": "一般保持默认：本地 Breeze API 服务的地址（默认 7860 端口）",
            "breeze.field.modelDir": "模型目录",
            "breeze.field.modelDir.tip": "下载好的 Breeze 检查点目录（含 config.json / audio_tokenizer / model*.safetensors）；用于「本机服务启动」生成启动命令，换目录后需重启服务",
            "breeze.mode": "当前模式",
            "breeze.mode.tip": "选了参考音频 = 声音克隆；同时填「声音描述」= 带指令的克隆；只有「声音描述」= 凭空设计音色",
            "breeze.mode.clone": "声音克隆（参考音频 + 文字稿）",
            "breeze.mode.direction": "带指令的克隆（参考音频 + 声音描述）",
            "breeze.mode.design": "声音设计（仅声音描述，无需参考音频）",
            "breeze.mode.none": "未配置：请选参考音频，或填写「声音描述」",
            "breeze.field.dir": "参考音频目录",
            "breeze.field.dir.tip": "选一个放参考音频的文件夹（wav/mp3/flac/m4a/ogg），插件直接扫描该目录；Breeze 每次合成都会把选中的音频上传给本地服务。",
            "breeze.dir.missing": "目录不存在：{dir} —— 请创建该文件夹并放入音频后点「刷新音色」。",
            "breeze.dir.empty": "参考音频目录为空：{dir} —— 放入音频后点「刷新音色」。",
            "breeze.field.voice": "参考音频",
            "breeze.field.voice.tip": "决定朗读是谁的声音：来自上方「参考音频目录」；点「刷新音色」同步列表，也可直接粘贴文件名或上传新音频",
            "breeze.refresh": "刷新音色",
            "breeze.refreshing": "刷新中…",
            "breeze.voices.none": "暂无参考音频：请在上方选择「参考音频目录」，或使用下方上传",
            "breeze.voices.fail": "参考音频列表读取失败：",
            "breeze.upload": "上传参考音频",
            "breeze.uploading": "上传中…",
            "breeze.upload.ok": "已上传：",
            "breeze.upload.fail": "上传失败：",
            "breeze.upload.tip": "支持 wav/mp3/flac/m4a/ogg，建议 5-20 秒安静清晰的人声（无背景音乐、无混响）",
            "breeze.field.refText": "参考音频文字稿",
            "breeze.field.refText.tip": "这段参考音频里说的内容，逐字全文填写；和音频不完全一致会明显影响克隆效果。不用参考音频时可留空。",
            "breeze.field.refText.placeholder": "如：大家好，欢迎来到我的频道。",
            "breeze.field.instruction": "声音描述（可选）",
            "breeze.field.instruction.tip": "用自然语言描述想要的音色/语气/节奏。不选参考音频时靠它设计音色；选了参考音频时它用来导演语气（建议 cfg 调到 4）",
            "breeze.field.instruction.placeholder": "如：一位温柔自信的年轻女性，声音清晰，语气亲切，表达轻快而富有感染力。",
            "breeze.field.cfg": "CFG 强度",
            "breeze.field.cfg.tip": "指令/克隆的贴合强度：克隆默认 1.0；带「声音描述」时建议 4.0，越大越贴合指令",
            "breeze.field.seed": "随机种子",
            "breeze.field.seed.tip": "同一种子可复现同一段语音；换种子会带来细微的语气差异",
            "host.breezeUnreachable": "无法连接本地 Breeze TTS 2 服务",
            "host.breezeHttpFail": "Breeze 合成接口失败",
            "host.breezeNoAudio": "Breeze 返回的音频异常",
            "host.breezeNoRef": "Breeze 需要参考音频或声音描述",
            "host.breezeNoRefText": "Breeze 参考音频文字稿未填写",
            "host.breezeNoDir": "Breeze 参考音频目录未配置",
            "host.breezeRefRead": "读取 Breeze 参考音频失败",
            "provider.gsv": "GPT-SoVITS",
            "section.gsv": "GPT-SoVITS 配置",
            "gsv.desc": "直连本机 GPT-SoVITS api_v2.py 的 /tts，用参考音频的音色朗读，不需要中间网关",
            "gsv.help.step1": "在整合包目录启动 api_v2.py，保持窗口运行（默认端口 9880）；Gradio WebUI 不提供 HTTP 接口。",
            "gsv.help.step2": "「服务地址」填 api_v2.py 的地址，以启动窗口显示的端口为准（部分整合包是 9881）。",
            "gsv.help.step3": "「参考音频」填那台机器上的 wav 绝对路径，「参考文本」逐字填写这段音频说的内容。",
            "gsv.help.step4": "点下方「运行诊断」，看到「GPT-SoVITS 合成 正常」即可朗读。",
            "gsv.help.note": "模型权重由 tts_infer.yaml 决定，WebUI 里切好的模型 api_v2.py 起来就是同一套。",
            "gsv.need": "「服务地址」和「参考音频」必填；其余留空即用默认值（文本语言 auto / 自动切分 / wav / 语速 1.0）。",
            "gsv.field.baseUrl": "服务地址",
            "gsv.field.baseUrl.tip": "填 api_v2.py 的根地址即可，插件自动补 /tts；填完整 /tts 地址也认",
            "gsv.field.refAudio.tip": "GPT-SoVITS 所在机器上的音频绝对路径（5–10 秒清晰人声最佳）；换音色就换这段音频",
            "gsv.field.refAudio.placeholder": "D:/GPT-SoVITS/refs/voice.wav",
            "gsv.voice.label": "音色参考",
            "gsv.voice.none": "还没有音色：选一个目录，或用下面的拖放区放一个 wav（5–10 秒清晰人声最佳）",
            "gsv.voice.fileMissing": "这个音色的音频文件不在了：请点「管理音色」重新定位或删除",
            "gsv.voice.manage": "管理音色",
            "gsv.voice.libTitle": "音色库",
            "gsv.voice.health.missingText": "缺文本",
            "gsv.voice.health.missingFile": "文件丢失",
            "gsv.voice.filter.all": "全部",
            "gsv.voice.filter.missingText": "缺文本",
            "gsv.voice.filter.missingFile": "文件丢失",
            "gsv.voice.use": "使用",
            "gsv.voice.rename": "重命名",
            "gsv.voice.renamePh": "音色名称",
            "gsv.voice.relocate": "重新定位",
            "gsv.voice.relocateTitle": "选择该音频所在的新目录",
            "gsv.voice.relocated": "已重新定位：",
            "gsv.voice.relocateMissing": "在所选目录里没找到同名文件：{name}（可以改好文件名后再试，或直接上传）",
            "gsv.voice.relocateHint": "选择包含「{name}」的目录（文件名需要一致）",
            "gsv.voice.search": "搜索音色（文件名）",
            "gsv.voice.currentGroup": "当前选择",
            "gsv.voice.delete": "删除",
            "gsv.voice.deleteConfirm": "确认删除",
            "gsv.voice.refreshStatus": "刷新文件状态",
            "gsv.voice.close": "关闭",
            "gsv.voice.empty": "没有符合筛选条件的音色",
            "gsv.voice.textMissing": "这个音色还没有参考文本：把这段音频说的原话逐字填到下面，否则音色相似度会明显变差",
            "gsv.dir.label": "音色目录",
            "gsv.dir.tip": "未选择时使用插件受管目录（默认路径：{dir}）。手动选择后由插件直接扫描该目录，插件会读取其中的参考音频（wav/mp3/flac/m4a/ogg）。",
            "gsv.field.modelDir": "模型目录",
            "gsv.field.modelDir.tip": "用于扫描 GPT_weights*/SoVITS_weights*；一般填 GPT-SoVITS 安装根目录。留空则只能使用服务端当前权重。",
            "gsv.field.gptWeights": "GPT 权重",
            "gsv.field.sovitsWeights": "SoVITS 权重",
            "gsv.field.weights.tip": "选择训练好的权重后点「应用权重」，无需重启服务（服务重启后需重新应用）；每组默认只显示最新 3 个，用「显示全部」展开；「基础权重」适合任意参考音色。",
            "gsv.models.refresh": "刷新模型",
            "gsv.models.refreshing": "扫描中…",
            "gsv.models.scanning": "扫描模型中…",
            "gsv.models.apply": "应用权重",
            "gsv.models.applying": "加载中…",
            "gsv.models.whyApply": "为什么还要点一下：权重是服务进程级的模型，应用时要先把文件读进显存才会生效（通常几秒到几十秒）；Index-TTS2 的参考音色是每次合成随请求传的，所以选完即生效。服务重启后会回到启动配置，需要再点一次。",
            "gsv.models.applyWait": "正在把权重读进显存… 已等待 {sec}s（首次或大模型可能更久，请不要重复点击）",
            "gsv.models.waitApply": "权重还在加载，等出现「已生效」后再试听，避免听到旧权重的声音。",
            "gsv.models.applied": "本次已应用：{gpt} + {sovits}",
            "gsv.models.base": "使用基础权重",
            "gsv.models.ok": "权重已生效（{sec}s）",
            "gsv.models.fail": "切换失败：",
            "gsv.models.empty": "没有找到权重文件（模型目录里需要有 GPT_weights*/SoVITS_weights*）",
            "gsv.models.search": "搜索权重（文件名 / 说话人 / 目录）",
            "gsv.models.searchClear": "清除",
            "gsv.models.showAll": "显示全部（还有 {n} 个，共 {total}）",
            "gsv.models.showLess": "收起（只看最新 3 个）",
            "gsv.models.currentLabel": "当前服务权重（启动配置）",
            "gsv.models.currentUnknown": "未知（未找到 tts_infer.yaml 的 custom 段）",
            "gsv.models.currentMissing": "文件缺失",
            "gsv.models.baseTag": "基础权重",
            "gsv.models.otherGroup": "其他",
            "gsv.models.currentGroup": "当前选择",
            "gsv.models.outside": "不在模型目录中",
            "gsv.models.mismatch": "GPT 与 SoVITS 可能不是同一位说话人（{gpt} / {sovits}）；建议选同一组训练权重，或点「使用基础权重」。",
            "gsv.models.needDir": "请先选择模型目录（GPT-SoVITS 安装根目录）",
            "gsv.dir.refresh": "刷新音色",
            "gsv.dir.refreshing": "刷新中…",
            "gsv.dir.missing": "目录不存在或不可读：请重新选择（整合包被移动过时最容易出现）",
            "gsv.upload.label": "上传参考音频",
            "gsv.upload.tip": "支持 wav/mp3/flac/m4a/ogg，会复制到插件受管目录并自动填入音色，可直接选用",
            "gsv.upload.ok": "已加入音色：",
            "gsv.upload.fail": "上传失败：",
            "gsv.uploading": "上传中…",
            "gsv.probe.run": "探测服务",
            "gsv.probe.busy": "探测中…",
            "gsv.probe.found.api": "找到 api_v2.py：",
            "gsv.probe.found.webui": "这是 Gradio WebUI（",
            "gsv.probe.found.webui.tail": "），它没有 HTTP 接口——请在整合包目录另起 api_v2.py",
            "gsv.probe.none": "按默认端口（9880 / 9881）都没找到 api_v2.py：确认它已启动，或手动填它打印的地址",
            "gsv.probe.fail": "探测失败：",
            "gsv.field.promptText": "参考文本",
            "gsv.field.promptText.tip": "参考音频里说的原话，必须按顺序全文填写；V3/V4 内核留空会直接 400，V2 留空也会明显掉相似度",
            "gsv.field.promptText.placeholder": "参考音频里说的那句话",
            "gsv.field.promptLang": "参考音频语言",
            "gsv.field.promptLang.tip": "参考音频说的语言；api_v2.py 不接受 auto，中文参考音频选 zh",
            "gsv.field.textLang": "合成文本语言",
            "gsv.field.textLang.tip": "auto 自动识别（GPT-SoVITS V4 起支持）；旧版本请改成 zh / en / ja",
            "gsv.field.mediaType": "输出格式",
            "gsv.field.mediaType.tip": "api_v2.py 只接受 wav / ogg / aac；填 mp3 会返回 HTTP 400",
            "gsv.field.speed": "语速",
            "gsv.field.speed.tip": "0.25–4.0，对应 speed_factor；1.0 为正常",
            "gsv.field.splitMethod": "切分方式",
            "gsv.field.splitMethod.tip": "auto 按每段长度自动选（单句 cut0 / 多句 cut1 / 超长 cut5）；插件已分好段，不建议强制 cut5",
            "gsv.adv.topK": "Top-K 采样数",
            "gsv.adv.topK.tip": "每步只从概率最高的 K 个 token 里采样；越小越稳定（默认 15）。",
            "gsv.adv.topP": "Top-P 采样",
            "gsv.adv.topP.tip": "核采样概率阈值；1.0 为不裁剪（默认 1.0）。",
            "gsv.adv.temperature": "随机性",
            "gsv.adv.temperature.tip": "越高越有变化、越低越平稳（默认 1.0）。",
            "gsv.adv.repetitionPenalty": "重复惩罚",
            "gsv.adv.repetitionPenalty.tip": "抑制重复吐字；过大容易吞字（默认 1.35）。",
            "gsv.adv.batchSize": "批大小",
            "gsv.adv.batchSize.tip": "一次合成的分段数；显存小就保持 1（默认 1）。",
            "gsv.adv.seed": "随机种子",
            "gsv.adv.seed.tip": "固定种子可复现同一段朗读；-1 表示每次随机（默认 42）。",
            "gsv.adv.parallelInfer": "并行推理",
            "gsv.adv.parallelInfer.tip": "开启可加速长文本，显存不足时关掉（默认开启）。",
            "gsv.adv.note": "只把改动过的项写进 /tts 请求体，其余沿用引擎默认值；先前自定义的其他字段会原样保留。",
            "host.gsvUnreachable": "无法连接本地 GPT-SoVITS 服务（{baseUrl}）",
            "host.gsvBadRequest": "GPT-SoVITS 拒绝请求（HTTP {status}：检查参考音频路径 / 语言 / 输出格式）",
            "host.gsvHttpFail": "GPT-SoVITS 合成失败（HTTP {status}）",
            "host.gsvNoAudio": "GPT-SoVITS 没有返回有效音频",
            "host.gsvBadExtra": "高级参数格式错误",
            "host.gsvNoRefAudio": "还没有设置参考音频",
            "host.gsvNoPromptText": "还没有填写参考文本",
            "section.index": "Index-TTS2 配置",
            "index.desc": "连接本机 index-tts2-nvidia 包的 API 服务（默认 http://127.0.0.1:7880），用参考音频的音色朗读。先双击本地包里的「启动api服务.bat」（保持窗口运行），再点「刷新音色」选音色试听",
            "index.onboard.title": "首次使用 Index-TTS2？三步上手",
            "index.onboard.desc": "用本地参考音频音色朗读需要：① 本机正在运行的 API 服务；② api/ckyp 目录里有参考音频。",
            "index.onboard.steps": "① 双击本地包里的「启动api服务.bat」（保持窗口运行，默认 7880 端口）；\n② 在下方点「刷新音色」，确认能看到参考音频列表；\n③ 选一个参考音色，点「一键诊断」确认服务在线。",
            "index.field.baseUrl": "服务地址",
            "index.field.baseUrl.tip": "一般保持默认：本地 Index-TTS2 API 服务的地址（默认 7880 端口）",
            "index.field.dir": "音色目录",
            "index.field.dir.tip": "留空则使用服务端音色列表（默认路径：<安装目录>\\api\\ckyp）。手动选择后由插件直接扫描该目录，插件会读取其中的参考音频（wav/mp3/flac/m4a/ogg）。",
            "index.dir.missing": "目录不存在：{dir} —— 请创建该文件夹并放入 wav/mp3 后点「刷新音色」。",
            "index.dir.empty": "音色目录为空：{dir} —— 放入 wav/mp3 后点「刷新音色」。",
            "dir.recent": "最近使用过的路径",
            "dir.notSet": "未选择（使用服务端列表）",
            "dir.notSetModel": "未选择（使用服务端当前权重）",
            "dir.picker.close": "关闭",
            "dir.picker.up": "上一级",
            "dir.picker.use": "使用此目录",
            "dir.picker.clear": "恢复服务端列表",
            "dir.picker.clearDir": "清除目录",
            "dir.picker.default": "恢复默认目录",
            "dir.picker.reveal": "在资源管理器里打开",
            "dir.picker.revealFail": "打开失败：",
            "dir.picker.copy": "复制当前路径",
            "dir.picker.copied": "已复制当前路径",
            "dir.picker.copyFail": "复制失败，请手动输入路径",
            "dir.picker.pathPh": "输入文件夹路径",
            "dir.picker.go": "前往",
            "dir.picker.newPh": "新建文件夹名称",
            "dir.picker.create": "新建文件夹",
            "dir.picker.empty": "没有子文件夹",
            "dir.picker.audioCount": "{n} 个音频",
            "dir.picker.missing": "目录不存在：{dir} —— 可在上方输入名称后点「新建文件夹」。",
            "dir.picker.createFail": "创建失败：",
            "index.field.voice": "参考音色",
            "index.field.voice.tip": "决定朗读是谁的声音：来自索引服务或上方「音色目录」；点「刷新音色」同步最新列表，也可直接粘贴文件名或上传新音频",
            "index.refresh": "刷新音色",
            "index.refreshing": "刷新中…",
            "index.voices.none": "暂无参考音色：请往服务端的音色目录放 wav/mp3，或在上方填写本机「音色目录」，也可用下方上传",
            "index.voices.fail": "音色列表读取失败：",
            "index.upload": "上传参考音频",
            "index.uploading": "上传中…",
            "upload.drop": "点击选择或拖拽音频文件到此处",
            "upload.drop.bad": "不支持的文件类型：{name}",
            "nav.jump": "跳转到分区",
            "nav.profiles": "音色配置",
            "nav.follow": "高亮与跟随",
            "status.ok": "在线",
            "status.warn": "服务在线，但未就绪（缺模型 / 音色）",
            "status.fail": "无法连接——检查服务是否启动、地址是否正确",
            "status.unset": "未配置或未探测",
            "input.clear": "清除",
            "search.placeholder": "搜索设置项…",
            "upload.dropHere": "松开以上传参考音频",
            "index.upload.ok": "已上传：",
            "index.upload.fail": "上传失败：",
            "index.upload.tip": "支持 wav/mp3/flac/m4a/ogg，会存入「音色目录」（未填写时存入服务端目录）并可直接选用",
            "index.cleanText": "朗读前清洗文本",
            "index.cleanText.tip": "去掉 Markdown/链接/HTML 等符号再合成（阅读类场景建议开启）",
            "index.cleanText.raw": "已由全局「朗读原始 Markdown 符号」接管：引擎侧清洗自动关闭，保证符号被逐字读出",
            "index.emo.method": "情感控制",
            "index.emo.method.tip": "0=跟随参考音频；1=用另一段情感参考音频；2=情感向量（高级）；3=用文字描述情感",
            "index.emo.0": "跟随参考音频",
            "index.emo.1": "情感参考音频",
            "index.emo.2": "情感向量（高级）",
            "index.emo.3": "情感文本描述",
            "index.emo.weight": "情感强度",
            "index.emo.weight.tip": "情感参考的影响强度（越大越夸张）",
            "index.emo.ref": "情感参考音频",
            "index.emo.ref.tip": "情感控制选「情感参考音频」时生效：用另一段音频的情绪来读",
            "index.emo.text": "情感描述文本",
            "index.emo.text.tip": "情感控制选「情感文本描述」时生效，如：开心地朗读",
            "index.emo.random": "随机情感",
            "index.emo.random.tip": "每次合成随机一点情感变化（拟人感更强，但不稳定）",
            "index.field.maxSeg": "单段最大文本",
            "index.field.maxSeg.tip": "长文本按语义切段合成：每段最多文本 token 数（越大越连贯、越小越稳）",
            "index.field.temperature": "随机性",
            "index.field.temperature.tip": "越大越发散、越小越稳定（0.8 为默认）",
            "index.field.topP": "Top-P",
            "index.field.topP.tip": "采样截断：越小越保守（0.8 为默认）",
            "index.field.topK": "Top-K",
            "index.field.topK.tip": "每步采样的候选上限：0 表示不限制（30 为默认）",
            "index.field.doSample": "启用采样",
            "index.field.doSample.tip": "关闭后使用确定性解码，Top-P / Top-K / 随机性不再生效（默认开启）",
            "index.field.numBeams": "Beam 数量",
            "index.field.numBeams.tip": "束搜索宽度：越大越稳但更慢（3 为默认）",
            "index.field.lengthPenalty": "长度惩罚",
            "index.field.lengthPenalty.tip": "生成时长偏好：越大越倾向短句（0 为默认）",
            "index.field.repetitionPenalty": "重复惩罚",
            "index.field.repetitionPenalty.tip": "抑制复读：越大越不易重复（10 为默认）",
            "index.field.maxMelTokens": "最大音频 token",
            "index.field.maxMelTokens.tip": "单段最长音频长度上限，超长文本会被截断（1500 为默认）",
            "field.voice": "朗读音色",
            "field.voice.tip": "选择朗读用的声音（仅 Edge TTS 模式可选）",
            "preview.title": "试听当前音色",
            "preview.desc": "用一句话快速确认当前引擎、音色和语速的效果；失败原因和分段进度都显示在这里。",
            "preview.text": "试听文本",
            "preview.stop": "停止试听",
            "preview.play": "试听",
            "preview.missing": "缺少：",
            "save.savedAt": "已自动保存 · {time}",
            "save.savedWhat": "已自动保存：{scope} · {time}",
            "save.tip": "只写本机：音色、目录、参数写入浏览器配置；服务地址与 API Key 只写入 Host 配置文件，不上传、不同步",
            "save.scope.rvc": "RVC 设置",
            "save.scope.index": "Index-TTS2 设置",
            "save.scope.cosy": "CosyVoice 设置",
            "save.scope.gsv": "GPT-SoVITS 设置",
            "save.scope.cloud": "Cloud 设置",
            "save.scope.provider": "TTS 提供者",
            "save.scope.voice": "朗读音色",
            "save.scope.read": "自动朗读",
            "save.scope.notify": "事件语音提醒",
            "save.scope.preprocess": "文本预处理",
            "save.scope.display": "显示偏好",
            "save.scope.reset": "恢复默认设置",
            "chunk.playing.lead": "正在播放 第 ",
            "chunk.playing.tail": " 段 · 后续段落边播边合成…",
            "chunk.stalling": " 段 · 下一段合成中…",
            "overlay.reading": "朗读中",
            "overlay.paused": "已暂停",
            "overlay.toolbar": "朗读控制",
            "overlay.outlineTitle": "段落大纲",
            "overlay.outlineClose": "关闭大纲",
            "overlay.chunks": "目录",
            "overlay.chunksTip": "标题目录：点击跳到该标题（不改变朗读进度）",
            "overlay.chunkNote": "点击只跳到标题，不跳过、不改变朗读进度",
            "overlay.chunkNow": "播放中",
            "overlay.chunkNotFound": "这条消息里没有可跳转的标题（不影响朗读）",
            "overlay.showToggle": "显示朗读控制浮窗",
            "overlay.showToggle.desc": "朗读时在屏幕右侧显示迷你播放器，可直接暂停、切换语速、打开段落大纲或停止朗读",
            "scrollFollow.label": "朗读高度跟随",
            "scrollFollow.desc": "朗读时把正在读的句子自动滚到视野内；你手动滚动后会暂停跟随，点「继续跟随」才会恢复",
            "follow.resume": "继续跟随",
            "follow.resumeTip": "点此恢复自动滚动，回到正在朗读的句子",
            "footnote": "由 Microsoft Edge TTS / 本地 RVC / 本地 Index-TTS2 / 本地 Breeze TTS 2 / 本地 CosyVoice / 本地 GPT-SoVITS / Google Cloud TTS 驱动。",
            "report.hint.lead": "遇到问题？点上方诊断区的「导出诊断日志」，把 JSON 附到 ",
            "report.hint.tail": " 提 issue；不方便用 GitHub 时再通过其他方式发给开发者，本地服务报错另附服务终端里的红色报错。",
                        "err.chunkFail": "后续段落合成失败：",
            "err.audioDecode": "音频解码失败：",
            "err.chunkSkip": "某段音频加载失败，已跳过",
            "err.synthFailShort": "语音合成失败",
            "err.synthTimeout": "语音合成超时（55s）：Edge 端点无响应，请检查网络后重试",
            "err.audioLoadRetry": "音频加载失败，请重试",
            "lang.label": "界面语言",
            "lang.auto": "自动（跟随浏览器）",
            "lang.zh": "中文",
            "lang.en": "English",
            "lang.modeAuto": "界面语言自动跟随浏览器",
            "lang.modeManual": "界面语言已手动指定",
            "host.rvcUnreachable": "无法连接本地 RVC 推理服务",
            "host.rvcHttpFail": "RVC 接口失败",
            "host.rvcConvertNoAudio": "RVC /convert 返回异常",
            "host.indexUnreachable": "无法连接本地 Index-TTS2 服务",
            "host.indexHttpFail": "Index-TTS2 接口失败",
            "host.indexNoAudio": "Index-TTS2 返回的音频异常",
            "host.indexNeedsServer": "无法连接本地 Index-TTS2 服务",
            "host.indexNoVoice": "还没有选择参考音色",
            "host.indexVoicesFail": "Index-TTS2 音色列表接口异常",
            "host.indexUploadFail": "参考音频上传失败",
            "host.uploadRequired": "文件名与音频内容必填",
            "host.uploadEmpty": "音频内容为空",
            "host.noModelConfigured": "未配置 RVC 模型路径（语音设置 → RVC 配置）",
            "host.registryNotUrl": "仓库地址必须是 http(s) URL",
            "host.manifestInvalid": "清单格式无效",
            "host.manifestNoPacks": "清单格式无效（缺少 packs 数组）",
            "host.downloadFailed": "下载失败",
            "host.downloadStreamUnavailable": "下载流不可用",
            "host.sizeMismatch": "文件大小不符",
            "host.sha256Mismatch": "sha256 校验失败",
            "host.packNotFound": "仓库中没有该音色包",
            "host.packNoModel": "音色包缺少模型文件",
            "host.filesHttpFail": "文件列表接口异常",
            "host.filesNeedsServer": "读取文件列表失败：无法连接本地 RVC 服务（{baseUrl}）。\n\n请先启动 RVC 服务：\n{startup}\n\n启动成功后保持终端/窗口不关，再回来点「浏览」。如果服务已启动，请确认「服务地址」与端口一致。\n原始错误：{error}",
            "host.chunkFail": "后续段落合成失败",
            "host.compactNeedsServer": "生成紧凑索引失败：无法连接本地 RVC 服务（{baseUrl}）。\n\n请先启动 RVC 服务：\n{startup}\n\n启动成功后保持终端/窗口不关，再重试。如果服务已启动，请确认「服务地址」与端口一致。\n原始错误：{error}",
            "host.compactFail": "紧凑索引生成失败",
            "host.packsListFail": "获取音色包列表失败",
            "host.registryPackRequired": "registry 与 packId 必填",
            "host.packInstallFail": "音色包安装失败",
            "host.packIdRequired": "packId 必填",
            "host.packUninstallFail": "卸载失败",
            "host.phase.prepare": "准备",
            "host.phase.model": "模型",
            "host.phase.index": "索引",
"tab.voice": "dsh-plugin-tts",
            "disc.nav": "模型扫描",
            "disc.title": "本机模型与安装",
            "disc.fold.open": "展开",
            "disc.fold.close": "收起",
            "disc.desc": "扫描本机已有的 TTS 模型 / 服务安装，按内容指纹识别（不看文件后缀或目录名）。只在本机读取，不上传任何内容。",
            "disc.roots": "扫描根目录",
            "disc.addRoot": "添加目录",
            "disc.noRoots": "还没有扫描根目录。先添加一个（例如 D:\\AI 或放整合包的盘）。",
            "disc.rootRemove": "移除这个根目录",
            "disc.scanPorts": "扫描端口 / 进程",
            "disc.scanQuick": "快速扫描",
            "disc.scanDeep": "深度扫描",
            "disc.cancel": "取消",
            "disc.portHint": "先探 4892 / 7880 / 7890 / 9880 / 9881，命中后从进程反查安装目录——最快也最准。",
            "disc.scanning": "扫描中：{dirs} 个目录 / {files} 个权重文件",
            "disc.scanDone": "扫描完成：{n} 个结果",
            "disc.scanCancelled": "扫描已取消",
            "disc.results": "扫描结果",
            "disc.section.installs": "安装与服务",
            "disc.section.weights": "模型权重文件",
            "disc.groupMore": "展开其余 {n} 个",
            "disc.groupLess": "收起",
            "disc.scanHint": "快速：广度优先、深度 4，只看结构；深度：深度 7，读 zip / pickle / YAML；两者都可随时取消。整盘扫描建议用深度。",
            "disc.noResults": "没有发现可识别的模型或安装。换个根目录，或改用深度扫描。",
            "disc.library": "候选库",
            "disc.libraryWhat": "候选库 = 你确认过的模型 / 安装清单（存在本机，重启不丢）。扫描结果点「保存到候选库」后出现在这里；点「使用」会把路径或服务地址填进对应 provider，点「精确校验」算全文哈希并标记为已校验。",
            "disc.libraryEmpty": "还没有保存任何候选。扫描到后点「保存到候选库」。",
            "disc.evidence": "识别证据",
            "disc.more": "更多操作",
            "disc.moreLess": "收起操作",
            "disc.save": "保存到候选库",
            "disc.use": "使用",
            "disc.verify": "精确校验",
            "disc.remove": "删除",
            "disc.status.detected": "已发现",
            "disc.status.locked": "已锁定",
            "disc.status.verified": "已校验",
            "disc.conf.high": "置信度高",
            "disc.conf.medium": "置信度中",
            "disc.conf.low": "置信度低",
            "disc.provider.rvc": "RVC 模型",
            "disc.provider.gpt-sovits": "GPT-SoVITS",
            "disc.provider.index-tts2": "Index-TTS2",
            "disc.provider.cosyvoice": "CosyVoice",
            "disc.provider.breeze-tts-2": "Breeze TTS 2",
            "disc.provider.google-cloud-tts": "Google Cloud 凭据",
            "disc.kind.model": "模型",
            "disc.kind.install": "安装",
            "disc.kind.service": "服务",
            "disc.kind.credential": "凭据",
            "disc.path.file": "模型文件",
            "disc.path.index": "索引",
            "disc.path.dir": "目录",
            "disc.baseUrl": "服务地址",
            "disc.err": "操作失败：{msg}",
            "disc.toast.saved": "已保存到候选库（共 {n} 个）",
            "disc.toast.viewLibrary": "查看候选库",
            "disc.toast.viewConfig": "查看配置",
            "disc.toast.rootAdded": "已添加扫描根目录",
            "disc.toast.rootRemoved": "已移除扫描根目录",
            "disc.toast.switchedModel": "已切换到 {provider}，并填入模型：{name}",
            "disc.toast.switchedService": "已切换到 {provider}，并填入服务地址：{url}",
            "disc.toast.switchedCloud": "已切换到 Cloud TTS；在下方 Cloud 配置里填 API Key 后即可使用",
            "disc.toast.startHint": "（服务尚未启动，启动后即可朗读）",
            "disc.toast.verifyOk": "校验通过，已标记为「已校验」",
            "disc.toast.removed": "已从候选库删除",
            "disc.toast.scanDone": "扫描完成：{n} 个结果",
            "disc.toast.cancelled": "扫描已取消",
            "disc.toast.autoSaved": "（已同时加入候选库）",
            "disc.useUnsupported": "这条候选只记录了路径，没有可直接填入的配置。",
            "disc.needRoot": "先添加至少一个扫描根目录",
            "disc.discriminator": "疑似 RVC 判别器（D_ 开头），不建议用作推理模型",
            "disc.picker.title": "选择扫描根目录",
            "disc.picker.up": "上一级",
            "disc.picker.use": "使用这个目录",
            "disc.picker.empty": "这个目录下没有子目录",
            "disc.picker.pathPh": "直接输入绝对路径，回车前往（例如 D:\\AI）",
            "disc.picker.go": "前往",
            "disc.picker.close": "关闭",
            "voice.removed": "所选音色已被端点移除，已自动切换回默认音色",
            "settings.reset": "恢复默认设置",
            "settings.resetDone": "已恢复默认设置",
            "settings.resetConfirm": "确认恢复默认？",
            "settings.resetWarn": "再点一次会清空所有提供者配置（服务地址、音色、目录、参数），不可撤销",
            "settings.dataDir": "数据目录",
            "settings.dataDirTip": "音色、上传的音频、缓存与配置都在这里",
            "settings.openDataDir": "打开数据目录",
            "settings.dataDirFail": "打开失败：",
            "settings.cacheLine": "合成缓存：{files} 个 · {size}（可清理）",
            "settings.cacheClear": "清理合成缓存",
            "settings.cacheClearAsk": "将删除合成缓存里的音频（可随时重新生成）；正在朗读的话当前段落可能中断。",
            "settings.cacheClearDo": "清理",
            "settings.cacheCleared": "已清理 {files} 个缓存文件",
            "settings.cacheClearFail": "清理失败：",
            "read.raw": "朗读原始 Markdown 符号",
            "read.rawTip": "默认清洗代码块/表格/链接等符号后朗读；开启后逐字读出原始符号（适合朗读源码）",
            "prep.title": "文本预处理",
            "prep.desc": "朗读前按顺序应用自定义正则替换（在 Markdown 清洗之后）。例如去掉括号语气词、口癖或分隔符。全部提供者与通知播报共用；非法规则会标红并跳过",
            "prep.pattern": "正则表达式",
            "prep.replace": "替换为（留空删除）",
            "prep.patternPh": "正则，如 （[^）]*）",
            "prep.replacePh": "替换文本，支持 $1 引用分组",
            "prep.add": "添加规则",
            "prep.remove": "删除此规则",
            "prep.invalid": "正则无效",
            "prep.max": "已达上限（20 条）",
            "prep.empty": "暂无规则，朗读文本不做额外处理",
            "prep.tplZh": "模板：去中文括号",
            "prep.tplEn": "模板：去英文括号",
            "prep.testTitle": "转换预览",
            "prep.testIn": "输入一段含（笑）语气词的文本",
            "prep.testEmpty": "（无变化）",
            "toast.dismiss": "关闭",
            "err.copy": "复制",
            "err.copied": "已复制",
            "err.expand": "展开",
            "err.collapse": "收起",
            "err.retry": "重试",
            "err.jump": "跳到相关设置",
            "err.diagnose": "打开诊断",
            "err.next.service": "下一步：确认对应服务正在运行（各引擎设置页有启动说明），或改用其他提供者后重试。",
            "err.next.path": "下一步：检查这个文件夹路径（需要绝对路径，且目录确实存在）。",
            "err.next.auth": "下一步：检查服务凭据 / API Key 是否填写且有效。",
            "err.next.fields": "下一步：先补齐标红的必填项再重试；仍失败就打开诊断。",
            "err.next.diag": "下一步：打开诊断逐项检查（服务地址、端口、模型/音色路径）。",
            "svc.title": "本机服务启动（可选）",
            "svc.unset": "未配置",
            "svc.stopped": "已停止",
            "svc.external": "端口 {port} 已监听（可能是外部启动的）",
            "svc.running": "运行中",
            "svc.command": "启动命令",
            "svc.commandPh": "例如：python api_v2.py -a 127.0.0.1 -p 9880，或 .bat 的完整路径",
            "svc.cwd": "工作目录",
            "svc.cwdPh": "留空用默认目录；需要绝对路径",
            "svc.port": "监听端口",
            "svc.portPh": "可选，用于状态检测",
            "svc.save": "保存",
            "svc.saved": "启动配置已保存",
            "svc.saveFail": "保存失败：",
            "svc.start": "启动",
            "svc.stop": "停止",
            "svc.restart": "重启",
            "svc.busy": "处理中…",
            "svc.started": "已启动（PID {pid}）",
            "svc.startFail": "启动失败：",
            "svc.stopFail": "停止失败：",
            "svc.restartFail": "重启失败：",
            "svc.stoppedMsg": "已停止",
            "svc.log": "最近输出",
            "svc.note": "命令由你自己填写并在本机执行；插件不内置任何脚本、路径或端口。",
            "svc.startService": "启动服务",
            "svc.confirmStart": "将执行：\n{cmd}\n确认后在本机启动，可在对应引擎页停止。",
            "svc.suggestFail": "无法生成启动命令：",
            "toast.useEdge": "改用 Edge TTS 朗读",
            "toast.rvcFallback": "RVC 不可用，已临时改用 Edge TTS 朗读",
            "read.archivedSession": "该会话已被归档，已停止朗读",
            "rvc.fallbackOn": "RVC 失败时自动改用 Edge TTS",
            "rvc.fallbackTip": "开启后：RVC 服务不可用或转换失败时，本条消息自动改用 Edge TTS 朗读。默认关闭——RVC 为纯本地处理，自动降级会把文本发送给微软在线端点",
            "notify.title": "事件语音提醒",
            "notify.desc": "会话内出现审批请求时用语音播报提醒：审批请求会打断当前朗读（高优先级），审批结果仅在空闲时播报。播报固定走 Edge TTS（不依赖 RVC 服务）。默认关闭",
            "notify.enabled": "启用审批语音提醒",
            "notify.approval": "审批请求（打断当前朗读）",
            "notify.approvalResult": "审批结果（空闲时播报）",
            "notify.voice": "提醒音色",
            "notify.approval.lead": "需要审批，",
            "notify.decided.lead": "审批结果：",
            "notify.decided.granted": "已批准",
            "notify.decided.rejected": "已拒绝",
            "notify.decided.settled": "已结束",
          },
          en: {
            "autoRead.on": "Auto-read on",
            "autoRead.off": "Auto-read off",
            "autoRead.label": "Auto-read",
            "autoRead.on.title": "Auto-read: ON (click to turn off)",
            "autoRead.off.title": "Auto-read: OFF (click to turn on)",
            "stopRead.part.lead": "Stop (section ",
            "stopRead.part.tail": " of {total} playing)",
            "stopRead": "Stop reading",
            "readThisMessage": "Read this message",
            "emptyText": "No readable text in this message",
            "mini.pause": "Pause",
            "mini.resume": "Resume",
            "mini.speed": "Playback speed",
            "mini.speedTip": "Cycle reading speed (1x / 1.25x / 1.5x)",
            "download.audio": "Download audio",
            "download.notSupported": "Long chunked reads can't be exported as a single file yet",
            "download.fail": "Download failed: ",
            "sel.read": "Read selected text",
            "voice.xiaoxuan": "Xiaoxuan (zh-CN-XiaoxuanNeural)",
            "voice.xiaoyi": "Xiaoyi (zh-CN-XiaoyiNeural)",
            "voice.yunxi": "Yunxi (zh-CN-YunxiNeural)",
            "voice.yunyang": "Yunyang (zh-CN-YunyangNeural)",
            "voice.xiaoxiao": "Xiaoxiao (zh-CN-XiaoxiaoNeural)",
            "voice.yunjian": "Yunjian (zh-CN-YunjianNeural)",
            "voice.yunxia": "Yunxia (zh-CN-YunxiaNeural)",
            "voice.xiaobei": "Xiaobei-Liaoning (zh-CN-liaoning-XiaobeiNeural)",
            "voice.xiaoni": "Xiaoni-Shaanxi (zh-CN-shaanxi-XiaoniNeural)",
            "voice.hsiaochen": "HsiaoChen (zh-TW-HsiaoChenNeural)",
            "voice.hsiaoyu": "HsiaoYu (zh-TW-HsiaoYuNeural)",
            "voice.yunjhe": "YunJhe (zh-TW-YunJheNeural)",
            "voice.hiugaai": "HiuGaai (zh-HK-HiuGaaiNeural)",
            "voice.hiumaan": "HiuMaan (zh-HK-HiuMaanNeural)",
            "voice.wanlung": "WanLung (zh-HK-WanLungNeural)",
            "voice.nanami": "Nanami (ja-JP-NanamiNeural)",
            "voice.svetlana": "Svetlana (ru-RU-SvetlanaNeural)",
            "voice.dmitry": "Dmitry (ru-RU-DmitryNeural)",
            "preview.defaultText": "Hi, this is a voice test.",
            "preview.emptyError": "Enter some text to preview first",
            "synthFail": "Speech synthesis failed: ",
            "fileListFail": "Failed to load file list: ",
            "tab.index": "Index",
            "tab.model": "Model",
            "busy.preparing": "Preparing…",
            "packs.needUrl": "Enter a voice-pack registry URL first",
            "packs.listFail": "Failed to fetch list: ",
            "packs.waitingStart": "Waiting to start",
            "packs.done": "Done",
            "packs.installedEnabled": "Installed & enabled “",
            "packs.alreadyLatest": " (already latest)",
            "packs.installFail": "Install failed: ",
            "packs.unknownError": "Unknown error",
            "packs.confirmUninstall.lead": "Uninstall voice pack “",
            "packs.confirmUninstall.tail": "”? The downloaded model & index files will be deleted.",
            "packs.uninstalled": "Uninstalled “",
            "packs.uninstallFail": "Uninstall failed: ",
            "diag.httpUnavailable": "Diagnostics endpoint unavailable (HTTP ",
            "diag.httpUnavailable.tail": "): the plugin Host was updated but dsh web wasn't restarted — restart dsh web and retry",
            "diag.httpFail": "Diagnostics failed (HTTP ",
            "diag.httpFail.tail": "), please retry later",
            "diag.title": "Diagnostics",
            "diag.desc": "Checks reachability and synthesis for every provider (Edge / RVC / Index-TTS2 / Breeze TTS 2 / CosyVoice / GPT-SoVITS / Cloud)",
            "diag.running": "Checking… (about 1-2s)",
            "diag.run": "Run diagnostics",
            "diag.retry": "Retry",
            "diag.retryTip": "Re-run diagnostics and refresh this row (other rows update too)",
            "diag.fail": "Diagnostics failed: ",
            "diag.exportLog": "Export diagnostic log",
            "diag.exported": "Diagnostic log exported (JSON file; fell back to clipboard on failure)",
            "diag.exportFail": "Export failed, please screenshot the diagnostics area instead: ",
            "diag.copy": "Copy report",
            "diag.copied": "Diagnostic report copied to clipboard",
            "diag.copyNoResult": "Run diagnostics first, then copy the result",
            "diag.copyFail": "Copy failed, please screenshot the diagnostics area instead: ",
            "diag.reportTitle": "dsh-plugin-tts diagnostic report",
            "diag.reportAt": "Exported at:",
            "diag.reportVersions": "Versions:",
            "diag.reportClientBuild": "  Client build:",
            "diag.reportPlugin": "  Plugin:",
            "diag.reportWorker": "  Worker:",
            "diag.reportUnknown": "(unknown)",
            "diag.reportError": "Diagnostic error:",
            "diag.reportChecks": "Checks:",
            "diag.reportNoResult": "  (not run or no result)",
            "diag.reportJobs": "Ongoing tasks:",
            "packs.title": "Voice packs",
            "packs.desc": "One-click download of ready-made voices from the web (or a friend's share); auto-enabled after download — no need to find files yourself",
            "packs.installTo": "Installs to:",
            "packs.installTo.tail": " (model & index are auto-filled into the RVC config above)",
            "packs.registryUrl": "Registry URL",
            "packs.loading": "Loading…",
            "packs.fetchList": "Fetch list",
            "packs.registryHelp": "The pack author gives you a URL (registry). Paste it and click “Fetch list” to see available voices. Download & file verification are handled automatically",
            "packs.proxy": "Proxy URL (optional)",
            "packs.proxyPlaceholder": "http://127.0.0.1:7897 (local proxy such as Clash)",
            "packs.proxyHelp": "When direct GitHub raw is slow, a local proxy (e.g. Clash http://127.0.0.1:7897) can speed it to tens of MB/s; leave blank for direct",
            "packs.fetching": "Fetching manifest…",
            "packs.installedV": "Installed v",
            "packs.uninstall": "Uninstall",
            "packs.downloading": "Downloading…",
            "packs.downloadEnable": "Download & enable",
            "packs.indexVersion": "Index version: ",
            "packs.modelSep": "  model ",
            "packs.plusIdx": " + optional index ",
            "packs.count": " (",
            "packs.plusIndex": " + index ",
            "packs.noIndex": " (index-free)",
            "packs.licenseSep": "  license ",
            "packs.unknown": "Unknown",
            "packs.authorSep": "  author ",
            "packs.copyright": "Only install packs whose license permits redistribution (check each pack's “license”). Copyright-restricted demo voices won't appear in public registries.",
            "compact.size2k": "2k (~6 MB)",
            "compact.size5k": "5k (~15 MB)",
            "compact.size10k": "10k (~30 MB)",
            "compact.size20k": "20k (~60 MB)",
            "compact.needIndex": "Enter or pick the index path to compact first",
            "compact.fail": "Generation failed: ",
            "compact.noIndex": " (no index path)",
            "compact.desc": "Build a compact index — shrink big indexes by sampling & rebuilding; timbre fidelity is basically unchanged. Smaller = faster load & easier to share",
            "compact.source": "Source: ",
            "compact.building": "Building…",
            "compact.generate": "Generate",
            "compact.close": "Close",
            "compact.reading": "Reading the big index and sampling… (a few sec to tens of sec, ~1GB peak memory)",
            "compact.alreadySmall.lead": "Source index is already small (",
            "compact.alreadySmall.tail": "), no compaction needed.",
            "compact.generated": "Generated: ",
            "compact.orig": ", source ",
            "compact.autoFill": "%), auto-filled into the index path.",
            "picker.readingFiles": "Reading file list…",
            "picker.found": "Found ",
            "picker.foundTail": " files (click to select)",
            "picker.none": "No files found (you can type the path manually)",
            "f0.default": "Default",
            "f0.semitones": " semitones",
            "baseVoice.yunyang": "Yunyang (male)",
            "baseVoice.yunxi": "Yunxi (male)",
            "baseVoice.yunxia": "Yunxia (male)",
            "baseVoice.xiaoxiao": "Xiaoxiao (female)",
            "baseVoice.xiaoyi": "Xiaoyi (female)",
            "baseVoice.guy": "Guy (EN male)",
            "baseVoice.jenny": "Jenny (EN female)",
            "f0.rmvpe": "rmvpe (best quality)",
            "f0.pm": "pm (fastest)",
            "f0.harvest": "harvest (good bass but slow)",
            "f0.crepe": "crepe (GPU heavy)",
            "section.voiceTuning": "Voice tuning",
            "voiceTuning.desc": "Adjust tone & speed of the read (applied before conversion; final voice keeps these intonations)",
            "voiceTuning.edgeDesc": "Applies directly to Edge TTS (0 = default)",
            "field.rate": "Rate",
            "field.rate.tip": "Reading speed: left slower, right faster, 0 = default",
            "field.pitch": "Pitch",
            "field.pitch.tip": "Pitch: negative lower, positive brighter",
            "field.volume": "Volume",
            "field.volume.tip": "Loudness: negative softer, positive louder",
            "section.rvc": "RVC Config",
            "rvc.desc": "Read with your own trained voice model. Start the local RVC service first (macOS/Windows/Linux commands: User Guide §4.2 / RVC Guide); if it is not running, clicking Browse shows the startup steps. Then fill in the model path here",
            "onboard.title": "New to RVC? Three steps",
            "onboard.desc": "Reading with a custom voice needs: ① a model file (.pth); ② a running local conversion service.",
            "onboard.steps": "① Start the local RVC service first (keep the terminal/window running);\n② Pick or paste the .pth in \"Model path\" below;\n③ Index is optional; click \"Run diagnostics\" to confirm the service is online and the model is loaded.",
            "onboard.cmd": "# Windows (PowerShell/CMD, replace <yourRvcDir>)\n<yourRvcDir>/runtime/python.exe rvc-server.py --port 4892\n\n# macOS / Linux\n<yourRvcDir>/runtime/bin/python rvc-server.py --port 4892\n# portable runtime: run ./start-rvc-server.sh after extracting",
            "field.baseUrl": "Service URL",
            "field.baseUrl.tip": "Usually keep default: the address of the conversion service on this PC (default port 4892)",
            "field.baseVoice": "Base voice",
            "field.baseVoice.tip": "Which Edge TTS voice reads before conversion (sets tone & pauses); after conversion the speaker becomes your model's voice",
            "field.modelPath": "Model path (.pth)",
            "field.browse": "Browse",
            "field.modelPath.tip": "Your voice model file (.pth), usually xxx.pth. Use “Browse” to pick, or paste the path",
            "field.indexPath": "Index path (.index)",
            "indexPath.empty": "Leave blank = index-free",
            "indexPath.compactTip": "Build a compact index: shrink a few-hundred-MB index to a few MB (fidelity basically unchanged)",
            "indexPath.compact": "Compact index",
            "indexPath.tip": "Optional. Leave blank = index-free (slightly lower fidelity but works); “Browse” for a .index file; “Compact index” shrinks a big index to a few MB",
            "section.advanced": "Advanced (usually no need to change)",
            "adv.changed": "Advanced ({n} changed)",
            "adv.reset": "Reset this section",
            "adv.resetTip": "Only resets the advanced fields in this section; voices, folders and other settings stay untouched",
            "field.spkId": "Speaker ID",
            "field.spkId.tip": "Choose speaker for multi-speaker models; keep 0 for single-speaker",
            "field.f0Method": "F0 method",
            "field.f0Method.tip": "Pitch-detection algorithm: rmvpe best, pm fastest, harvest good bass but slow",
            "field.f0UpKey": "Pitch shift",
            "field.f0UpKey.tip": "Shift pitch: negative deeper, positive brighter (can be used as voice tuning)",
            "field.indexRate": "Index rate",
            "field.indexRate.tip": "Higher = closer to the model's original voice, lower = closer to your input (0 = no index)",
            "field.resampleSr": "Output sample rate",
            "field.resampleSr.tip": "Output sample rate: higher = more detail, bigger file",
            "field.rmsMixRate": "RMS mix",
            "field.rmsMixRate.tip": "Output loudness-envelope mix; higher = closer to the model owner's loudness",
            "field.protect": "Consonant protect",
            "field.protect.tip": "Protects consonants & breaths; too high keeps more original detail",
            "field.filterRadius": "Filter radius",
            "field.filterRadius.tip": "Pitch smoothing (harvest only): larger = smoother curve",
            "field.f0File": "F0 curve file",
            "f0File.empty": "Leave blank = auto-extract pitch",
            "f0File.tip": "Specify a pitch-curve file manually; leave blank for auto",
            "provider.label": "TTS provider",
            "provider.help.edge": "Free online voices, nothing to configure",
            "provider.help.rvc": "Your own model, needs the conversion service",
            "provider.help.index": "Local reference-audio voices (7880)",
            "provider.help.cosy": "Zero-shot clone from prompt audio (7890)",
            "provider.help.cloud": "Paid Google voices, needs an API key",
            "provider.help.gsv": "Local api_v2.py · reference-audio voice",
            "provider.kind.online": "Online",
            "provider.kind.local": "Local",
            "help.setup": "How does this work? What do I need first? (expand)",
            "rvc.short": "Your own trained model · needs the local service running",
            "rvc.profiles": "Voice profiles (per session)",
            "rvc.profiles.tip": "Running more than one character in the same host? Bind one voice profile per session — any engine works. Auto read, manual read and selection read use the profile bound to the current session and fall back to the global settings when none matches. Without a profile every session simply uses the global settings; nothing to change.",
            "rvc.profiles.engine": "Engine",
            "rvc.profiles.sync": "Sync from global",
            "rvc.profiles.toast.synced": "Global settings copied into this profile",
            "rvc.profiles.save": "Save current settings for this session",
            "rvc.profiles.namePh": "Profile name, e.g. Fish A",
            "rvc.profiles.bind": "Bind current session",
            "rvc.profiles.bound": "Bound to this session",
            "rvc.profiles.boundOther": "Bound to another session",
            "rvc.profiles.unbound": "Unbound",
            "rvc.profiles.apply": "Apply",
            "rvc.profiles.remove": "Remove",
            "rvc.profiles.empty": "No saved profiles yet. Tune one set of settings, then click \"Save current settings for this session\".",
            "rvc.profiles.active": "Current session uses: {name}",
            "rvc.profiles.untitled": "Untitled profile",
            "rvc.profiles.toast.saved": "Profile saved and bound to this session",
            "rvc.profiles.toast.bound": "Bound to the current session",
            "rvc.profiles.toast.applied": "Profile applied",
            "rvc.profiles.toast.removed": "Profile removed",
            "index.short": "Reference-audio voices · needs the local API service running",
            "cosy.short": "Zero-shot prompt cloning · needs the local cosy service running",
            "cloud.short": "Paid Google voices · needs your own API key",
            "provider.rvc": "RVC",
            "provider.index": "IndexTTS-2",
            "provider.cosy": "CosyVoice2.0",
            "provider.cloud": "Cloud TTS",
            "section.cloud": "Cloud TTS Config",
            "cloud.desc": "Google Cloud Text-to-Speech paid voices: Chinese Standard voices are free for the first 4M chars/month, Wavenet/Neural2 free for the first 1M chars/month, then billed per use. The key is stored in the local Host file only (~/.dsh/tts-rvc/settings.json), never in browser storage",
            "cloud.onboard.title": "New to Cloud TTS? Three steps",
            "cloud.onboard.desc": "Reading with paid Google voices needs: ① a Google Cloud project with the Text-to-Speech API enabled; ② an API key pasted & saved below; ③ pick a voice and click “Test connection”.",
            "cloud.voice": "Cloud voice",
            "cloud.voice.tip": "Sets who reads: the cmn-CN Chinese group (Wavenet-A recommended); you can also type another voice id (e.g. Neural2/Chirp), the Host auto-tiers it for quota counting",
            "cloud.voice.custom": "Type a voice id…",
            "cloud.key": "API Key",
            "cloud.key.tip": "Google Cloud Console → APIs & Services → Credentials → Create API key; paste below and click Save — the input clears after saving (the key lives in the local file, never echoed back)",
            "cloud.key.placeholder": "AIza… (paste, then save)",
            "cloud.key.saved": "saved",
            "cloud.project": "Project ID (optional)",
            "cloud.project.tip": "Google Cloud project ID; recorded only for now (official quota queries need a service account and stay off by default) — works fine empty",
            "cloud.save": "Save config",
            "cloud.saving": "Saving…",
            "cloud.saved": "Saved.",
            "cloud.clear": "Clear key",
            "cloud.cleared": "Key cleared.",
            "cloud.confirmClear.lead": "Clear the saved API key",
            "cloud.confirmClear.tail": "? Cloud reads will stop working.",
            "cloud.test": "Test connection",
            "cloud.testing": "Testing…",
            "cloud.test.ok": "Connection OK (a test clip was synthesized; its chars count toward this month).",
            "cloud.usage.title": "This month's usage (local count)",
            "cloud.usage.refresh": "Refresh usage",
            "cloud.usage.loading": "Loading…",
            "cloud.usage.standard": "Standard (free 4M/month)",
            "cloud.usage.wavenet": "Wavenet (free 1M/month)",
            "cloud.usage.neural2": "Neural2 (free 1M/month)",
            "cloud.usage.chirp3": "Chirp 3 (free 1M/month)",
            "cloud.usage.unit": "chars",
            "cloud.usage.localNote": "Counted locally per sent chars (incl. SSML tags), resets on the 1st of each month; Google Cloud Billing is authoritative.",
            "host.cloudNoKey": "Google Cloud TTS API key not configured",
            "host.cloudKeyBad": "The API key looks too short — check the paste",
            "host.cloudKeyInvalid": "Cloud TTS key invalid or Text-to-Speech API not enabled",
            "host.cloudBadRequest": "Cloud TTS rejected the request (packet may be over-limit or voice invalid)",
            "host.cloudHttpFail": "Cloud TTS synthesis failed",
            "host.cloudNoAudio": "Cloud TTS returned invalid audio",
            "section.cosy": "CosyVoice Config",
            "cosy.desc": "Connects to your local CosyVoice-2.0-0.5B service (default http://127.0.0.1:7890) and reads with zero-shot prompt cloning. Start “启动cosy服务.bat” in the bundle first (keep it running), then Refresh voices and pick one",
            "cosy.onboard.title": "New to CosyVoice? Three steps",
            "cosy.onboard.desc": "Reading with a local prompt clone needs: ① a running local cosy-server.py service; ② prompt audio in prompts (5-20s of clear speech works best).",
            "cosy.onboard.steps": "① Double-click “启动cosy服务.bat” in the bundle (keep it running, default port 7890);\n② Click “Refresh voices” below and confirm the list shows up;\n③ Pick a prompt audio and run diagnostics to confirm the service is online.",
            "cosy.field.baseUrl": "Service URL",
            "cosy.field.baseUrl.tip": "Usually keep default: the local CosyVoice service address (default port 7890)",
            "cosy.field.dir": "Prompt directory",
            "cosy.field.dir.tip": "Leave empty to use the service-side prompt list (default: <install>\\prompts). After picking a folder, the plugin scans it directly and reads the prompt audio files inside (wav/mp3/flac/m4a/ogg).",
            "cosy.dir.missing": "Directory not found: {dir} — create it, drop wav/mp3 files in, then click Refresh voices.",
            "cosy.dir.empty": "Prompt directory is empty: {dir} — add wav/mp3 files, then click Refresh voices.",
            "cosy.field.voice": "Prompt audio",
            "cosy.field.voice.tip": "Sets who reads: the service-side list or the Prompt directory above; Refresh syncs it, or paste a filename / upload new audio",
            "cosy.refresh": "Refresh voices",
            "cosy.refreshing": "Refreshing…",
            "cosy.voices.none": "No prompt audio yet: put wav/mp3 files into the service's prompt folder, set a local Prompt directory above, or upload below",
            "cosy.voices.fail": "Failed to load prompt list: ",
            "cosy.upload": "Upload prompt audio",
            "cosy.uploading": "Uploading…",
            "cosy.upload.ok": "Uploaded: ",
            "cosy.upload.fail": "Upload failed: ",
            "cosy.upload.tip": "wav/mp3/flac/m4a/ogg supported, 5-20s of clear speech recommended; saved into the Prompt directory (or the service folder when unset) and ready to use",
            "cosy.field.speed": "Speed",
            "cosy.field.speed.tip": "0.5 slow ~ 2.0 fast, 1.0 is normal",
            "cosy.field.seed": "Random seed",
            "cosy.field.seed.tip": "0 = random each time; a fixed value reproduces a synthesis",
            "cosy.field.promptText": "Prompt transcript",
            "cosy.field.promptText.tip": "What the prompt audio says, in order and in full (multilingual prompts must include every language part, or the model re-reads the missing part before new text)",
            "cosy.field.promptText.placeholder": "e.g. Hello everyone… Please subscribe…",
            "host.cosyUnreachable": "Cannot connect to the local CosyVoice service",
            "host.cosyHttpFail": "CosyVoice endpoint failed",
            "host.cosyNoAudio": "CosyVoice returned invalid audio",
            "host.cosyNeedsServer": "Cannot connect to the local CosyVoice service",
            "host.cosyNoVoice": "No prompt audio selected",
            "host.cosyNoPromptText": "Prompt transcript is empty",
            "host.cosyVoicesFail": "CosyVoice prompt-list endpoint error",
            "host.cosyUploadFail": "Prompt audio upload failed",
            "section.breeze": "Breeze TTS 2 Config",
            "provider.breeze": "Breeze TTS 2",
            "provider.help.breeze": "Local reference cloning / voice design (7860)",
            "save.scope.breeze": "Breeze TTS 2 settings",
            "pair.missingText": "No transcript",
            "pair.hasText": "Paired",
            "pair.currentGroup": "Current voice",
            "pair.search": "Search voices (file name)",
            "host.voicePairBad": "Invalid voice entry",
            "breeze.short": "Reference clone or voice design · needs the local Breeze service running",
            "breeze.desc": "Connects to a local Breeze TTS 2 service (default http://127.0.0.1:7860): clone a voice from a reference clip + its transcript, or design one from a written description. Fully local — no cloud, no upload.",
            "breeze.onboard.title": "New to Breeze TTS 2? Three steps",
            "breeze.onboard.desc": "Prerequisites: ① the Breeze checkpoint is downloaded; ② the API service (breeze_infer.api, default port 7860) is running from the Breeze repo; ③ a folder of clean reference clips.",
            "breeze.onboard.steps": "① Run .venv\\Scripts\\python.exe -m breeze_infer.api <model dir> --port 7860 in the Breeze repo (keep it running);\n② Click “Run diagnostics” and confirm the local Breeze TTS 2 service is online;\n③ Pick a reference clip and type its exact transcript (or use a voice description), then preview a sentence.",
            "breeze.field.baseUrl": "Service URL",
            "breeze.field.baseUrl.tip": "Usually keep default: the local Breeze API address (default port 7860)",
            "breeze.field.modelDir": "Model directory",
            "breeze.field.modelDir.tip": "The downloaded Breeze checkpoint folder (config.json / audio_tokenizer / model*.safetensors); used by the local service launcher to build the start command. Restart the service after changing it.",
            "breeze.mode": "Current mode",
            "breeze.mode.tip": "Reference clip selected = voice clone; clip + description = directed clone; description only = voice design",
            "breeze.mode.clone": "Voice clone (reference clip + transcript)",
            "breeze.mode.direction": "Directed clone (reference clip + voice description)",
            "breeze.mode.design": "Voice design (description only, no reference clip)",
            "breeze.mode.none": "Not configured: pick a reference clip or fill in a voice description",
            "breeze.field.dir": "Reference directory",
            "breeze.field.dir.tip": "Pick a folder with reference audio (wav/mp3/flac/m4a/ogg); the plugin scans it directly. Breeze receives the selected clip with every request.",
            "breeze.dir.missing": "Directory not found: {dir} — create it, add audio files, then click Refresh voices.",
            "breeze.dir.empty": "Reference directory is empty: {dir} — add audio files, then click Refresh voices.",
            "breeze.field.voice": "Reference audio",
            "breeze.field.voice.tip": "Sets who reads: from the Reference directory above; Refresh syncs the list, or paste a filename / upload new audio",
            "breeze.refresh": "Refresh voices",
            "breeze.refreshing": "Refreshing…",
            "breeze.voices.none": "No reference audio yet: pick a Reference directory above, or upload below",
            "breeze.voices.fail": "Failed to load reference list: ",
            "breeze.upload": "Upload reference audio",
            "breeze.uploading": "Uploading…",
            "breeze.upload.ok": "Uploaded: ",
            "breeze.upload.fail": "Upload failed: ",
            "breeze.upload.tip": "wav/mp3/flac/m4a/ogg supported; 5-20s of clean speech with no music or reverb works best",
            "breeze.field.refText": "Reference transcript",
            "breeze.field.refText.tip": "Exactly what the reference clip says, word for word; a mismatch hurts cloning quality. Leave empty when not using a clip.",
            "breeze.field.refText.placeholder": "e.g. Hello everyone, welcome to my channel.",
            "breeze.field.instruction": "Voice description (optional)",
            "breeze.field.instruction.tip": "Describe the voice/tone/pace in natural language. Without a clip it designs the voice; with a clip it directs delivery (cfg 4 recommended)",
            "breeze.field.instruction.placeholder": "e.g. A warm, confident young woman with a clear voice and a friendly, lively delivery.",
            "breeze.field.cfg": "CFG scale",
            "breeze.field.cfg.tip": "How strongly the instruction/reference is followed: 1.0 for plain cloning, 4.0 recommended with a voice description",
            "breeze.field.seed": "Random seed",
            "breeze.field.seed.tip": "The same seed reproduces the same take; changing it varies the delivery slightly",
            "host.breezeUnreachable": "Cannot connect to the local Breeze TTS 2 service",
            "host.breezeHttpFail": "Breeze synthesis endpoint failed",
            "host.breezeNoAudio": "Breeze returned invalid audio",
            "host.breezeNoRef": "Breeze needs a reference clip or a voice description",
            "host.breezeNoRefText": "Breeze reference transcript is empty",
            "host.breezeNoDir": "Breeze reference directory is not configured",
            "host.breezeRefRead": "Failed to read the Breeze reference audio",
            "provider.gsv": "GPT-SoVITS",
            "section.gsv": "GPT-SoVITS config",
            "gsv.desc": "Talks straight to the local GPT-SoVITS api_v2.py /tts endpoint and reads with a reference-audio voice — no gateway in between",
            "gsv.help.step1": "Start api_v2.py from the bundle and keep its window open (default port 9880); the Gradio WebUI exposes no HTTP API.",
            "gsv.help.step2": "Point Service URL at api_v2.py, using the port printed in its startup window (some bundles use 9881).",
            "gsv.help.step3": "Reference audio is an absolute wav path ON THAT MACHINE; Prompt transcript is what that clip says, word for word.",
            "gsv.help.step4": "Run the diagnosis below and look for GPT-SoVITS synthesis OK.",
            "gsv.help.note": "Weights come from tts_infer.yaml: the model selected in the WebUI is the one api_v2.py loads.",
            "gsv.need": "Service URL and Reference audio are required. Everything else falls back to defaults (auto text language / auto split / wav / speed 1.0).",
            "gsv.field.baseUrl": "Service URL",
            "gsv.field.baseUrl.tip": "The api_v2.py root is enough — /tts is appended automatically; a full /tts URL also works",
            "gsv.field.refAudio.tip": "Absolute path to a wav on the machine running GPT-SoVITS (5-10s of clean speech works best); swap the clip to swap the voice",
            "gsv.field.refAudio.placeholder": "D:/GPT-SoVITS/refs/voice.wav",
            "gsv.voice.label": "Voice reference",
            "gsv.voice.none": "No voices yet: pick a folder, or drop a wav below (5-10s of clean speech works best)",
            "gsv.voice.fileMissing": "This voice's audio file is gone: open Manage voices to relocate or delete it",
            "gsv.voice.manage": "Manage voices",
            "gsv.voice.libTitle": "Voice library",
            "gsv.voice.health.missingText": "No transcript",
            "gsv.voice.health.missingFile": "File missing",
            "gsv.voice.filter.all": "All",
            "gsv.voice.filter.missingText": "No transcript",
            "gsv.voice.filter.missingFile": "File missing",
            "gsv.voice.use": "Use",
            "gsv.voice.rename": "Rename",
            "gsv.voice.renamePh": "Voice name",
            "gsv.voice.relocate": "Relocate",
            "gsv.voice.relocateTitle": "Pick the folder that now holds this audio",
            "gsv.voice.relocated": "Relocated: ",
            "gsv.voice.relocateMissing": "No file with that name in the chosen folder: {name} (rename it first, or upload instead)",
            "gsv.voice.relocateHint": "Pick the folder that contains “{name}” (the file name must match)",
            "gsv.voice.search": "Search voices (file name)",
            "gsv.voice.currentGroup": "Current selection",
            "gsv.voice.delete": "Delete",
            "gsv.voice.deleteConfirm": "Confirm delete",
            "gsv.voice.refreshStatus": "Refresh file status",
            "gsv.voice.close": "Close",
            "gsv.voice.empty": "No voices match this filter",
            "gsv.voice.textMissing": "This voice has no transcript yet: type exactly what the clip says below, otherwise similarity drops noticeably",
            "gsv.dir.label": "Voice folder",
            "gsv.dir.tip": "Uses the plugin's managed folder when empty (default: {dir}). After picking a folder, the plugin scans it directly and reads the reference audio files inside (wav/mp3/flac/m4a/ogg).",
            "gsv.field.modelDir": "Model directory",
            "gsv.field.modelDir.tip": "Scans GPT_weights*/SoVITS_weights*; usually the GPT-SoVITS install root. When empty, only the server's current weights are used.",
            "gsv.field.gptWeights": "GPT weights",
            "gsv.field.sovitsWeights": "SoVITS weights",
            "gsv.field.weights.tip": "Pick trained weights and click Apply — no service restart needed (re-apply after the service restarts). Each speaker group shows the newest 3 by default; use Show all to expand. Base weights work with any reference voice.",
            "gsv.models.refresh": "Refresh models",
            "gsv.models.refreshing": "Scanning…",
            "gsv.models.scanning": "Scanning models…",
            "gsv.models.apply": "Apply weights",
            "gsv.models.applying": "Loading…",
            "gsv.models.whyApply": "Why the extra click: weights are process-wide models, so applying has to load the files into VRAM first (usually seconds to tens of seconds). Index-TTS2's reference voice travels with each request, so its dropdown takes effect immediately. A service restart goes back to the startup config, so apply again.",
            "gsv.models.applyWait": "Loading weights into VRAM… {sec}s elapsed (first load or large models can take longer; please don't click again)",
            "gsv.models.waitApply": "Weights are still loading — wait for “live” before previewing, otherwise you may hear the old weights.",
            "gsv.models.applied": "Applied now: {gpt} + {sovits}",
            "gsv.models.base": "Use base weights",
            "gsv.models.ok": "Weights are live ({sec}s)",
            "gsv.models.fail": "Switch failed: ",
            "gsv.models.empty": "No weight files found (needs GPT_weights*/SoVITS_weights* under the model directory)",
            "gsv.models.search": "Search weights (file / speaker / folder)",
            "gsv.models.searchClear": "Clear",
            "gsv.models.showAll": "Show all ({n} more, {total} total)",
            "gsv.models.showLess": "Collapse (newest 3 only)",
            "gsv.models.currentLabel": "Service weights (startup config)",
            "gsv.models.currentUnknown": "Unknown (no custom section in tts_infer.yaml)",
            "gsv.models.currentMissing": "file missing",
            "gsv.models.baseTag": "Base weights",
            "gsv.models.otherGroup": "Other",
            "gsv.models.currentGroup": "Current selection",
            "gsv.models.outside": "Not in model directory",
            "gsv.models.mismatch": "GPT and SoVITS may belong to different speakers ({gpt} / {sovits}); pick a matched pair or click “Use base weights”.",
            "gsv.models.needDir": "Pick the model directory first (the GPT-SoVITS install root)",
            "gsv.dir.refresh": "Refresh voices",
            "gsv.dir.refreshing": "Refreshing…",
            "gsv.dir.missing": "Folder missing or unreadable: choose it again (common after moving the bundle)",
            "gsv.upload.label": "Upload reference audio",
            "gsv.upload.tip": "wav/mp3/flac/m4a/ogg supported; copied into the plugin's managed folder, registered as a voice and ready to use",
            "gsv.upload.ok": "Voice added: ",
            "gsv.upload.fail": "Upload failed: ",
            "gsv.uploading": "Uploading…",
            "gsv.probe.run": "Find service",
            "gsv.probe.busy": "Probing…",
            "gsv.probe.found.api": "Found api_v2.py at ",
            "gsv.probe.found.webui": "This is the Gradio WebUI (",
            "gsv.probe.found.webui.tail": "), which has no HTTP API — start api_v2.py in the bundle directory instead",
            "gsv.probe.none": "No api_v2.py on the default ports (9880 / 9881): make sure it is running, or paste the address it printed",
            "gsv.probe.fail": "Probe failed: ",
            "gsv.field.promptText": "Prompt transcript",
            "gsv.field.promptText.tip": "Exactly what the reference clip says; leave it empty only on V2/V4 (similarity drops), V3 errors out",
            "gsv.field.promptText.placeholder": "What the reference clip says",
            "gsv.field.promptLang": "Reference language",
            "gsv.field.promptLang.tip": "Language spoken in the reference clip; api_v2.py does not accept auto here — use zh for Chinese",
            "gsv.field.textLang": "Text language",
            "gsv.field.textLang.tip": "auto detects the language (GPT-SoVITS V4+); older builds need zh / en / ja",
            "gsv.field.mediaType": "Output format",
            "gsv.field.mediaType.tip": "api_v2.py accepts wav / ogg / aac only; mp3 returns HTTP 400",
            "gsv.field.speed": "Speed",
            "gsv.field.speed.tip": "0.25-4.0, mapped to speed_factor; 1.0 is normal",
            "gsv.field.splitMethod": "Split method",
            "gsv.field.splitMethod.tip": "auto picks per packet (one sentence cut0 / several cut1 / very long cut5); the host already chunks, so forcing cut5 is rarely useful",
            "gsv.adv.topK": "Top-K",
            "gsv.adv.topK.tip": "Sample only from the K most likely tokens; smaller is more stable (default 15).",
            "gsv.adv.topP": "Top-P",
            "gsv.adv.topP.tip": "Nucleus sampling cutoff; 1.0 disables it (default 1.0).",
            "gsv.adv.temperature": "Randomness",
            "gsv.adv.temperature.tip": "Higher is more varied, lower is more stable (default 1.0).",
            "gsv.adv.repetitionPenalty": "Repetition penalty",
            "gsv.adv.repetitionPenalty.tip": "Discourages repeated words; too high starts dropping syllables (default 1.35).",
            "gsv.adv.batchSize": "Batch size",
            "gsv.adv.batchSize.tip": "Segments synthesized at once; keep 1 on small GPUs (default 1).",
            "gsv.adv.seed": "Random seed",
            "gsv.adv.seed.tip": "Pin a seed to reproduce the same read; -1 randomizes each time (default 42).",
            "gsv.adv.parallelInfer": "Parallel inference",
            "gsv.adv.parallelInfer.tip": "Speeds up long text; turn it off when VRAM is tight (default on).",
            "gsv.adv.note": "Only changed fields are written into the /tts payload; everything else keeps the engine default. Other custom fields you set earlier are preserved.",

            "host.gsvUnreachable": "Cannot reach the local GPT-SoVITS service ({baseUrl})",
            "host.gsvBadRequest": "GPT-SoVITS rejected the request (HTTP {status}: check the reference path / language / format)",
            "host.gsvHttpFail": "GPT-SoVITS synthesis failed (HTTP {status})",
            "host.gsvNoAudio": "GPT-SoVITS returned no valid audio",
            "host.gsvBadExtra": "Advanced parameters are malformed",
            "host.gsvNoRefAudio": "No reference audio configured",
            "host.gsvNoPromptText": "Prompt transcript is empty",
            "section.index": "Index-TTS2 Config",
            "index.desc": "Connects to your local index-tts2-nvidia API service (default http://127.0.0.1:7880) and reads with a reference-audio voice. Start “启动api服务.bat” in the bundle first (keep it running), then Refresh voices and pick one",
            "index.onboard.title": "New to Index-TTS2? Three steps",
            "index.onboard.desc": "Reading with a local reference voice needs: ① a running local API service; ② reference audio in api/ckyp.",
            "index.onboard.steps": "① Double-click “启动api服务.bat” in the bundle (keep it running, default port 7880);\n② Click “Refresh voices” below and confirm the list shows up;\n③ Pick a reference voice and run diagnostics to confirm the service is online.",
            "index.field.baseUrl": "Service URL",
            "index.field.baseUrl.tip": "Usually keep default: the local Index-TTS2 API address (default port 7880)",
            "index.field.dir": "Voice directory",
            "index.field.dir.tip": "Leave empty to use the service-side voice list (default: <install>\\api\\ckyp). After picking a folder, the plugin scans it directly and reads the reference audio files inside (wav/mp3/flac/m4a/ogg).",
            "index.dir.missing": "Directory not found: {dir} — create it, drop wav/mp3 files in, then click Refresh voices.",
            "index.dir.empty": "Voice directory is empty: {dir} — add wav/mp3 files, then click Refresh voices.",
            "dir.recent": "Recently used paths",
            "dir.notSet": "Not selected (use service list)",
            "dir.notSetModel": "Not selected (use server's current weights)",
            "dir.picker.close": "Close",
            "dir.picker.up": "Up",
            "dir.picker.use": "Use this folder",
            "dir.picker.clear": "Use service list",
            "dir.picker.clearDir": "Clear folder",
            "dir.picker.default": "Use default folder",
            "dir.picker.reveal": "Open in Explorer",
            "dir.picker.revealFail": "Open failed: ",
            "dir.picker.copy": "Copy current path",
            "dir.picker.copied": "Current path copied",
            "dir.picker.copyFail": "Copy failed — type the path manually",
            "dir.picker.pathPh": "Folder path",
            "dir.picker.go": "Go",
            "dir.picker.newPh": "New folder name",
            "dir.picker.create": "New folder",
            "dir.picker.empty": "No subfolders",
            "dir.picker.audioCount": "{n} audio files",
            "dir.picker.missing": "Folder not found: {dir} — type a name above and click New folder.",
            "dir.picker.createFail": "Create failed: ",
            "index.field.voice": "Reference voice",
            "index.field.voice.tip": "Sets who reads: the service-side list or the Voice directory above; Refresh syncs it, or paste a filename / upload new audio",
            "index.refresh": "Refresh voices",
            "index.refreshing": "Refreshing…",
            "index.voices.none": "No reference voices yet: put wav/mp3 files into the service's voice folder, set a local Voice directory above, or upload below",
            "index.voices.fail": "Failed to load voices: ",
            "index.upload": "Upload reference audio",
            "index.uploading": "Uploading…",
            "upload.drop": "Click to browse, or drop an audio file here",
            "upload.drop.bad": "Unsupported file type: {name}",
            "nav.jump": "Jump to section",
            "nav.profiles": "Voice profiles",
            "nav.follow": "Overlay & follow",
            "status.ok": "Online",
            "status.warn": "Reachable, but not ready (no model / voice)",
            "status.fail": "Unreachable — start the service and check the URL",
            "status.unset": "Not configured or not probed",
            "input.clear": "Clear",
            "search.placeholder": "Search settings…",
            "upload.dropHere": "Drop to upload the reference audio",
            "index.upload.ok": "Uploaded: ",
            "index.upload.fail": "Upload failed: ",
            "index.upload.tip": "wav/mp3/flac/m4a/ogg supported; saved into the Voice directory (or the service folder when unset) and ready to use",
            "index.cleanText": "Clean text before reading",
            "index.cleanText.tip": "Strip Markdown/links/HTML before synthesis (recommended for reading)",
            "index.cleanText.raw": "Taken over by the global \"Read raw Markdown symbols\" toggle: engine-side cleaning is force-disabled so symbols are read verbatim",
            "index.emo.method": "Emotion control",
            "index.emo.method.tip": "0=follow reference audio; 1=another emotion reference; 2=emotion vector (advanced); 3=describe emotion in text",
            "index.emo.0": "Follow reference audio",
            "index.emo.1": "Emotion reference audio",
            "index.emo.2": "Emotion vector (advanced)",
            "index.emo.3": "Emotion text",
            "index.emo.weight": "Emotion strength",
            "index.emo.weight.tip": "How strongly the emotion reference affects the read",
            "index.emo.ref": "Emotion reference audio",
            "index.emo.ref.tip": "Used when emotion control is “Emotion reference audio”: read with another clip's emotion",
            "index.emo.text": "Emotion description",
            "index.emo.text.tip": "Used when emotion control is “Emotion text”, e.g. read happily",
            "index.emo.random": "Random emotion",
            "index.emo.random.tip": "Adds a random emotional variation per synthesis (more human, less stable)",
            "index.field.maxSeg": "Max text per segment",
            "index.field.maxSeg.tip": "Long text is split into segments: max text tokens per segment (bigger = more coherent, smaller = more stable)",
            "index.field.temperature": "Randomness",
            "index.field.temperature.tip": "Higher = more varied, lower = more stable (0.8 default)",
            "index.field.topP": "Top-P",
            "index.field.topP.tip": "Sampling cutoff: smaller = more conservative (0.8 default)",
            "index.field.topK": "Top-K",
            "index.field.topK.tip": "Candidate cap per sampling step: 0 = unlimited (30 default)",
            "index.field.doSample": "Enable sampling",
            "index.field.doSample.tip": "Off uses deterministic decoding; Top-P / Top-K / randomness no longer apply (on by default)",
            "index.field.numBeams": "Beam count",
            "index.field.numBeams.tip": "Beam-search width: higher = more stable but slower (3 default)",
            "index.field.lengthPenalty": "Length penalty",
            "index.field.lengthPenalty.tip": "Output-length bias: higher favours shorter segments (0 default)",
            "index.field.repetitionPenalty": "Repetition penalty",
            "index.field.repetitionPenalty.tip": "Suppresses repeated audio: higher = less repetition (10 default)",
            "index.field.maxMelTokens": "Max audio tokens",
            "index.field.maxMelTokens.tip": "Upper bound for one segment's audio length; over-long text is cut (1500 default)",
            "field.voice": "Reading voice",
            "field.voice.tip": "Choose the speaking voice (Edge TTS mode only)",
            "preview.title": "Preview current voice",
            "preview.desc": "Check the current engine, voice and speed with one sentence; failures and chunk progress stay in this card.",
            "preview.text": "Preview text",
            "preview.stop": "Stop preview",
            "preview.play": "Preview",
            "preview.missing": "Missing:",
            "save.savedAt": "Auto-saved · {time}",
            "save.savedWhat": "Auto-saved: {scope} · {time}",
            "save.tip": "Local only: voices, folders and parameters go to browser storage; service endpoints and API keys go to the Host config file — nothing is uploaded or synced",
            "save.scope.rvc": "RVC settings",
            "save.scope.index": "Index-TTS2 settings",
            "save.scope.cosy": "CosyVoice settings",
            "save.scope.gsv": "GPT-SoVITS settings",
            "save.scope.cloud": "Cloud settings",
            "save.scope.provider": "TTS provider",
            "save.scope.voice": "Reading voice",
            "save.scope.read": "Auto-read",
            "save.scope.notify": "Event voice alerts",
            "save.scope.preprocess": "Text preprocessing",
            "save.scope.display": "Display preferences",
            "save.scope.reset": "Reset to defaults",
            "chunk.playing.lead": "Playing section ",
            "chunk.playing.tail": " · later sections synthesizing while playing…",
            "chunk.stalling": " · next section synthesizing…",
            "overlay.reading": "Reading",
            "overlay.paused": "Paused",
            "overlay.toolbar": "Reading controls",
            "overlay.outlineTitle": "Outline",
            "overlay.outlineClose": "Close outline",
            "overlay.chunks": "Outline",
            "overlay.chunksTip": "Outline: click to jump to that heading (playback is not changed)",
            "overlay.chunkNote": "Clicking only jumps to the heading — playback is not skipped or changed",
            "overlay.chunkNow": "playing",
            "overlay.chunkNotFound": "No heading to jump to in this message (playback is unaffected)",
            "overlay.showToggle": "Show reading control player",
            "overlay.showToggle.desc": "Show a compact mini player on the right while reading, with direct pause, speed, outline and stop controls",
            "scrollFollow.label": "Auto scroll while reading",
            "scrollFollow.desc": "Scrolls the conversation so the sentence being read stays visible; pauses when you scroll and only resumes when you click Resume follow",
            "follow.resume": "Resume follow",
            "follow.resumeTip": "Resume auto-scroll and jump back to the sentence being read",
            "footnote": "Powered by Microsoft Edge TTS / local RVC / local Index-TTS2 / local Breeze TTS 2 / local CosyVoice / local GPT-SoVITS / Google Cloud TTS.",
            "report.hint.lead": "Hit a bug? Export the diagnostic log in Diagnostics above and attach the JSON to ",
            "report.hint.tail": " ; if GitHub is inconvenient, send it to the developer another way. For local-service errors also paste the red traceback from the service terminal.",
                        "err.chunkFail": "Later-section synthesis failed: ",
            "err.audioDecode": "Audio decoding failed: ",
            "err.chunkSkip": "A section failed to load, skipped",
            "err.synthFailShort": "Speech synthesis failed",
            "err.synthTimeout": "Speech synthesis timed out (55s): the Edge endpoint is not responding. Check your network and retry.",
            "err.audioLoadRetry": "Audio failed to load, please retry",
            "lang.label": "Language",
            "lang.auto": "Auto (follow browser)",
            "lang.zh": "中文",
            "lang.en": "English",
            "lang.modeAuto": "UI language follows the browser automatically",
            "lang.modeManual": "UI language is set manually",
            "host.rvcUnreachable": "Cannot connect to the local RVC service",
            "host.rvcHttpFail": "RVC endpoint failed",
            "host.rvcConvertNoAudio": "RVC /convert returned an unexpected response",
            "host.indexUnreachable": "Cannot connect to the local Index-TTS2 service",
            "host.indexHttpFail": "Index-TTS2 endpoint failed",
            "host.indexNoAudio": "Index-TTS2 returned invalid audio",
            "host.indexNeedsServer": "Cannot connect to the local Index-TTS2 service",
            "host.indexNoVoice": "No reference voice selected",
            "host.indexVoicesFail": "Index-TTS2 voices endpoint error",
            "host.indexUploadFail": "Reference audio upload failed",
            "host.uploadRequired": "filename and audio content are required",
            "host.uploadEmpty": "audio content is empty",
            "host.noModelConfigured": "No RVC model path configured (Voice settings → RVC Config)",
            "host.registryNotUrl": "Registry address must be an http(s) URL",
            "host.manifestInvalid": "Invalid manifest format",
            "host.manifestNoPacks": "Invalid manifest (missing packs array)",
            "host.downloadFailed": "Download failed",
            "host.downloadStreamUnavailable": "Download stream unavailable",
            "host.sizeMismatch": "File size mismatch",
            "host.sha256Mismatch": "sha256 verification failed",
            "host.packNotFound": "Voice pack not found in registry",
            "host.packNoModel": "Voice pack is missing the model file",
            "host.filesHttpFail": "File-list endpoint error",
            "host.filesNeedsServer": "Failed to read file list: cannot reach the local RVC service ({baseUrl}).\n\nStart the RVC service first:\n{startup}\n\nKeep the terminal/window open, then click Browse again. If it is already running, check the Service URL matches the port.\nRaw error: {error}",
            "host.chunkFail": "Later-section synthesis failed",
            "host.compactNeedsServer": "Failed to compact the index: cannot reach the local RVC service ({baseUrl}).\n\nStart the RVC service first:\n{startup}\n\nKeep the terminal/window open, then retry. If it is already running, check the Service URL matches the port.\nRaw error: {error}",
            "host.compactFail": "Compact index generation failed",
            "host.packsListFail": "Failed to fetch the voice-pack list",
            "host.registryPackRequired": "registry and packId are required",
            "host.packInstallFail": "Voice pack install failed",
            "host.packIdRequired": "packId is required",
            "host.packUninstallFail": "Uninstall failed",
            "host.phase.prepare": "Preparing",
            "host.phase.model": "Model",
            "host.phase.index": "Index",
"tab.voice": "dsh-plugin-tts",
            "disc.nav": "Model scan",
            "disc.title": "Local models & installs",
            "disc.fold.open": "Expand",
            "disc.fold.close": "Collapse",
            "disc.desc": "Scans this machine for existing TTS models and service installs, identifying them by content fingerprints (never by file extension or folder name). Read-only and local — nothing is uploaded.",
            "disc.roots": "Scan roots",
            "disc.addRoot": "Add folder",
            "disc.noRoots": "No scan roots yet. Add one (e.g. D:\\AI, or the drive holding your bundles).",
            "disc.rootRemove": "Remove this root",
            "disc.scanPorts": "Scan ports / processes",
            "disc.scanQuick": "Quick scan",
            "disc.scanDeep": "Deep scan",
            "disc.cancel": "Cancel",
            "disc.portHint": "Probes 4892 / 7880 / 7890 / 9880 / 9881 first, then maps the listener to its install directory via the process command line — fastest and most precise.",
            "disc.scanning": "Scanning: {dirs} folders / {files} weight files",
            "disc.scanDone": "Scan finished: {n} results",
            "disc.scanCancelled": "Scan cancelled",
            "disc.results": "Scan results",
            "disc.section.installs": "Installs & services",
            "disc.section.weights": "Model weight files",
            "disc.groupMore": "Show {n} more",
            "disc.groupLess": "Collapse",
            "disc.scanHint": "Quick: breadth-first, depth 4, layout only. Deep: depth 7, reads zip / pickle / YAML. Both are cancellable; use deep for whole drives.",
            "disc.noResults": "Nothing recognizable found. Try another root or a deep scan.",
            "disc.library": "Candidate library",
            "disc.libraryWhat": "The candidate library is your confirmed list of models/installs (stored locally, survives restarts). Save a scan result here, then use it to fill the matching provider's path or service URL; Verify hashes the whole file and marks it verified.",
            "disc.libraryEmpty": "No saved candidates yet. Save one from the scan results.",
            "disc.evidence": "Evidence",
            "disc.more": "More actions",
            "disc.moreLess": "Hide actions",
            "disc.save": "Save to library",
            "disc.use": "Use",
            "disc.verify": "Verify",
            "disc.remove": "Remove",
            "disc.status.detected": "Detected",
            "disc.status.locked": "Locked",
            "disc.status.verified": "Verified",
            "disc.conf.high": "High confidence",
            "disc.conf.medium": "Medium confidence",
            "disc.conf.low": "Low confidence",
            "disc.provider.rvc": "RVC model",
            "disc.provider.gpt-sovits": "GPT-SoVITS",
            "disc.provider.index-tts2": "Index-TTS2",
            "disc.provider.cosyvoice": "CosyVoice",
            "disc.provider.breeze-tts-2": "Breeze TTS 2",
            "disc.provider.google-cloud-tts": "Google Cloud credential",
            "disc.kind.model": "Model",
            "disc.kind.install": "Install",
            "disc.kind.service": "Service",
            "disc.kind.credential": "Credential",
            "disc.path.file": "Model file",
            "disc.path.index": "Index",
            "disc.path.dir": "Folder",
            "disc.baseUrl": "Service URL",
            "disc.err": "Failed: {msg}",
            "disc.toast.saved": "Saved to the candidate library ({n} total)",
            "disc.toast.viewLibrary": "View library",
            "disc.toast.viewConfig": "View config",
            "disc.toast.rootAdded": "Scan root added",
            "disc.toast.rootRemoved": "Scan root removed",
            "disc.toast.switchedModel": "Switched to {provider} and filled the model: {name}",
            "disc.toast.switchedService": "Switched to {provider} and filled the service URL: {url}",
            "disc.toast.switchedCloud": "Switched to Cloud TTS; fill the API key in the Cloud section below to use it",
            "disc.toast.startHint": "(the service is not running yet; start it to read aloud)",
            "disc.toast.verifyOk": "Verified — marked as verified",
            "disc.toast.removed": "Removed from the candidate library",
            "disc.toast.scanDone": "Scan finished: {n} results",
            "disc.toast.cancelled": "Scan cancelled",
            "disc.toast.autoSaved": "(also added to the candidate library)",
            "disc.useUnsupported": "This candidate only records a path — nothing to apply.",
            "disc.needRoot": "Add at least one scan root first",
            "disc.discriminator": "Looks like an RVC discriminator (D_ prefix) — not recommended for inference",
            "disc.picker.title": "Choose a scan root",
            "disc.picker.up": "Parent",
            "disc.picker.use": "Use this folder",
            "disc.picker.empty": "No subfolders here",
            "disc.picker.pathPh": "Type an absolute path and press Enter (e.g. D:\\AI)",
            "disc.picker.go": "Go",
            "disc.picker.close": "Close",
            "voice.removed": "The selected voice was removed by the endpoint; auto-fell back to default",
            "settings.reset": "Reset to defaults",
            "settings.resetDone": "Settings reset to defaults",
            "settings.resetConfirm": "Confirm reset?",
            "settings.resetWarn": "One more click clears every provider config (URLs, voices, folders, parameters). This cannot be undone.",
            "settings.dataDir": "Data folder",
            "settings.dataDirTip": "voices, uploaded audio, cache and config live here",
            "settings.openDataDir": "Open data folder",
            "settings.dataDirFail": "Could not open: ",
            "settings.cacheLine": "Synth cache: {files} files · {size} (safe to clear)",
            "settings.cacheClear": "Clear synth cache",
            "settings.cacheClearAsk": "This deletes synthesized audio from the cache (it can be regenerated); a read in progress may lose its current segment.",
            "settings.cacheClearDo": "Clear",
            "settings.cacheCleared": "Cleared {files} cached files",
            "settings.cacheClearFail": "Clear failed: ",
            "read.raw": "Read raw Markdown symbols",
            "read.rawTip": "Cleans code/table/link markup before reading by default; when on, symbols are read verbatim (for source code)",
            "prep.title": "Text preprocessing",
            "prep.desc": "Applies custom regex substitutions before reading, in order, after the Markdown cleanup. E.g. strip bracketed interjections, verbal tics or separators. Shared by every provider and notifications; invalid rules are flagged red and skipped",
            "prep.pattern": "Regex pattern",
            "prep.replace": "Replace with (empty = remove)",
            "prep.patternPh": "regex, e.g. \\([^)]*\\)",
            "prep.replacePh": "replacement, supports $1 groups",
            "prep.add": "Add rule",
            "prep.remove": "Remove rule",
            "prep.invalid": "invalid regex",
            "prep.max": "limit reached (20 rules)",
            "prep.empty": "No rules yet — text is read as-is",
            "prep.tplZh": "Template: strip （…） brackets",
            "prep.tplEn": "Template: strip (...) brackets",
            "prep.testTitle": "Transform preview",
            "prep.testIn": "Text with （smile） interjections",
            "prep.testEmpty": "(unchanged)",
            "toast.dismiss": "Dismiss",
            "err.copy": "Copy",
            "err.copied": "Copied",
            "err.expand": "Expand",
            "err.collapse": "Collapse",
            "err.retry": "Retry",
            "err.jump": "Go to setting",
            "err.diagnose": "Open diagnostics",
            "err.next.service": "Next: make sure the service is running (each engine section has startup steps), or switch to another provider and retry.",
            "err.next.path": "Next: check this folder path (it must be absolute and actually exist).",
            "err.next.auth": "Next: check that the credential / API key is present and valid.",
            "err.next.fields": "Next: fill the highlighted required fields and retry; if it still fails, open diagnostics.",
            "err.next.diag": "Next: open diagnostics to check the service URL, port and model/voice paths.",
            "svc.title": "Local service launcher (optional)",
            "svc.unset": "not configured",
            "svc.stopped": "stopped",
            "svc.external": "port {port} already listening (probably started outside)",
            "svc.running": "running",
            "svc.command": "Start command",
            "svc.commandPh": "e.g. python api_v2.py -a 127.0.0.1 -p 9880, or the full path to a .bat",
            "svc.cwd": "Working folder",
            "svc.cwdPh": "Blank = system default; must be an absolute path",
            "svc.port": "Listen port",
            "svc.portPh": "Optional, used for status checks",
            "svc.save": "Save",
            "svc.saved": "Launcher settings saved",
            "svc.saveFail": "Save failed: ",
            "svc.start": "Start",
            "svc.stop": "Stop",
            "svc.restart": "Restart",
            "svc.busy": "Working…",
            "svc.started": "Started (PID {pid})",
            "svc.startFail": "Start failed: ",
            "svc.stopFail": "Stop failed: ",
            "svc.restartFail": "Restart failed: ",
            "svc.stoppedMsg": "Stopped",
            "svc.log": "Recent output",
            "svc.note": "The command is yours and runs on this machine; the plugin ships no scripts, paths or ports.",
            "svc.startService": "Start service",
            "svc.confirmStart": "Will run:\n{cmd}\nConfirm to start it on this machine; stop it from the matching engine section.",
            "svc.suggestFail": "Could not build a start command: ",
            "toast.useEdge": "Read with Edge TTS instead",
            "toast.rvcFallback": "RVC unavailable — temporarily reading with Edge TTS",
            "read.archivedSession": "This session was archived — the read was stopped",
            "rvc.fallbackOn": "Auto-switch to Edge TTS when RVC fails",
            "rvc.fallbackTip": "When on: if the RVC service is down or conversion fails, this message auto-reads with Edge TTS instead. Off by default — RVC is fully local; auto-fallback sends your text to Microsoft's online endpoint",
            "notify.title": "Event voice alerts",
            "notify.desc": "Voice-announce approval events from the session: approval requests interrupt the current read (high priority); results announce only when idle. Announcements always use Edge TTS (independent of the RVC service). Off by default",
            "notify.enabled": "Enable approval voice alerts",
            "notify.approval": "Approval requested (interrupts current read)",
            "notify.approvalResult": "Approval decided (announce when idle)",
            "notify.voice": "Alert voice",
            "notify.approval.lead": "Approval needed, ",
            "notify.decided.lead": "Approval result: ",
            "notify.decided.granted": "granted",
            "notify.decided.rejected": "rejected",
            "notify.decided.settled": "settled",
          },        },
        listeners: new Set(),
        subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
        notify() { for (const fn of this.listeners) { try { fn(); } catch (e) {} } },
        setLang(v) {
          const next = v === "zh" || v === "en" ? v : "auto";
          if (this.lang === next) return;
          this.lang = next;
          try { localStorage.setItem(LANG_KEY, next); } catch (e) { /* non-fatal */ }
          this.notify();
        },
        current() { return resolveLocale(this.lang); },
      };
      // test/debug hook: allows e.g. tests to drive setLang and assert persistence
      try { if (typeof window !== "undefined") window.__dshTtsI18n = I18N; } catch (e) {}
      // test/debug hook for the toast (client-load.mjs renders TtsToastHost and
      // asserts the toast appears with the message, then dismisses)
      try {
        if (typeof window !== "undefined")
          window.__dshTtsToast = {
            show: (text, kind, action) => showToast(text, kind, action),
            showTagged: (text, kind, action, tag) => {
              showToast(text, kind, action);
              if (shared.toast && tag) { shared.toast.tag = tag; notify(); }
            },
            dismiss: () => dismissToast(),
            dismissTagged: tag => dismissTaggedToast(tag),
            current: () => shared.toast,
          };
      } catch (e) {}
      // Test/debug hook for per-session voice profiles (#12). The UI and every
      // network payload keep the session id opaque: list()/active() only reveal
      // bound state and chosen name. session() is a LOCAL dev-only helper for
      // automation; it never leaves the browser and is not used by the UI.
      try {
        if (typeof window !== "undefined")
          window.__dshTtsProfiles = {
            list: () => (shared.voiceProfiles || []).map(p => ({ id: p.id, name: p.name, bound: !!p.sessionId, provider: p.provider })),
            active: sessionId => {
              const p = pickProfile(sessionId);
              return p ? { id: p.id, name: p.name, provider: p.provider } : null;
            },
            set: profiles => {
              shared.voiceProfiles = (Array.isArray(profiles) ? profiles : [])
                .map(normalizeVoiceProfile).filter(Boolean);
              notify();
            },
            save: () => saveSettings("rvc"),
            session: () => shared.currentSessionId,
          };
      } catch (e) {}
      // Debug hook: slot/snapshot shapes + a one-command DOM probe. When a
      // read-aloud button finds no text, run `__dshTtsDebug.dump()` in the
      // web console and paste the output into the bug report — it shows per
      // button how much ancestor text the DOM fallback can see (no full
      // message text leaves the page except the short preview you paste).
      try {
        if (typeof window !== "undefined")
          window.__dshTtsDebug = {
            build: CLIENT_BUILD,
            slotShapes: () => Object.assign({}, loggedSlotKeys),
            domTextFor: el => domTextForEl(el),
            dump: () => {
              const out = { slots: Object.assign({}, loggedSlotKeys), buttons: [] };
              try {
                const els = document.querySelectorAll(".dsh-tts-mini");
                for (let i = 0; i < els.length; i++) {
                  const t = domTextForEl(els[i]) || "";
                  const lv = domLevelsFor(els[i]).map(l => l.depth + ":" + l.len);
                  out.buttons.push({
                    index: i,
                    textLen: t.length,
                    levels: lv,
                    preview: t.slice(0, 80),
                  });
                }
              } catch (e) {
                out.error = String((e && e.message) || e);
              }
              return out;
            },
          };
      } catch (e) {}
      let UI_LANG = I18N.current(); // current resolved locale (zh|en)
      function t(key, params) {
        const loc = I18N.dict[UI_LANG] || I18N.dict.en;
        let s = loc[key] !== undefined ? loc[key]
          : I18N.dict.en[key] !== undefined ? I18N.dict.en[key]
          : key;
        // dev aid: a key missing from BOTH dictionaries is a real gap; warn so
        // untranslated keys are caught during development (ignored in prod).
        if (I18N.dict.zh[key] === undefined && typeof console !== "undefined") {
          try { console.warn("[tts i18n] missing key: " + key); } catch (e) {}
        }
        if (params) {
          for (const k of Object.keys(params)) {
            s = String(s).split("{" + k + "}").join(String(params[k]));
          }
        }
        return s;
      }
      // force a re-render on locale change: components that call useI18n()
      // subscribe and bump their own state.
      function useI18n() {
        const [, setN] = react.useState(0);
        react.useEffect(() => I18N.subscribe(() => {
          UI_LANG = I18N.current();
          setN(n => n + 1);
        }), []);
      }
      // Localize a host-side error/response: prefer the host-provided
      // `i18n: { code, params }` tag (translated via t()), else fall back to
      // the plain `error`/`message` (zh fallback) so nothing ever blanks.
      function hostErrText(obj) {
        const i18n = obj && obj.i18n;
        if (i18n && i18n.code && I18N.dict.zh[i18n.code] !== undefined) {
          const translated = t(i18n.code, i18n.params);
          if (translated !== i18n.code) {
            // If the host omitted some params (e.g. version skew), don't show a
            // literal `{placeholder}` — fall back to the full host message too.
            if (translated.includes('{') && obj && (obj.error || obj.message)) {
              return translated + '\n' + String(obj.error || obj.message);
            }
            // GPT-SoVITS errors keep the actionable part (fetch error,
            // upstream body, startup hint) after the first colon. The label
            // alone ("cannot reach …") tells the user nothing about why.
            if (i18n.code.indexOf('host.gsv') === 0 && obj && obj.error) {
              const raw = String(obj.error);
              const cut = raw.indexOf('：');
              const detail = (cut >= 0 ? raw.slice(cut + 1) : raw).trim();
              if (detail && detail !== translated) return translated + '\n' + detail;
            }
            return translated;
          }
        }
        if (obj && obj.error) return String(obj.error);
        if (obj && obj.message) return String(obj.message);
        return String(obj);
      }
      // ------------------------------------------------------------ /i18n

      // ---------- shared state & audio control ----------
      const shared = {
        autoRead: false,
        voice: "zh-CN-XiaoxuanNeural",
        provider: "edge-tts",
        rvcAutoFallback: false, // RVC read failed -> silently retry with Edge TTS (opt-in; off by default for privacy)
        rawMarkdown: false, // read raw Markdown symbols verbatim (default off = cleaned)
        // User-defined text preprocessing rules (issue #6), applied after the
        // Markdown cleanup inside plainText(). Each entry:
        // { pattern: string, replace: string, enabled: boolean }.
        // Pure client-side transform -> UI pref -> localStorage (no Host file).
        preprocess: [],
        // #12: per-session voice profiles. Each entry is
        // { id, name, sessionId, provider, config: {...} }; sessionId is only
        // used for local matching, never rendered or sent outside the browser.
        voiceProfiles: [],
        currentSessionId: null,
        profileNameDraft: "",
        rvc: {
          baseUrl: "http://127.0.0.1:4892",
          model: "",
          index: "",
          baseVoice: "zh-CN-YunyangNeural",
          baseRate: 0,
          basePitch: 0,
          baseVolume: 0,
          spkId: 0,
          f0File: "",
          f0Method: "rmvpe",
          indexRate: 0.75,
          f0UpKey: 0,
          resampleSr: 40000,
          rmsMixRate: 0.25,
          protect: 0.33,
          filterRadius: 3,
        },
        index: {
          baseUrl: "http://127.0.0.1:7880",
          voicesDir: "",
          recentVoiceDirs: [],
          voice: "",
          cleanText: true,
          emoControlMethod: 0,
          emoRefPath: "",
          emoWeight: 0.65,
          emoText: "",
          emoRandom: false,
          maxTextTokensPerSegment: 120,
          doSample: true,
          topP: 0.8,
          topK: 30,
          temperature: 0.8,
          lengthPenalty: 0.0,
          numBeams: 3,
          repetitionPenalty: 10.0,
          maxMelTokens: 1500,
        },
        cloud: {
          voice: "cmn-CN-Wavenet-A",
        },
        // Cloud Host state (transient, NEVER in localStorage): apiKeySet-tail
        // + projectId come from GET /dsh-tts-api/cloud-config. The API key
        // itself is write-only (password input, cleared after save).
        cloudHost: {
          apiKeySet: false,
          apiKeyTail: "",
          projectId: "",
        },
        cosy: {
          baseUrl: "http://127.0.0.1:7890",
          voicesDir: "",
          recentVoiceDirs: [],
          voice: "",
          speed: 1.0,
          seed: 0,
        },
        breeze: {
          baseUrl: "http://127.0.0.1:7860",
          modelDir: "",
          voicesDir: "",
          recentVoiceDirs: [],
          voice: "",
          refText: "",
          instruction: "",
          cfgScale: 1.0,
          seed: 42,
          cleanText: true,
        },
        // Host-owned library of reference audio + its transcript (shared by
        // Breeze / CosyVoice). Runtime cache only — the Host file is the truth.
        voicePairs: [],
        gsv: {
          baseUrl: "http://127.0.0.1:9880",
          refAudio: "",
          promptText: "",
          promptLang: "zh",
          textLang: "auto",
          mediaType: "wav",
          speed: 1.0,
          splitMethod: "auto",
          extraBody: "",
          // Host-owned library (config/settings.json), never localStorage:
          // voices[] = { id, name, path, promptText, promptLang, lastUsedAt }
          refsDir: "",
          modelDir: "",
          gptWeights: "",
          sovitsWeights: "",
          activeVoiceId: "",
          recentDirs: [],
          voices: [],
        },
        speaking: false,
        diagLog: [], // one-click diagnostic log: recent speak attempts + toasts (no message text, textLen only; cap 30)
        providerStatus: {}, // { edge,rvc,index,cosy,cloud,gsv: "ok"|"warn"|"fail"|"unset" } from the light probe; runtime-only
        currentText: null,
        speakSource: null,
        speakToken: 0,
        // Session the CURRENT read belongs to (null = session-less read: the
        // settings preview, a selection read, or a notification alert). The
        // session guard uses it to decide whether the session the user is
        // listening to was archived (see TtsSessionGuard).
        readSessionId: null,
        paused: false,       // mini-player: playback paused
        rate: 1,             // mini-player: playback speed (1 / 1.25 / 1.5)
        chunkProgress: null, // { index: 1-based chunk now playing, total } during chunked playback
        readingIndex: null,   // 1-based paragraph index currently being read (for overlay)
        readingSentences: null, // array of sentence texts split from currentText (for scroll-center)
        readingSentenceIdx: 0,  // 0-based index of the sentence currently centered
        readingMsgEl: null,   // WeakRef to the message DOM node being read (anchored from the read button)
        readingCenterOnce: false, // first follow tick centres the message (click-initiated reads only)
        followHlEl: null,   // element currently carrying .dsh-tts-sentence-active (v2 block highlight)
        locatedHlEl: null,  // element carrying .dsh-tts-located (paragraph-directory jump)
        showReadingOverlay: false, // show the global reading progress overlay on the right (default off: follow still experimental)
        showScrollFollow: false,   // auto-scroll conversation to keep reading paragraph centred (default off: follow still experimental)
        currentJobId: null,  // active RVC chunked job, cancelled eagerly on stop
        toast: null,         // { text, kind: "error"|"warn", action: {label,onClick} } transient toast, or null
        notify: {
          // Approval voice alerts (Agent-event voice broadcast). off by default.
          enabled: false,
          approval: true,        // approval/asked -> interrupts current read
          approvalResult: false, // approval/decided -> announce only when idle
          voice: "zh-CN-XiaoxuanNeural",
        },
        notifyCursor: 0,        // last /dsh-tts-api/notify sequence consumed
        notifyBaselined: false, // first poll syncs the cursor without announcing (no replay after refresh)
        removedVoices: new Set(), // Edge voices the endpoint rejected (1007) this session
        audioEl: null,
        spareAudioEl: null, // second <audio> used for ping-pong chunk playback (fallback)
        audioCtx: null,     // shared Web Audio context (chunked playback)
        waCleanup: null,    // stop() the active Web Audio chain
        lastSeqBySession: new Map(),
        lastWatchKey: undefined, // last session key rendered by the auto-read watcher (switch detector)
        livelySeen: new Map(),   // key -> true once the session proves alive (persistent liveness latch)
        livelySrc: new Map(),    // key -> which feeder latched (for the speak-reason log)
        userSeqSeen: new Map(),  // key -> max user-node rank observed (liveness feeder)
        userLatchAt: new Map(),  // key -> Date.now() of the user-growth latch (aging gate)
        // Session ids the Host archived (workspace archive set). The session
        // guard feeds this from the `useWorkspaces` root hook; a read whose
        // session lands in it is stopped (the session left the workspace, so
        // reading on would speak for a conversation the user cannot see).
        archivedSessionIds: new Set(),
      };

      // ---------- archived-session guard ----------
      // Archiving a session removes it from the sidebar workspace list while
      // its conversation view may still be mounted. Without this guard the TTS
      // kept speaking for a session the user can no longer see or reach — the
      // "archived a reading session, the audio kept going" bug. Two halves:
      //  (1) remember the archived set (fed by the workspaces root hook),
      //  (2) stop the read when the session being read is in that set.
      // The set is a Set of strings; membership is the only question asked.
      function isArchivedSession(sessionId) {
        if (!sessionId) return false;
        try {
          return shared.archivedSessionIds.has(String(sessionId));
        } catch (e) {
          return false;
        }
      }
      // Adopt the Host's current archive set. The Host's set is AUTHORITATIVE
      // (unarchive removes a member again), so it REPLACES ours rather than
      // only growing. Returns true when the session being read was archived
      // by this update (so the caller can announce it once).
      function syncArchivedSessions(ids) {
        if (!Array.isArray(ids)) return false;
        const next = new Set();
        for (const id of ids) next.add(String(id));
        const readId = shared.readSessionId;
        // Only a NEW archive of the session being read stops the read. After
        // the stop, readSessionId is null, so a later sync never re-stops.
        const readArchived =
          shared.speaking && !!readId && next.has(String(readId)) &&
          !isArchivedSession(readId);
        shared.archivedSessionIds = next;
        if (readArchived) {
          stopSpeaking();
          return true;
        }
        return false;
      }
      // True when a NEW read may start for this session: a session that is
      // already archived must not be read (its text is no longer on screen).
      function canReadSession(sessionId) {
        if (!sessionId) return true; // session-less read (preview/selection/alert)
        return !isArchivedSession(sessionId);
      }

      // ---------- settings persistence (voice / auto-read / provider / rvc) ----------
      // README Known-limits: voice & auto-read used to be in-memory only and reset
      // on refresh. Persist the user's settings to localStorage and restore them on
      // load, so refresh / reopen doesn't lose the choice.
      const SETTINGS_KEY = "dsh-tts-settings";
      // User-defined preprocessing rule guardrails (issue #6): defined BEFORE
      // applySettingsData/loadSettings run, otherwise a stored rule array hits
      // the const TDZ and aborts the rest of settings restoration.
      const PREPROCESS_MAX_RULES = 20;
      const PREPROCESS_MAX_LEN = 500;
      // Last successful settings write (epoch ms). The sticky bar shows it so
      // the "it saves automatically" contract is visible instead of implied.
      let lastSavedAt = 0;
      // Which settings group the last write touched, so the indicator can say
      // what was saved instead of a bare timestamp.
      let lastSavedScope = "";
      const RVC_DEFAULTS = {
        baseUrl: "http://127.0.0.1:4892",
        model: "",
        index: "",
        baseVoice: "zh-CN-YunyangNeural",
        baseRate: 0,
        basePitch: 0,
        baseVolume: 0,
        spkId: 0,
        f0File: "",
        f0Method: "rmvpe",
        indexRate: 0.75,
        f0UpKey: 0,
        resampleSr: 40000,
        rmsMixRate: 0.25,
        protect: 0.33,
        filterRadius: 3,
      };
      const INDEX_DEFAULTS = {
        baseUrl: "http://127.0.0.1:7880",
        voice: "",
        cleanText: true,
        emoControlMethod: 0,
        emoRefPath: "",
        emoWeight: 0.65,
        emoText: "",
        emoRandom: false,
        maxTextTokensPerSegment: 120,
        doSample: true,
        topP: 0.8,
        topK: 30,
        temperature: 0.8,
        lengthPenalty: 0.0,
        numBeams: 3,
        repetitionPenalty: 10.0,
        maxMelTokens: 1500,
      };
      const CLOUD_DEFAULTS = {
        voice: "cmn-CN-Wavenet-A",
      };
      // Fixed Cloud voice ids (ASCII labels, no i18n needed). Custom ids
      // (Neural2/Chirp/others) can be typed free-form in the same input.
      const CLOUD_VOICES = [
        "cmn-CN-Standard-A",
        "cmn-CN-Standard-B",
        "cmn-CN-Standard-C",
        "cmn-CN-Standard-D",
        "cmn-CN-Wavenet-A",
        "cmn-CN-Wavenet-B",
        "cmn-CN-Wavenet-C",
        "cmn-CN-Wavenet-D",
      ];
      const COSY_DEFAULTS = {
        baseUrl: "http://127.0.0.1:7890",
        voice: "",
        promptText: "",
        speed: 1.0,
        seed: 0,
      };
      // Breeze TTS 2: baseUrl + reference-audio dir are Host-owned; the
      // transcript / instruction / sampling stay in localStorage.
      const BREEZE_DEFAULTS = {
        baseUrl: "http://127.0.0.1:7860",
        modelDir: "",
        voice: "",
        refText: "",
        instruction: "",
        cfgScale: 1.0,
        seed: 42,
        cleanText: true,
      };
      // GPT-SoVITS: only baseUrl is service-class (Host file only); reference
      // audio + synthesis params stay in localStorage as UI prefs.
      const GSV_DEFAULTS = {
        baseUrl: "http://127.0.0.1:9880",
        refAudio: "",
        promptText: "",
        promptLang: "zh",
        textLang: "auto",
        mediaType: "wav",
        speed: 1.0,
        splitMethod: "auto",
        extraBody: "",
        refsDir: "",
        activeVoiceId: "",
        recentDirs: [],
        voices: [],
      };
      // api_v2.py only accepts wav / ogg / aac; mp3 returns HTTP 400.
      const GSV_MEDIA_TYPES = ["wav", "ogg", "aac"];
      const GSV_LANGS = ["auto", "zh", "en", "ja", "ko", "yue"];
      const GSV_PROMPT_LANGS = ["zh", "en", "ja", "ko", "yue"];
      const GSV_SPLIT_METHODS = ["auto", "cut0", "cut1", "cut2", "cut3", "cut4", "cut5"];
      // Mirrors GSV_SAMPLING in lib/index.mjs. The UI only writes a field
      // into extraBody once the user actually moves that control, so an
      // untouched panel leaves the engine defaults completely alone.
      const GSV_ADV_DEFAULTS = {
        topK: 15,
        topP: 1.0,
        temperature: 1.0,
        repetitionPenalty: 1.35,
        batchSize: 1,
        seed: 42,
        parallelInfer: true,
      };
      const sharedDefaults = {
        autoRead: false,
        voice: "zh-CN-XiaoxuanNeural",
        provider: "edge-tts",
        rvcAutoFallback: false,
        rawMarkdown: false,
        notify: {
          enabled: false,
          approval: true,
          approvalResult: false,
          voice: "zh-CN-XiaoxuanNeural",
        },
      };
      // Layered storage split: these RVC keys are service-class config owned
      // by the Host file (~/.dsh/tts-rvc/settings.json); everything else in
      // shared.rvc is a UI pref and stays in localStorage.
      // Index-TTS2: only baseUrl is service-class; voice + params stay local.
      // CosyVoice: same — only baseUrl is service-class.
      // Cloud: NO service-class key lives in localStorage — apiKey/projectId
      // are Host-file-only; voice is a local UI pref.
      const HOST_RVC_KEYS = ["baseUrl", "model", "index"];
      const HOST_INDEX_KEYS = ["baseUrl", "voicesDir", "recentVoiceDirs"];
      const HOST_COSY_KEYS = ["baseUrl", "voicesDir", "recentVoiceDirs"];
      const HOST_BREEZE_KEYS = ["baseUrl", "voicesDir", "modelDir", "recentVoiceDirs"];
      // GPT-SoVITS: the service address AND the reference-audio library are
      // Host-owned (config/settings.json) — a voice is a wav plus the transcript
      // that wav says, so it must outlive browser storage and be readable by
      // Host-side chunk jobs.
      const HOST_GSV_KEYS = ["baseUrl", "refsDir", "modelDir", "gptWeights", "sovitsWeights", "activeVoiceId", "recentDirs", "voices"];

      // #12+ per-session voice profiles. A profile binds an engine + a config
      // snapshot to one opaque session id. Engine-agnostic so the same panel
      // works for every TTS backend; `provider` decides which shared config
      // the snapshot is compared against at read time. The session id never
      // enters a network payload or the UI.
      const PROFILE_PROVIDERS = ["edge-tts", "google-cloud-tts", "rvc", "index-tts2", "cosyvoice", "breeze-tts2", "gpt-sovits"];
      function profileDefaults(provider) {
        if (provider === "edge-tts") return { voice: sharedDefaults.voice };
        if (provider === "rvc") return RVC_DEFAULTS;
        if (provider === "index-tts2") return INDEX_DEFAULTS;
        if (provider === "cosyvoice") return COSY_DEFAULTS;
        if (provider === "breeze-tts2") return BREEZE_DEFAULTS;
        if (provider === "gpt-sovits") return GSV_DEFAULTS;
        if (provider === "google-cloud-tts") return CLOUD_DEFAULTS;
        return null;
      }
      function profileSource(provider) {
        if (provider === "edge-tts") return { voice: shared.voice };
        if (provider === "rvc") return shared.rvc;
        if (provider === "index-tts2") return shared.index;
        if (provider === "cosyvoice") return shared.cosy;
        if (provider === "breeze-tts2") return shared.breeze;
        if (provider === "gpt-sovits") return shared.gsv;
        if (provider === "google-cloud-tts") return shared.cloud;
        return null;
      }
      function snapshotProfileConfig(provider) {
        const src = profileSource(provider);
        return src ? Object.assign({}, src) : null;
      }
      // "Apply" writes a profile snapshot back into the GLOBAL settings. Most
      // engines have a shared config object; Edge and Cloud keep the voice as
      // a scalar (`shared.voice` / `shared.cloud.voice`), so copying into the
      // object returned by profileSource() would only touch a throwaway value.
      function applyProfileConfig(provider, config) {
        if (!config || typeof config !== "object") return;
        if (provider === "edge-tts") {
          if (typeof config.voice === "string" && config.voice) shared.voice = config.voice;
          return;
        }
        const src = profileSource(provider);
        if (!src) return;
        const defs = profileDefaults(provider) || {};
        for (const k in defs) if (k in config) src[k] = config[k];
      }
      // Tolerate the v0.12.0 shape ({ rvc: {...} }) and corrupted storage.
      function normalizeVoiceProfile(p) {
        if (!p || typeof p !== "object") return null;
        let provider = PROFILE_PROVIDERS.indexOf(p.provider) >= 0 ? p.provider : null;
        let raw = p.config && typeof p.config === "object" ? p.config : null;
        if (!raw && provider === null && p.rvc && typeof p.rvc === "object") {
          provider = "rvc";
          raw = p.rvc;
        }
        if (!provider || !raw) return null;
        const defs = profileDefaults(provider);
        if (!defs) return null;
        const config = {};
        for (const k in defs) if (k in raw) config[k] = raw[k];
        return {
          id: String(p.id || ("p" + Math.random().toString(36).slice(2, 8))),
          name: String(p.name || "").slice(0, 60),
          sessionId: typeof p.sessionId === "string" ? p.sessionId : null,
          provider,
          config,
        };
      }
      function applySettingsData(data) {
          if (!data || typeof data !== "object") return;
          if (typeof data.autoRead === "boolean") shared.autoRead = data.autoRead;
          if (typeof data.voice === "string") shared.voice = data.voice;
          if (data.provider === "edge-tts" || data.provider === "rvc" || data.provider === "index-tts2" || data.provider === "cosyvoice" || data.provider === "breeze-tts2" || data.provider === "google-cloud-tts" || data.provider === "gpt-sovits")
            shared.provider = data.provider;
          if (typeof data.rvcAutoFallback === "boolean")
            shared.rvcAutoFallback = data.rvcAutoFallback;
          if (typeof data.rawMarkdown === "boolean")
            shared.rawMarkdown = data.rawMarkdown;
          if (typeof data.showReadingOverlay === "boolean")
            shared.showReadingOverlay = data.showReadingOverlay;
          if (typeof data.showScrollFollow === "boolean")
            shared.showScrollFollow = data.showScrollFollow;
          // Preprocessing rules (issue #6): tolerate absence (old builds) and
          // drop malformed entries instead of throwing on corrupted storage.
          if (Array.isArray(data.preprocess)) {
            const rules = [];
            for (const r of data.preprocess) {
              if (!r || typeof r !== "object") continue;
              if (typeof r.pattern !== "string" || typeof r.replace !== "string")
                continue;
              if (rules.length >= PREPROCESS_MAX_RULES) break;
              rules.push({
                pattern: r.pattern,
                replace: r.replace,
                enabled: r.enabled !== false,
              });
            }
            shared.preprocess = rules;
          }
          // Per-session voice profiles (#12): drop malformed entries instead of
          // throwing on corrupted storage. v0.12.0 rvc-only entries are migrated
          // to the engine-agnostic { provider, config } shape by the normalizer.
          if (Array.isArray(data.voiceProfiles)) {
            const profiles = [];
            for (const p of data.voiceProfiles) {
              const np = normalizeVoiceProfile(p);
              if (np) profiles.push(np);
            }
            shared.voiceProfiles = profiles;
          }
          if (data.rvc && typeof data.rvc === "object") {
            for (const k in RVC_DEFAULTS) {
              if (k in data.rvc) shared.rvc[k] = data.rvc[k];
            }
          }
          if (data.index && typeof data.index === "object") {
            for (const k in INDEX_DEFAULTS) {
              if (k in data.index) shared.index[k] = data.index[k];
            }
          }
          // CosyVoice voice + params are local UI prefs (only baseUrl is
          // service-class). Same layered pattern as Index-TTS2.
          if (data.cosy && typeof data.cosy === "object") {
            for (const k in COSY_DEFAULTS) {
              if (k in data.cosy) shared.cosy[k] = data.cosy[k];
            }
          }
          if (data.breeze && typeof data.breeze === "object") {
            for (const k in BREEZE_DEFAULTS) {
              if (k in data.breeze) shared.breeze[k] = data.breeze[k];
            }
          }
          // Cloud voice is a local UI pref (default Wavenet-A). Never accept
          // apiKey/projectId from localStorage even if an old build wrote them.
          if (data.cloud && typeof data.cloud === "object") {
            if (typeof data.cloud.voice === "string" && data.cloud.voice !== "") {
              shared.cloud.voice = data.cloud.voice;
            }
          }
          // GPT-SoVITS: every field but the Host-owned ones is a local UI pref;
          // the service address + voice library are pulled from the Host file.
          if (data.gsv && typeof data.gsv === "object") {
            for (const k in GSV_DEFAULTS) {
              if (HOST_GSV_KEYS.indexOf(k) >= 0) continue;
              if (k in data.gsv) shared.gsv[k] = data.gsv[k];
            }
          }
          if (data.notify && typeof data.notify === "object") {
            for (const k in sharedDefaults.notify) {
              if (k in data.notify) shared.notify[k] = data.notify[k];
            }
          }
      }
      function loadSettings() {
        try {
          const store = globalThis.localStorage;
          if (!store) return;
          const raw = store.getItem(SETTINGS_KEY);
          if (!raw) return;
          applySettingsData(JSON.parse(raw));
        } catch (e) {
          /* bad/corrupt stored settings — keep defaults */
        }
      }
      // Layered storage: service-class RVC config (baseUrl/model/index) lives
      // on the Host file and is NOT persisted to localStorage, so a browser-data
      // clear / incognito / browser switch never loses it. UI prefs + the rest
      // of shared.rvc stay local. Same for Index-TTS2 and CosyVoice (only
      // baseUrl is service-class). Cloud apiKey/projectId NEVER persist to
      // localStorage — they live in the Host file only; the local copy carries
      // the voice UI pref alone.
      function buildSettingsSnapshot() {
        const rvcLocal = Object.assign({}, shared.rvc);
        for (const k of HOST_RVC_KEYS) delete rvcLocal[k];
        const indexLocal = Object.assign({}, shared.index);
        for (const k of HOST_INDEX_KEYS) delete indexLocal[k];
        const cosyLocal = Object.assign({}, shared.cosy);
        for (const k of HOST_COSY_KEYS) delete cosyLocal[k];
        const breezeLocal = Object.assign({}, shared.breeze);
        for (const k of HOST_BREEZE_KEYS) delete breezeLocal[k];
        const gsvLocal = Object.assign({}, shared.gsv);
        for (const k of HOST_GSV_KEYS) delete gsvLocal[k];
        return {
          autoRead: shared.autoRead,
          voice: shared.voice,
          provider: shared.provider,
          rvcAutoFallback: shared.rvcAutoFallback,
          rawMarkdown: shared.rawMarkdown,
          showReadingOverlay: shared.showReadingOverlay,
          showScrollFollow: shared.showScrollFollow,
          preprocess: shared.preprocess,
          voiceProfiles: shared.voiceProfiles,
          rvc: rvcLocal,
          index: indexLocal,
          cosy: cosyLocal,
          breeze: breezeLocal,
          gsv: gsvLocal,
          cloud: Object.assign({}, shared.cloud),
          notify: Object.assign({}, shared.notify),
        };
      }
      // Issue #16: mirror UI prefs to config/settings.json (`ui`) on the Host,
      // so a cleared/broken localStorage no longer resets voice, preprocess
      // rules or per-session voice profiles. Host file is read first; local
      // storage stays the offline fallback. Writes are serialized so rapid
      // slider changes cannot land out of order.
      let settingsRevision = 0;
      let hostUiPushChain = Promise.resolve();
      function writeLocalSettings(data) {
        try {
          const store = globalThis.localStorage;
          if (store) store.setItem(SETTINGS_KEY, JSON.stringify(data));
        } catch (e) { /* non-fatal */ }
      }
      function pushHostUi(data) {
        let body;
        try { body = JSON.stringify({ ui: data }); } catch (e) { return hostUiPushChain; }
        hostUiPushChain = hostUiPushChain
          .then(() => fetch("/dsh-tts-api/ui-prefs-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
          }).catch(() => {}))
          .catch(() => {});
        return hostUiPushChain;
      }
      function pullHostUiPrefs() {
        const rev = settingsRevision;
        try {
          return fetch("/dsh-tts-api/ui-prefs")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                if (settingsRevision !== rev) return;
                if (!d || typeof d !== "object") return;
                if (d.ui && typeof d.ui === "object" && !Array.isArray(d.ui)) {
                  // Host file wins; refresh the localStorage mirror so the
                  // fallback is also up to date on the next offline load.
                  applySettingsData(d.ui);
                  writeLocalSettings(buildSettingsSnapshot());
                  notify();
                  return;
                }
                // No Host snapshot yet (first run after upgrading): migrate the
                // existing localStorage preferences instead of dropping them.
                try {
                  const store = globalThis.localStorage;
                  const raw = store && store.getItem(SETTINGS_KEY);
                  if (raw && JSON.parse(raw)) pushHostUi(buildSettingsSnapshot());
                } catch (e) {}
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {
          return Promise.resolve();
        }
      }
      function saveSettings(scope) {
        if (scope) lastSavedScope = scope;
        const data = buildSettingsSnapshot();
        settingsRevision++;
        try {
          const store = globalThis.localStorage;
          if (store) {
            store.setItem(SETTINGS_KEY, JSON.stringify(data));
            lastSavedAt = Date.now();
          }
        } catch (e) {
          /* non-fatal */
        }
        pushHostUi(data);
      }
      function resetSettings() {
        shared.autoRead = sharedDefaults.autoRead;
        shared.voice = sharedDefaults.voice;
        shared.provider = sharedDefaults.provider;
        shared.rvcAutoFallback = sharedDefaults.rvcAutoFallback;
        shared.rawMarkdown = sharedDefaults.rawMarkdown;
        shared.preprocess = [];
        shared.voiceProfiles = [];
        shared.showReadingOverlay = false;
        shared.showScrollFollow = false;
        for (const k in sharedDefaults.notify) shared.notify[k] = sharedDefaults.notify[k];
        for (const k in RVC_DEFAULTS) shared.rvc[k] = RVC_DEFAULTS[k];
        for (const k in INDEX_DEFAULTS) shared.index[k] = INDEX_DEFAULTS[k];
        for (const k in COSY_DEFAULTS) shared.cosy[k] = COSY_DEFAULTS[k];
        for (const k in BREEZE_DEFAULTS) shared.breeze[k] = BREEZE_DEFAULTS[k];
        for (const k in CLOUD_DEFAULTS) shared.cloud[k] = CLOUD_DEFAULTS[k];
        for (const k in GSV_DEFAULTS) shared.gsv[k] = GSV_DEFAULTS[k];
        shared.cloudHost = { apiKeySet: false, apiKeyTail: "", projectId: "" };
        settingsRevision++;
        try {
          const store = globalThis.localStorage;
          if (store) store.removeItem(SETTINGS_KEY);
          lastSavedAt = Date.now();
          lastSavedScope = "reset";
        } catch (e) {}
        // Mirror the reset to the Host file too: otherwise a stale snapshot
        // would resurrect the old prefs on the next load.
        pushHostUi(buildSettingsSnapshot());
        // best-effort: reset the Host service config too (defaults = clear keys)
        try {
          pushHostRvc({ baseUrl: "", model: "", index: "" });
        } catch (e) {}
        try {
          pushHostIndex({ baseUrl: "" });
        } catch (e) {}
        try {
          pushHostCosy({ baseUrl: "" });
        } catch (e) {}
        try {
          pushHostBreeze({ baseUrl: "" });
        } catch (e) {}
        try {
          pushHostCloud({ apiKey: "", projectId: "" });
        } catch (e) {}
        try {
          pushHostGsv({ baseUrl: "" });
        } catch (e) {}
        try {
          refreshCloudConfig();
        } catch (e) {}
        try {
          refreshGsvConfig();
        } catch (e) {}
        notify();
      }
      // Push service-class keys to the Host file (fire-and-forget, non-fatal).
      function pushHostRvc(patch) {
        try {
          fetch("/dsh-tts-api/rvc-config-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rvc: patch }),
          }).catch(() => {});
        } catch (e) {}
      }
      function pushHostIndex(patch) {
        try {
          fetch("/dsh-tts-api/index-config-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ index: patch }),
          }).catch(() => {});
        } catch (e) {}
      }
      function pushHostCosy(patch) {
        try {
          fetch("/dsh-tts-api/cosy-config-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cosy: patch }),
          }).catch(() => {});
        } catch (e) {}
      }
      function pushHostBreeze(patch) {
        try {
          fetch("/dsh-tts-api/breeze-config-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ breeze: patch }),
          }).catch(() => {});
        } catch (e) {}
      }
      // Cloud: apiKey/projectId are Host-file-only (write goes through
      // pushHostCloud; the key input is write-only and never echoed back).
      // refreshCloudConfig pulls the apiKeySet/tail/projectId display state.
      function pushHostCloud(patch) {
        try {
          fetch("/dsh-tts-api/cloud-config-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cloud: patch }),
          }).catch(() => {});
        } catch (e) {}
      }
      function refreshCloudConfig() {
        try {
          fetch("/dsh-tts-api/cloud-config")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                const srv = (d && d.cloud) || {};
                const next = {
                  apiKeySet: srv.apiKeySet === true,
                  apiKeyTail: typeof srv.apiKeyTail === "string" ? srv.apiKeyTail : "",
                  projectId: typeof srv.projectId === "string" ? srv.projectId : "",
                };
                const prev = shared.cloudHost || {};
                if (prev.apiKeySet !== next.apiKeySet || prev.apiKeyTail !== next.apiKeyTail || prev.projectId !== next.projectId) {
                  shared.cloudHost = next;
                  notify();
                }
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      // GPT-SoVITS: baseUrl is the only service-class key (Host file only).
      // There is no API key — a local api_v2.py needs no authentication.
      function pushHostGsv(patch) {
        try {
          fetch("/dsh-tts-api/gsv-config-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gsv: patch }),
          }).catch(() => {});
        } catch (e) {}
      }
      function refreshGsvConfig() {
        try {
          fetch("/dsh-tts-api/gsv-config")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                const srv = (d && d.gsv) || {};
                let changed = false;
                if (typeof srv.baseUrl === "string" && srv.baseUrl !== "" &&
                    shared.gsv.baseUrl !== srv.baseUrl) {
                  shared.gsv.baseUrl = srv.baseUrl;
                  changed = true;
                }
                // Voice library + directory records are Host-owned: the file is
                // the source of truth (localStorage never saw them).
                if (Array.isArray(srv.voices)) {
                  shared.gsv.voices = srv.voices;
                  changed = true;
                }
                if (Array.isArray(srv.recentDirs)) shared.gsv.recentDirs = srv.recentDirs;
                if (typeof srv.refsDir === "string") shared.gsv.refsDir = srv.refsDir;
                if (typeof srv.modelDir === "string" && shared.gsv.modelDir !== srv.modelDir) {
                  shared.gsv.modelDir = srv.modelDir;
                  changed = true;
                }
                if (typeof srv.gptWeights === "string" && shared.gsv.gptWeights !== srv.gptWeights) {
                  shared.gsv.gptWeights = srv.gptWeights;
                  changed = true;
                }
                if (typeof srv.sovitsWeights === "string" && shared.gsv.sovitsWeights !== srv.sovitsWeights) {
                  shared.gsv.sovitsWeights = srv.sovitsWeights;
                  changed = true;
                }
                if (typeof srv.activeVoiceId === "string" && srv.activeVoiceId !== "") {
                  const hit = (shared.gsv.voices || []).find(v => v && v.id === srv.activeVoiceId);
                  if (hit) {
                    shared.gsv.activeVoiceId = hit.id;
                    // The active voice wins over stale local strings.
                    if (hit.path !== shared.gsv.refAudio) shared.gsv.refAudio = hit.path;
                    if (hit.promptText !== shared.gsv.promptText) shared.gsv.promptText = hit.promptText;
                    if (hit.promptLang !== shared.gsv.promptLang) shared.gsv.promptLang = hit.promptLang;
                    changed = true;
                  }
                }
                if (changed) notify();
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      // Pull the Host service config once at startup: the file wins over any
      // legacy localStorage values; when the file is empty but legacy values
      // exist, migrate them up to the Host once.
      function pullHostRvc() {
        try {
          fetch("/dsh-tts-api/rvc-config")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                const srv = (d && d.rvc) || {};
                const legacy = {};
                try {
                  const raw = globalThis.localStorage
                    ? globalThis.localStorage.getItem(SETTINGS_KEY)
                    : null;
                  const data = raw ? JSON.parse(raw) : null;
                  if (data && data.rvc && typeof data.rvc === "object") {
                    for (const k of HOST_RVC_KEYS) {
                      if (typeof data.rvc[k] === "string" && data.rvc[k] !== "") {
                        legacy[k] = data.rvc[k];
                      }
                    }
                  }
                } catch (e) {}
                let changed = false;
                for (const k of HOST_RVC_KEYS) {
                  if (typeof srv[k] === "string" && srv[k] !== "") {
                    if (shared.rvc[k] !== srv[k]) {
                      shared.rvc[k] = srv[k];
                      changed = true;
                    }
                  }
                }
                if (changed) notify();
                // migrate: file empty + legacy present -> push legacy up once
                const needPush = {};
                let hasPush = false;
                for (const k of HOST_RVC_KEYS) {
                  const fileEmpty = !(typeof srv[k] === "string" && srv[k] !== "");
                  if (fileEmpty && legacy[k] !== undefined) {
                    needPush[k] = legacy[k];
                    hasPush = true;
                  }
                }
                if (hasPush) pushHostRvc(needPush);
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      // Pull the Host Index-TTS2 service address once at startup (same layered
      // pattern as RVC: file wins; legacy local value migrates up once).
      function pullHostIndex() {
        try {
          fetch("/dsh-tts-api/index-config")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                const srv = (d && d.index) || {};
                let legacy;
                try {
                  const raw = globalThis.localStorage
                    ? globalThis.localStorage.getItem(SETTINGS_KEY)
                    : null;
                  const data = raw ? JSON.parse(raw) : null;
                  if (data && data.index && typeof data.index.baseUrl === "string" && data.index.baseUrl !== "") {
                    legacy = data.index.baseUrl;
                  }
                } catch (e) {}
                if (typeof srv.baseUrl === "string" && srv.baseUrl !== "") {
                  if (shared.index.baseUrl !== srv.baseUrl) {
                    shared.index.baseUrl = srv.baseUrl;
                    notify();
                  }
                } else if (legacy !== undefined) {
                  pushHostIndex({ baseUrl: legacy });
                }
                if (typeof srv.voicesDir === "string" && srv.voicesDir !== "") {
                  if (shared.index.voicesDir !== srv.voicesDir) {
                    shared.index.voicesDir = srv.voicesDir;
                    notify();
                  }
                } else if (shared.index.voicesDir) {
                  // migrate a legacy local value up once
                  pushHostIndex({ voicesDir: shared.index.voicesDir });
                }
                if (Array.isArray(srv.recentVoiceDirs)) {
                  shared.index.recentVoiceDirs = srv.recentVoiceDirs;
                }
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      // Pull the Host CosyVoice service address once at startup (same layered
      // pattern as Index-TTS2: file wins; legacy local value migrates up once).
      function pullHostCosy() {
        try {
          fetch("/dsh-tts-api/cosy-config")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                const srv = (d && d.cosy) || {};
                let legacy;
                try {
                  const raw = globalThis.localStorage
                    ? globalThis.localStorage.getItem(SETTINGS_KEY)
                    : null;
                  const data = raw ? JSON.parse(raw) : null;
                  if (data && data.cosy && typeof data.cosy.baseUrl === "string" && data.cosy.baseUrl !== "") {
                    legacy = data.cosy.baseUrl;
                  }
                } catch (e) {}
                if (typeof srv.baseUrl === "string" && srv.baseUrl !== "") {
                  if (shared.cosy.baseUrl !== srv.baseUrl) {
                    shared.cosy.baseUrl = srv.baseUrl;
                    notify();
                  }
                } else if (legacy !== undefined) {
                  pushHostCosy({ baseUrl: legacy });
                }
                if (typeof srv.voicesDir === "string" && srv.voicesDir !== "") {
                  if (shared.cosy.voicesDir !== srv.voicesDir) {
                    shared.cosy.voicesDir = srv.voicesDir;
                    notify();
                  }
                } else if (shared.cosy.voicesDir) {
                  pushHostCosy({ voicesDir: shared.cosy.voicesDir });
                }
                if (Array.isArray(srv.recentVoiceDirs)) {
                  shared.cosy.recentVoiceDirs = srv.recentVoiceDirs;
                }
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      // Pull the Host service address once at startup (file wins; a legacy
      // local baseUrl is migrated up once).
      function pullHostGsv() {
        try {
          fetch("/dsh-tts-api/gsv-config")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                const srv = (d && d.gsv) || {};
                let changed = false;
                if (Array.isArray(srv.voices)) {
                  shared.gsv.voices = srv.voices;
                  changed = true;
                }
                if (Array.isArray(srv.recentDirs)) {
                  shared.gsv.recentDirs = srv.recentDirs;
                  changed = true;
                }
                if (typeof srv.refsDir === "string") {
                  shared.gsv.refsDir = srv.refsDir;
                  changed = true;
                }
                if (typeof srv.activeVoiceId === "string" && srv.activeVoiceId !== "") {
                  const hit = (shared.gsv.voices || []).find(v => v && v.id === srv.activeVoiceId);
                  if (hit) {
                    shared.gsv.activeVoiceId = hit.id;
                    shared.gsv.refAudio = hit.path;
                    shared.gsv.promptText = hit.promptText;
                    shared.gsv.promptLang = hit.promptLang || shared.gsv.promptLang;
                    changed = true;
                  }
                }
                if (changed) notify();
                if (d && typeof d.refsDirDefault === "string") {
                  if (shared.gsv.defaultDir !== d.refsDirDefault) {
                    shared.gsv.defaultDir = d.refsDirDefault;
                    notify();
                  }
                }
                let legacy;
                try {
                  const raw = globalThis.localStorage
                    ? globalThis.localStorage.getItem(SETTINGS_KEY)
                    : null;
                  const data = raw ? JSON.parse(raw) : null;
                  if (data && data.gsv && typeof data.gsv.baseUrl === "string" && data.gsv.baseUrl !== "") {
                    legacy = data.gsv.baseUrl;
                  }
                } catch (e) {}
                if (typeof srv.baseUrl === "string" && srv.baseUrl !== "") {
                  if (shared.gsv.baseUrl !== srv.baseUrl) {
                    shared.gsv.baseUrl = srv.baseUrl;
                    notify();
                  }
                } else if (legacy !== undefined) {
                  pushHostGsv({ baseUrl: legacy });
                }
                if (typeof srv.modelDir === "string" && shared.gsv.modelDir !== srv.modelDir) {
                  shared.gsv.modelDir = srv.modelDir;
                  notify();
                }
                if (typeof srv.gptWeights === "string" && shared.gsv.gptWeights !== srv.gptWeights) {
                  shared.gsv.gptWeights = srv.gptWeights;
                  notify();
                }
                if (typeof srv.sovitsWeights === "string" && shared.gsv.sovitsWeights !== srv.sovitsWeights) {
                  shared.gsv.sovitsWeights = srv.sovitsWeights;
                  notify();
                }
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      function pullHostBreeze() {
        try {
          fetch("/dsh-tts-api/breeze-config")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                const srv = (d && d.breeze) || {};
                if (typeof srv.baseUrl === "string" && srv.baseUrl !== "") {
                  if (shared.breeze.baseUrl !== srv.baseUrl) {
                    shared.breeze.baseUrl = srv.baseUrl;
                    notify();
                  }
                } else if (shared.breeze.baseUrl) {
                  pushHostBreeze({ baseUrl: shared.breeze.baseUrl });
                }
                if (typeof srv.voicesDir === "string" && srv.voicesDir !== "") {
                  if (shared.breeze.voicesDir !== srv.voicesDir) {
                    shared.breeze.voicesDir = srv.voicesDir;
                    notify();
                  }
                } else if (shared.breeze.voicesDir) {
                  pushHostBreeze({ voicesDir: shared.breeze.voicesDir });
                }
                if (typeof srv.modelDir === "string" && srv.modelDir !== "") {
                  if (shared.breeze.modelDir !== srv.modelDir) {
                    shared.breeze.modelDir = srv.modelDir;
                    notify();
                  }
                } else if (shared.breeze.modelDir) {
                  pushHostBreeze({ modelDir: shared.breeze.modelDir });
                }
                if (Array.isArray(srv.recentVoiceDirs)) {
                  shared.breeze.recentVoiceDirs = srv.recentVoiceDirs;
                }
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      function pullVoicePairs() {
        try {
          fetch("/dsh-tts-api/voice-pairs")
            .then(r => r.json().catch(() => null))
            .then(d => {
              try {
                if (!d || !Array.isArray(d.pairs)) return;
                shared.voicePairs = d.pairs;
                notify();
              } catch (e) {}
            })
            .catch(() => {});
        } catch (e) {}
      }
      loadSettings();
      pullHostUiPrefs();
      pullHostRvc();
      pullHostIndex();
      pullHostCosy();
      pullHostBreeze();
      pullVoicePairs();
      pullHostGsv();
      refreshCloudConfig();
      try {
        if (typeof window !== "undefined")
          window.__dshTtsSettings = {
            get: () => ({
              autoRead: shared.autoRead,
              voice: shared.voice,
              provider: shared.provider,
              rvcAutoFallback: shared.rvcAutoFallback,
              rawMarkdown: shared.rawMarkdown,
              showReadingOverlay: shared.showReadingOverlay,
              showScrollFollow: shared.showScrollFollow,
              voiceProfiles: (shared.voiceProfiles || []).slice(),
              rvc: Object.assign({}, shared.rvc),
              index: Object.assign({}, shared.index),
              cosy: Object.assign({}, shared.cosy),
              breeze: Object.assign({}, shared.breeze),
              voicePairs: (shared.voicePairs || []).slice(),
              gsv: Object.assign({}, shared.gsv),
              cloud: Object.assign({}, shared.cloud),
              notify: Object.assign({}, shared.notify),
              preprocess: shared.preprocess,
            }),
            save: saveSettings,
            reset: resetSettings,
            pullHost: () => pullHostUiPrefs(),
            flushHost: () => hostUiPushChain,
            snapshot: () => buildSettingsSnapshot(),
          };
      } catch (e) {}
      // Test hook for the preprocessing rule engine (issue #6): regression
      // tests drive rules and observe transformed text without a real read.
      try {
        if (typeof window !== "undefined")
          window.__dshTtsPreprocess = {
            rules: () => shared.preprocess,
            set: rules => { shared.preprocess = rules; },
            apply: text => applyPreprocess(text),
            plain: text => plainText(text),
            valid: rule => !!compilePreprocessRule(rule),
          };
      } catch (e) {}
      // Test hook for the archived-session guard: lets the regression test
      // drive the Host's archive set and observe whether the read stops.
      try {
        if (typeof window !== "undefined")
          window.__dshTtsArchive = {
            sync: ids => syncArchivedSessions(ids),
            isArchived: id => isArchivedSession(id),
            canRead: id => canReadSession(id),
            archived: () => [...shared.archivedSessionIds],
            readSessionId: () => shared.readSessionId,
            speaking: () => shared.speaking,
          };
      } catch (e) {}
      const listeners = new Set();
      // Optional topic lets heavy subscribers skip fast progress-only updates:
      // chunk-index / stalling ticks notify("chunk"), while the settings panel
      // ignores them and a tiny PreviewStatus child subscribes on its own.
      function notify(topic) {
        for (const fn of listeners) {
          if (topic && fn.__ttsIgnore && fn.__ttsIgnore.indexOf(topic) >= 0) continue;
          try {
            fn();
          } catch (e) {}
        }
      }
      function useSharedForce(opts) {
        const [, setN] = react.useState(0);
        const ignoreRef = react.useRef(opts && Array.isArray(opts.ignore) ? opts.ignore : null);
        react.useEffect(() => {
          const fn = () => setN(n => n + 1);
          fn.__ttsIgnore = ignoreRef.current;
          listeners.add(fn);
          return () => listeners.delete(fn);
        }, []);
      }

      // ---------- toast (transient, themed error/warn notification) ----------
      // Errors that happen *outside* the settings preview (message read-aloud,
      // auto-read, chunk playback) had nowhere to land — they only reset the
      // icon and logged to console. A small fixed toast in shell.overlay makes
      // them visible: auto-dismisses, has a close button, and can carry one
      // action button (e.g. "read with Edge instead" after an RVC failure).
      let toastTimer = null;
      // One-click diagnostic log: every user-visible failure funnels through
      // showToast (F-toast design), so hook it here to capture the failure
      // history in one place. Only trimmed text is kept, never audio/keys.
      function logDiag(entry) {
        try {
          shared.diagLog.push(Object.assign({ at: Date.now() }, entry));
          while (shared.diagLog.length > 30) shared.diagLog.shift();
        } catch (e) { /* logging must never break playback */ }
      }
      function showToast(text, kind, action) {
        logDiag({ kind: "toast:" + (kind || "error"), text: String(text).slice(0, 200) });
        shared.toast = { text: String(text), kind: kind || "error", action: action || null };
        notify();
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          shared.toast = null;
          notify();
        }, 6000);
      }
      function dismissToast() {
        if (toastTimer) {
          clearTimeout(toastTimer);
          toastTimer = null;
        }
        shared.toast = null;
        notify();
      }
      // #13: a synthesis failure toast must not outlive the next successful
      // read. Tag only toasts produced by this speak's error callback, then
      // clear that tag when a later attempt actually succeeds.
      function dismissTaggedToast(tag) {
        if (shared.toast && shared.toast.tag === tag) dismissToast();
      }
      function markToastTag(before, tag) {
        if (shared.toast && shared.toast !== before && shared.toast.kind === "error" && !shared.toast.tag) {
          shared.toast.tag = tag;
          notify();
        }
      }
      // Clipboard helper shared by the toast and the settings error boxes.
      // Returns false when the browser refuses (no clipboard API / no focus).
      function copyToClipboard(text) {
        const s = String(text || "");
        try {
          if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(s);
            return true;
          }
        } catch (e) { /* fall through to the textarea trick */ }
        try {
          if (typeof document === "undefined") return false;
          const ta = document.createElement("textarea");
          ta.value = s;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand("copy");
          document.body.removeChild(ta);
          return !!ok;
        } catch (e) {
          return false;
        }
      }
      // Edge voice used when an RVC read falls back to plain Edge TTS: reuse the
      // RVC base voice (the timbre the user picked for conversion) when it comes
      // from Edge, otherwise the configured reading voice.
      function fallbackEdgeVoice() {
        return shared.rvc.baseVoice || shared.voice;
      }
      // #12: pick the voice profile bound to this session. Never match on a
      // display name (two sessions can share one) and never leak the id into
      // logs or payloads — it is only a local lookup key.
      function pickProfile(sessionId) {
        const sid = sessionId || shared.currentSessionId;
        if (!sid) return null;
        const profiles = Array.isArray(shared.voiceProfiles) ? shared.voiceProfiles : [];
        for (const p of profiles) {
          if (p && p.sessionId && p.sessionId === sid) return p;
        }
        return null;
      }
      // Read-time merge: profile config wins over the matching engine's global
      // config, field by field. Unknown / corrupted keys were already dropped
      // by normalizeVoiceProfile, so a partial snapshot inherits the rest.
      function engineConfigFor(provider) {
        const src = profileSource(provider);
        return src ? Object.assign({}, src) : {};
      }
      function effectiveEngineConfig(provider, sessionId) {
        const base = engineConfigFor(provider);
        const p = pickProfile(sessionId);
        if (!p || p.provider !== provider || !p.config) return base;
        return Object.assign(base, p.config);
      }

      // --- Scroll-follow v2 state: apply-scope singleton so BOTH speakText
      // (new-read re-latch) and TtsReadingOverlay (tick / takeover / resume)
      // share the SAME object. Must NOT live inside the component (each render
      // would recreate it: speakText would throw ReferenceError AND latch-off
      // would be lost on next render).
      const ttsFollow = { latched: true, touchActive: false, selfUntil: 0, lastUserAt: 0 };

      // ---------- approval voice alerts (Agent-event broadcast) ----------
      // The Host ingests approval session events (approval/asked, approval/
      // decided) from the session/event firehose and serves them through
      // /dsh-tts-api/notify?s=N. The poller picks them up and reads a short
      // alert aloud: requests INTERRUPT the current read (high priority, the
      // agent is waiting on the decision); results announce only when idle.
      // Alerts always use Edge TTS with the configured alert voice and never
      // surface error toasts (they must not spam while the agent loops).
      function announceNotify(item) {
        if (!shared.notify.enabled) return;
        let text = "";
        if (item.kind === "approval") {
          if (!shared.notify.approval) return;
          text = t("notify.approval.lead");
          if (item.toolName) text += item.toolName;
          if (item.reason) text += "，" + item.reason;
        } else if (item.kind === "approval-decided") {
          if (!shared.notify.approvalResult) return;
          text =
            t("notify.decided.lead") +
            (item.outcome === "granted"
              ? t("notify.decided.granted")
              : item.outcome === "rejected"
                ? t("notify.decided.rejected")
                : t("notify.decided.settled"));
        }
        if (!text) return;
        if (item.kind !== "approval" && shared.speaking) return; // idle-only
        speakText(text, "notify", () => {}, {
          provider: "edge-tts",
          voice: shared.notify.voice || "zh-CN-XiaoxuanNeural",
        });
      }

      // ---------- user-defined preprocessing rules (issue #6) ----------
      // Guardrails: a frozen list keeps the panel scannable and bounds the
      // per-read regex work; per-rule try/catch means a broken pattern can
      // never take down a read (it's skipped instead).
      // Compile a rule once per application pass. Flags are fixed ("g" =
      // replace every occurrence; deliberately no "u" so legacy patterns
      // with lone surrogates still run). Returns null for invalid patterns.
      function compilePreprocessRule(rule) {
        if (!rule || typeof rule.pattern !== "string" || rule.pattern === "")
          return null;
        if (rule.pattern.length > PREPROCESS_MAX_LEN) return null;
        let re = null;
        try {
          re = new RegExp(rule.pattern, "g");
        } catch (e) {
          return null;
        }
        return re;
      }
      function applyPreprocess(text) {
        const rules = shared.preprocess;
        if (!Array.isArray(rules) || !rules.length) return text;
        let out = String(text);
        for (let i = 0; i < rules.length; i++) {
          const rule = rules[i];
          if (!rule || rule.enabled === false) continue;
          const re = compilePreprocessRule(rule);
          if (!re) continue;
          const rep =
            typeof rule.replace === "string" && rule.replace.length <= PREPROCESS_MAX_LEN
              ? rule.replace
              : "";
          try {
            out = out.replace(re, rep);
          } catch (e) {
            /* skip a rule that throws at runtime (e.g. bad $ group refs) */
          }
        }
        return out;
      }

      function plainText(text) {
        // opt-in: read raw Markdown symbols verbatim (for source-code reads).
        if (shared.rawMarkdown) {
          return applyPreprocess(
            String(text || "")
              .replace(/[ \t]+/g, " ")
              .replace(/\s*\n\s*/g, " ")
              .trim()
          );
        }
        return applyPreprocess(String(text || "")
          .replace(/```[\s\S]*?```/g, " ")
          .replace(/`([^`]*)`/g, "$1")
          .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
          .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
          .replace(/<[^>]+>/g, " ")
          .replace(/^#{1,6}\s+/gm, "")
          .replace(/^>\s?/gm, "")
          .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/gm, "")
          .replace(/^\s*[-*+]\s+/gm, "")
          .replace(/^\s*\d+\.\s+/gm, "")
          .replace(/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/gm, " ")
          .replace(/\|/g, " ")
          .replace(/\*\*([^*]+)\*\*/g, "$1")
          .replace(/\*([^*]+)\*/g, "$1")
          .replace(/__([^_]+)__/g, "$1")
          .replace(/~~([^~]+)~~/g, "$1")
          .replace(/[ \t]+/g, " ")
          .replace(/\s*\n\s*/g, " ")
          .trim()
        );
      }

      // ---------- paragraph splitting (for scroll-center tracking) ----------
      // Split text into paragraph-level segments matching how the TTS server
      // chunks text.  The server typically splits on paragraph boundaries
      // (double newlines, single newlines, or natural breaks).  We split by
      // the same boundaries so each array element maps 1:1 to a server chunk.
      function splitParagraphs(text) {
        if (!text) return [];
        const raw = String(text);
        // Split on paragraph breaks: double newline, or single newline that
        // follows sentence-ending punctuation (common in markdown).
        const parts = raw.split(/\n\s*\n|\n(?=[^\n]{4,})/);
        const out = [];
        for (let i = 0; i < parts.length; i++) {
          const s = parts[i].trim();
          if (s) out.push(s);
        }
        return out.length ? out : [text];
      }

      // ---------- robust message-text resolution ----------
      // The host's message shape has drifted across DSH versions (kind/type,
      // text/content/markdown, blocks/parts/content, messageId/id, nodes vs
      // messages). The read-aloud button used to accept exactly one shape
      // ({kind:"text",text} + kind==="assistant" + messageId), so any skew
      // left it with empty text -> permanently grey/disabled while the
      // settings preview (which bypasses session data) kept working.
      // These helpers accept every known shape plus a DOM fallback, so a
      // contract skew degrades to "still reads" instead of "dead button".
      function getBlockText(b) {
        if (b == null) return "";
        if (typeof b === "string") return b;
        if (typeof b.text === "string" && b.text) return b.text;
        const keys = ["content", "markdown", "body", "value", "data"];
        for (const k of keys) {
          if (typeof b[k] === "string" && b[k]) return b[k];
        }
        return "";
      }
      function isTextBlock(b) {
        if (b == null || typeof b === "string") return true;
        const k = b.kind !== undefined ? b.kind : b.type;
        if (k === undefined) return true;
        const s = String(k).toLowerCase();
        return s === "text" || s === "markdown" || s === "paragraph" ||
          s === "code" || s === "textblock";
      }
      function extractText(input) {
        if (input == null) return "";
        if (typeof input === "string") return input;
        if (Array.isArray(input)) {
          let text = "";
          for (const b of input) {
            if (!isTextBlock(b)) continue;
            const t = getBlockText(b);
            if (t) text += (text ? "\n" : "") + t;
          }
          return text;
        }
        if (typeof input === "object") {
          const lists = ["blocks", "parts", "content", "items", "children"];
          for (const k of lists) {
            const v = input[k];
            if (Array.isArray(v)) {
              const t = extractText(v);
              if (t) return t;
            } else if (typeof v === "string" && v.trim()) {
              return v;
            }
          }
          const wraps = ["message", "data", "node", "entry"];
          for (const k of wraps) {
            const v = input[k];
            if (v && typeof v === "object") {
              const t = extractText(v);
              if (t) return t;
            }
          }
          return getBlockText(input);
        }
        return "";
      }
      // Candidate keys holding a node/message list inside a snapshot.
      // Real-host contract (from console probes): the canonical message list
      // is useTrajectory.eventNodes ([{kind,seq,messageId,time,turn,step,
      // blocks,usage}]), mirrored as useChat.legacy.nodes; useChat.nodes is
      // an internal store whose byKey sub-map holds the same nodes.
      const NODE_LIST_KEYS = ["nodes", "messages", "items", "events", "entries", "turns", "eventNodes"];
      const SNAP_WRAP_KEYS = ["session", "data", "conversation", "trajectory", "chat"];
      // Object-map stores ({id: node}, the host's useChat.nodes shape):
      // return the values when they are all plain objects, else null.
      function mapValues(obj) {
        if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
        const ks = Object.keys(obj);
        if (!ks.length || ks.length > 20000) return null;
        const vals = [];
        for (const k of ks) {
          const v = obj[k];
          if (!v || typeof v !== "object" || Array.isArray(v)) return null;
          vals.push(v);
        }
        return vals.length ? vals : null;
      }
      // One value -> node list: plain array, store-shape { byKey: {...} },
      // or object-map store (values ARE the nodes; id/text guards downstream
      // keep location-like maps harmless).
      function nodesFromValue(v) {
        if (Array.isArray(v)) return v;
        if (v && typeof v === "object") {
          if (v.byKey && typeof v.byKey === "object") {
            const mv = mapValues(v.byKey);
            if (mv) return mv;
          }
          const mv = mapValues(v);
          if (mv) return mv;
        }
        return null;
      }
      function pickNodes(snap) {
        if (!snap) return null;
        if (Array.isArray(snap)) return snap;
        if (typeof snap !== "object") return null;
        for (const k of NODE_LIST_KEYS) {
          const r = nodesFromValue(snap[k]);
          if (r) return r;
        }
        for (const k of SNAP_WRAP_KEYS) {
          const v = snap[k];
          if (!v) continue;
          if (Array.isArray(v)) return v;
          if (typeof v === "object") {
            for (const k2 of NODE_LIST_KEYS) {
              const r = nodesFromValue(v[k2]);
              if (r) return r;
            }
          }
        }
        return null;
      }
      // Snapshot hooks exposed on slot props, in fixed call order. Real-host
      // logs show useSession carries only queue state (no nodes); the message
      // history lives behind one of the conversation hooks, so every present
      // hook is snapshotted and searched (order is stable per host).
      const SNAP_HOOKS = ["useSession", "useConversation", "useChat",
        "useTrajectory", "useProjection", "useResource"];
      // Hooks eligible as the auto-read "newest message" source (content
      // hooks only; session-list/UI-state hooks would elect the wrong newest).
      // Canonical first: useTrajectory.eventNodes, then the useChat mirrors.
      const AUTO_HOOKS = ["useTrajectory", "useChat", "useConversation",
        "useProjection", "useSession"];
      function collectSnaps(props) {
        const out = [];
        for (const name of SNAP_HOOKS) {
          const h = props && props[name];
          if (typeof h !== "function") continue;
          let s = null;
          try {
            s = h(sv => sv);
          } catch (e) { s = null; }
          out.push({ name: name, snap: s });
        }
        return out;
      }
      function findNodeInSnaps(snaps, wid) {
        if (!wid) return null;
        const match = n => n && String(nodeIdOf(n)) === String(wid);
        for (const entry of snaps) {
          const nodes = pickNodes(entry.snap);
          if (!nodes) continue;
          for (const n of nodes) {
            if (match(n)) return n;
            // one nested level (view objects carrying messages/nodes arrays)
            if (n && typeof n === "object") {
              for (const k of NODE_LIST_KEYS) {
                const inner = n[k];
                if (Array.isArray(inner)) {
                  for (const m of inner) {
                    if (match(m)) return m;
                  }
                }
              }
            }
          }
        }
        return null;
      }
      // A node trusted enough to elect a watch source: explicit assistant
      // role with text, or an id-bearing object with text. Untyped id-less
      // blobs (view metadata, contexts) must never become the watch source.
      function isWatchCandidate(n) {
        if (!n || typeof n !== "object") return false;
        if (!extractText(n).trim()) return false;
        const role = n.kind !== undefined ? n.kind
          : (n.role !== undefined ? n.role : n.type);
        if (role !== undefined && role !== null) return isAssistantNode(n);
        return nodeIdOf(n) !== null;
      }
      // First content list (in AUTO_HOOKS priority) holding a trusted
      // assistant node with real text — the auto-read watch source.
      function pickAutoList(snaps) {
        for (const name of AUTO_HOOKS) {
          for (const entry of snaps) {
            if (entry.name !== name) continue;
            const nodes = pickNodes(entry.snap);
            if (!nodes || !nodes.length) continue;
            let hasText = false;
            for (const n of nodes) {
              if (isWatchCandidate(n)) {
                hasText = true;
                break;
              }
            }
            if (hasText) return { name: name, nodes: nodes };
          }
        }
        return null;
      }
      function isAssistantNode(n) {
        if (!n || typeof n !== "object") return false;
        const role = n.kind !== undefined ? n.kind
          : (n.role !== undefined ? n.role : n.type);
        if (role === undefined || role === null) return true;
        const s = String(role).toLowerCase();
        return s === "assistant" || s === "ai" || s === "model" ||
          s === "bot" || s === "agent" || s.indexOf("assistant") >= 0;
      }
      function nodeSeq(n) {
        const keys = ["seq", "order", "index", "idx", "createdAt", "ts"];
        for (const k of keys) {
          const v = n[k];
          if (typeof v === "number" && isFinite(v)) return v;
        }
        return null;
      }
      // Explicit user-side nodes only (strict: untyped objects do NOT count,
      // so location/call records can never latch liveness by accident).
      function isUserNode(n) {
        if (!n || typeof n !== "object") return false;
        const role = n.kind !== undefined ? n.kind
          : (n.role !== undefined ? n.role : n.type);
        if (role === undefined || role === null) return false;
        const s = String(role).toLowerCase();
        return s === "user" || s === "human" || s === "member" ||
          s.indexOf("user") >= 0;
      }
      // Agent visibly working in this snapshot: running flag, queued work, or
      // a streaming partial. (Past `requests` are history, NOT activity.)
      function snapActive(s) {
        if (!s || typeof s !== "object") return false;
        if (s.running === true) return true;
        const queues = ["queue", "pendingSubmissions", "runningCalls"];
        for (const k of queues) {
          if (Array.isArray(s[k]) && s[k].length) return true;
        }
        if (s.partial !== undefined && s.partial !== null) return true;
        return false;
      }
      function idStr(v) {
        if (typeof v === "string" && v) return v;
        if (typeof v === "number" && isFinite(v)) return String(v);
        return null;
      }
      function nodeIdOf(n) {
        if (!n || typeof n !== "object") return null;
        const keys = ["messageId", "id", "nodeId", "key"];
        for (const k of keys) {
          const s = idStr(n[k]);
          if (s) return s;
        }
        return null;
      }
      function wantedIdOf(props) {
        if (!props || typeof props !== "object") return null;
        const keys = ["messageId", "id", "nodeId", "messageID", "key"];
        for (const k of keys) {
          const s = idStr(props[k]);
          if (s) return s;
        }
        return null;
      }
      // Resolve the readable text for a message-action slot from every known
      // prop/snapshot shape. `snaps` is the collectSnaps() array (searched
      // across all hooks by id); the legacy props.session object is covered
      // too. Returns "" when nothing matches (the caller then tries the DOM
      // fallback before giving up).
      function resolveMessageText(props, snaps) {
        props = props || {};
        const direct = ["text", "content", "markdown", "body", "messageText"];
        for (const k of direct) {
          const v = props[k];
          if (typeof v === "string" && v.trim()) return v;
        }
        const wraps = ["node", "message", "entry", "item", "data"];
        for (const k of wraps) {
          const v = props[k];
          if (v && (typeof v === "object" || typeof v === "string")) {
            const t = extractText(v);
            if (t && t.trim()) return t;
          }
        }
        const wid = wantedIdOf(props);
        if (wid) {
          const found = Array.isArray(snaps)
            ? findNodeInSnaps(snaps, wid)
            : null;
          if (found) {
            const t = extractText(found);
            if (t) return t;
          }
          const legacy = pickNodes(props.session);
          if (legacy) {
            for (const n of legacy) {
              if (n && String(nodeIdOf(n)) === String(wid)) {
                const t = extractText(n);
                if (t) return t;
              }
            }
          }
          return "";
        }
        return "";
      }
      // Last-resort fallback: read the visible message text out of the DOM
      // next to our own action button. The ref sits on our own .dsh-tts-mini
      // div whose parent is just the actions row (empty once our buttons are
      // stripped), so climb several ancestors: the first ancestor carrying
      // substantial text after stripping chrome is the message bubble. Never
      // matches on data-* attributes alone, so host DOM renames cannot break
      // it again.
      const DOM_CHROME_SEL =
        "button,input,textarea,select,script,style," +
        ".dsh-tts-mini,.dsh-tts-action,.dsh-tts-sel-wrap";
      // Stripped text per ancestor level (bottom-up), used by the picker
      // below and by __dshTtsDebug.dump() for bug reports.
      function domLevelsFor(el) {
        const out = [];
        try {
          if (!el) return out;
          let cur = null;
          try {
            cur = el.parentElement || null;
          } catch (e) { cur = null; }
          for (let depth = 0; depth < 7 && cur; depth++) {
            let t = "";
            try {
              const clone = cur.cloneNode(true);
              let kill = [];
              try {
                kill = clone.querySelectorAll
                  ? clone.querySelectorAll(DOM_CHROME_SEL)
                  : [];
              } catch (e) { kill = []; }
              for (const b of kill) {
                try { b.remove(); } catch (e) {}
              }
              t = ((clone.innerText || clone.textContent) || "").trim();
            } catch (e) { t = ""; }
            out.push({ depth: depth, len: t.length, preview: t.slice(0, 60), text: t });
            try {
              cur = cur.parentElement || null;
            } catch (e) { cur = null; }
          }
        } catch (e) {}
        return out;
      }
      function domTextForEl(el) {
        try {
          const levels = domLevelsFor(el);
          // Tier 1: the message bubble is the nearest ancestor holding a
          // real sentence; timestamps/crumbs on the actions row stay below it.
          for (const l of levels) {
            if (l.text.replace(/[\s\u200b]+/g, "").length >= 20) {
              return l.text.length > 20000 ? l.text.slice(0, 20000) : l.text;
            }
          }
          // Tier 2: short message — longest text among the nearest levels.
          let best = null;
          for (const l of levels) {
            if (l.depth > 3) break;
            if (l.text.replace(/[\s\u200b]+/g, "").length >= 2 &&
                (!best || l.text.length > best.text.length)) best = l;
          }
          if (best) return best.text;
          return "";
        } catch (e) { return ""; }
      }
      // Mount diagnostics: which prop keys the host passed per slot, plus the
      // session-snapshot shape (top-level keys + node count + first-node keys;
      // never message text). Logged when the key set changes and exposed via
      // window.__dshTtsDebug for one-command bug reports.
      const loggedSlotKeys = {};
      // One level deeper than key names (still PII-free: types, counts and
      // key names only, plus the first text-bearing node's text LENGTH so we
      // can confirm extraction works without seeing content).
      function describeVal(v) {
        try {
          if (v == null) return "null";
          if (Array.isArray(v)) {
            const e0 = v[0];
            let et = "empty";
            if (e0 != null) {
              et = Array.isArray(e0) ? "arr" : typeof e0;
              if (et === "object" && e0) {
                et = "obj{" + Object.keys(e0).slice(0, 8).join("+") + "}";
              }
            }
            return "arr[" + v.length + "]<" + et + ">";
          }
          if (typeof v === "object") {
            const ks = Object.keys(v);
            const first = v[ks[0]];
            const fv = first && typeof first === "object" && !Array.isArray(first)
              ? "val{" + Object.keys(first).slice(0, 8).join("+") + "}"
              : (Array.isArray(first) ? "valArr[" + first.length + "]" : typeof first);
            return "obj#" + ks.length + "{" + ks.slice(0, 8).join("+") + "}/" + fv;
          }
          return typeof v;
        } catch (e) { return "?"; }
      }
      function describeSnap(snap) {
        try {
          if (!snap) return "none";
          if (Array.isArray(snap)) return "array[" + snap.length + "]";
          const keys = Object.keys(snap);
          const deep = keys.slice(0, 10).map(k => k + "=" + describeVal(snap[k])).join(" ");
          const nodes = pickNodes(snap);
          let head = "";
          if (nodes && nodes.length) {
            const n0 = nodes[0];
            head = " firstNode:" + (n0 && typeof n0 === "object"
              ? Object.keys(n0).slice(0, 12).join("+")
              : typeof n0);
            for (const n of nodes) {
              if (n && typeof n === "object") {
                const len = extractText(n).replace(/\s+/g, "").length;
                if (len > 0) {
                  head += " firstTextLen:" + len;
                  break;
                }
              }
            }
          }
          let st = "";
          try {
            if (typeof snap.running === "boolean") st += " run:" + snap.running;
            const qks = ["queue", "pendingSubmissions", "runningCalls"];
            for (const qk of qks) {
              if (Array.isArray(snap[qk])) st += " " + qk + ":" + snap[qk].length;
            }
            if (snap.partial !== undefined && snap.partial !== null) st += " partial:1";
          } catch (e) {}
          return "keys:" + keys.slice(0, 12).join("+") +
            " [" + deep + "] nodes:" + (nodes ? nodes.length : 0) + head + st;
        } catch (e) { return "?"; }
      }
      function describeSnaps(snaps) {
        if (!Array.isArray(snaps) || !snaps.length) return "no-snaps";
        return snaps.map(entry =>
          entry.name + "={" + describeSnap(entry.snap) + "}",
        ).join(" ");
      }
      function logSlotPropsOnce(slot, props, snaps) {
        try {
          const keys = props ? Object.keys(props).sort().join(",") : "";
          const shape = snaps !== undefined
            ? "|" + (Array.isArray(snaps) ? describeSnaps(snaps) : describeSnap(snaps))
            : "";
          const sig = keys + shape;
          if (loggedSlotKeys[slot] === sig) return;
          loggedSlotKeys[slot] = sig;
          console.info("[tts] slot: " + slot + " props: " + keys + shape);
        } catch (e) {}
      }

      function clearSpeaking(token) {
        if (token === shared.speakToken) {
          shared.speaking = false;
          shared.currentText = null;
          shared.speakSource = null;
          shared.readSessionId = null;
          shared.chunkProgress = null;
          shared.readingIndex = null;
          shared.readingSentences = null;
          shared.readingSentenceIdx = 0;
          shared.currentJobId = null;
          shared.paused = false;
          shared.rate = 1;
          notify();
        }
      }

      // Orphan sweep: a previous <audio> that still holds OUR audio but is
      // neither the managed player nor the spare (e.g. the host remounted
      // the overlay mid-read, moving the ref to a fresh element and leaving
      // the old one sounding). stopSpeaking()'s pause above cannot reach it,
      // so it would keep playing under the new utterance — the residual
      // one-off overlap on long reads. Only elements whose current src is our
      // own /dsh-tts-audio/ URL are touched; host/page audio is never paused.
      function sweepOrphanTtsAudio() {
        let els = null;
        try {
          if (typeof document === "undefined" || !document.querySelectorAll) return;
          els = document.querySelectorAll("audio");
        } catch (e) { return; }
        for (const a of els) {
          try {
            if (!a || a === shared.audioEl || a === shared.spareAudioEl) continue;
            const src = a.currentSrc || a.getAttribute("src") || "";
            if (src && src.indexOf("/dsh-tts-audio/") >= 0) {
              try { a.pause(); } catch (e) {}
              try { a.removeAttribute("src"); } catch (e) {}
              try { a.load(); } catch (e) {}
            }
          } catch (e) {}
        }
      }

      function stopSpeaking() {
        shared.speakToken += 1;
        // Playback generation: every stop/speak bumps playSeq; all audio
        // callbacks (onended/onerror/onended-of-chunks) must match the current
        // generation or drop silently. This kills the "two audios overlap"
        // race where an in-flight play() promise outlives pause()+src-swap.
        shared.playSeq = (shared.playSeq || 0) + 1;
        shared.speaking = false;
        shared.currentText = null;
        shared.speakSource = null;
        shared.readSessionId = null;
        shared.chunkProgress = null;
        shared.readingIndex = null;
        shared.readingSentences = null;
        shared.readingSentenceIdx = 0;
        shared.paused = false;
        shared.rate = 1;
        const el = shared.audioEl;
        if (el) {
          try {
            el.pause();
          } catch (e) {}
          try {
            el.removeAttribute("src");
          } catch (e) {}
          // load() after src removal aborts the in-flight decode/fetch that
          // pause() alone cannot stop (the overlap-race root cause).
          try {
            el.load();
          } catch (e) {}
        }
        const el2 = shared.spareAudioEl;
        if (el2) {
          try {
            el2.pause();
          } catch (e) {}
          try {
            el2.removeAttribute("src");
          } catch (e) {}
          try {
            el2.load();
          } catch (e) {}
        }
        // Sweep remount-orphaned <audio> elements holding our audio (see
        // above): the managed pause cannot reach them. Covers every stop
        // path (button toggle, auto-read off, Esc/S shortcut, new utterance).
        sweepOrphanTtsAudio();
        if (shared.waCleanup) {
          try {
            shared.waCleanup();
          } catch (e) {}
          shared.waCleanup = null;
        }
        // Suspend the shared Web Audio clock too: scheduled-but-unplayed
        // sources are silenced immediately even if a stale cleanup missed them.
        // The next playChunks resumes it on demand.
        if (shared.audioCtx) {
          try {
            if (shared.audioCtx.state === "running") shared.audioCtx.suspend();
          } catch (e) {}
        }
        // Eagerly cancel the RVC chunked job so the local conversion service
        // stops scheduling new chunks and the Host releases the job promptly
        // (no waiting for the lazy GC). Best-effort, fire-and-forget.
        const job = shared.currentJobId;
        shared.currentJobId = null;
        if (job) {
          try {
            fetch(
              "/dsh-tts-api/rvc-next?job=" + encodeURIComponent(job) + "&cancel=1",
            ).catch(() => {});
          } catch (e) {}
        }
        notify();
      }

      function stopIfSource(source) {
        if (shared.speakSource === source) stopSpeaking();
      }

      // Edge TTS 端点移除音色（1007）时自愈：prune 掉该音色并回退默认，
      // 让用户下次不再选到已失效音色（比反复报错更有用）。只有 Edge 模式适用。
      function pruneRemovedVoice(errorText) {
        const voice = shared.voice;
        const text = String(errorText || "");
        if (!voice || shared.provider !== "edge-tts") return false;
        if (!/1007|unsupported\s+voice|not\s+support/i.test(text)) return false;
        shared.removedVoices.add(voice);
        shared.voice = "zh-CN-XiaoxuanNeural";
        notify();
        return true;
      }

      // ---------- mini player: pause/resume + speed ----------
      const SPEEDS = [1, 1.25, 1.5];
      function formatRate(r) {
        return r === 1 ? "1x" : r + "x";
      }
      function ttsPrefersReducedMotion() {
        try {
          return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        } catch (e) { return false; }
      }
      function applySpeedToEl() {
        const el = shared.audioEl;
        if (el) {
          try {
            el.playbackRate = shared.rate;
            const el2 = shared.spareAudioEl;
            if (el2) el2.playbackRate = shared.rate;
          } catch (e) {}
        }
      }
      function togglePause() {
        shared.paused = !shared.paused;
        if (shared.waCleanup) {
          // Web Audio chunked path: suspend/resume the shared context (gapless-safe)
          const ctx = shared.audioCtx;
          if (ctx) {
            if (shared.paused) {
              try { ctx.suspend(); } catch (e) {}
            } else {
              try { ctx.resume(); } catch (e) {}
            }
          }
        } else {
          // single-URL <audio> path
          const el = shared.audioEl;
          if (el) {
            if (shared.paused) {
              try { el.pause(); } catch (e) {}
            } else {
              try { el.play().catch(() => {}); } catch (e) {}
            }
          }
        }
        notify();
      }
      function cycleSpeed() {
        const i = SPEEDS.indexOf(shared.rate);
        shared.rate = SPEEDS[(i < 0 ? 0 : i + 1) % SPEEDS.length];
        applySpeedToEl();
        notify();
      }

      async function rpcSpeak(text, voice, provider, opts) {
        // `provider` defaults to the active provider; an explicit override is
        // used by the RVC->Edge fallback (auto or one-click) so a failed RVC
        // read can be re-synthesized with plain Edge TTS without flipping the
        // persisted provider. `fresh` lets the settings preview bypass the
        // short-text URL cache so a just-changed setting is actually heard.
        // A session profile can switch the engine as well as its config. An
        // explicit provider argument (the RVC->Edge fallback) wins over the
        // profile: a fallback must use plain Edge, never the session's snapshot.
        const sid = opts && opts.sessionId;
        const prof = pickProfile(sid);
        const explicit = !!(opts && opts.explicitProvider);
        const useProvider = explicit
          ? (provider || shared.provider)
          : (prof && PROFILE_PROVIDERS.indexOf(prof.provider) >= 0
              ? prof.provider
              : (provider || shared.provider));
        const eff = explicit
          ? engineConfigFor(useProvider)
          : effectiveEngineConfig(useProvider, sid);
        const payload = { text, voice, provider: useProvider };
        // Edge / Cloud carry the voice as a plain string, not in `custom`.
        if ((useProvider === "edge-tts" || useProvider === "google-cloud-tts") &&
            !explicit && eff.voice) payload.voice = eff.voice;
        if (opts && opts.fresh) payload.fresh = true;
        const pct = v =>
          v === 0 ? "default" : (v > 0 ? "+" : "") + v + "%";
        if (useProvider === "rvc") {
          const r = eff;
          const custom = Object.assign({}, r, {
            baseRate: pct(r.baseRate),
            basePitch: pct(r.basePitch),
            baseVolume: pct(r.baseVolume),
          });
          payload.custom = custom;
        } else if (useProvider === "index-tts2") {
          // Index-TTS2: timbre comes from the reference audio (shared.index.voice);
          // the `voice` slot is only a fallback when nothing is chosen yet.
          // cleanText: the global "read raw Markdown symbols" switch wins — the
          // engine must not strip the symbols the user explicitly asked to hear,
          // so engine-side cleaning is force-disabled in raw mode.
          payload.custom = Object.assign({}, eff, {
            voice: eff.voice || voice,
            cleanText: !!eff.cleanText && !shared.rawMarkdown,
          });
        } else if (useProvider === "cosyvoice") {
          // CosyVoice: timbre comes from the prompt audio (shared.cosy.voice);
          // the `voice` slot is only a fallback when nothing is chosen yet.
          // speed/seed travel in custom; no Edge prosody needed.
          payload.custom = Object.assign({}, eff, {
            voice: eff.voice || voice,
          });
        } else if (useProvider === "breeze-tts2") {
          // Breeze: reference clip + its transcript, or an instruction alone.
          payload.custom = Object.assign({}, eff, {
            voice: eff.voice || voice,
          });
        } else if (useProvider === "gpt-sovits") {
          // GPT-SoVITS: native /tts knobs travel in custom; the service
          // address is layered (UI pref + Host file) and resolved host-side.
          // No Edge prosody — speed_factor is the engine's own knob.
          payload.custom = Object.assign({}, eff);
        } else if (useProvider === "google-cloud-tts") {
          // Cloud: voice is the Cloud voice id; rate/pitch/volume reuse the
          // same sliders as Edge (no extra controls). The API key NEVER
          // travels through payload/custom — the Host reads it from its file.
          payload.voice = eff.voice || voice;
          payload.custom = { voice: eff.voice || voice };
          payload.prosody = {
            rate: pct(shared.rvc.baseRate),
            pitch: pct(shared.rvc.basePitch),
            volume: pct(shared.rvc.baseVolume),
          };
        } else {
          payload.prosody = {
            rate: pct(shared.rvc.baseRate),
            pitch: pct(shared.rvc.basePitch),
            volume: pct(shared.rvc.baseVolume),
          };
        }
        // Edge-only backstop: the Host caps an Edge synthesis at 45s, so abort
        // above that instead of hanging forever on a blackholed endpoint.
        // Other providers (rvc/index/cosy/cloud) can legitimately take minutes
        // on first model load — never abort those here.
        const edgeOnly = useProvider === "edge-tts";
        const ctrl = edgeOnly ? new AbortController() : null;
        const timer = edgeOnly
          ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 55000)
          : null;
        const t0 = Date.now();
        const logSpeak = (ok, error, extra) => logDiag(Object.assign({
          kind: "speak",
          provider: useProvider,
          voice,
          textLen: String(text).length,
          ms: Date.now() - t0,
          ok: !!ok,
          error: String(error || "").slice(0, 200),
        }, extra || {}));
        try {
          const response = await fetch("/dsh-tts-api/speak", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            ...(edgeOnly ? { signal: ctrl.signal } : {}),
          });
          const result = await response.json();
          logSpeak(!(result && result.error), result && result.error, { cached: !!(result && result.cached) });
          return result;
        } catch (e) {
          if (edgeOnly && e && e.name === "AbortError") {
            logSpeak(false, "abort-timeout-55s");
            throw new Error(t("err.synthTimeout"));
          }
          logSpeak(false, (e && e.message) || e);
          throw e;
        } finally {
          if (timer) clearTimeout(timer);
        }
      }

      async function fetchNextChunk(jobId, token) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 200000);
        try {
          const r = await fetch(
            "/dsh-tts-api/rvc-next?job=" + encodeURIComponent(jobId),
            { signal: ctrl.signal },
          );
          return await r.json().catch(() => ({ done: true }));
        } catch (e) {
          return { done: true, error: String((e && e.message) || e) };
        } finally {
          clearTimeout(timer);
        }
      }

      // Web Audio chunk player: decodes each chunk into an AudioBuffer and
      // schedules the sources back-to-back on the sample clock
      // (start(prevEnd) — sample-accurate, gapless by construction). The server
      // already trims per-chunk edge silence; decoding stays 2 buffers ahead so
      // the chain never falls behind.
      async function playChunks(jobId, initialUrls, total, token, onError) {
        // Capture the generation SYNCHRONOUSLY at entry: anything below may
        // await (ctx.resume), during which stopSpeaking()+speakText can bump
        // playSeq. Capturing after the await would adopt the NEW utterance's
        // generation and blind the seq guard below (stale chain overlapping
        // the fresh one on long chunked reads).
        const mySeq = shared.playSeq || 0;
        const stale = () => token !== shared.speakToken || shared.playSeq !== mySeq;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return playChunksAudio(jobId, initialUrls, total, token, onError);
        if (stale()) return;
        let ctx = shared.audioCtx;
        if (!ctx) {
          try {
            ctx = shared.audioCtx = new AC();
          } catch (e) {
            return playChunksAudio(jobId, initialUrls, total, token, onError);
          }
        }
        if (stale()) return;
        // Resume unconditionally, not only when state already reads
        // "suspended": an idle-release suspend() may still be in flight, in
        // which case state is still "running" and skipping the resume would let
        // that pending suspend settle *after* scheduling — freezing
        // ctx.currentTime and silencing the entire read. Awaiting resume()
        // queues this chain last, so the clock ends up running either way.
        try {
          await ctx.resume();
        } catch (e) { /* keep going; start() clamps to currentTime */ }
        // A stop/start during the resume await leaves this chain stale:
        // return WITHOUT touching the context or shared handles — the fresh
        // chain owns them now (resuming/suspending here would flip the new
        // utterance's clock).
        if (stale()) return;
        // Indexed queue: slots are filled BY CHUNK INDEX so out-of-order
        // fetch resolutions can never reorder playback. The Host converts
        // chunks serially (job.tail), but network resolve order is not
        // guaranteed — push-on-resolve used to scramble the order.
        const queue = new Array(total);
        for (let i = 0; i < initialUrls.length && i < total; i++) queue[i] = initialUrls[i];
        let cursor = 0;       // next queue index to decode (strictly in order)
        let fetched = initialUrls.length; // next chunk index to request
        let completed = false; // host reported no more chunks
        let inFlight = null;
        let nextStart = ctx.currentTime + 0.05; // schedule cursor (sample clock)
        let decoded = 0;      // sources scheduled
        let played = 0;       // sources that ended
        let finished = false;
        const sources = new Set();
        let master = null;
        try {
          master = ctx.createGain();
          master.connect(ctx.destination);
        } catch (e) {
          return playChunksAudio(jobId, initialUrls, total, token, onError);
        }
        const setProgress = index => {
          shared.chunkProgress = { index: Math.min(index, total), total };
          shared.readingIndex = Math.min(index, total);
          // Block-start timestamp: lets the scroll-follow heartbeat
          // interpolate a smooth in-chunk ratio instead of jumping per chunk.
          shared.chunkStartedAt = Date.now();
          notify("chunk");
        };
        const requestNext = () => {
          if (completed || inFlight || fetched >= total) return;
          const want = fetched++;
          inFlight = fetchNextChunk(jobId, token)
            .then(r => {
              inFlight = null;
              if (token !== shared.speakToken || shared.playSeq !== mySeq) return;
              if (r && r.url) queue[want] = r.url;
              else if (r && r.skipped) {
                // Host skipped a bad chunk after retry: mark the slot as
                // intentionally empty (not missing) so playback continues in
                // order; surface a non-fatal toast with the segment number.
                queue[want] = false;
                if (typeof onError === "function") onError(t("err.chunkSkip") + " (" + r.skipped + "/" + total + ")");
              }
              else if (r && r.error) {
                completed = true;
                if (typeof onError === "function") onError(t("err.chunkFail") + r.error);
              } else {
                completed = true;
                // Silent early end (GC'd/unknown job, cancelled Host job):
                // without this the player spins on "synthesizing…" forever
                // with no trace. Only fires when indices never arrived — a
                // clean drain has every queue slot filled.
                let served = 0;
                for (let i = 0; i < total; i++) if (queue[i] !== undefined) served++;
                if (served < total) {
                  try {
                    logDiag({ kind: "chunk-early-done", text: "job " + jobId + " ended with " + served + "/" + total + " chunks served" });
                  } catch (e) {}
                  if (typeof onError === "function") onError(t("err.chunkFail") + " (" + served + "/" + total + ")");
                }
              }
            })
            .catch(() => {
              inFlight = null;
              completed = true;
            });
        };
        const decode = async url => {
          const r = await fetch(url);
          if (!r.ok) throw new Error("HTTP " + r.status);
          return await ctx.decodeAudioData(await r.arrayBuffer());
        };
        // Cross-chain live-source registry: a single chain schedules strictly
        // back-to-back (start == previous end), so any time-overlap between
        // entries of DIFFERENT generations is a genuine double-audio event.
        // Same-generation entries are skipped; exact-boundary touches are not
        // flagged (0.05s tolerance). Diagnostic only: logs the two chain
        // generations to console + window for bug reports, never touches audio.
        const live = shared.waLive || (shared.waLive = new Set());
        if (live.size > 64) {
          try {
            const now = ctx.currentTime;
            for (const e of live) { if (e.end < now - 5) live.delete(e); }
          } catch (e) {}
        }
        const detectOverlap = (start, end) => {
          try {
            for (const e of live) {
              if (e.seq === mySeq) continue;
              if (e.start < end - 0.05 && start < e.end - 0.05) {
                const info = {
                  at: Date.now(), build: CLIENT_BUILD,
                  seqA: e.seq, seqB: mySeq,
                  aStart: e.start, aEnd: e.end, bStart: start, bEnd: end,
                };
                try { window.__dshTtsOverlap = info; } catch (err) {}
                try { console.warn("[tts] overlapping playback detected", info); } catch (err) {}
                break;
              }
            }
          } catch (e) {}
        };
        const schedule = buf => {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          // Fixed rate: NEVER stretch/slow a chunk to buy synthesis time.
          // playbackRate on AudioBufferSourceNode is varispeed (pitch drops
          // with speed, ~0.85x = nearly 3 semitones down = "voice gets
          // thicker"). The watchdog below only flips the "synthesizing…"
          // text; timing gaps are absorbed by the 200ms poll loop.
          src.playbackRate.value = shared.rate || 1; // mini-player speed
          src.connect(master);
          // Starvation clamp: when synthesis runs slower than playback
          // (local CosyVoice RTF > 1 sustained: ~12s synth for ~9s audio),
          // nextStart falls behind the sample clock. start() with a past time
          // plays IMMEDIATELY, but the bookkeeping still advances from the
          // past time — so the NEXT chunk is scheduled before this one truly
          // ends and the tails overlap, worse with every late chunk. Clamp to
          // now: a starved chunk becomes a tiny gap instead of an overlap;
          // exact gapless resumes once synthesis catches up.
          const start = Math.max(nextStart, ctx.currentTime + 0.02);
          const end = start + buf.duration / (src.playbackRate.value || 1); // wall-clock-consistent
          detectOverlap(start, end);
          src.start(start);
          nextStart = end;
          sources.add(src);
          const entry = { seq: mySeq, start, end };
          live.add(entry);
          const k = decoded;
          src.onended = () => {
            sources.delete(src);
            live.delete(entry);
            if (token !== shared.speakToken || shared.playSeq !== mySeq) return;
            played++;
            setProgress(k + 2);
            if (played >= total) finish();
          };
          decoded++;
        };
        const cleanup = () => {
          for (const s of sources) {
            try {
              s.stop();
            } catch (e) {}
          }
          sources.clear();
          try {
            for (const e of live) { if (e.seq === mySeq) live.delete(e); }
          } catch (e) {}
          try {
            master.disconnect();
          } catch (e) {}
        };
        const finish = () => {
          if (finished) return;
          finished = true;
          if (shared.waCleanup === cleanup) shared.waCleanup = null;
          cleanup();
          if (token === shared.speakToken && shared.playSeq === mySeq) {
            clearSpeaking(token);
            // Natural end of a chunked read: park the clock so the OS audio
            // stream is released right away. stopSpeaking() already did this on
            // the manual path; leaving it out here meant a read that simply
            // ran to completion kept the endpoint Active forever (#11).
            suspendIdleAudioContext();
          }
        };
        shared.waCleanup = () => {
          if (finished) return;
          finished = true;
          if (shared.waCleanup === cleanup) shared.waCleanup = null;
          cleanup();
        };
        // Entry guards above all ran before any shared mutation, but a stop
        // racing the master-Gain creation still lands here: re-check before
        // claiming shared.waCleanup / emitting progress for a dead chain.
        if (stale()) return;
        try {
          setProgress(1);
          while (token === shared.speakToken && shared.playSeq === mySeq && !finished) {
            if (total - cursor >= 2) requestNext(); // top up URL queue
            if (cursor < total && queue[cursor] !== undefined && decoded - played < 2) {
              if (queue[cursor] === false) {
                // skipped chunk (Host retry exhausted): count it as played so
                // the chain advances without a gap in progress numbering.
                cursor++;
                played++;
                setProgress(cursor + 1 > total ? total : cursor + 1);
                if (played >= total) finish();
                continue;
              }
              const url = queue[cursor++];
              try {
                const buf = await decode(url);
                if (token !== shared.speakToken || shared.playSeq !== mySeq) break;
                schedule(buf);
              } catch (e) {
                if (typeof onError === "function")
                  onError(t("err.audioDecode") + String((e && e.message) || e));
                break;
              }
              continue;
            }
            requestNext();
            // Watchdog: next chunk still missing while audio is in flight
            // (played < decoded) -> show "synthesizing…" instead of going
            // silent. Text-only: playback rate is never touched (varispeed
            // would deepen the timbre).
            if (!finished && played < decoded && cursor < total && queue[cursor] === undefined && !completed) {
              shared.stalling = true;
              notify("chunk");
            } else if (shared.stalling) {
              shared.stalling = false;
              notify("chunk");
            }
            await new Promise(r => setTimeout(r, 200));
          }
        } finally {
          shared.stalling = false;
          finish();
        }
      }

      // Fallback chunk player (no Web Audio): two <audio> elements ping-pong;
      // the next chunk's data preloads during the current chunk's playback.
      async function playChunksAudio(jobId, initialUrls, total, token, onError) {
        const mySeq = shared.playSeq || 0;
        // Stale entry (a stop/start raced the async fallback hop from
        // playChunks): never append an orphan <audio> to the DOM nor claim
        // the shared spare for a dead chain.
        if (token !== shared.speakToken || shared.playSeq !== mySeq) return;
        const elA = shared.audioEl;
        const elB = document.createElement("audio");
        elB.preload = "auto";
        elB.style.display = "none";
        document.body.appendChild(elB);
        shared.spareAudioEl = elB;
        // Indexed queue (same ordering guarantee as the Web Audio path).
        const queue = new Array(total);
        for (let i = 0; i < initialUrls.length && i < total; i++) queue[i] = initialUrls[i];
        let cursor = 0;
        let fetched = initialUrls.length;
        let completed = false; // host reported no more chunks
        let inFlight = null;
        let cur = elA;
        let spare = elB;
        const setProgress = index => {
          shared.chunkProgress = { index, total };
          shared.readingIndex = index;
          // Block-start timestamp for smooth in-chunk scroll interpolation.
          shared.chunkStartedAt = Date.now();
          notify("chunk");
        };
        const requestNext = () => {
          if (completed || inFlight || fetched >= total) return;
          const want = fetched++;
          inFlight = fetchNextChunk(jobId, token)
            .then(r => {
              inFlight = null;
              if (token !== shared.speakToken || shared.playSeq !== mySeq) return;
              if (r && r.url) queue[want] = r.url;
              else if (r && r.skipped) {
                // Host skipped a bad chunk after retry: mark the slot as
                // intentionally empty (not missing) so playback continues in
                // order; surface a non-fatal toast with the segment number.
                queue[want] = false;
                if (typeof onError === "function") onError(t("err.chunkSkip") + " (" + r.skipped + "/" + total + ")");
              }
              else if (r && r.error) {
                completed = true;
                if (typeof onError === "function") onError(t("err.chunkFail") + r.error);
              } else {
                completed = true;
                // Silent early end (GC'd/unknown job, cancelled Host job):
                // without this the player spins on "synthesizing…" forever
                // with no trace. Only fires when indices never arrived — a
                // clean drain has every queue slot filled.
                let served = 0;
                for (let i = 0; i < total; i++) if (queue[i] !== undefined) served++;
                if (served < total) {
                  try {
                    logDiag({ kind: "chunk-early-done", text: "job " + jobId + " ended with " + served + "/" + total + " chunks served" });
                  } catch (e) {}
                  if (typeof onError === "function") onError(t("err.chunkFail") + " (" + served + "/" + total + ")");
                }
              }
            })
            .catch(() => {
              inFlight = null;
              completed = true;
            });
        };
        const playOne = (url, index) =>
          new Promise(resolve => {
            if (token !== shared.speakToken) return resolve();
            setProgress(index);
            let done = false;
            const fin = () => {
              if (done) return;
              done = true;
              cur.onended = null;
              cur.onerror = null;
              clearInterval(cancelCheck);
              resolve();
            };
            cur.onended = () => { if (shared.playSeq === mySeq) fin(); else { clearInterval(cancelCheck); resolve(); } };
            cur.onerror = () => {
              fin();
              if (shared.playSeq === mySeq && typeof onError === "function") onError(t("err.chunkSkip"));
            };
            // FIX: poll for token cancellation so stopSpeaking() doesn't
            // leave this Promise hanging forever (audio paused → onended
            // never fires → playOne stuck → finally block never runs →
            // DOM leak + potential overlapping audio on next speakText).
            // Generation-gated too: a newer utterance bumps playSeq, so the
            // stale chain resolves without ever starting audio on the shared
            // element the fresh chain now owns.
            const cancelCheck = setInterval(() => {
              if (token !== shared.speakToken || shared.playSeq !== mySeq) fin();
            }, 150);
            if (cur.getAttribute("src") !== url) {
              cur.src = url;
              cur.load();
            }
            try { cur.playbackRate = shared.rate || 1; } catch (e) {}
            cur.play().catch(fin);
          });
        try {
          while (token === shared.speakToken && shared.playSeq === mySeq) {
            if (total - cursor >= 2) requestNext(); // top up while comfortably buffered
            if (cursor < total && queue[cursor] !== undefined) {
              if (queue[cursor] === false) {
                // skipped chunk: advance silently (toast already shown at fetch)
                cursor++;
                setProgress(Math.min(cursor + 1, total));
                continue;
              }
              const url = queue[cursor];
              const after = queue[cursor + 1];
              // preload the NEXT chunk's audio into the spare element while the
              // current chunk plays (full chunk-duration of lead time)
              if (after && spare.getAttribute("src") !== after) {
                spare.src = after;
                spare.load();
                try { spare.playbackRate = shared.rate || 1; } catch (e) {}
              }
              await playOne(url, cursor + 1);
              // swap: the buffered spare becomes the player; the just-finished
              // element becomes the next preload target
              const t = cur;
              cur = spare;
              spare = t;
              cursor++;
              continue;
            }
            requestNext();
            if (!inFlight) break; // nothing buffered, nothing coming
            await new Promise(r => setTimeout(r, 200));
          }
        } finally {
          const chainAlive = token === shared.speakToken && shared.playSeq === mySeq;
          if (chainAlive) clearSpeaking(token);
          // Release whichever element carried the LAST chunk. With an odd chunk
          // count that is the managed player (elA), which the elB cleanup below
          // never touches: its src would keep a decoder and an audio stream
          // alive after the read finished (#11). Generation-guarded so a newer
          // utterance that already took over elA is never cut off.
          if (chainAlive) {
            try { cur.pause(); } catch (e) {}
            try { cur.removeAttribute("src"); } catch (e) {}
            try { cur.load(); } catch (e) {}
          }
          try { elB.pause(); } catch (e) {}
          try { elB.removeAttribute("src"); } catch (e) {}
          try { elB.load(); } catch (e) {}
          try { if (elB.parentNode) document.body.removeChild(elB); } catch (e) {}
          // Only release the shared spare when it is still ours: an older
          // chain's finally must never null out a newer chain's spare (that
          // orphaned the fresh spare from stopSpeaking() and leaked audio).
          if (shared.spareAudioEl === elB) shared.spareAudioEl = null;
        }
      }

      async function speakText(rawText, source, onError, opts) {
        const trimmed = plainText(rawText);
        if (!trimmed) return { ok: false, error: "empty text" };
        // Tag error toasts raised by THIS read so a later successful read can
        // clear exactly them, without touching unrelated warnings/notices.
        if (typeof onError === "function") {
          const rawError = onError;
          onError = msg => {
            const before = shared.toast;
            rawError(msg);
            markToastTag(before, "speak-error");
          };
        }
        // The session this read belongs to (null = session-less read). The
        // guard refuses a read whose session was archived: its conversation is
        // gone from the workspace, so reading on speaks for text the user can
        // no longer see.
        const sessionId = (opts && opts.sessionId) || null;
        if (!canReadSession(sessionId)) {
          if (typeof onError === "function") onError(t("read.archivedSession"));
          return { ok: false, error: "archived session" };
        }
        if (shared.speaking && shared.currentText === trimmed) {
          stopSpeaking();
          return { ok: true, stopped: true };
        }
        stopSpeaking();
        const token = ++shared.speakToken;
        shared.speaking = true;
        shared.currentText = trimmed;
        shared.speakSource = source || "manual";
        shared.readSessionId = sessionId;
        shared.readingSentences = splitParagraphs(rawText);
        shared.readingSentenceIdx = 0;
        // Single-file reads (short Edge/RVC/Index texts) never enter the
        // chunked queue below, so without an initial value chunkProgress /
        // readingIndex stay null forever -> overlay stays hidden and the
        // scroll-follow guard bails out. Seed a 1/1 progress immediately so
        // the overlay, scroll-follow and click-to-pause work for EVERY read;
        // the chunked branch overwrites this with the real total.
        shared.chunkProgress = { index: 1, total: 1 };
        shared.readingIndex = 1;
        shared.chunkSpans = null; // exact block spans arrive with chunked jobs (P1-3)
        // Playback-start timestamp for smooth scroll interpolation.
        shared.chunkStartedAt = Date.now();
        // Follow engaged fresh; centre-once only for click-initiated reads —
        // auto-read must never yank the view away from what the user reads.
        ttsFollow.latched = true;
        try { _ttsClearHighlight(); } catch (e) {}
        shared.readingCenterOnce = (source === "manual");
        // New utterance: drop the previous message anchor (button clicks
        // re-anchor below; auto-read resolves on first successful lookup).
        shared.readingMsgEl = null;
        notify();
        // A session profile may select a different engine than the global one.
        // An explicit provider override (one-click RVC->Edge fallback) wins.
        const explicitProvider = !!(opts && opts.provider);
        const sessionProfile = explicitProvider ? null : pickProfile(sessionId);
        const provider = explicitProvider
          ? opts.provider
          : (sessionProfile && PROFILE_PROVIDERS.indexOf(sessionProfile.provider) >= 0
              ? sessionProfile.provider
              : shared.provider);
        // An explicit voice override (approval alerts pick their own alert
        // voice); falling back from RVC to Edge reuses the RVC base voice when
        // it came from Edge (closest to the configured timbre), else the
        // configured reading voice.
        const profileVoice = !explicitProvider && sessionProfile && sessionProfile.config
          ? sessionProfile.config.voice
          : null;
        const voice =
          (opts && opts.voice) ||
          (provider === "edge-tts" && explicitProvider && shared.provider === "rvc"
            ? fallbackEdgeVoice()
            : profileVoice || shared.voice);
        try {
          let result = await rpcSpeak(trimmed, voice, provider, {
            fresh: !!(opts && opts.fresh),
            sessionId,
            explicitProvider,
          });
          if (token !== shared.speakToken)
            return { ok: false, error: "interrupted" };
          // Opt-in auto-fallback: an RVC read failed -> silently retry with
          // Edge TTS. Only for the ACTIVE RVC provider and not already a
          // fallback attempt. Long RVC reads fail at /speak time (prewarm), so
          // this single error path covers both short and chunked reads.
          if (
            result &&
            result.error &&
            provider === "rvc" &&
            !explicitProvider &&
            shared.rvcAutoFallback
          ) {
            const r2 = await rpcSpeak(trimmed, fallbackEdgeVoice(), "edge-tts", {
              sessionId,
              explicitProvider: true,
            });
            if (token !== shared.speakToken)
              return { ok: false, error: "interrupted" };
            if (r2 && !r2.error) {
              result = r2;
              showToast(t("toast.rvcFallback"), "warn");
            }
          }
          if (!result || result.error) {
            const errText = String(
              (result && result.error) || t("err.synthFailShort"),
            );
            const pruned = pruneRemovedVoice(errText);
            clearSpeaking(token);
            console.error("[tts] synthesize failed:", errText);
            if (pruned && typeof onError === "function")
              onError(t("voice.removed"));
            else if (typeof onError === "function") onError(errText);
            return { ok: false, error: errText };
          }
          // Synthesis succeeded (single file or first chunk of a job): any
          // failure toast left by an earlier attempt is now stale.
          dismissTaggedToast("speak-error");
          const el = shared.audioEl;
          if (!el) {
            clearSpeaking(token);
            return { ok: false, error: "audio unavailable" };
          }
          // Long RVC read -> chunked progressive playback queue.
          if (Array.isArray(result.chunks) && result.chunks.length) {
            const total = result.total || result.chunks.length;
            shared.currentJobId = result.jobId || null;
            shared.chunkSpans = Array.isArray(result.spans) ? result.spans : null;
            shared.chunkProgress = { index: 1, total };
            notify();
            // Prewarm skips happened during /speak (not at /rvc-next time),
            // so the queue holes below would be walked over silently without
            // this: surface each one now like any on-demand skip.
            if (Array.isArray(result.skipped)) {
              for (const n of result.skipped) {
                if (typeof onError === "function") onError(t("err.chunkSkip") + " (" + n + "/" + total + ")");
              }
            }
            playChunks(result.jobId, result.chunks, total, token, onError);
            return { ok: true, chunked: true, total };
          }
          shared.currentJobId = null;
          // Generation-guarded callbacks: a stale onended/onerror from the
          // previous utterance must not touch the new playback state.
          const mySeq = shared.playSeq || 0;
          // Release the element the moment the read ends. A finished <audio>
          // that keeps its src holds a decoder and an audio stream open — the
          // exact residue that kept Windows from idling to sleep (#11). The
          // manual-stop path already did this in stopSpeaking().
          const releaseAudioEl = () => {
            try {
              el.pause();
            } catch (e) {}
            try {
              el.removeAttribute("src");
            } catch (e) {}
            try {
              el.load();
            } catch (e) {}
          };
          el.onended = () => {
            if (shared.playSeq !== mySeq) return;
            releaseAudioEl();
            clearSpeaking(token);
          };
          el.onerror = () => {
            if (shared.playSeq !== mySeq) return;
            releaseAudioEl();
            clearSpeaking(token);
            if (typeof onError === "function") onError(t("err.audioLoadRetry"));
          };
          el.src = result.url;
          try { el.playbackRate = shared.rate; } catch (e) {}
          try {
            await el.play();
          } catch (e) {
            clearSpeaking(token);
            console.error("[tts] play failed:", String(e));
            if (typeof onError === "function") onError(errTextOf(e));
            return { ok: false, error: String((e && e.message) || e) };
          }
          // A stop/start during the play() pending window leaves this
          // continuation stale: report interrupted so callers (preview state)
          // never treat an orphaned play as the active utterance's success.
          if (token !== shared.speakToken || shared.playSeq !== mySeq) {
            return { ok: false, error: "interrupted" };
          }
          return { ok: true };
        } catch (e) {
          const errText2 = String((e && e.message) || e);
          console.error("[tts] rpc failed:", errText2);
          const pruned = pruneRemovedVoice(errText2);
          clearSpeaking(token);
          if (pruned && typeof onError === "function")
            onError(t("voice.removed"));
          else if (typeof onError === "function") onError(errText2);
          return { ok: false, error: errText2 };
        }
      }

      function errTextOf(e) {
        const s = String((e && e.message) || e || "");
        return s || t("err.audioLoadRetry");
      }

      // Export the synthesized audio of a message as a downloadable file. Uses
      // the same in-session cache so a just-read message downloads instantly.
      // Long RVC/Index chunked reads have no single audio file yet -> unsupported.
      async function downloadText(rawText, onError, sessionId) {
        const plain = plainText(rawText);
        if (!plain) return;
        // A session profile can switch the engine. The gate and the file
        // extension must follow the EFFECTIVE provider, not the global one —
        // otherwise a session-bound GSV read is allowed to download but has no
        // single audio file, or an Edge read is refused because global = GSV.
        const sid = sessionId || shared.currentSessionId;
        const prof = pickProfile(sid);
        const effProvider = prof && PROFILE_PROVIDERS.indexOf(prof.provider) >= 0
          ? prof.provider
          : shared.provider;
        const chunkedOnly = ["rvc", "index-tts2", "cosyvoice", "breeze-tts2", "google-cloud-tts", "gpt-sovits"];
        // Long RVC/Index reads are chunked with no single output file yet; skip
        // rather than starting a wasteful probe+prewarm conversion job on the
        // Host. Cloud chunked jobs likewise have no single file (packets are
        // billed per packet, so re-synthesizing for download would double-bill).
        if (chunkedOnly.indexOf(effProvider) >= 0 && plain.length > 60) {
          if (typeof onError === "function") onError(t("download.notSupported"));
          return;
        }
        try {
          const result = await rpcSpeak(plain, shared.voice, null, { sessionId: sid });
          if (result && result.error) {
            if (typeof onError === "function") onError(t("download.fail") + result.error);
            return;
          }
          if (result && result.url) {
            const a = document.createElement("a");
            a.href = result.url + "?download=1";
            a.download = effProvider === "index-tts2" || effProvider === "cosyvoice" || effProvider === "breeze-tts2"
              ? "dsh-tts.wav"
              : effProvider === "gpt-sovits"
                ? "dsh-tts." + (shared.gsv.mediaType || "wav")
                : "dsh-tts.mp3";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            return;
          }
          if (result && Array.isArray(result.chunks)) {
            if (typeof onError === "function") onError(t("download.notSupported"));
            return;
          }
          if (typeof onError === "function") onError(t("download.fail") + (result && result.error || "?"));
        } catch (e) {
          if (typeof onError === "function")
            onError(t("download.fail") + String((e && e.message) || e));
        }
      }

      // ---------- icons ----------
      // Settings-nav icon: the project's own logo, embedded as a data URI so
      // it renders offline and in every shell (the icon slot accepts any
      // component, including an <img>).
      const TTS_LOGO_DATA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAAEYCAYAAACHjumMAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAA26SURBVHhe7d09iKxXGQfwLVNaprtCdhMLC8FGrNJpJTZCCmHjzC1iIQSbCILYSECEgAhqYwpBLRQRxIAWF0GIaUwhqE0IiLDZndVr/Loxfqw8s3fXe8/M3jnvmffMe953fg/8mt05u7Mf8+d8z8HBjuqJ+eLpcDQ7ffZovvgiMIDZ6bNXr8X0NTqKunV89z3xQxzOF989nC/ePJovLoB2xev0cH7+w8PZW8/dOj59PH1ND17xpA4/dfb80ezsTvrkgXE5nC1ej97Ok8eL96Wv9Z3Wsrdy+/zFo/niXvokgfGLkcggvZplj2V+djd9QsDk3IuORHQo0hzovQ5vv/Uhcyuwl06OZmfPpJnQW8UkkOEQ7L2X0mzYqm4dv/nY0fz862u+EbCHYtWplyHT5bLz4tX0GwD77XB+9tunjk/em2ZGdi17LsIFuEHMxxb3ZAyLgI1mZ3eiM5LmxyPrchl6zRcDWJU/8bs8M2S1COggVpnTLFmpyxWjxUnaGGCDext3/RoaAaUO54uX00y5rkgf2/+Brdw+/UCaLcuKiZqVBwN0EJvw0my533sxsQv0IO3F3L/xavWBAB2tzMXYsQv06OQ6XOI8wZoHABSLq12WAXP/GoaVBwAUu33+4tXw6JWVTwJsIU5bXwaMvS9ABVdHA1Y+AbAtE7xANVcnp1c+AbCtg7glPP0gQB+cngaqcUQAqEbAANUIGKAaAQNUI2CAagQMUI2AAaoRMEA1AgaoRsAA1QgYoBoBA1QjYIBqBAxQjYABqhEwQDUCBqhGwADVCBigGgEDVCNggGoEDFCNgAGqETBANQIGqEbAANUIGKAaAQNUI2CAagQMUI2AAaoRMEA1AgaoRsAA1QgYoBoBA1QjYIBqBAxQjYABqhEwQDUCBqhGwADVCBigGgEDVCNggGoEDFCNgAGqETBANQIGqEbAANUIGKAaAQNUI2CAagQMUI2AAaoRMEA1AgaoRsAA1QgYoBoBw1of/Mz5ysegKwHDQ97/3PnFyz/9x8VXf/T3lc9BVwKGax/+7B8vXn/jXxdRAoY+CBiWPvnlP1+8/ff/LsNFwNAXAcMyTNISMPRBwOyxmMj9+a//mWbLsgQMfRAwe+oTX7p78YfFv9NcuS4BQx8EzB76wrf/evHOu/+fb1lXAoY+CJg9EkvQP37tnTRL1paAoQ8CZk985PN/unjj5OYhUVoChj4ImD3w/Df/8tASdE4JmH587It3L770vb8t/wYR8unnp07ATNjVrtySEjDbiTC52rT4YP3gF/f26hiGgJmoB3fllpSAKRe/+0f1GH/2q3+utJkqATNB6a7ckhIw5SJANlWs5KXtpkjATMy6XbklJWDKbdoCEBUT7mm7KRIwE/GoXbklJWDKPP3Cn9Jf5Y316a+9vdJ+agTMBGzalVtSAqZMTKzn9GCifvP7f620nxoBM3I5u3JLSsCU++Xv3k1/nTdWLGOn7adEwIxUl125JSVgysXQJ7emvqIkYEao667ckhIw24nhT25NuRcjYArFUnC8CHftGz/5x9ZL0DkV3yv9mckXO3dzKzZDpu2nQsAUihfglEvAbCeGsGd//k/6a11bMYcWm/PSrzEFAqaQgGGTOIOUW/HYtP0UCJhCAmZ485feXj7PWElrsQcQvZjc4WysPKXtp0DAFBIww4lgWbfvp8W5jC6HTad4CFLAFBIww4jJ9Uft+4nTymmbIUXPKrde+Nb0zicJmEICZhg5J8Rbe6HmbryLfU1p27ETMIUEzO7F/p+cinmPluZkvvL9vMne6JnFvE3afswETCEBs3sxPMqtOPiZth9KbjBGxfxS2n7MBEwhAbN7XV6oUS0NldZNSq+r79xpaw5pWwKmkIAZRs4czFW1NFTKXU2KzXlp2zETMIUEzDBiCNGlWlm67jK8i+s30vZjJWAKCZjhxFJ0brWyDb/Lprsp7eoVMIUEzHBiQ1ruOZ+oVl6wuddrTGkeRsAUEjDD6jJUijBqYfk3jjTk1JSODQiYQgJmeF2GSnF9Qtp+12JuJaemNNErYAoJmOHFRU251cL9tzG0y62pnEsSMIUETBty3oPoquLG/7T9ruXOHU1lJUnAFBIwbegyF9PCZG/uW8tM5Y3ZBEwhAdOO3PtvW7hgO3fDXSv7d7YlYAoJmHbEkYCcin0oadtdy11Jauks1TYETCEB044u76YYO2rT9ru0bytJAqaQgGlL7mHCoX+uLitJadsxEjCFBExbYvdrTrUw9MhdSWrhiMO2BEwhAdOW3HdTjJ5O2nbXcntbLSyrb0vAFBIwbeky9Bj62EDulRNT2AsjYAoJmPbknlaOi6vStruUe0fv0BPSfRAwhQRMe3L3wwx9LWXu7uMY9qVtx0bAFBIw7cl94Q69Szb3kGZLV36WEjCFBEx7cnfJfuMnw+6SzV3xauFow7YETCEB057cv8nQb86W+zzH+DdICZhCuf8kY60x/nPn/k3GEjBD97T6IGAK5f6TjLWmHDBDHyTMPTs1dBD2QcAUyv1nHmtNOWCG/tlibiWnpnA3r4AplPvPPNYa+kVYIvdvMvTPNpbn2QcBUyj3n2SsNcZ/7ty/ydA/W8yt5FS8p3XadmwETKHcf+ax1tAvwhK5y9RD/2z2wbCRgGlP7nWUQ7/DgIBhIwHTntxrEOLdCNK2u+QsEhsJmLaM6TS1gGEjAdOW3Kso3zgZ/j6YeA455T6YPSZg2hIrLjnVwjsLuHCKjQRMW3KHHS1sv3/n3bx7a4YeyvVBwBQSMO2Iu2tza+gVpLjsKqdaeIuVPgiYQgKmHblne6KGvkg79+7guFYzbTtGAqaQgGlH7v6XGEalbXctd65oCgcdg4ApJGDaED2S3DmNFrbe//i1d9KntbZaeK59EDCFBEwbco8HRA192XfIvTd4CvfxBgFTSMAMr0vvpYX9LyH3+bYQhn0QMIUEzPC69F5aWJ7OXUGKEErbjpWAKSRghtWl9xI19PmjkLuCFMOotO1YCZhCAmZYuZOlUS3s3g2598DEz5a2HSsBU0jADKfLvpeoFnovIfcM0lRWkIKAKSRghhHnc3LfIjaqld5LPO/cmsoKUhAwhQTMMHIva7qqVnovuRd9x7zSFM4gXREwhQTM7nWd2G2l9xJyD2PGruS07ZgJmEICZvfiAqbciiBq5bqDLpdhDf2+2X0TMIUEzO7lXioV1dJ9tl0mpYc+jNk3AVNIwAwj597dloZGIXdJfSonqB8kYAoJmGFs2ksSt8W11AuICdvcVa9Wf+fbEDCFBMxwblpJinBpZd7lSlxwlVtTOX/0IAFTSMAMKyZ8Y+gRqzOx8hKToy31XK7knp6OcEzbToGAKSRg2CT37FFUHNxM20+BgCkkYNgk96a9qFY2BPZNwBSKLnq8CHctd0Vi24rvlf7M5IvAyK0pnZ5OCZgRionDLjtaS0rAbCeWynNrSmePUgJmpGLFIfd0bkkJmHJd3kZlyr2XIGBGLLag1xoyCZhyXW7ai0OQafspETATEP+kfQ+ZBEy53LeGjV3JUzo5vY6AmYg4p5OzjT63BEyZLsOjKV0sdRMBMyExZMq9FmBTCZgyuSeno8fZ4sbAvgmYCYpw2LYETLmcyfepbqxLCZiJmr/0dvYhu3UlYMpt2sEbQ9no6aTtpkjATFgc/IsrAEpKwGznpon3CJfYpJk+fqoEzMTFKsV37qw/ffyoEjDbi4n3GArFvFiI3+m+9FyuCJg90XX3r4ChDwJmj3TZ/Stg6IOA2TO5u38FDH0QMHvqpknIqxIw9EHA7LFH7f4VMPRBwOy5m3b/Chj6IGBYSnf/Chj6IGC49uDuXwFDHwQMD7na/Stg6IOAYUXs/p3qJdTsloABqhEwQDUCBqhGwADVCBigGgEDVCNggGoEDFCNgAGqETBANQIGqEbAANUIGKAaAQNUI2CAagQMUI2AAaoRMEA1AgaoRsAA1QgYoBoBA1QjYIBqBAxQjYABqhEwQDUCBqhGwADVCBigGgEDVCNggGoEDFCNgAGqETBANQIGqEbAANUIGKAaAQNUI2CAagQMUI2AAaoRMEA1AgaoRsAA1QgYoBoBA1QjYIBqBAxQjYABqhEwQDUCBqhGwADVCBigGgEDVCNggGoEDFCNgAGqETBANQIGqObg8FOnn0s/CNCHg6PZ6bPpBwH6cPDEfPF0+kGAPhw8ebx4X/pBgD4c3Dq++570gwB9OIg6mi/upZ8A2NZlwMwWr6afANjSyVUPxl4YoFeH88XLlwFz+/QD6ScBtvHk7K2PLwMm6nC+eDN9AEChe7eO33zsOmCO5udfX/MggO5mi1euwyXKhjugN7PTZx8KmKhInZUHAnRwOFu8/tDw6DpgTPYCW3pocjetWFpKGwDkiN5LmikP1a3j08ft7AVKxFxumikr5Y4YoKvrjXU5dThffDf9AgBrzRavrp3YvaniwTGeWvlCAA+ITboxtZJmyMZ66vjkvXFgKf2CAPfdi9XnNDuy63Lp+uzumi8M7Ld7T8xPP5pmRueKnozhEvCAk616LmnFzXeH8/MfrvlGwB653KlbMOeSU0e3z19MvyGwH2J1udNqUUkt52WcW4K9Eb2WXuZbulTs2jM3A9O1vCdqdvZM+trfacXhpvvzM44YwBTMzu4czt56rvpwqEvFk7kMm+WBSftnYDTO7i5378/OnokFnfS1XVr/Az/EWpw+F+vxAAAAAElFTkSuQmCC";
      function TtsSectionIcon(props) {
        const size = Number(props && props.size) || 16;
        return react.createElement("img", {
          src: TTS_LOGO_DATA,
          width: size,
          height: size,
          alt: "",
          "aria-hidden": true,
          style: {
            display: "block",
            width: size + "px",
            height: size + "px",
            borderRadius: Math.max(3, Math.round(size / 4)) + "px",
            objectFit: "cover",
          },
        });
      }
      function SpeakerIcon() {
        return react.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: 16,
            height: 16,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 1.2,
            "aria-hidden": true,
          },
          react.createElement("path", {
            d: "M2.5 6v4h2.5L8 12.5v-9L5 6H2.5z",
            fill: "currentColor",
            stroke: "none",
          }),
          react.createElement("path", { d: "M10 6.2a3 3 0 0 1 0 3.6" }),
          react.createElement("path", { d: "M11.4 4.6a5 5 0 0 1 0 6.8" }),
        );
      }
      function HeadphonesIcon() {
        return react.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: 15,
            height: 15,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 1.4,
            "aria-hidden": true,
          },
          react.createElement("path", { d: "M3 9a5 5 0 0 1 10 0" }),
          react.createElement("path", {
            d: "M2.5 8.5v3a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-2a.5.5 0 0 0-.5.5z",
            fill: "currentColor",
            stroke: "none",
          }),
          react.createElement("path", {
            d: "M13.5 8.5v3a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-3a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5z",
            fill: "currentColor",
            stroke: "none",
          }),
        );
      }
      function EqualizerIcon() {
        return react.createElement(
          "span",
          { className: "dsh-tts-eq", "aria-hidden": true },
          react.createElement("span", { className: "dsh-tts-eq-bar" }),
          react.createElement("span", { className: "dsh-tts-eq-bar" }),
          react.createElement("span", { className: "dsh-tts-eq-bar" }),
        );
      }
      function PauseIcon() {
        return react.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: 15,
            height: 15,
            fill: "currentColor",
            "aria-hidden": true,
          },
          react.createElement("rect", { x: 4.2, y: 3, width: 2.6, height: 10, rx: 1 }),
          react.createElement("rect", { x: 9.2, y: 3, width: 2.6, height: 10, rx: 1 }),
        );
      }
      function PlayIcon() {
        return react.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: 15,
            height: 15,
            fill: "currentColor",
            "aria-hidden": true,
          },
          react.createElement("path", {
            d: "M5 3.4v9.2c0 .7.8 1.1 1.4.7l6.6-4.6c.5-.4.5-1.1 0-1.5L6.4 2.7c-.6-.4-1.4 0-1.4.7z",
          }),
        );
      }
      function DownloadIcon() {
        return react.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: 15,
            height: 15,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 1.4,
            "aria-hidden": true,
          },
          react.createElement("path", { d: "M8 2.5v7" }),
          react.createElement("path", { d: "M5 6.5l3 3 3-3" }),
          react.createElement("path", { d: "M3 11v1.5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V11" }),
        );
      }
      function StopIcon() {
        return react.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: 13,
            height: 13,
            fill: "currentColor",
            "aria-hidden": true,
          },
          react.createElement("rect", { x: 3.5, y: 3.5, width: 9, height: 9, rx: 1.6 }),
        );
      }
      function OutlineIcon() {
        return react.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: 14,
            height: 14,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 1.3,
            strokeLinecap: "round",
            "aria-hidden": true,
          },
          react.createElement("path", { d: "M5.5 4h8" }),
          react.createElement("path", { d: "M5.5 8h8" }),
          react.createElement("path", { d: "M5.5 12h8" }),
          react.createElement("path", { d: "M2.5 4h.01" }),
          react.createElement("path", { d: "M2.5 8h.01" }),
          react.createElement("path", { d: "M2.5 12h.01" }),
        );
      }
      function SpinnerIcon() {
        return react.createElement("span", {
          className: "dsh-tts-spinner",
          "aria-hidden": true,
        });
      }

      // ------------------------------------------------------------------
      // TtsButton — one button primitive for plugin-owned actions.
      // Variants: secondary (default) / primary / ghost / danger.
      // Sizes: sm (28px, default) / field (32px) / xs (24px).
      // Shape/height/radius/focus follow the shell's Button.sm spec; anything
      // still built with raw <button className="dsh-tts-btn ..."> shares the
      // same classes and rules.
      // ------------------------------------------------------------------
      const TtsButton = props => {
        const p = Object.assign({}, props);
        const variant = p.variant || "secondary";
        const size = p.size || "sm";
        delete p.variant;
        delete p.size;
        delete p.className;
        delete p.children;
        const cls = [
          "dsh-tts-btn",
          "dsh-tts-btn-" + variant,
          size !== "sm" ? "dsh-tts-btn-" + size : "",
          props.className || "",
        ].filter(Boolean).join(" ");
        return react.createElement(
          "button",
          Object.assign({ type: "button", className: cls }, p),
          props.children,
        );
      };

      // ------------------------------------------------------------------
      // TtsDialog — modal shell for plugin-owned pickers / libraries.
      // Renders the backdrop + card, traps Tab inside the card, closes on Esc
      // or backdrop click, moves initial focus into the path input (when
      // present) and restores focus to the opener on unmount.
      // ------------------------------------------------------------------
      const TtsDialog = props => {
        const cardRef = react.useRef(null);
        const onCloseRef = react.useRef(props.onClose);
        onCloseRef.current = props.onClose;
        react.useEffect(() => {
          const card = cardRef.current;
          if (!card) return undefined;
          const prev = document.activeElement;
          const focusables = () => Array.from(card.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          )).filter(el => !el.getClientRects || el.getClientRects().length > 0);
          const prefer = card.querySelector(".dsh-tts-disc-picker-input") || card.querySelector("[data-autofocus]") || card;
          try { prefer.focus({ preventScroll: true }); } catch (e) { try { prefer.focus(); } catch (e2) {} }
          const onKey = e => {
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              if (onCloseRef.current) onCloseRef.current();
              return;
            }
            if (e.key !== "Tab") return;
            const list = focusables();
            if (!list.length) {
              e.preventDefault();
              try { card.focus(); } catch (err) {}
              return;
            }
            const first = list[0];
            const last = list[list.length - 1];
            const active = document.activeElement;
            if (e.shiftKey) {
              if (active === first || active === card || !card.contains(active)) {
                e.preventDefault();
                try { last.focus(); } catch (err) {}
              }
            } else if (active === last || !card.contains(active)) {
              e.preventDefault();
              try { first.focus(); } catch (err) {}
            }
          };
          const onFocusIn = e => {
            if (card.contains(e.target)) return;
            const list = focusables();
            try { (list[0] || card).focus({ preventScroll: true }); } catch (err) {}
          };
          document.addEventListener("keydown", onKey, true);
          document.addEventListener("focusin", onFocusIn, true);
          return () => {
            document.removeEventListener("keydown", onKey, true);
            document.removeEventListener("focusin", onFocusIn, true);
            try { if (prev && prev.focus && document.contains(prev)) prev.focus({ preventScroll: true }); } catch (e) {}
          };
        }, []);
        return react.createElement(
          "div",
          {
            className: "dsh-tts-disc-picker",
            onClick: e => { if (e.target === e.currentTarget && onCloseRef.current) onCloseRef.current(); },
          },
          react.createElement(
            "div",
            {
              ref: cardRef,
              className: "dsh-tts-disc-picker-card" + (props.className ? " " + props.className : ""),
              style: props.style,
              role: "dialog",
              "aria-modal": "true",
              "aria-label": props.label || undefined,
              tabIndex: -1,
            },
            props.children,
          ),
        );
      };

      // ---------- styles ----------
      const CSS =
        ".dsh-tts-toggle{width:28px;height:28px;flex:none;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:transparent;border:none;border-radius:999px;corner-shape:round;place-items:center;display:grid}" +
        ".dsh-tts-toggle:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-toggle[data-active]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        // Auto-read toggle is a composer seat, not a settings pill: same 28px
        // height/radius, transparent by default, filled on hover and when on.
        ".dsh-tts-auto-pill{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:28px;padding:0 9px;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:13px;font-weight:500;line-height:20px;white-space:nowrap;cursor:pointer;flex:none;order:1;transition:background-color .12s ease,color .12s ease,box-shadow .12s ease}" +
        ".dsh-tts-auto-pill:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-auto-pill[data-active]{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-button-ghost-active-fill);box-shadow:inset 0 0 0 1px var(--dsw-alias-button-ghost-active-border)}" +
        ".dsh-tts-auto-pill[data-active]:hover{background:var(--dsw-alias-button-ghost-active-fill);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-auto-pill:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-auto-icon{display:inline-flex;align-items:center;justify-content:center;flex:none}" +
        ".dsh-tts-auto-label{font-size:inherit;line-height:inherit}" +
        'div[class*="_tools"]>.dsh-tts-auto-pill{order:1}' +
        'div[class*="_tools"]>div[class*="_modes"]{order:2}' +
        'div[class*="_tools"]>.dsh-tts-toggle{order:1}' +
        ".dsh-tts-action{width:28px;height:28px;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:transparent;border:none;border-radius:999px;corner-shape:round;justify-content:center;align-items:center;padding:6px;display:inline-flex}" +
        ".dsh-tts-action:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-action:disabled{cursor:default;opacity:.4}" +
        ".dsh-tts-action:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-action[data-active]{color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-mini{display:inline-flex;align-items:center;gap:2px}" +
        ".dsh-tts-mini .dsh-tts-action{width:26px;height:26px;padding:5px}" +
        // Selection chip: shell menu surface + elevation so it reads as an
        // extension of the host's copy/quote toolbar in light and dark themes.
        ".dsh-tts-sel-wrap{position:fixed;z-index:1200;transform:translateX(-50%);pointer-events:auto}" +
        ".dsh-tts-sel-btn{box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px 0 10px;border:none;border-radius:999px;corner-shape:round;background:var(--dsw-menu-surface-fill);backdrop-filter:var(--dsw-menu-backdrop-filter);-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter);color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;line-height:20px;font-family:inherit;cursor:pointer;box-shadow:var(--dsw-elevation-prominent);white-space:nowrap;animation:dsh-tts-sel-in .14s cubic-bezier(.2,.8,.2,1);transition:background-color .12s ease,transform .1s ease}" +
        ".dsh-tts-sel-btn:hover{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-sel-btn:active{transform:scale(.97)}" +
        ".dsh-tts-sel-btn:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}" +
        ".dsh-tts-sel-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;color:var(--dsw-alias-label-secondary);transition:color .12s ease}" +
        ".dsh-tts-sel-btn:hover .dsh-tts-sel-icon{color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-sel-label{display:inline-block}" +
        "@keyframes dsh-tts-sel-in{from{opacity:0;transform:translateY(3px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}" +
        // Shared tooltip layer (portal to <body>, fixed positioning): works on
        // hover AND keyboard focus, never clipped by overflow/stacking contexts.
        ".dsh-tts-tooltip{position:fixed;z-index:4000;max-width:260px;padding:5px 8px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l2);box-shadow:var(--dsw-shadow-lv3,0 2px 8px rgba(0,0,0,.2));font-size:12px;line-height:16px;white-space:normal;word-break:break-word;pointer-events:none;animation:dsh-tts-tip-in .12s ease-out}" +
        "@keyframes dsh-tts-tip-in{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:none}}" +
        ".dsh-tts-eq{width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;gap:2px}" +
        ".dsh-tts-eq-bar{width:2.5px;border-radius:1px;background:currentColor;height:6px;animation:dsh-tts-eq-bounce .9s ease-in-out infinite}" +
        ".dsh-tts-eq-bar:nth-child(1){animation-delay:0s}" +
        ".dsh-tts-eq-bar:nth-child(2){animation-delay:.15s}" +
        ".dsh-tts-eq-bar:nth-child(3){animation-delay:.3s}" +
        "@keyframes dsh-tts-eq-bounce{0%,100%{height:5px}50%{height:13px}}" +
        ".dsh-tts-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:3000;display:flex;align-items:center;gap:10px;width:max-content;max-width:min(640px,calc(100vw - 48px));padding:12px 16px;border-radius:var(--dsw-radius-lg);font-size:14px;line-height:22px;color:var(--dsw-alias-toast-label);background:var(--dsw-alias-toast-bg);border:0;box-shadow:var(--dsw-shadow-lv3);pointer-events:auto;animation:dsh-tts-toast-in .16s ease-out}" +
        // the shell toast draws no border, so state rides a leading dot instead of a stroke
        '.dsh-tts-toast::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;corner-shape:round;background:currentColor;opacity:.85}' +
        ".dsh-tts-toast-ok::before{background:var(--dsw-alias-state-success-primary,#22c55e);opacity:1}" +
        ".dsh-tts-toast-error::before{background:var(--dsw-alias-state-error-primary,#ec1313);opacity:1}" +
        ".dsh-tts-toast-warn::before{background:var(--dsw-alias-state-warn-primary,#f59e0b);opacity:1}" +
        ".dsh-tts-toast-text{flex:1;min-width:0;white-space:pre-line;color:var(--dsw-alias-toast-label)}" +
        ".dsh-tts-toast-action{flex:none;padding:0;border:0;background:none;color:var(--dsw-static-deepseek-400);font:inherit;cursor:pointer;white-space:nowrap;margin-inline:3px}" +
        ".dsh-tts-toast-action:hover{opacity:.88}" +
        ".dsh-tts-toast-close{flex:none;box-sizing:border-box;width:28px;height:28px;padding:0;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-toast-label);opacity:.7;cursor:pointer;font-size:13px;line-height:1}" +
        ".dsh-tts-toast-close:hover{opacity:1;background:rgba(255,255,255,.12)}" +
        // shell.overlay sits at z-index 20, below the settings Modal (1000), so a toast
        // raised from inside a dialog was painted under it. Lift the overlay layer only
        // while a toast is mounted, so nothing else in that layer changes order.
        ".dsh-tts-toast-action:focus-visible,.dsh-tts-toast-close:focus-visible{outline:2px solid var(--dsw-alias-toast-label);outline-offset:2px;border-radius:var(--dsw-radius-xs)}" +
        '[class*="overlayLayer"]:has(>.dsh-tts-toast),[class*="overlayLayer"]:has(.dsh-tts-toast){z-index:1100}' +
        "@keyframes dsh-tts-toast-in{from{opacity:0;transform:translate(-50%,6px)}to{opacity:1;transform:translate(-50%,0)}}" +
        // Copied verbatim from primitives/lib/Switch.module.css. Not a re-draw
        // from screenshots: box-sizing MUST be border-box here because the
        // plugin's own rules are content-box, and with content-box the 2px
        // padding inflates the track to 40x24 — the radius then reads as 12
        // instead of 10 and the thumb sits 2px off centre. corner-shape:round
        // opts the capsule and the circular thumb out of the shell's global
        // superellipse, without it a 999px radius renders as a squircle.
        ".dsh-tts-switch{box-sizing:border-box;position:relative;flex:0 0 auto;margin-left:auto;width:36px;height:20px;padding:2px;border:0;border-radius:999px;corner-shape:round;background:var(--dsw-alias-border-l3);cursor:pointer}" +
        ".dsh-tts-switch[aria-checked=true]{background:var(--dsw-alias-brand-primary)}" +
        ".dsh-tts-switch:disabled{cursor:default;opacity:.5}" +
        ".dsh-tts-switch:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}" +
        ".dsh-tts-switch-thumb{display:block;width:16px;height:16px;border-radius:50%;corner-shape:round;background:var(--dsw-alias-label-primary-foreground);transition:transform 120ms ease}" +
        ".dsh-tts-switch[aria-checked=false] .dsh-tts-switch-thumb{background:var(--dsw-alias-switch-thumb)}" +
        ".dsh-tts-switch[aria-checked=true] .dsh-tts-switch-thumb{transform:translateX(16px)}" +
        // label + hint on the left, switch pinned right — same rhythm as a
        // shell settings row, without the surrounding card
        ".dsh-tts-switch-row{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:2px 0}" +
        ".dsh-tts-switch-row-text{min-width:0}" +
        ".dsh-tts-switch-row-label{font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary);min-width:0}" +
        ".dsh-tts-switch-row-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);margin-top:2px}" +
        // indent only via margin (plugin styles are content-box, so padding
        // would widen the block past the panel); the hairline sits in that
        // margin as a pseudo element and costs no layout width
        ".dsh-tts-switch-group{position:relative;display:flex;flex-direction:column;gap:6px;margin:0 0 4px 14px}" +
        ".dsh-tts-switch-group::before{content:\"\";position:absolute;left:-14px;top:3px;bottom:3px;width:1px;background:var(--dsw-alias-border-l2)}" +
        ".dsh-tts-settings{display:flex;flex-direction:column;position:relative}" +
        // global drag overlay: spans the whole settings panel while an audio file
        // is dragged over it (Index/Cosy only)
        ".dsh-tts-dropoverlay{position:absolute;inset:0;z-index:950;pointer-events:none;display:flex;align-items:center;justify-content:center;border-radius:var(--dsw-radius-lg);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 10%,transparent);border:2px dashed var(--dsw-alias-state-business-primary)}" +
        ".dsh-tts-dropoverlay-inner{box-sizing:border-box;padding:10px 16px;border-radius:var(--dsw-radius-md);background:var(--dsw-menu-surface-fill);color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px;font-family:inherit;box-shadow:0 2px 12px rgba(0,0,0,.18)}" +
        ".dsh-tts-module{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:16px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2)}" +
        ".dsh-tts-module:last-child{border-bottom:none}" +
        // A row immediately followed by a bordered provider card must not draw its
        // own bottom hairline: the two strokes land on the same pixel (gap:0) and
        // read as a doubled / broken border. The card's own border closes the group.
        // :not(.dsh-tts-rvc) matters — RVC renders two cards back to back, and the
        // first one must keep its bottom stroke (see the spacing rule below).
        ".dsh-tts-module:not(.dsh-tts-rvc):has(+ .dsh-tts-rvc){border-bottom:none}" +
        ".dsh-tts-module-stack{flex-direction:column;align-items:stretch;gap:10px}" +
        ".dsh-tts-fold{display:block;padding:16px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2)}" +
        ".dsh-tts-fold>summary{display:flex;align-items:center;justify-content:space-between;gap:24px;list-style:none;cursor:pointer;user-select:none}" +
        ".dsh-tts-fold>summary::-webkit-details-marker{display:none}" +
        ".dsh-tts-fold>summary::after{content:'';flex:none;width:0;height:0;border-left:4px solid currentColor;border-top:3.5px solid transparent;border-bottom:3.5px solid transparent;transition:transform .15s ease;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-fold[open]>summary::after{transform:rotate(90deg)}" +
        ".dsh-tts-fold>summary:hover .dsh-tts-module-title{color:var(--dsw-alias-brand-primary)}" +
        ".dsh-tts-fold>summary>.dsh-tts-fold-hint{flex:none;white-space:nowrap;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-fold-body{margin-top:12px}" +
        ".dsh-tts-fold-open-hint{display:inline}" +
        ".dsh-tts-fold-close-hint{display:none}" +
        ".dsh-tts-fold[open] .dsh-tts-fold-open-hint{display:none}" +
        ".dsh-tts-fold[open] .dsh-tts-fold-close-hint{display:inline}" +
        ".dsh-tts-module-info{min-width:0}" +
        ".dsh-tts-module-title{font-size:14px;line-height:20px;color:var(--dsw-alias-label-primary)}" +
        // a stacked module opens a group, so its heading takes the shell's section title
        // tier (16/24/500) instead of the 14/20 row-title tier
        ".dsh-tts-module-stack>.dsh-tts-module-info>.dsh-tts-module-title{font-size:16px;line-height:24px;font-weight:500}" +
        ".dsh-tts-module-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin-top:4px}" +
        // ---- design tokens: mirror the shell's Input.module.css / Menu.module.css
        // verbatim. 32px height, radius-md (12px), half-pixel border-l4, layer-1
        // fill — the earlier 30px / 8px / 1px / layer-3 version was eyeballed from
        // screenshots and read as a different product next to real shell fields.
        ".dsh-tts-ctl{box-sizing:border-box;height:32px;padding:0 8px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:14px;line-height:22px;transition:border-color .15s ease}" +
        ".dsh-tts-ctl:focus{outline:none;border-color:var(--dsw-alias-state-business-primary)}" +
        ".dsh-tts-ctl:disabled{opacity:.5;cursor:default}" +
        // custom select — trigger
        ".dsh-tts-dd{position:relative;display:flex;align-items:center;flex:1;min-width:0;max-width:300px}" +
        // inside a field row the picker must match the text inputs beside it
        ".dsh-tts-rvc-row>.dsh-tts-dd{max-width:none}" +
        // inside a settings row the dropdown keeps a stable width so the three
        // pickers line up on both edges (content-sized widths looked ragged)
        ".dsh-tts-module>.dsh-tts-dd{flex:0 0 auto;width:auto;max-width:min(240px,62%);min-width:0}" +
        ".dsh-tts-dd-wide{max-width:100%}" +
        // Two shapes, because the shell uses two. On a settings row the picker is
        // PermissionRow's .selector (dsh-client-ui-permission-presets): 36px,
        // radius-md, NO border, and a default --dsw-alias-bg-module-platform fill
        // (the light-grey block in the shell's permission row). The transparent
        // 28px .trigger / AgentPresetSeat belongs to the composer's current-session
        // control, NOT to a settings row — using it here is why our picker read as
        // bare text. Inside a form field the picker is a field, i.e. the same box as
        // the Input beside it.
        ".dsh-tts-dd-trigger{box-sizing:border-box;display:inline-flex;align-items:center;gap:12px;width:100%;min-width:0;height:36px;padding:0 14px;border:none;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;font-weight:400;line-height:22px;cursor:pointer;transition:background-color .12s ease}" +
        ".dsh-tts-dd-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}" +
        // field shape: identical box to .dsh-tts-rvc-input, so a picker and an input on
        // the same row share a baseline and a border weight. gap is reset because the
        // settings-row selector uses the roomier 12px label/chevron gap.
        ".dsh-tts-rvc-row .dsh-tts-dd-trigger{height:32px;padding:0 8px;gap:4px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:14px;font-weight:400;line-height:22px}" +
        ".dsh-tts-rvc-row .dsh-tts-dd-trigger:hover{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-rvc-row .dsh-tts-dd-trigger[aria-expanded=true]{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-state-business-primary)}" +
        ".dsh-tts-dd-trigger:focus-visible{outline:none;box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary))}" +
        // PermissionRow.selector:disabled only changes the cursor; keep the fill.
        ".dsh-tts-dd-trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}" +
        ".dsh-tts-dd-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}" +
        // .oY77xG_chevron is just {flex:none} — the chevron inherits the primary ink.
        ".dsh-tts-dd-caret{flex:none;width:14px;height:14px;color:inherit;transition:transform .12s}" +
        ".dsh-tts-dd-trigger[aria-expanded=true] .dsh-tts-dd-caret{transform:rotate(180deg)}" +
        // custom select — floating panel (translucent material + hairline shadow,
        // same recipe as the shell's role=menu surface)
        ".dsh-tts-dd-menu{position:absolute;left:0;z-index:1100;box-sizing:border-box;min-width:100%;width:max-content;max-width:min(420px,calc(100vw - 32px));padding:4px;border:0;border-radius:var(--dsw-radius-lg);background:var(--dsw-menu-surface-fill);backdrop-filter:var(--dsw-menu-backdrop-filter);-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter);box-shadow:var(--dsw-elevation-prominent);max-height:310px;overflow:auto;overscroll-behavior:contain;animation:dsh-tts-dd-in .12s cubic-bezier(.4,0,.2,1)}" +
        ".dsh-tts-dd-menu[data-side=up]{top:auto;bottom:calc(100% + 6px);animation-name:dsh-tts-dd-in-up}" +
        ".dsh-tts-dd-menu[data-side=down]{top:calc(100% + 6px)}" +
        // PermissionRow passes align:"end" to PopupSelect: the surface grows to the
        // LEFT from the trigger's right edge, so long option labels never spill out
        // of the settings dialog. Only a settings-row picker is right-aligned;
        // a field picker stays left-aligned to the input it belongs to.
        ".dsh-tts-module>.dsh-tts-dd .dsh-tts-dd-menu{left:auto;right:0}" +
        // Weight pickers group by speaker and fold long epoch lists; a taller
        // menu keeps the group headers + "show all" row visible without hunting.
        ".dsh-tts-dd-tall .dsh-tts-dd-menu{max-height:min(64vh,460px)}" +
        "@keyframes dsh-tts-dd-in{from{opacity:0;transform:translateY(-3px) scale(.985)}to{opacity:1;transform:none}}" +
        "@keyframes dsh-tts-dd-in-up{from{opacity:0;transform:translateY(3px) scale(.985)}to{opacity:1;transform:none}}" +
        ".dsh-tts-dd-sep{display:flex;align-items:center;gap:6px;padding:6px 8px 2px;cursor:default;user-select:none}" +
        ".dsh-tts-dd-sep::before,.dsh-tts-dd-sep::after{content:'';flex:1;height:0.5px;background:var(--dsw-alias-border-l2)}" +
        ".dsh-tts-dd-sep-label{flex:none;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);letter-spacing:.02em}" +
        ".dsh-tts-dd-item{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;min-height:34px;padding:6px 8px;border:none;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer;white-space:nowrap}" +        ".dsh-tts-dd-item:hover,.dsh-tts-dd-item[data-active]{background:var(--dsw-alias-interactive-bg-hover)}" +
        ".dsh-tts-dd-item:focus-visible{background:var(--dsw-alias-interactive-bg-hover);outline:none}" +
        ".dsh-tts-dd-item[data-selected]{font-weight:500}" +
        ".dsh-tts-dd-item-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}" +
        ".dsh-tts-dd-item-hint{margin-left:auto;font-size:11px;font-weight:400;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-dd-item-act{color:var(--dsw-alias-label-secondary);border-top:0.5px solid var(--dsw-alias-border-l2)}" +
        ".dsh-tts-dd-item-act .dsh-tts-dd-item-text{font-size:12px}" +
        ".dsh-tts-dd-header{position:sticky;top:0;z-index:1;padding:2px 2px 6px;background:var(--dsw-menu-surface-fill)}" +
        ".dsh-tts-dd-search{width:100%}" +
        ".dsh-tts-dd-check{flex:none;width:16px;height:16px;color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-preview-row{display:flex;align-items:center;gap:8px;width:100%}" +
        ".dsh-tts-preview-input{box-sizing:border-box;flex:1;min-width:0;height:32px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);padding:0 8px;font-size:14px;font-family:inherit}" +
        ".dsh-tts-preview-input:hover{border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-preview-input:focus-visible{border-color:var(--dsw-alias-state-business-primary);outline:none}" +
        ".dsh-tts-preview-bar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:0}" +
        ".dsh-tts-preview-bar-input{flex:1;min-width:160px;height:32px;font-size:14px}" +
        ".dsh-tts-preview-bar>.dsh-tts-btn{height:32px;padding:0 12px;font-size:14px;line-height:22px;border-radius:var(--dsw-radius-md)}" +
        ".dsh-tts-preview-missing{display:flex;align-items:center;flex-wrap:wrap;gap:4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-preview-chip{border:0.5px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:16px;padding:2px 8px;border-radius:999px;cursor:pointer}" +
        ".dsh-tts-preview-chip:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}" +
        ".dsh-tts-preview-chip:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-field-flash{animation:dsh-tts-field-flash 1.35s ease}" +
        "@keyframes dsh-tts-field-flash{0%,100%{background:transparent}20%,60%{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}}" +
        // Text preprocessing rules (issue #6): rows follow the settings-row
        // grid (32px inputs, radius-md, hairline borders), pattern column is
        // monospace so regex metacharacters stay countable at a glance.
        ".dsh-tts-prep-list{display:flex;flex-direction:column;gap:8px;width:100%}" +
        ".dsh-tts-prep-row{display:flex;align-items:center;gap:8px;width:100%}" +
        ".dsh-tts-prep-input{box-sizing:border-box;height:32px;min-width:0;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);padding:0 8px;font-size:13px;line-height:20px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}" +
        ".dsh-tts-prep-input:hover{border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-prep-input:focus-visible{border-color:var(--dsw-alias-state-business-primary);outline:none}" +
        ".dsh-tts-prep-row .dsh-tts-prep-pattern{flex:3}" +
        ".dsh-tts-prep-row .dsh-tts-prep-replace{flex:2}" +
        ".dsh-tts-prep-row[data-invalid='true'] .dsh-tts-textin{border-color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        ".dsh-tts-rvc-row .dsh-tts-textin{flex:1 1 0;min-width:0}" +
        ".dsh-tts-prep-invalid{flex:none;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary,#ec1313);white-space:nowrap}" +
        ".dsh-tts-prep-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
        ".dsh-tts-prep-hint{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-prep-empty{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-prep-test{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-prep-test-label{color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-prep-test-out{margin-top:4px;color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-spinner{width:15px;height:15px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:dsh-tts-spin .8s linear infinite}" +
        "@keyframes dsh-tts-spin{to{transform:rotate(360deg)}}" +
        ".dsh-tts-error{font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary,#ec1313);padding:2px 4px 0;white-space:pre-line}" +
        // Actionable error box: two-line clamp + copy/retry/jump/diagnose.
        ".dsh-tts-errbox{border:0.5px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#ec1313) 32%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ec1313) 6%,transparent);border-radius:var(--dsw-radius-md);padding:8px 10px;margin:4px 0;min-width:0}" +
        ".dsh-tts-errbox-text{font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary);white-space:pre-line;overflow-wrap:anywhere}" +
        ".dsh-tts-errbox-clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
        ".dsh-tts-errbox-actions{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}" +
        ".dsh-tts-errbox-next{margin-top:6px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}" +
        // Local service launcher: collapsed by default, one line of status.
        ".dsh-tts-svc{margin-top:8px;border-top:0.5px solid var(--dsw-alias-border-l2);padding-top:6px}" +
        ".dsh-tts-svc summary{font-size:12px}" +
        ".dsh-tts-svc summary .dsh-tts-dot{width:7px;height:7px;margin-right:6px}" +
        ".dsh-tts-svc-body{display:flex;flex-direction:column;gap:8px;margin:6px 0 2px}" +
        ".dsh-tts-svc-actions{display:flex;flex-wrap:wrap;gap:6px;margin-left:120px}" +
        ".dsh-tts-svc-msg{margin-left:120px}" +
        ".dsh-tts-svc-logbox{margin-left:120px;min-width:0}" +
        ".dsh-tts-svc-loglabel{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);margin-bottom:2px}" +
        ".dsh-tts-svc-log{margin:0;max-height:110px;overflow:auto;padding:6px 8px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;white-space:pre-wrap;overflow-wrap:anywhere}" +
        ".dsh-tts-status{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);padding:0}" +
        ".dsh-tts-rvc{background:var(--dsw-alias-settings-card-fill);border:0.5px solid var(--dsw-alias-settings-card-stroke);border-radius:var(--dsw-radius-xl);padding:12px 16px}" +
        // Plugin-owned surfaces: top-level cards mirror the provider card
        // (settings-card fill/stroke, radius-xl); lighter readouts/callouts use
        // the module-platform fill with radius-lg. No hand-picked borders/radii.
        ".dsh-tts-card{background:var(--dsw-alias-settings-card-fill);border:0.5px solid var(--dsw-alias-settings-card-stroke);border-radius:var(--dsw-radius-xl);padding:12px 16px}" +
        ".dsh-tts-callout{background:var(--dsw-alias-bg-module-platform);border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);padding:10px 12px}" +
        // RVC / Index-TTS2 panels stack two cards with no wrapper gap. Without a
        // margin their bottom and top strokes touch; 12px is a shell settings gap.
        ".dsh-tts-rvc + .dsh-tts-rvc{margin-top:12px}" +
        ".dsh-tts-onboard-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-onboard-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin-top:2px}" +
        ".dsh-tts-onboard-steps{font-size:12px;line-height:20px;color:var(--dsw-alias-label-tertiary);margin-top:6px;white-space:pre-line}" +
        ".dsh-tts-onboard-cmd{margin:8px 0 0;padding:8px 10px;background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);font-size:11px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:pre-wrap;overflow:auto;max-height:160px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}" +
        // Required-field convention: mark required only, never badge every
        // optional field — six grey "选填" pills were pure noise. GOV.UK and
        // USWDS both recommend highlighting just the minority case.
        ".dsh-tts-req{color:var(--dsw-alias-state-error-primary,#ec1313);margin-left:2px;font-weight:600}" +
        ".dsh-tts-formhint{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);margin-top:2px}" +
        // kept out of the default view: one-line summary, full text on click
        ".dsh-tts-field{margin:12px 0}" +
        ".dsh-tts-rvc-row{display:flex;align-items:center;gap:10px;min-width:0}" +
        ".dsh-tts-profile-panel{display:flex;flex-direction:column;gap:10px}" +
        ".dsh-tts-profile-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin:0}" +
        ".dsh-tts-profile-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
        ".dsh-tts-profile-name{font-size:12px;font-weight:600;min-width:72px}" +
        ".dsh-tts-profile-bind{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-right:auto}" +
        ".dsh-tts-profile-empty{font-size:12px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-rvc-label{flex:none;width:110px;font-size:12px;color:var(--dsw-alias-label-secondary);text-align:right}" +
        // Indent a field note to the control column: label width 110px + the
        // row's 10px gap. Using just 110px left it 10px behind the input's left
        // edge, which reads as a crooked second line under every field.
        ".dsh-tts-note{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin:4px 0 0 120px}" +
        ".dsh-tts-field-note{margin-left:120px}" +
        // A slider is an ordinary settings row, not a section heading. It keeps
        // the 110px right-aligned label, starts its control at the same 120px x
        // as every input / picker, and keeps its hint indented to that column.
        // The track and its scale are packed into one 32px field box below, so
        // the row also shares the dropdown row's height and centre line.
        ".dsh-tts-rvc-row:has(>.dsh-tts-slider){min-height:32px}" +
        ".dsh-tts-rvc-input{box-sizing:border-box;flex:1;min-width:0;height:32px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);padding:0 8px;font-size:14px;line-height:22px;font-family:inherit;transition:border-color .15s ease}" +
        ".dsh-tts-rvc-input:hover{border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-rvc-input:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-rvc-input::placeholder{color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-rvc-input-num{flex:none;max-width:96px}" +
        // Reference transcripts: show 2-3 lines (auto-grow between them).
        ".dsh-tts-rvc-textarea{height:auto;min-height:53px;max-height:75px;padding:4px 8px;resize:none;overflow-y:auto}" +
        // unified text input: one control for every free-text field
        ".dsh-tts-textin{display:flex;align-items:center;gap:6px;box-sizing:border-box;flex:1 1 0;min-width:0;height:32px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);padding:0 8px;transition:border-color .15s ease}" +
        ".dsh-tts-textin:hover{border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-textin:focus-within{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-textin.error{border-color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        ".dsh-tts-textin-input{flex:1 1 0;min-width:0;width:100%;height:100%;border:0;outline:none;background:transparent;color:inherit;font-size:14px;line-height:22px;font-family:inherit;padding:0}" +
        ".dsh-tts-textin-clear{flex:none;width:18px;height:18px;padding:0;border:0;border-radius:999px;background:var(--dsw-alias-bg-layer-3,rgba(127,127,127,.16));color:var(--dsw-alias-label-tertiary);font-size:14px;line-height:16px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .12s ease,color .12s ease}" +
        ".dsh-tts-textin-clear:hover{background:var(--dsw-alias-state-error-primary,#ec1313);color:#fff}" +
        ".dsh-tts-textin-suffix{flex:none;display:flex;align-items:center}" +
        ".dsh-tts-textin-suffix .dsh-tts-btn{height:32px;padding:0 12px;border-radius:var(--dsw-radius-md);font-size:14px;line-height:22px}" +
        ".dsh-tts-path{flex:1;min-width:0;display:flex;align-items:center;gap:6px}" +
        ".dsh-tts-dirfield{display:flex;align-items:center;box-sizing:border-box;flex:1 1 0;min-width:0;height:32px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);padding:0 8px;font-family:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer;transition:border-color .15s ease}" +
        ".dsh-tts-dirfield:hover{border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-dirfield:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-dirfield-path{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}" +
        ".dsh-tts-dirfield::after{content:'▾';flex:none;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1}" +
        ".dsh-tts-dirfield-empty .dsh-tts-dirfield-path{color:var(--dsw-alias-label-tertiary);font-family:inherit}" +
        ".dsh-tts-weights-actions{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px 120px}" +
        ".dsh-tts-weights-search{display:flex;align-items:center;gap:6px;margin:0 0 8px 120px}" +
        ".dsh-tts-weights-search .dsh-tts-textin{flex:1;min-width:0}" +
        ".dsh-tts-weights-current{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;margin:2px 0 0 120px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-weights-current-value{color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;min-width:0}" +
        ".dsh-tts-weights-current-warn{color:var(--dsw-alias-state-warning-primary,#b26a00)}" +
        ".dsh-tts-recent{margin:-2px 0 10px 120px}" +
        ".dsh-tts-recent-label{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);margin-bottom:4px}" +
        ".dsh-tts-recent-list{display:flex;flex-wrap:wrap;gap:6px}" +
        ".dsh-tts-voice-row{display:flex;flex-direction:column;gap:6px;padding:8px;border-bottom:0.5px solid var(--dsw-alias-border-l2)}" +
        ".dsh-tts-voice-row:last-child{border-bottom:none}" +
        ".dsh-tts-voice-row-active{background:var(--dsw-alias-interactive-bg-hover)}" +
        ".dsh-tts-voice-head{display:flex;align-items:center;gap:8px;min-width:0}" +
        ".dsh-tts-voice-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-voice-badges{display:flex;flex-wrap:wrap;gap:4px;flex:none}" +
        ".dsh-tts-voice-badge{font-size:11px;line-height:16px;padding:1px 7px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l3);color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-layer-1)}" +
        ".dsh-tts-voice-badge-warn{color:var(--dsw-alias-state-warning-primary,#b26a00);border-color:currentColor}" +
        ".dsh-tts-voice-badge-error{color:var(--dsw-alias-state-error-primary,#ec1313);border-color:currentColor}" +
        ".dsh-tts-voice-actions{display:flex;flex-wrap:wrap;gap:6px}" +
        // upload drop zone: click to browse or drag a file in (replaces the raw
        // <input type=file>); dashed hairline mirrors the official empty-card look
        ".dsh-tts-dropzone{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-width:0;box-sizing:border-box;padding:14px 16px;" +
          "border:1px dashed var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);corner-shape:round;" +
          "background:var(--dsw-alias-bg-module-platform);cursor:pointer;user-select:none;" +
          "transition:border-color .15s ease,background .15s ease,color .15s ease}" +
        ".dsh-tts-dropzone:hover{border-color:var(--dsw-alias-border-l3,var(--dsw-alias-border-l2))}" +
        ".dsh-tts-dropzone:focus-visible{outline:none;border-color:var(--dsw-alias-brand-primary)}" +
        ".dsh-tts-dropzone-drag{border-color:var(--dsw-alias-brand-primary);border-style:solid;background:var(--dsw-alias-bg-module-platform)}" +
        ".dsh-tts-dropzone-drag .dsh-tts-dropzone-icon,.dsh-tts-dropzone-drag .dsh-tts-dropzone-text{color:var(--dsw-alias-brand-primary)}" +
        ".dsh-tts-dropzone-busy{cursor:default;opacity:.6}" +
        ".dsh-tts-dropzone-icon{color:var(--dsw-alias-label-tertiary);flex:none}" +
        ".dsh-tts-dropzone-text{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);min-width:0}" +
        ".dsh-tts-dropzone-bad{font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary,#ec1313);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        // discovery / model scan panel
        ".dsh-tts-disc{display:flex;flex-direction:column;gap:10px}" +
        ".dsh-tts-disc-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
        ".dsh-tts-disc-roots{display:flex;flex-direction:column;gap:6px}" +
        ".dsh-tts-disc-root{display:flex;align-items:center;gap:8px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);min-width:0}" +
        ".dsh-tts-disc-root-path{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px}" +
        ".dsh-tts-disc-list{display:flex;flex-direction:column;gap:10px}" +
        ".dsh-tts-disc-card{display:flex;flex-direction:column;gap:3px}" +
        ".dsh-tts-disc-head{display:flex;align-items:center;gap:8px;min-width:0}" +
        ".dsh-tts-disc-name{flex:0 1 auto;font-size:14px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-disc-meta{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-disc-badge{box-sizing:border-box;display:inline-flex;align-items:center;flex:none;height:20px;padding:0 7px;border-radius:999px;corner-shape:round;border:0.5px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);font-size:11px;line-height:16px;white-space:nowrap}" +
        ".dsh-tts-disc-badge-high{color:var(--dsw-alias-state-success-primary,#1a9c56);border-color:color-mix(in srgb,currentColor 32%,transparent);background:color-mix(in srgb,currentColor 8%,transparent)}" +
        ".dsh-tts-disc-badge-medium{color:var(--dsw-alias-state-warning-primary,#b7791f);border-color:color-mix(in srgb,currentColor 32%,transparent);background:color-mix(in srgb,currentColor 8%,transparent)}" +
        ".dsh-tts-disc-badge-low{color:var(--dsw-alias-state-error-primary,#ec1313);border-color:color-mix(in srgb,currentColor 32%,transparent);background:color-mix(in srgb,currentColor 8%,transparent)}" +
        ".dsh-tts-disc-path{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);word-break:break-all;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
        ".dsh-tts-disc-evwrap{display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin-top:3px}" +
        ".dsh-tts-disc-ev-toggle{display:inline-flex;align-items:center;gap:5px;padding:2px 0;border:0;border-radius:var(--dsw-radius-xs);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;cursor:pointer;transition:color .12s ease}" +
        ".dsh-tts-disc-ev-toggle::before{content:\"\\25B8\";display:inline-block;font-size:10px;line-height:1;color:var(--dsw-alias-label-tertiary);transition:transform .12s ease}" +
        ".dsh-tts-disc-ev-toggle[aria-expanded=true]::before{transform:rotate(90deg)}" +
        ".dsh-tts-disc-ev-toggle:hover{color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-disc-ev-toggle:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}" +
        ".dsh-tts-disc-ev-count{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:999px;corner-shape:round;background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;font-variant-numeric:tabular-nums}" +
        ".dsh-tts-disc-ev{display:flex;flex-wrap:wrap;gap:4px;margin-top:0}" +
        ".dsh-tts-disc-chip{font-size:11px;line-height:16px;padding:1px 6px;border-radius:var(--dsw-radius-xs);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border:0.5px solid var(--dsw-alias-border-l2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-disc-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px}" +
        ".dsh-tts-disc-foot>.dsh-tts-disc-actions{gap:6px}" +
        ".dsh-tts-disc-more{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;padding-top:8px;border-top:0.5px solid var(--dsw-alias-border-l2)}" +
        ".dsh-tts-disc-progress{height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);overflow:hidden}" +
        ".dsh-tts-disc-progress > span{display:block;height:100%;background:var(--dsw-alias-brand-primary);transition:width .2s ease}" +
        ".dsh-tts-disc-note{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-disc-error{font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        // Plugin-owned modal (TtsDialog): solid shell surface, radius-xl,
        // elevation-prominent; inner list rows follow the menu row geometry.
        ".dsh-tts-disc-picker{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;padding:20px}" +
        ".dsh-tts-disc-picker-card{box-sizing:border-box;width:min(560px,100%);max-height:min(70vh,560px);display:flex;flex-direction:column;gap:10px;background:var(--dsw-alias-bg-layer-3);border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-xl);padding:16px;box-shadow:var(--dsw-elevation-prominent);outline:none}" +
        ".dsh-tts-disc-picker-head{display:flex;align-items:center;gap:8px;min-height:28px}" +
        ".dsh-tts-disc-picker-title{flex:1;min-width:0;font-size:15px;line-height:24px;font-weight:600;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-disc-picker-path{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);word-break:break-all;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}" +
        ".dsh-tts-disc-picker-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:2px;max-height:56px;overflow:auto}" +
        ".dsh-tts-crumb-btn{border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;padding:2px 6px;border-radius:var(--dsw-radius-xs);corner-shape:round;cursor:pointer;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-crumb-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-crumb-btn:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-crumb-current{color:var(--dsw-alias-label-primary);font-weight:500}" +
        ".dsh-tts-crumb-sep{color:var(--dsw-alias-label-tertiary);font-size:12px;padding:0 1px}" +
        ".dsh-tts-disc-recent{display:flex;flex-wrap:wrap;align-items:center;gap:6px}" +
        ".dsh-tts-disc-recent-label{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-disc-picker-list{flex:1;min-height:140px;overflow:auto;overscroll-behavior:contain;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);padding:4px;display:flex;flex-direction:column;gap:1px}" +
        ".dsh-tts-disc-picker-item{box-sizing:border-box;flex:none;width:100%;min-width:0;min-height:32px;text-align:left;border:0;background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;padding:6px 8px;border-radius:var(--dsw-radius-md);cursor:pointer;font-family:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:background-color .12s ease}" +
        ".dsh-tts-disc-picker-item:hover{background:var(--dsw-alias-interactive-bg-hover)}" +
        ".dsh-tts-disc-picker-item:focus-visible{background:var(--dsw-alias-interactive-bg-hover);outline:none}" +
        ".dsh-tts-disc-picker-drives{display:flex;flex-wrap:wrap;gap:6px}" +
        ".dsh-tts-disc-picker-pathrow{display:flex;gap:8px;align-items:center}" +
        ".dsh-tts-disc-picker-input{flex:1;min-width:0;height:32px;box-sizing:border-box;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);padding:0 10px;font-size:13px;line-height:20px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;transition:border-color .12s ease}" +
        ".dsh-tts-disc-picker-input:hover{border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-disc-picker-input:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-disc-subhead{display:flex;align-items:center;gap:8px;margin-top:8px;padding-top:10px;border-top:0.5px solid var(--dsw-alias-border-l2);font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-disc-group{display:flex;flex-direction:column;gap:8px}" +
        ".dsh-tts-disc-grouphead{display:flex;align-items:center;gap:8px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);padding-top:2px}" +
        ".dsh-tts-disc-library{scroll-margin-top:24px;border-radius:var(--dsw-radius-lg);transition:box-shadow .18s ease}" +
        ".dsh-tts-disc-library-flash{box-shadow:0 0 0 2px var(--dsw-alias-brand-primary)}" +
        // sticky section nav: frosted surface from the official menu tokens, so
        // it reads as shell chrome rather than another card in light and dark
        ".dsh-tts-sticky{position:sticky;top:0;z-index:900;background:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-base,#fff));padding-top:4px;padding-bottom:6px;margin-top:-4px}" +
        // Sticky toolbar: one row = search + section jump picker. The picker
        // takes the field box (32px, hairline, layer-1) so it lines up with the
        // search input; its menu right-aligns to stay inside the settings dialog.
        ".dsh-tts-toolbar{display:flex;align-items:center;gap:8px;margin:0}" +
        ".dsh-tts-toolbar .dsh-tts-search{flex:1;min-width:0;margin:0}" +
        ".dsh-tts-nav-dd{flex:0 1 168px;width:168px;min-width:112px;max-width:none}" +
        ".dsh-tts-nav-dd .dsh-tts-dd-trigger{height:32px;padding:0 8px;gap:4px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;transition:border-color .12s ease,background-color .12s ease}" +
        ".dsh-tts-nav-dd .dsh-tts-dd-trigger:hover:not(:disabled){background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-nav-dd .dsh-tts-dd-trigger[aria-expanded=true]{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-state-business-primary)}" +
        ".dsh-tts-nav-dd .dsh-tts-dd-menu{left:auto;right:0}" +
        // Auto-save status: an overlay chip pinned just below the sticky bar,
        // so saving never changes the toolbar height or shifts the content.
        ".dsh-tts-saved{position:absolute;right:0;top:calc(100% + 8px);z-index:1;display:inline-flex;align-items:center;max-width:100%;padding:4px 10px;border-radius:999px;corner-shape:round;background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-secondary);box-shadow:0 2px 10px rgba(0,0,0,.12),0 0 0 0.5px var(--dsw-alias-border-l2);font-size:11px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;opacity:0;transform:translateY(-2px);animation:dsh-tts-saved-pop 2.6s ease forwards}" +
        "@keyframes dsh-tts-saved-pop{0%{opacity:0;transform:translateY(-2px)}8%,80%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-2px)}}" +
        ".dsh-tts-hidden{display:none !important}" +
        ".dsh-tts-module-hidden{display:none !important}" +
        // anchored sections need headroom for the sticky bar's own height
        ".dsh-tts-sec-anchor,.dsh-tts-settings [id^=dsh-tts-sec-]{scroll-margin-top:56px}" +
        // provider status dots (ok / warn / fail / unset), official state colors
        ".dsh-tts-dot{display:inline-block;width:8px;height:8px;border-radius:50%;corner-shape:round;margin-right:8px;flex:none;background:var(--dsw-alias-border-l3);opacity:.7}" +
        ".dsh-tts-dot[data-st=ok]{background:var(--dsw-alias-state-success-primary,#22c55e);opacity:1}" +
        ".dsh-tts-dot[data-st=warn]{background:var(--dsw-alias-state-warn-primary,#f59e0b);opacity:1}" +
        ".dsh-tts-dot[data-st=fail]{background:var(--dsw-alias-state-error-primary,#ec1313);opacity:1}" +
        ".dsh-tts-path .dsh-tts-rvc-input{flex:1 1 0;min-width:0;max-width:none}" +
        // a path row is one control, not three: the input, any picker and the
        // buttons beside it all take the field box (Input.wrap = 32px), so the
        // row shares one baseline and one text size instead of pairing a 32px
        // field with 28px buttons floating beside it
        ".dsh-tts-path .dsh-tts-btn{height:32px;padding:0 12px;border-radius:var(--dsw-radius-md);font-size:14px;line-height:22px}" +
        ".dsh-tts-path>.dsh-tts-dd{flex:1;max-width:none}" +
        ".dsh-tts-path .dsh-tts-dd-trigger{height:32px;padding:0 8px;gap:4px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:14px;font-weight:400;line-height:22px}" +
        ".dsh-tts-path .dsh-tts-dd-trigger:hover{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l3)}" +
        ".dsh-tts-path .dsh-tts-dd-trigger[aria-expanded=true]{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-state-business-primary)}" +
        // ---- unified plugin button primitive (TtsButton) -------------------
        // One base + 4 tones + 3 sizes. Shape follows the shell's Button.sm:
        // 28px / radius-sm / 0.5px border / 12-18 text, 40% disabled opacity.
        ".dsh-tts-btn{box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;height:28px;padding:0 10px;border:0.5px solid transparent;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;font-weight:400;line-height:18px;white-space:nowrap;text-decoration:none;cursor:pointer;transition:background-color .12s ease,border-color .12s ease,color .12s ease,opacity .12s ease}" +
        ".dsh-tts-btn:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-btn:disabled{cursor:default;opacity:.4}" +
        ".dsh-tts-btn-secondary{border-color:var(--dsw-alias-border-l3);background:transparent;color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-btn-secondary:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}" +
        ".dsh-tts-btn-primary{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}" +
        ".dsh-tts-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}" +
        ".dsh-tts-btn-ghost{border-color:transparent;background:transparent;color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-btn-ghost:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-btn-danger{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ec1313) 36%,transparent);background:transparent;color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        ".dsh-tts-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ec1313) 10%,transparent);border-color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        ".dsh-tts-btn-danger.dsh-tts-btn-armed{border-color:var(--dsw-alias-state-error-primary,#ec1313);background:var(--dsw-alias-state-error-primary,#ec1313);color:var(--dsw-alias-label-primary-foreground,#fff)}" +
        ".dsh-tts-btn-danger.dsh-tts-btn-armed:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ec1313) 86%,#000);border-color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        ".dsh-tts-btn-xs{height:24px;padding:0 8px;font-size:12px;line-height:16px}" +
        ".dsh-tts-btn-field{height:32px;padding:0 12px;border-radius:var(--dsw-radius-md);font-size:14px;line-height:22px}" +
        ".dsh-tts-btn[data-done]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-picker{font-style:normal;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-3);border:0.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);padding:6px 8px;max-height:180px;overflow:auto}" +
        ".dsh-tts-compact-row{display:flex;align-items:center;gap:8px;margin-top:6px}" +
        ".dsh-tts-compact-src{flex:1;min-width:0;font-size:11px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-compact-info{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);margin-top:6px}" +
        ".dsh-tts-compact-ok{color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-pack-card{margin-top:6px}" +
        ".dsh-tts-pack-head{display:flex;align-items:center;gap:8px;justify-content:space-between}" +
        ".dsh-tts-pack-name{font-size:13px;color:var(--dsw-alias-label-primary);font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-pack-meta{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:2px;line-height:16px}" +
        ".dsh-tts-pack-head-actions{flex:none;display:flex;align-items:center;gap:6px}" +
        ".dsh-tts-overlay{position:fixed;inset:0;z-index:40}" +
        ".dsh-tts-picker{position:relative;z-index:41}" +
        // Diagnostic list: a single hairline card, one row per check. Grid keeps
        // the state word right-aligned and the hint aligned under the name,
        // instead of the old flex soup that wrapped back to the row start.
        ".dsh-tts-diag{display:flex;flex-direction:column;margin-top:8px;border:0.5px solid var(--dsw-alias-settings-card-stroke);border-radius:var(--dsw-radius-lg);overflow:hidden;background:var(--dsw-alias-settings-card-fill)}" +
        ".dsh-tts-diag-row{display:grid;grid-template-columns:16px minmax(0,1fr) auto;column-gap:10px;align-items:center;padding:9px 14px;border-bottom:0.5px solid var(--dsw-alias-border-l2)}" +
        ".dsh-tts-diag-row:last-child{border-bottom:none}" +
        ".dsh-tts-diag-mark{display:flex;align-items:center;justify-content:center;width:16px;height:16px}" +
        ".dsh-tts-diag-name{font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-diag-state{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right;display:inline-flex;align-items:center;gap:6px;justify-content:flex-end}" +
        ".dsh-tts-diag-retry{flex:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:11px;line-height:16px;padding:1px 4px;border-radius:4px;corner-shape:round;cursor:pointer}" +
        ".dsh-tts-diag-retry:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-diag-retry:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-diag-retry:disabled{opacity:.45;cursor:default}" +
        ".dsh-tts-diag-hint{grid-column:2 / -1;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);margin-top:1px;word-break:break-word}" +
        ".dsh-tts-diag-row[data-cls=ok] .dsh-tts-diag-mark{color:var(--dsw-alias-state-success-primary,#22c55e)}" +
        ".dsh-tts-diag-row[data-cls=warn] .dsh-tts-diag-mark{color:var(--dsw-alias-state-warn-primary,#f59e0b)}" +
        ".dsh-tts-diag-row[data-cls=fail] .dsh-tts-diag-mark{color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        ".dsh-tts-diag-row[data-cls=skip] .dsh-tts-diag-mark{color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-diag-row[data-cls=fail] .dsh-tts-diag-state{color:var(--dsw-alias-state-error-primary,#ec1313)}" +
        ".dsh-tts-diag-row[data-cls=skip] .dsh-tts-diag-state{color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-diag-row[data-cls=skip] .dsh-tts-diag-name{color:var(--dsw-alias-label-secondary)}" +
        // usage rows reuse the list shell but only carry two columns
        ".dsh-tts-diag-row.dsh-tts-usage-row{grid-template-columns:minmax(0,1fr) auto}" +
        ".dsh-tts-usage-row .dsh-tts-diag-name{color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-pack-progress{flex:none;width:130px;display:flex;flex-direction:column;gap:3px}" +
        ".dsh-tts-pack-progress-bar{height:6px;border-radius:999px;corner-shape:round;background:var(--dsw-alias-interactive-bg-hover,transparent);overflow:hidden}" +
        ".dsh-tts-pack-progress-fill{height:100%;border-radius:999px;corner-shape:round;background:var(--dsw-alias-brand-primary);transition:width .3s ease}" +
        ".dsh-tts-pack-progress-text{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:nowrap}" +
        ".dsh-tts-picker-title{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-bottom:4px}" +
        ".dsh-tts-picker-item{display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;cursor:pointer;background:transparent;border:none;border-radius:var(--dsw-radius-sm);padding:4px 6px;font-size:12px;color:var(--dsw-alias-label-secondary);text-align:left;font-family:inherit}" +
        ".dsh-tts-picker-item:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-picker-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-picker-size{flex:none;font-size:11px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-slider{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;min-height:32px}" +
        // No first-party @deepseek-ai Slider primitive exists (checked against
        // packages/client: zero range inputs). Keep the project's own native
        // range + accent-color, but opt its round parts out of the shell's
        // squircle and use the official radius token on the value chip.
        // Never borrow a third-party skin package's slider spec.
        ".dsh-tts-slider input[type=range]{display:block;width:100%;height:18px;margin:0;accent-color:var(--dsw-alias-brand-primary);cursor:pointer;border-radius:999px;corner-shape:round}" +
        ".dsh-tts-slider input[type=range]::-webkit-slider-runnable-track{border-radius:999px;corner-shape:round}" +
        ".dsh-tts-slider input[type=range]::-webkit-slider-thumb{border-radius:50%;corner-shape:round}" +
        ".dsh-tts-slider input[type=range]::-moz-range-track{border-radius:999px;corner-shape:round}" +
        ".dsh-tts-slider input[type=range]::-moz-range-thumb{border-radius:50%;corner-shape:round}" +
        ".dsh-tts-slider input[type=range]:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}" +
        // scale sits under the track inside the same 32px box: 18px track +
        // 14px scale. The value chip must not grow past 14px or the row drifts
        // out of the dropdown row's vertical centre.
        ".dsh-tts-slider-scale{display:flex;align-items:center;gap:8px;font-size:11px;line-height:14px;color:var(--dsw-alias-label-tertiary);margin-top:0}" +
        ".dsh-tts-slider-value{color:var(--dsw-alias-label-primary);font-weight:500;font-variant-numeric:tabular-nums;min-width:40px;text-align:right;margin-left:8px;padding:0 6px;border-radius:var(--dsw-radius-sm);corner-shape:round;background:var(--dsw-alias-bg-module-platform)}" +
        ".dsh-tts-slider-end{white-space:nowrap}" +
        ".dsh-tts-slider-spacer{flex:1}" +
        ".dsh-tts-advanced{margin-top:2px}" +
        // one-line setup explainers that expand on demand — same pattern for
        // every local-engine panel, so no panel opens with a wall of grey text
        ".dsh-tts-help{display:block;margin:2px 0 8px}" +
        ".dsh-tts-help summary{display:inline-flex;align-items:center;gap:6px;list-style:none;cursor:pointer;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary);padding:2px 0;user-select:none;transition:color .1s ease}" +
        ".dsh-tts-help summary::-webkit-details-marker{display:none}" +
        ".dsh-tts-help summary:hover{color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-help summary::before{content:'';width:0;height:0;border-left:4px solid currentColor;border-top:3.5px solid transparent;border-bottom:3.5px solid transparent;transition:transform .15s ease}" +
        ".dsh-tts-help[open] summary::before{transform:rotate(90deg)}" +
        ".dsh-tts-help-body{margin-top:6px;padding:0;border:0;background:none;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-help-body .dsh-tts-onboard-desc{margin-top:0}" +
        ".dsh-tts-help-body .dsh-tts-onboard-steps{margin-top:6px}" +
        // Setup steps are real list items, not a \n-joined paragraph: the
        // help body has no white-space:pre-line, so soft newlines used to be
        // swallowed and all four steps ran together into one grey wall.
        ".dsh-tts-steps{counter-reset:dsh-step;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}" +
        ".dsh-tts-steps li{counter-increment:dsh-step;display:flex;align-items:flex-start;gap:8px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}" +
        ".dsh-tts-steps li::before{content:counter(dsh-step);box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;corner-shape:round;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums}" +
        ".dsh-tts-help-note{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);margin-top:8px}" +
        ".dsh-tts-advanced summary{display:inline-flex;align-items:center;gap:6px;list-style:none;cursor:pointer;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);padding:4px 0;user-select:none}" +
        ".dsh-tts-advanced summary::-webkit-details-marker{display:none}" +
        ".dsh-tts-advanced summary::before{content:'';width:0;height:0;border-left:4px solid currentColor;border-top:3.5px solid transparent;border-bottom:3.5px solid transparent;transition:transform .15s ease}" +
        ".dsh-tts-advanced[open] summary::before{transform:rotate(90deg)}" +
        ".dsh-tts-advanced summary:hover{color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-advanced[open] summary{margin-bottom:6px}" +
        ".dsh-tts-adv-actions{display:flex;justify-content:flex-end;margin:0 0 8px}" +
        ".dsh-tts-adv-note{margin-left:0;margin-top:8px}" +
        ".dsh-tts-footnote{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);padding:10px 4px 4px}" +
        /* ---- reading focus overlay ---- */
        // Reading mini player: the same floating surface as the shell's menu
        // (translucent fill, blur, three-layer elevation) with direct controls.
        // It never scales on hover, and only the buttons themselves are
        // interactive — no click-anywhere-to-pause.
        ".dsh-tts-reading-overlay{position:fixed;right:16px;top:50%;transform:translateY(-50%);z-index:100;display:flex;flex-direction:column;align-items:flex-end;gap:8px;opacity:0;transition:opacity .2s ease;pointer-events:none}" +
        ".dsh-tts-reading-overlay[data-visible]{opacity:1}" +
        ".dsh-tts-reading-bar{box-sizing:border-box;display:inline-flex;align-items:center;gap:2px;padding:4px;border-radius:var(--dsw-radius-lg);background:var(--dsw-menu-surface-fill);backdrop-filter:var(--dsw-menu-backdrop-filter);-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter);box-shadow:var(--dsw-elevation-prominent);font-size:12px;line-height:1;color:var(--dsw-alias-label-primary);white-space:nowrap;pointer-events:none;transform:translateX(8px);transition:transform .22s cubic-bezier(.2,.8,.2,1)}" +
        ".dsh-tts-reading-overlay[data-visible] .dsh-tts-reading-bar{transform:translateX(0);pointer-events:auto}" +
        ".dsh-tts-player-btn{box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;width:28px;height:28px;padding:0;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:500;line-height:18px;cursor:pointer;transition:background-color .12s ease,color .12s ease}" +
        ".dsh-tts-player-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-player-btn:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-player-primary{border-radius:999px;corner-shape:round;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}" +
        ".dsh-tts-player-primary:hover{background:var(--dsw-alias-button-primary-hover);color:var(--dsw-alias-label-primary-foreground)}" +
        ".dsh-tts-player-info{display:flex;flex-direction:column;justify-content:center;gap:4px;padding:0 6px;min-width:68px}" +
        ".dsh-tts-player-meta{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
        ".dsh-tts-player-status{font-weight:600;color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-player-count{font-size:11px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}" +
        ".dsh-tts-player-track{display:block;width:100%;height:3px;border-radius:999px;corner-shape:round;background:var(--dsw-alias-border-l3);overflow:hidden}" +
        ".dsh-tts-player-fill{display:block;height:100%;border-radius:999px;corner-shape:round;background:var(--dsw-alias-brand-primary);transition:width .25s ease}" +
        ".dsh-tts-reading-bar[data-paused] .dsh-tts-player-fill{opacity:.45}" +
        ".dsh-tts-player-speed{width:auto;min-width:32px;padding:0 6px;font-variant-numeric:tabular-nums}" +
        ".dsh-tts-player-text{width:auto;padding:0 8px}" +
        ".dsh-tts-player-text[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-player-stop:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ec1313) 10%,transparent);color:var(--dsw-alias-state-error-primary,#ec1313)}" +
            // v2 block highlight (visual anchor for follow): soft background,
            // no box-shadow (never reintroduce the shadow style).
            // Sentence highlighting lives on the text range (::highlight), so
            // the block itself carries no fill — a filled <h2> read as a giant
            // grey bar and was the main "ugly" complaint.
            ".dsh-tts-sentence-active{background:transparent;box-shadow:none}" +
            "::highlight(dsh-tts-speak-hl){background-color:rgba(77,107,254,.20);color:inherit}" +
            "::highlight(dsh-tts-locate-hl){background-color:rgba(77,107,254,.32);color:inherit}" +
            ".dsh-tts-range-veil{position:fixed;inset:0;pointer-events:none;z-index:400}" +
            ".dsh-tts-range-bar{position:absolute;border-radius:3px;background:rgba(77,107,254,.20);animation:dsh-tts-range-fade .35s ease}" +
            ".dsh-tts-range-bar.strong{background:rgba(77,107,254,.32)}" +
            "@keyframes dsh-tts-range-fade{from{opacity:0}to{opacity:1}}" +
            ".dsh-tts-located{background:transparent;scroll-margin-top:96px}" +
            // Resume-follow pill: appears only after the user latches follow off.
            // pointer-events:auto is essential — the overlay root is
            // pointer-events:none, so without it the pill swallowed every click.
            ".dsh-tts-follow-pill{margin-top:4px;padding:5px 12px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-brand-primary,#4d6bfe);box-shadow:0 3px 16px rgba(0,0,0,.22);font:inherit;font-size:12px;line-height:1;color:var(--dsw-alias-brand-primary,#4d6bfe);white-space:nowrap;cursor:pointer;pointer-events:auto;display:inline-flex;align-items:center;gap:6px}" +
            ".dsh-tts-follow-pill:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 12%,var(--dsw-alias-bg-layer-3))}" +
            ".dsh-tts-follow-pill:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}" +
            ".dsh-tts-follow-pill::before{content:\"\\21BB\";font-size:13px;line-height:1}" +
        // Paragraph directory (locate-only): floats above the reading bar.
        // Outline popover: official menu surface + menu row geometry. Its own
        // header carries the title, the locate-only note, and a close button.
        ".dsh-tts-reading-chunks{pointer-events:auto;box-sizing:border-box;width:min(340px,72vw);max-height:min(46vh,420px);display:flex;flex-direction:column;padding:4px;border-radius:var(--dsw-radius-lg);background:var(--dsw-menu-surface-fill);backdrop-filter:var(--dsw-menu-backdrop-filter);-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter);box-shadow:var(--dsw-elevation-prominent);overflow:hidden}" +
        ".dsh-tts-outline-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:8px 6px 8px 10px;margin-bottom:4px;border-bottom:0.5px solid var(--dsw-alias-border-l2)}" +
        ".dsh-tts-outline-heading{display:flex;flex-direction:column;gap:2px;min-width:0}" +
        ".dsh-tts-outline-title{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-outline-note{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-outline-close{box-sizing:border-box;flex:none;width:24px;height:24px;padding:0;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .12s ease,color .12s ease}" +
        ".dsh-tts-outline-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-outline-close:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}" +
        ".dsh-tts-outline-list{display:flex;flex-direction:column;gap:1px;min-height:0;overflow:auto;overscroll-behavior:contain}" +
        ".dsh-tts-chunk-item{box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;min-height:32px;min-width:0;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;font-weight:400;padding:6px 8px;border-radius:var(--dsw-radius-md);cursor:pointer;text-align:left;transition:background-color .12s ease,color .12s ease}" +
        ".dsh-tts-chunk-item:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-chunk-item:focus-visible{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);outline:none}" +
        ".dsh-tts-chunk-item[data-level='1']{font-weight:600;color:var(--dsw-alias-label-primary)}" +
        ".dsh-tts-chunk-item[data-level='2']{font-weight:500}" +
        ".dsh-tts-chunk-item.current{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);font-weight:500}" +
        ".dsh-tts-chunk-item[data-level='4'],.dsh-tts-chunk-item[data-level='5'],.dsh-tts-chunk-item[data-level='6']{font-weight:400;color:var(--dsw-alias-label-tertiary)}" +
        ".dsh-tts-chunk-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        ".dsh-tts-chunk-now{flex:none;font-size:11px;font-weight:400;color:var(--dsw-alias-state-success-primary,#22c55e)}" +
        /* ---- sentence highlight: disabled (box-shadow projection removed) ----
           The highlight classes are kept as no-ops so any stale DOM class from
           an older bundle stays visually harmless. */
        // ---- reduced motion ------------------------------------------------
        // Stop decorative motion (pulse/bounce, slide/scale transitions, toast
        // slide-in, tooltip fade, menu pop) while keeping essential state
        // feedback: the spinner slows down, the equalizer becomes static bars,
        // and the auto-save chip still appears then disappears without sliding.
        "@media (prefers-reduced-motion:reduce){" +
          ".dsh-tts-settings *,.dsh-tts-reading-overlay,.dsh-tts-reading-overlay *,.dsh-tts-tooltip,.dsh-tts-sel-btn,.dsh-tts-toast{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;scroll-behavior:auto !important}" +
          ".dsh-tts-reading-bar,.dsh-tts-sel-btn,.dsh-tts-tooltip,.dsh-tts-toast,.dsh-tts-follow-pill{transform:none !important}" +
          ".dsh-tts-eq-bar{animation:none !important;height:9px}" +
          ".dsh-tts-spinner{animation:dsh-tts-spin 1.6s linear infinite !important}" +
          ".dsh-tts-saved{animation:dsh-tts-saved-hold 2.6s linear forwards !important}" +
        "}" +
        "@keyframes dsh-tts-saved-hold{0%,99%{opacity:1;transform:none}100%{opacity:0}}" +
        // ---- narrow screens -------------------------------------------------
        // The settings panel is the whole viewport on phones: stack the label
        // above its control, drop the fixed 120px indents, and let the folder
        // picker take the full screen instead of a centered card.
        "@media (max-width:760px){" +
          ".dsh-tts-rvc-row{flex-direction:column;align-items:stretch;gap:4px}" +
          ".dsh-tts-rvc-label{width:auto;text-align:left;flex:none}" +
          ".dsh-tts-recent,.dsh-tts-weights-actions,.dsh-tts-weights-search,.dsh-tts-weights-current,.dsh-tts-note,.dsh-tts-field-note,.dsh-tts-svc-actions,.dsh-tts-svc-msg,.dsh-tts-svc-logbox{margin-left:0}" +
          ".dsh-tts-path{flex-wrap:wrap}" +
          ".dsh-tts-preview-row{flex-wrap:wrap}" +
          ".dsh-tts-preview-input{flex:1 1 100%;min-width:0}" +
          ".dsh-tts-disc-picker{align-items:stretch;padding:0}" +
          ".dsh-tts-disc-picker-card{width:100%;max-width:none;height:100%;max-height:100%;border-radius:0;border:0}" +
          ".dsh-tts-toast{left:12px;right:12px;transform:none;max-width:none;bottom:12px}" +
          ".dsh-tts-reading-overlay{right:10px}" +
          ".dsh-tts-reading-chunks{width:min(320px,84vw);max-height:38vh}" +
          ".dsh-tts-diag-name{white-space:normal}" +
          ".dsh-tts-diag-retry{padding:1px 6px}" +
        "}" +
        "@media (max-width:480px){" +
          ".dsh-tts-reading-overlay{top:auto;bottom:168px;transform:none}" +
          ".dsh-tts-reading-chunks{width:calc(100vw - 24px);max-height:34vh}" +
          ".dsh-tts-nav-dd{flex-basis:132px;width:132px;min-width:104px}" +
        "}";

      function insertCss(css) {
        const tag = document.createElement("style");
        tag.dataset.pluginCss = "dsh-plugin-tts";
        tag.textContent = css;
        document.head.appendChild(tag);
        return () => {
          if (tag.parentNode) tag.parentNode.removeChild(tag);
        };
      }
      ctx.effect(() => insertCss(CSS), "dsh-plugin-tts: styles");

      // ------------------------------------------------------------------
      // TtsSelect — every dropdown in the settings panel.
      //
      // A native <select> hands its popup to the OS, so it can never match the
      // shell: wrong radius, wrong row height, no hover language, an arrow that
      // ignores the theme. This is the shell's own shape instead — a 30px
      // borderless trigger and a 16px translucent surface holding 12px rows,
      // with the selected row checked on the right.
      // options: [[value, label, hint?], …]
      // ------------------------------------------------------------------
      const TtsSelect = props => {
        const options = props.options || [];
        const [open, setOpen] = react.useState(false);
        const [side, setSide] = react.useState("down");
        const [active, setActive] = react.useState(-1);
        const activeRef = react.useRef(-1);
        const btnRef = react.useRef(null);
        const wrapRef = react.useRef(null);
        const setAct = v => {
          activeRef.current = v;
          setActive(v);
        };
        const cur = options.find(o => String(o[0]) === String(props.value));
        const curLabel = cur ? cur[1] : (props.placeholder || "");

        react.useEffect(() => {
          if (!open) return undefined;
          const onDown = e => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
          };
          const onKey = e => {
            // The menu can carry an input (voice search). Let it type: only
            // Escape closes, every other key belongs to the field.
            if (e.target && e.target.closest && e.target.closest(".dsh-tts-dd-header")) {
              if (e.key !== "Escape") return;
            }
            // stopPropagation matters: the settings dialog treats a stray Enter
            // as "close", which would tear the whole panel down mid-selection.
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              setOpen(false);
              try { if (btnRef.current) btnRef.current.focus(); } catch (e2) {}
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              e.stopPropagation();
              let i = activeRef.current;
              for (let n = 0; n < options.length; n++) {
                i += 1;
                if (i >= options.length) break;
                if (options[i][0] !== "__sep") { setAct(i); break; }
              }
              return;
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              e.stopPropagation();
              let i = activeRef.current;
              for (let n = 0; n < options.length; n++) {
                i -= 1;
                if (i < 0) break;
                if (options[i][0] !== "__sep") { setAct(i); break; }
              }
              return;
            }
            if (e.key === "Enter" || e.key === " ") {
              const pick = options[activeRef.current];
              if (pick && pick[0] === "__act") {
                // Inline command row (expand/collapse a long list): run it and
                // keep the menu open so the user sees the new rows.
                e.preventDefault();
                e.stopPropagation();
                if (props.onAction) props.onAction(pick[3] || pick[1], pick);
                return;
              }
              if (pick && pick[0] !== "__sep") {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                if (String(pick[0]) !== String(props.value) && props.onChange) props.onChange(pick[0], pick);
                try { if (btnRef.current) btnRef.current.focus(); } catch (e2) {}
              }
            }
          };
          document.addEventListener("mousedown", onDown, true);
          document.addEventListener("keydown", onKey, true);
          return () => {
            document.removeEventListener("mousedown", onDown, true);
            document.removeEventListener("keydown", onKey, true);
          };
        }, [open, options, props.value]);

        const openMenu = () => {
          const b = btnRef.current;
          if (b) {
            // flip up when the panel would fall past the viewport
            const r = b.getBoundingClientRect();
            const below = window.innerHeight - r.bottom;
            setSide(below < 264 && r.top > below ? "up" : "down");
          }
          setAct(options.findIndex(o => String(o[0]) === String(props.value)));
          setOpen(true);
        };
        const commit = o => {
          setOpen(false);
          if (String(o[0]) !== String(props.value) && props.onChange) props.onChange(o[0], o);
          try { if (btnRef.current) btnRef.current.focus(); } catch (e) {}
        };

        return react.createElement(
          "div",
          {
            className: "dsh-tts-dd" + (props.wide ? " dsh-tts-dd-wide" : "") + (props.tall ? " dsh-tts-dd-tall" : "") + (props.className ? " " + props.className : ""),
            ref: wrapRef,
          },
          react.createElement(
            "button",
            {
              type: "button",
              ref: btnRef,
              className: "dsh-tts-dd-trigger",
              "aria-haspopup": "listbox",
              "aria-expanded": open ? "true" : "false",
              "aria-label": props.label || undefined,
              disabled: props.disabled ? true : undefined,
              title: props.title || curLabel,
              onClick: () => (open ? setOpen(false) : openMenu()),
            },
            react.createElement("span", { className: "dsh-tts-dd-label" }, curLabel),
            react.createElement(
              "svg",
              { className: "dsh-tts-dd-caret", width: 14, height: 14, viewBox: "0 0 16 16", fill: "none", strokeWidth: 1, "aria-hidden": "true" },
              react.createElement("path", {
                d: "M4 6L7.29289 9.29289C7.68342 9.68342 8.31658 9.68342 8.70711 9.29289L12 6",
                stroke: "currentColor",
              }),
            ),
          ),
          open
            ? react.createElement(
                "div",
                { className: "dsh-tts-dd-menu", "data-side": side, role: "listbox", tabIndex: -1 },
                props.menuHeader
                  ? react.createElement("div", { className: "dsh-tts-dd-header" }, props.menuHeader)
                  : null,
                options.map((o, i) => {
                  if (o[0] === "__sep") {
                    return react.createElement(
                      "div",
                      {
                        key: "sep:" + i + ":" + String(o[1] || ""),
                        className: "dsh-tts-dd-sep",
                        role: "separator",
                      },
                      o[1] ? react.createElement("span", { className: "dsh-tts-dd-sep-label" }, o[1]) : null,
                    );
                  }
                  const selected = String(o[0]) === String(props.value);
                  if (o[0] === "__act") {
                    return react.createElement(
                      "button",
                      {
                        key: "act:" + i + ":" + String(o[3] || o[1]),
                        type: "button",
                        className: "dsh-tts-dd-item dsh-tts-dd-item-act",
                        "data-active": i === active ? "true" : undefined,
                        onMouseEnter: () => setAct(i),
                        onClick: () => {
                          if (props.onAction) props.onAction(o[3] || o[1], o);
                        },
                      },
                      react.createElement("span", { className: "dsh-tts-dd-item-text" }, o[1]),
                      o[2] ? react.createElement("span", { className: "dsh-tts-dd-item-hint" }, o[2]) : null,
                    );
                  }
                  return react.createElement(
                    "button",
                    {
                      key: String(o[0]),
                      type: "button",
                      role: "option",
                      className: "dsh-tts-dd-item",
                      "data-selected": selected ? "true" : undefined,
                      "data-active": i === active ? "true" : undefined,
                      "aria-selected": selected ? "true" : "false",
                      onMouseEnter: () => setAct(i),
                      onClick: () => commit(o),
                    },
                    react.createElement("span", { className: "dsh-tts-dd-item-text" }, o[1]),
                    o[2] ? react.createElement("span", { className: "dsh-tts-dd-item-hint" }, o[2]) : null,
                    selected
                      ? react.createElement(
                          "svg",
                          { className: "dsh-tts-dd-check", width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", strokeWidth: 1, "aria-hidden": "true" },
                          react.createElement("path", {
                            d: "M2.25 8.5L5.49732 11.7473C5.90519 12.1552 6.57263 12.1344 6.95426 11.7018L13.75 4",
                            stroke: "currentColor",
                          }),
                        )
                      : null,
                  );
                }),
              )
            : null,
        );
      };


      // ------------------------------------------------------------------
      // Boolean control. The shell renders on/off as a 36x20 track with a
      // 16px thumb; a native checkbox would drop a 15px OS square into the
      // middle of a text row and instantly read as "not part of this app".
      // Keyboard handling repeats the select's: the settings dialog treats a
      // stray Enter as "close", so both keys stop propagating.
      // ------------------------------------------------------------------
      const TtsSwitch = props =>
        react.createElement(
          "button",
          {
            type: "button",
            role: "switch",
            className: "dsh-tts-switch" + (props.className ? " " + props.className : ""),
            "aria-checked": props.checked ? "true" : "false",
            "aria-label": props.label || undefined,
            title: props.title || undefined,
            disabled: props.disabled ? true : undefined,
            onClick: e => {
              e.stopPropagation();
              if (props.onChange) props.onChange(!props.checked);
            },
            onKeyDown: e => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              e.stopPropagation();
              if (props.onChange) props.onChange(!props.checked);
            },
          },
          react.createElement("span", { className: "dsh-tts-switch-thumb" }),
        );

      // label + optional hint on the left, switch on the right
      const switchRow = (label, desc, checked, onChange, labelText) =>
        react.createElement(
          "div",
          { className: "dsh-tts-switch-row" },
          react.createElement(
            "div",
            { className: "dsh-tts-switch-row-text" },
            react.createElement("div", { className: "dsh-tts-switch-row-label" }, label),
            desc ? react.createElement("div", { className: "dsh-tts-switch-row-desc" }, desc) : null,
          ),
          react.createElement(TtsSwitch, { checked: checked, onChange: onChange, label: labelText || label }),
        );

      // ---------- upload zone ----------
      // Replaces the raw <input type=file>: a full-width dashed drop zone that
      // opens the file dialog on click AND accepts a dragged file. One shared
      // component for every provider's reference-audio upload.
      const AUDIO_UPLOAD_EXTS = ["wav", "mp3", "flac", "m4a", "ogg"];
      const UploadZone = props => {
        const [drag, setDrag] = react.useState(false);
        const [bad, setBad] = react.useState("");
        const inputRef = react.useRef(null);
        const rootRef = react.useRef(null);
        const openPicker = () => {
          if (props.busy) return;
          if (inputRef.current) inputRef.current.click();
        };
        const take = file => {
          setBad("");
          if (!file) return;
          const ext = String(file.name || "").split(".").pop().toLowerCase();
          if (AUDIO_UPLOAD_EXTS.indexOf(ext) < 0) {
            setBad(t("upload.drop.bad").replace("{name}", file.name || ""));
            return;
          }
          if (props.onFile) props.onFile(file);
        };
        // The shell installs a document-level file-drop overlay
        // (@deepseek-ai/dsh-client-ui-attachment): any OS file drag raises a
        // full-screen mask, and the drop then lands on the mask instead of this
        // zone. Consume the drop in the CAPTURE phase, hit-tested against our
        // own rect, and reset the shell's drag depth with a synthetic
        // `dragend` (its own reset listener) — otherwise `stopPropagation`
        // leaves the mask stuck forever.
        // Latest props live in refs so the document listener is installed once
        // instead of being torn down on every parent render (a gap between
        // remove and add would let a drop slip through to the shell).
        const takeRef = react.useRef(take);
        takeRef.current = take;
        const busyRef = react.useRef(!!props.busy);
        busyRef.current = !!props.busy;
        react.useEffect(() => {
          if (typeof document === "undefined") return undefined;
          const onDropCapture = e => {
            const el = rootRef.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            if (!r || !(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            setDrag(false);
            try { window.dispatchEvent(new Event("dragend")); } catch (err) {}
            if (busyRef.current) return;
            const files = e.dataTransfer && e.dataTransfer.files;
            takeRef.current(files && files[0]);
          };
          document.addEventListener("drop", onDropCapture, true);
          return () => document.removeEventListener("drop", onDropCapture, true);
        }, []);
        return react.createElement(
          "div",
          {
            ref: rootRef,
            className: "dsh-tts-dropzone" + (drag ? " dsh-tts-dropzone-drag" : "") + (props.busy ? " dsh-tts-dropzone-busy" : ""),
            role: "button",
            tabIndex: 0,
            "aria-label": props.label,
            "aria-disabled": props.busy ? "true" : "false",
            onClick: openPicker,
            onKeyDown: e => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              e.stopPropagation();
              openPicker();
            },
            onDragOver: e => {
              e.preventDefault();
              if (!props.busy) setDrag(true);
            },
            onDragLeave: () => setDrag(false),
            onDrop: e => {
              e.preventDefault();
              e.stopPropagation();
              setDrag(false);
              try { window.dispatchEvent(new Event("dragend")); } catch (err) {}
              if (props.busy) return;
              const files = e.dataTransfer && e.dataTransfer.files;
              take(files && files[0]);
            },
          },
          react.createElement("input", {
            ref: inputRef,
            type: "file",
            accept: props.accept,
            style: { display: "none" },
            disabled: !!props.busy,
            onChange: e => {
              const f = e.target.files && e.target.files[0];
              take(f);
              try { e.target.value = ""; } catch (err) {}
            },
          }),
          react.createElement(
            "svg",
            {
              className: "dsh-tts-dropzone-icon",
              viewBox: "0 0 24 24",
              width: 20,
              height: 20,
              fill: "none",
              stroke: "currentColor",
              strokeWidth: 1.6,
              strokeLinecap: "round",
              strokeLinejoin: "round",
              "aria-hidden": "true",
            },
            react.createElement("path", { d: "M12 16V4m0 0L7 9m5-5 5 5" }),
            react.createElement("path", { d: "M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" }),
          ),
          react.createElement(
            "span",
            { className: "dsh-tts-dropzone-text" },
            props.busy ? props.busyText : t("upload.drop"),
          ),
          bad ? react.createElement("span", { className: "dsh-tts-dropzone-bad" }, bad) : null,
        );
      };

      // ---------- provider status dot ----------
      // Tiny liveness dot next to each provider card title. Fed by the light
      // probe (connectivity only, no synthesis) that runs when the voice panel
      // opens, and refreshed by full "Run diagnostics" runs.
      const STATUS_KEYS = ["edge", "rvc", "index", "cosy", "breeze", "cloud", "gsv"];
      const providerStatusKey = p =>
        ({ "edge-tts": "edge", "rvc": "rvc", "index-tts2": "index", "cosyvoice": "cosy", "breeze-tts2": "breeze", "google-cloud-tts": "cloud", "gpt-sovits": "gsv" }[p] || "edge");
      const providerStatusFromChecks = checks => {
        const byId = {};
        (checks || []).forEach(c => { byId[c.id] = c; });
        const cls = id => {
          const c = byId[id];
          if (!c) return "unset";
          if (c.cls === "ok") return "ok";
          if (c.cls === "warn") return "warn";
          if (c.cls === "skip" || c.cls === "voice") return "unset";
          return "fail";
        };
        const out = {};
        STATUS_KEYS.forEach(k => { out[k] = "unset"; });
        out.edge = cls("edge");
        out.rvc = cls("rvc-server");
        out.index = cls("index-server");
        out.cosy = cls("cosy-server");
        out.breeze = cls("breeze-server");
        out.cloud = cls("cloud");
        out.gsv = cls("gsv-server");
        return out;
      };
      const StatusDot = props => {
        const st = props.state || "unset";
        const tip = st === "ok" ? t("status.ok")
          : st === "warn" ? t("status.warn")
          : st === "fail" ? t("status.fail")
          : t("status.unset");
        return react.createElement("span", {
          className: "dsh-tts-dot",
          "data-st": st,
          title: tip,
        });
      };

      // ---------- unified text input ----------
      // One control for every free-text field: official focus ring
      // (--dsw-focus-ring-*), a clear (×) button when non-empty, an error
      // state, and an optional trailing `suffix` (e.g. a save/fetch action
      // button). Replaces the ad-hoc <input class="dsh-tts-rvc-input"> spread
      // across rvc / gsv / cloud / preprocess / packs so the look, focus, and
      // clear affordance are identical everywhere.
      const TextInput = props => {
        const { value, onChange, placeholder, type, error, clearable, suffix, className, style, ...rest } = props;
        const [focus, setFocus] = react.useState(false);
        const cls = "dsh-tts-textin" + (focus ? " focus" : "") + (error ? " error" : "") + (className ? " " + className : "");
        return react.createElement(
          "div",
          { className: cls, style: style },
          react.createElement("input", Object.assign({
            className: "dsh-tts-textin-input",
            value: value == null ? "" : value,
            placeholder: placeholder,
            type: type || "text",
            onChange: e => { if (onChange) onChange(e.target.value); },
            onFocus: () => setFocus(true),
            onBlur: () => setFocus(false),
          }, rest)),
          (clearable !== false && value) ? react.createElement(
            "button",
            {
              type: "button",
              className: "dsh-tts-textin-clear",
              title: t("input.clear"),
              "aria-label": t("input.clear"),
              onClick: () => { if (onChange) onChange(""); },
            },
            "×",
          ) : null,
          suffix ? react.createElement("div", { className: "dsh-tts-textin-suffix" }, suffix) : null,
        );
      };
      // Reference transcripts: 2 visible lines that grow to 3, then scroll.
      // The base .dsh-tts-rvc-input is 32px (one line) and used to squash the
      // transcript textarea; this control owns its height.
      const AutoGrowTextarea = props => {
        const { value, placeholder, onChange, className, minRows, maxRows, ...rest } = props;
        const elRef = react.useRef(null);
        const fit = () => {
          const el = elRef.current;
          if (!el || typeof window === "undefined") return;
          const cs = window.getComputedStyle(el);
          const lh = parseFloat(cs.lineHeight) || 22;
          const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
          const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
          const min = lh * (minRows || 2) + pad + border;
          const max = lh * (maxRows || 3) + pad + border;
          el.style.height = "auto";
          const total = el.scrollHeight + border;
          el.style.height = Math.min(Math.max(total, min), max) + "px";
          el.style.overflowY = total > max ? "auto" : "hidden";
        };
        react.useEffect(() => { fit(); }, [value]);
        react.useEffect(() => {
          fit();
          if (typeof window === "undefined") return undefined;
          const on = () => fit();
          window.addEventListener("resize", on);
          return () => window.removeEventListener("resize", on);
        }, []);
        return react.createElement("textarea", Object.assign({
          ref: elRef,
          className: className,
          rows: minRows || 2,
          value: value == null ? "" : value,
          placeholder: placeholder,
          onChange: e => {
            if (onChange) onChange(e.target.value);
            if (typeof requestAnimationFrame === "function") requestAnimationFrame(fit);
          },
          onInput: fit,
        }, rest));
      };



      // ---------- autoplay unlock ----------
      // Browsers block programmatic audio playback until a user gesture. Capture
      // the very first user interaction to eagerly lift that restriction for both
      // the shared Web Audio context and the <audio> host, so a read (or an
      // auto-read) started right after isn't silently blocked by autoplay policy.
      // ~50ms silent WAV (8000Hz mono) used only to "unlock" the <audio> path.
      const SILENT_WAV =
        "data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";
      let authUnlockEl = null;
      // ---------- idle audio release ----------
      // A Web Audio context that is merely *resumed* (nothing scheduled) still
      // holds a system audio endpoint open. On Windows the render session stays
      // Active with peak=0, so "sleep after N idle hours" never fires even
      // though nothing is audible (issue #11). Autoplay unlock only needs ONE
      // user-gesture resume, so the clock can be parked as soon as that gesture
      // window closes; playChunks() resumes it on demand.
      const AUDIO_IDLE_RELEASE_MS = 1500;
      function suspendIdleAudioContext() {
        try {
          const c = shared.audioCtx;
          if (!c) return;
          // Never park the clock under an active read or a live chunk chain:
          // suspending mid-read freezes ctx.currentTime and silences the
          // sources already scheduled into it.
          if (shared.speaking || shared.waCleanup || shared.paused) return;
          if (c.state !== "running") return;
          const p = c.suspend();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (e) {}
      }
      function scheduleIdleAudioRelease(c, delay) {
        try {
          setTimeout(() => {
            try {
              // A newer context (or a read) took over while we waited.
              if (!c || shared.audioCtx !== c) return;
              suspendIdleAudioContext();
            } catch (e) {}
          }, delay == null ? AUDIO_IDLE_RELEASE_MS : delay);
        } catch (e) {}
      }
      // The silent unlock element is a one-shot: once play() resolved, autoplay
      // is lifted for this origin and the element only keeps a decoder plus an
      // audio stream alive. Detach it after the same grace window.
      function releaseAuthUnlockEl() {
        const el = authUnlockEl;
        if (!el) return;
        try {
          el.pause();
        } catch (e) {}
        try {
          el.removeAttribute("src");
        } catch (e) {}
        try {
          el.load();
        } catch (e) {}
        try {
          if (el.parentNode) el.parentNode.removeChild(el);
        } catch (e) {}
        if (authUnlockEl === el) authUnlockEl = null;
      }
      function unlockAudio() {
        let ctxToPark = null;
        try {
          if (typeof window !== "undefined") {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!shared.audioCtx && AC) shared.audioCtx = new AC();
            const c = shared.audioCtx;
            if (c && c.state === "suspended") c.resume().catch(() => {});
            if (c) ctxToPark = c;
          }
        } catch (e) {}
        try {
          if (!authUnlockEl && typeof document !== "undefined") {
            authUnlockEl = document.createElement("audio");
            authUnlockEl.muted = true;
            authUnlockEl.style.display = "none";
            authUnlockEl.setAttribute("src", SILENT_WAV);
            authUnlockEl.load();
            document.body.appendChild(authUnlockEl);
          }
        } catch (e) {}
        if (authUnlockEl) {
          const el = authUnlockEl;
          try {
            const p = el.play();
            if (p && typeof p.then === "function") {
              // Two-arg then: a blocked play() must not surface as an
              // unhandled rejection, and the release must only follow a play
              // that actually succeeded (a failed unlock is retried by the
              // next gesture).
              p.then(
                () => {
                  setTimeout(releaseAuthUnlockEl, AUDIO_IDLE_RELEASE_MS);
                },
                () => {},
              );
            }
          } catch (e) {}
        }
        if (ctxToPark) scheduleIdleAudioRelease(ctxToPark, AUDIO_IDLE_RELEASE_MS);
      }
      function setupAutoplayUnlock() {
        const events = ["pointerdown", "pointerup", "keydown", "touchstart", "mousedown"];
        const handler = () => {
          unlockAudio();
          for (const ev of events) {
            try {
              document.removeEventListener(ev, handler, true);
            } catch (e) {}
          }
        };
        for (const ev of events) {
          try {
            document.addEventListener(ev, handler, true);
          } catch (e) {}
        }
        return () => {
          for (const ev of events) {
            try {
              document.removeEventListener(ev, handler, true);
            } catch (e) {}
          }
        };
      }
      ctx.effect(setupAutoplayUnlock, "dsh-plugin-tts: autoplay unlock");

      // ---------- keyboard shortcuts (a11y) ----------
      // Esc or S stops the current read-aloud (and clears any active RVC chunked
      // job). Guarded so it never fires while the user is typing in an input /
      // textarea / contenteditable — avoids hijacking normal editing keys.
      function setupKeyboardShortcuts() {
        const handler = e => {
          try {
            const t = e.target;
            const tag = t && t.tagName ? String(t.tagName).toLowerCase() : "";
            const editable =
              tag === "input" ||
              tag === "textarea" ||
              tag === "select" ||
              (t && t.isContentEditable);
            if (editable) return;
            const k = String(e.key || "").toLowerCase();
            // The player and its outline popover own their keyboard handling:
            // Esc closes the outline first instead of ending the whole read.
            const inPlayer = !!(t && t.closest && t.closest(".dsh-tts-reading-overlay"));
            const outlineOpen = k === "escape" && typeof document !== "undefined" && !!document.querySelector(".dsh-tts-reading-chunks");
            if (outlineOpen) return;
            if (inPlayer && k === "s") return;
            if ((k === "escape" || k === "s") && shared.speaking) {
              e.preventDefault();
              stopSpeaking();
            }
          } catch (err) {}
        };
        try {
          document.addEventListener("keydown", handler, true);
        } catch (e) {}
        return () => {
          try {
            document.removeEventListener("keydown", handler, true);
          } catch (e) {}
        };
      }
      ctx.effect(setupKeyboardShortcuts, "dsh-plugin-tts: keyboard shortcuts");

      // ---------- shared tooltip layer (hover + keyboard focus) ----------
      // Replaces the old CSS ::after tooltip, which only appeared on hover and
      // was clipped by overflow/stacking contexts. A single fixed-position node
      // on <body> is clamped to the viewport and tied via aria-describedby while
      // visible. Pointer-initiated focus is ignored so clicks don't pop tips.
      function setupTtsTooltips() {
        if (typeof document === "undefined" || !document.body) return () => {};
        const tip = document.createElement("div");
        tip.className = "dsh-tts-tooltip";
        tip.id = "dsh-tts-tooltip";
        tip.setAttribute("role", "tooltip");
        tip.style.display = "none";
        let timer = null;
        let pending = null;
        let current = null;
        let lastPointerAt = 0;
        const clearTimer = () => {
          if (timer) { clearTimeout(timer); timer = null; }
        };
        const targetFrom = node => {
          let el = node && node.nodeType === 1 ? node : (node && node.parentElement) || null;
          if (!el || !el.closest) return null;
          const found = el.closest("[data-tts-tip]");
          return found && found.getAttribute("data-tts-tip") ? found : null;
        };
        const release = el => {
          try {
            if (el && el.getAttribute("data-tts-tip-described") === "1") {
              el.removeAttribute("aria-describedby");
              el.removeAttribute("data-tts-tip-described");
            }
          } catch (e) {}
        };
        const place = () => {
          if (!current) return;
          const r = current.getBoundingClientRect();
          const tw = tip.offsetWidth || 0;
          const th = tip.offsetHeight || 0;
          const vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 0;
          const vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 0;
          let side = "top";
          let top = r.top - th - 8;
          if (top < 6) { side = "bottom"; top = r.bottom + 8; }
          let left = r.left + (r.width - tw) / 2;
          if (vw) left = Math.min(Math.max(left, 8), Math.max(8, vw - tw - 8));
          if (vh) top = Math.min(Math.max(top, 6), Math.max(6, vh - th - 6));
          tip.style.left = Math.round(left) + "px";
          tip.style.top = Math.round(top) + "px";
          tip.setAttribute("data-side", side);
        };
        const hide = () => {
          clearTimer();
          pending = null;
          release(current);
          current = null;
          tip.style.display = "none";
        };
        const show = el => {
          if (!el || !el.getAttribute) return;
          const text = el.getAttribute("data-tts-tip");
          if (!text) return;
          clearTimer();
          pending = null;
          if (current && current !== el) release(current);
          current = el;
          if (!el.hasAttribute("aria-describedby")) {
            el.setAttribute("aria-describedby", "dsh-tts-tooltip");
            el.setAttribute("data-tts-tip-described", "1");
          }
          tip.textContent = text;
          tip.style.display = "block";
          place();
        };
        const onOver = e => {
          const el = targetFrom(e.target);
          if (!el || el === current || el === pending) return;
          clearTimer();
          pending = el;
          timer = setTimeout(() => {
            timer = null;
            if (pending === el) show(el);
          }, 320);
        };
        const onOut = e => {
          const el = targetFrom(e.target);
          if (!el) return;
          if (e.relatedTarget && el.contains(e.relatedTarget)) return;
          if (el === pending) { clearTimer(); pending = null; }
          if (el === current) hide();
        };
        const onFocusIn = e => {
          if (Date.now() - lastPointerAt < 600) return;
          const el = targetFrom(e.target);
          if (el) show(el);
        };
        const onFocusOut = e => {
          const el = targetFrom(e.target);
          if (el === current) hide();
        };
        const onDown = () => { lastPointerAt = Date.now(); hide(); };
        const onKey = e => { if (e.key === "Escape") hide(); };
        const onScroll = () => { if (current || pending) hide(); };
        document.addEventListener("pointerover", onOver, true);
        document.addEventListener("pointerout", onOut, true);
        document.addEventListener("focusin", onFocusIn, true);
        document.addEventListener("focusout", onFocusOut, true);
        document.addEventListener("pointerdown", onDown, true);
        document.addEventListener("keydown", onKey, true);
        window.addEventListener("scroll", onScroll, true);
        window.addEventListener("resize", onScroll, { passive: true });
        try { document.body.appendChild(tip); } catch (e) {}
        return () => {
          hide();
          document.removeEventListener("pointerover", onOver, true);
          document.removeEventListener("pointerout", onOut, true);
          document.removeEventListener("focusin", onFocusIn, true);
          document.removeEventListener("focusout", onFocusOut, true);
          document.removeEventListener("pointerdown", onDown, true);
          document.removeEventListener("keydown", onKey, true);
          window.removeEventListener("scroll", onScroll, true);
          window.removeEventListener("resize", onScroll);
          try { if (tip.parentNode) tip.parentNode.removeChild(tip); } catch (e) {}
        };
      }
      ctx.effect(setupTtsTooltips, "dsh-plugin-tts: tooltips");

      // ---------- read selected text (F4) ----------
      // A small floating "朗读选中" chip appears near a text selection in the
      // conversation; clicking it reads the selected text. Guarded so it never
      // shows for selections inside inputs/textareas and self-cleans on click
      // elsewhere / scroll.
      function setupSelectionRead() {
        let wrap = null;
        let hideTimer = null;
        let touchTimer = null;
        let cachedText = "";
        function clearHide() {
          if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
          if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
        }
        function hide() { clearHide(); if (wrap) wrap.style.display = "none"; }
        function inWrap(target) { return !!(wrap && target && wrap.contains(target)); }
        function ensure() {
          if (wrap) return wrap;
          try {
            wrap = document.createElement("div");
            wrap.className = "dsh-tts-sel-wrap";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "dsh-tts-sel-btn";
            btn.setAttribute("aria-label", t("sel.read"));
            const icon = document.createElement("span");
            icon.className = "dsh-tts-sel-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M2.5 6v4h2.5L8 12.5v-9L5 6H2.5z" fill="currentColor" stroke="none"></path><path d="M10 6.2a3 3 0 0 1 0 3.6"></path><path d="M11.4 4.6a5 5 0 0 1 0 6.8"></path></svg>';
            const label = document.createElement("span");
            label.className = "dsh-tts-sel-label";
            label.textContent = t("sel.read");
            btn.appendChild(icon);
            btn.appendChild(label);
            // 保住选区：mousedown 默认会清空 selection，点击时就拿不到刚选的文字
            btn.addEventListener("mousedown", e => { e.preventDefault(); e.stopPropagation(); clearHide(); });
            btn.addEventListener("click", e => {
              e.preventDefault();
              e.stopPropagation();
              let s = "";
              try {
                const sel = window.getSelection && window.getSelection();
                s = sel && sel.toString ? sel.toString().trim() : "";
              } catch (err) {}
              if (!s) s = cachedText;
              if (s) speakText(s, "manual");
              hide();
            });
            wrap.appendChild(btn);
            document.body.appendChild(wrap);
            wrap.style.display = "none";
          } catch (e) {
            wrap = null;
          }
          return wrap;
        }
        // DSH's own copy/quote toolbar sits just above the selection — exactly
        // where this chip used to be centred, so the two buttons overlapped.
        // Park the chip beside that toolbar; if the host has not mounted it
        // yet, use the right end of the selection instead. A second placement
        // pass after the gesture lets us react to the toolbar appearing late.
        let placeSeq = 0;
        function hostToolbar(rect) {
          let best = null;
          try {
            const nodes = document.querySelectorAll("[data-text-interaction-surface]");
            for (let i = 0; i < nodes.length; i++) {
              const node = nodes[i];
              const b = node.getBoundingClientRect ? node.getBoundingClientRect() : null;
              if (!b || !b.width || !b.height) continue;
              if (node.style && node.style.visibility === "hidden") continue;
              if (b.bottom < rect.top - 60 || b.top > rect.bottom + 60) continue;
              if (!best || b.width > best.width) best = b;
            }
          } catch (e) {}
          return best;
        }
        function placeChip(w, rect) {
          try {
            const chip = w.getBoundingClientRect ? w.getBoundingClientRect() : null;
            const cw = chip && chip.width || 0;
            const ch = chip && chip.height || 0;
            if (!cw) return;
            const bar = hostToolbar(rect);
            const vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 0;
            const vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 0;
            let cx;
            let ty;
            let belowBar = false;
            if (bar) {
              cx = bar.right + 10 + cw / 2;
              ty = bar.top + (bar.height - ch) / 2;
              // Not enough room on the right: drop below the toolbar instead
              // of letting the viewport clamp push the chip back onto it.
              if (vw && cx + cw / 2 > vw - 8) {
                cx = Math.min(Math.max(bar.right - cw / 2, cw / 2 + 8), vw - cw / 2 - 8);
                ty = bar.bottom + 8;
                belowBar = true;
              }
            } else {
              cx = rect.right + 10 + cw / 2;
              ty = rect.top > 56 ? rect.top - 42 : rect.bottom + 10;
            }
            const half = cw / 2;
            if (vw) cx = Math.min(Math.max(cx, half + 8), vw - half - 8);
            if (vh) ty = Math.min(Math.max(ty, 8), vh - ch - 8);
            // Final guard: if clamping did drag us back over the toolbar,
            // go below it — never cover the host's buttons.
            if (bar && !belowBar) {
              const overlap = Math.min(cx + half, bar.right) - Math.max(cx - half, bar.left);
              const vOverlap = Math.min(ty + ch, bar.bottom) - Math.max(ty, bar.top);
              if (overlap > 0 && vOverlap > 0) {
                cx = Math.min(Math.max(bar.right - half, half + 8), vw ? vw - half - 8 : cx);
                ty = bar.bottom + 8;
                if (vh) ty = Math.min(ty, vh - ch - 8);
              }
            }
            w.style.left = Math.round(cx) + "px";
            w.style.top = Math.round(ty) + "px";
          } catch (e) {
            hide();
          }
        }
        function schedulePlace(w, rect) {
          const my = ++placeSeq;
          const run = () => {
            if (my !== placeSeq || !w || w.style.display !== "block") return;
            placeChip(w, rect);
          };
          try {
            const raf = window.requestAnimationFrame;
            if (raf) raf(() => { if (my === placeSeq) raf(run); });
            else setTimeout(run, 30);
          } catch (e) {}
        }
        function onMouseUp(e) {
          if (inWrap(e.target)) return;
          clearHide();
          try {
            const sel = window.getSelection && window.getSelection();
            const s = sel && sel.toString ? sel.toString().trim() : "";
            if (!s) { cachedText = ""; hide(); return; }
            const node = sel.anchorNode;
            const el =
              node && node.nodeType === 1
                ? node
                : node && node.parentElement;
            const tag = el && el.tagName ? el.tagName.toLowerCase() : "";
            if (tag === "input" || tag === "textarea") { hide(); return; }
            const range = sel.rangeCount ? sel.getRangeAt(0) : null;
            const rect = range ? range.getBoundingClientRect() : null;
            if (!rect || (!rect.width && !rect.height)) { hide(); return; }
            const w = ensure();
            if (!w) return;
            cachedText = s;
            w.style.display = "block";
            placeChip(w, rect);
            schedulePlace(w, rect);
          } catch (e) {
            hide();
          }
        }
        function onDown(e) {
          if (inWrap(e.target)) { clearHide(); return; }
          // 延迟隐藏，给 mouseup 一个取消的机会；否则快速拖选会在 mouseup 后又被这条定时器关掉
          clearHide();
          hideTimer = setTimeout(hide, 160);
        }
        function onScroll() { placeSeq++; hide(); }
        // Touch selection handles settle after touchend; give the browser a
        // beat, then reuse the mouseup path (shared placement + host-bar check).
        function onTouchEnd(e) {
          if (inWrap(e.target)) return;
          if (touchTimer) clearTimeout(touchTimer);
          touchTimer = setTimeout(() => {
            touchTimer = null;
            onMouseUp(e);
          }, 80);
        }
        try {
          document.addEventListener("mouseup", onMouseUp, true);
          document.addEventListener("mousedown", onDown, true);
          document.addEventListener("touchend", onTouchEnd, true);
          document.addEventListener("scroll", onScroll, true);
          window.addEventListener("scroll", onScroll, true);
        } catch (e) {}
        return () => {
          try {
            document.removeEventListener("mouseup", onMouseUp, true);
            document.removeEventListener("mousedown", onDown, true);
            document.removeEventListener("touchend", onTouchEnd, true);
            document.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("scroll", onScroll, true);
          } catch (e) {}
        };
      }
      ctx.effect(setupSelectionRead, "dsh-plugin-tts: selection read");

      // ---------- audio host (hidden <audio> in shell.overlay) ----------
      function TtsAudioHost() {
        react.useEffect(
          () => () => {
            shared.audioEl = null;
          },
          [],
        );
        return react.createElement("audio", {
          ref: el => {
            shared.audioEl = el;
          },
          style: { display: "none" },
          preload: "auto",
        });
      }
      slots.inject("shell.overlay", () =>
        slots.register(
          { name: "shell.overlay", key: "tts-audio-host", id: "tts-audio-host", order: 1000 },
          TtsAudioHost,
        ),
      );

      // ---------- archived-session guard (shell.overlay, root scope) ----------
      // Archiving a session drops it from the sidebar workspace list. The
      // conversation view may still be mounted, so a read that was already
      // running kept speaking for a session the user can no longer see —
      // "archived a reading session, the audio kept going" was reported as
      // unreasonable behaviour. This guard closes that gap:
      //   - `useWorkspaces` is a ROOT standard hook (dsh-client-ui-workspace
      //     provides `workspaces: workspaces.list`), so it is available in the
      //     root-scoped shell.overlay regardless of which session is open.
      //   - Its snapshot carries `archivedSessionIds`; the Host pushes an
      //     `archived` increment whenever the archive set changes.
      //   - When the session being read appears in that set, the read stops.
      // The guard is INVISIBLE (renders null) and never blocks: a missing
      // hook (older host / preview harness) just disables the guard.
      function TtsSessionGuard(props) {
        const useWorkspaces = props && props.useWorkspaces;
        // The hook may be absent (older host, preview harness). Keep this
        // component hook-free so it can return null unconditionally, and put
        // the real subscription in a child that only mounts when the hook is
        // there — a conditional hook call would break React's hook order.
        if (typeof useWorkspaces !== "function") return null;
        return react.createElement(TtsArchiveWatcher, { useWorkspaces });
      }
      // Watches the workspace archive set. The selector returns the archive
      // array; the snapshot store keeps a stable array reference until the
      // set actually changes, so this re-renders only on a real change.
      function TtsArchiveWatcher({ useWorkspaces }) {
        const archived = useWorkspaces(s =>
          s && Array.isArray(s.archivedSessionIds) ? s.archivedSessionIds : null,
        );
        react.useEffect(() => {
          if (!archived) return;
          // syncArchivedSessions stops the read when the session being read
          // is among the archived ones, and reports that it did.
          if (syncArchivedSessions(archived)) {
            try {
              console.info("[tts] read stopped: session archived");
            } catch (e) {}
          }
        }, [archived]);
        return null;
      }
      slots.inject("shell.overlay", () =>
        slots.register(
          { name: "shell.overlay", key: "tts-session-guard", id: "tts-session-guard", order: 1003 },
          TtsSessionGuard,
        ),
      );

      // ---------- toast host (transient notifications in shell.overlay) ----------
      function TtsToastHost() {
        useI18n();
        useSharedForce();
        const toast = shared.toast;
        const [copied, setCopied] = react.useState(false);
        react.useEffect(() => { setCopied(false); }, [toast && toast.text]);
        if (!toast) return null;
        const node = react.createElement(
          "div",
          { className: "dsh-tts-toast dsh-tts-toast-" + toast.kind, role: "alert" },
          react.createElement("span", { className: "dsh-tts-toast-text" }, toast.text),
          toast.kind === "ok"
            ? null
            : react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-toast-action",
                  onClick: () => setCopied(copyToClipboard(toast.text)),
                },
                copied ? t("err.copied") : t("err.copy"),
              ),
          toast.action
            ? react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-toast-action",
                  onClick: () => {
                    const fn = toast.action.onClick;
                    dismissToast();
                    if (typeof fn === "function") fn();
                  },
                },
                toast.action.label,
              )
            : null,
          react.createElement(
            "button",
            {
              type: "button",
              className: "dsh-tts-toast-close",
              "aria-label": t("toast.dismiss"),
              onClick: dismissToast,
            },
            "✕",
          ),
        );
        return node;
      }
      slots.inject("shell.overlay", () =>
        slots.register(
          { name: "shell.overlay", key: "tts-toast-host", id: "tts-toast-host", order: 1001 },
          TtsToastHost,
        ),
      );

      // ---------- approval alert poller (invisible, in shell.overlay) ----------
      // Polls /dsh-tts-api/notify?s=N every few seconds for new approval events
      // and announces them aloud. The first successful poll only syncs the
      // cursor (baseline) so a refresh doesn't replay stale alerts.
      function TtsNotifyPoller() {
        react.useEffect(() => {
          let alive = true;
          let timer = null;
          const poll = async () => {
            try {
              const r = await fetch(
                "/dsh-tts-api/notify?s=" + shared.notifyCursor,
              );
              const d = await r.json().catch(() => null);
              if (!alive || !d || !Array.isArray(d.items)) return;
              const latest = Number(d.latest) || shared.notifyCursor;
              if (!shared.notifyBaselined) {
                shared.notifyBaselined = true;
                shared.notifyCursor = Math.max(shared.notifyCursor, latest);
                return;
              }
              shared.notifyCursor = Math.max(shared.notifyCursor, latest);
              if (!d.items.length) return;
              for (const item of d.items) {
                try {
                  announceNotify(item);
                } catch (e) { /* one bad item must not stop the loop */ }
              }
            } catch (e) { /* poll again later */ }
          };
          timer = setInterval(poll, 4000);
          poll();
          return () => {
            alive = false;
            if (timer) clearInterval(timer);
          };
        }, []);
        return null;
      }
      slots.inject("shell.overlay", () =>
        slots.register(
          { name: "shell.overlay", key: "tts-notify-poller", id: "tts-notify-poller", order: 1002 },
          TtsNotifyPoller,
        ),
      );

      // ---------- reading focus overlay (vertical-center floating indicator) ----------
      // Shared helper for scroll-to-centre. (The old box-shadow sentence
      // highlight was removed as ugly; _ttsClearHighlight only sweeps stale
      // classes left by older bundles.)
      let _ttsHighlightedEl = null;
      function _ttsClearHighlight() {
        try {
          if (shared.followHlEl) {
            try { shared.followHlEl.classList.remove("dsh-tts-sentence-active"); } catch (e) {}
            shared.followHlEl = null;
          }
        } catch (e) {}
        try {
          if (shared.locatedHlEl) {
            try { shared.locatedHlEl.classList.remove("dsh-tts-located"); } catch (e) {}
            shared.locatedHlEl = null;
          }
        } catch (e) {}
        if (_ttsHighlightedEl) {
          try {
            _ttsHighlightedEl.classList.remove("dsh-tts-sentence-active");
            _ttsHighlightedEl.classList.remove("dsh-tts-sentence-prev");
          } catch (e) {}
          _ttsHighlightedEl = null;
        }
        try { _ttsDropHighlight("dsh-tts-speak-hl"); } catch (e) {}
        try { _ttsHideRangeVeil(); } catch (e) {}
        try { _ttsDropHighlight("dsh-tts-locate-hl"); } catch (e) {}
        // Sweep any highlight class an older bundle may have left behind.
        try {
          const stale = document.querySelectorAll(".dsh-tts-sentence-active,.dsh-tts-sentence-prev");
          for (const el of stale) {
            try {
              el.classList.remove("dsh-tts-sentence-active");
              el.classList.remove("dsh-tts-sentence-prev");
            } catch (e) {}
          }
        } catch (e) {}
      }
      function _ttsFindScrollContainer() {
        // The old version returned the FIRST scrollable element matching a
        // class hint — that is the conversation sidebar, not the message list.
        // Every follow lookup then searched the wrong tree and found nothing
        // (diag: root=null, blocks=0). Pick the SMALLEST scrollable element
        // that actually contains the spoken text instead.
        const full = _ttsNormText(shared.currentText || "");
        const needle = full.slice(0, 24);
        let best = null;
        let bestH = Infinity;
        try {
          const els = document.querySelectorAll(
            '[class*="conversation"],[class*="messages"],[class*="chat-scroll"],' +
            '[class*="_scroll"],[class*="_scrollArea"],[class*="_scrollBody"]'
          );
          for (const el of els) {
            if (String(el.className || "").includes("dsh-tts")) continue;
            const s = getComputedStyle(el);
            if (s.overflow !== "auto" && s.overflow !== "scroll" &&
                s.overflowY !== "auto" && s.overflowY !== "scroll") continue;
            if (needle && !(el.textContent || "").includes(needle)) continue;
            const h = el.getBoundingClientRect().height || Infinity;
            if (h < bestH) { best = el; bestH = h; }
          }
        } catch (e) {}
        if (best) return best;
        // Window-level scrolling shells: scrollIntoView still works.
        try { return document.scrollingElement || document.documentElement; } catch (e) {}
        return null;
      }
      // ---------- text-anchored paragraph locating (v3) ----------
      // The old follow/directory code searched for chunk-head text inside the
      // DOM. Markdown rendering, number normalization and re-renders made that
      // hit-or-miss. Locate by *position* instead: find the message body whose
      // text length is closest to the spoken text, then map a character ratio
      // onto its block elements. Every paragraph then has a target.
      function _ttsNormText(s) {
        return String(s || "").replace(/\s+/g, " ").trim();
      }
      const TTS_UI_SEL = "[class*='dsh-tts-']:not(.dsh-tts-located):not(.dsh-tts-sentence-active):not(.dsh-tts-sentence-prev)";
      const TTS_PUNCT_RE = /[\s"'“‘’”`、，。！？；：·—…\-–_*#>\[\](){}<>《》「」『』~,\.!\?;:]/g;
      function _ttsShingles(full) {
        const out = [];
        const n = 8;
        for (let i = 0; i < 10; i++) {
          const pos = Math.floor((full.length - n) * (i / 9));
          const s = full.slice(Math.max(0, pos), Math.max(0, pos) + n).replace(TTS_PUNCT_RE, "");
          if (s.length >= 4) out.push(s);
        }
        return out;
      }
      function _ttsFindBodyRoot() {
        const full = _ttsNormText(shared.currentText || "");
        if (!full) return null;
        const needle = full.slice(0, 24).replace(TTS_PUNCT_RE, "");
        const shingles = _ttsShingles(full);
        const consider = el => {
          if (!el || !el.getBoundingClientRect) return null;
          try {
            if (el.closest && el.closest(".dsh-tts-reading-overlay, .dsh-tts-toast")) return null;
            if (el.querySelector && el.querySelector(TTS_UI_SEL)) return null;
          } catch (e) { return null; }
          let t = "";
          try { t = _ttsNormText(el.textContent || ""); } catch (e) { return null; }
          if (t.length < full.length * 0.5 || t.length > full.length * 2.2) return null;
          const r = el.getBoundingClientRect();
          if (!r || r.height < 60) return null;
          const flat = t.replace(TTS_PUNCT_RE, "");
          let score = 0;
          for (const sn of shingles) if (flat.indexOf(sn) >= 0) score++;
          const exact = needle && flat.indexOf(needle) >= 0 ? 1 : 0;
          if (!exact && score < 2) return null;
          return { el, exact, score, len: t.length };
        };
        const better = (a, b) => {
          if (!a) return b;
          if (!b) return a;
          if (a.exact !== b.exact) return a.exact > b.exact ? a : b;
          if (a.score !== b.score) return a.score > b.score ? a : b;
          return Math.abs(a.len - full.length) < Math.abs(b.len - full.length) ? a : b;
        };
        let best = null;
        try {
          const msgEl = shared.readingMsgEl ? shared.readingMsgEl.deref() : null;
          if (msgEl && msgEl.isConnected) {
            best = better(best, consider(msgEl));
            const kids = msgEl.querySelectorAll("div,article,section,main,p");
            for (const el of kids) best = better(best, consider(el));
          }
        } catch (e) {}
        if (!best) {
          let scopes = [];
          try { scopes.push(_ttsFindScrollContainer()); } catch (e) {}
          scopes.push(document.body);
          for (const scope of scopes) {
            if (!scope || !scope.querySelectorAll) continue;
            let els = [];
            try { els = scope.querySelectorAll("div,article,section,main"); } catch (e) { continue; }
            for (const el of els) best = better(best, consider(el));
            if (best) break;
          }
        }
        try {
          window.__dshTtsRootDiag = {
            at: Date.now(),
            full: full.length,
            found: best ? String(best.el.className || "").slice(0, 40) : null,
            len: best ? best.len : 0,
            score: best ? best.score : -1,
            exact: best ? best.exact : 0,
          };
        } catch (e) {}
        return best ? best.el : null;
      }
      function _ttsBodyBlocks(root) {
        if (!root || !root.querySelectorAll) return [];
        const out = [];
        const sel = "p,li,blockquote,pre,h1,h2,h3,h4,h5,h6,td,div";
        let all = [];
        try { all = root.querySelectorAll(sel); } catch (e) { return []; }
        for (const el of all) {
          try {
            if (el.closest && el.closest(".dsh-tts-reading-overlay, .dsh-tts-toast")) continue;
            if (el.querySelector && el.querySelector("[class*='dsh-tts-']")) continue;
            if (el.querySelector && el.querySelector(sel)) continue;
            const t = _ttsNormText(el.textContent || "");
            if (!t) continue;
            const r = el.getBoundingClientRect();
            if (!r || r.height <= 0) continue;
            out.push({ el, len: t.length });
          } catch (e) {}
        }
        return out;
      }
      function _ttsBlockAtRatio(blocks, ratio) {
        if (!blocks.length) return null;
        let total = 0;
        for (const b of blocks) total += b.len;
        let target = total * Math.min(0.999, Math.max(0, ratio));
        let acc = 0;
        for (const b of blocks) {
          acc += b.len;
          if (target < acc) return b.el;
        }
        return blocks[blocks.length - 1].el;
      }
      // ---------- sentence-precise locating (v4) ----------
      // Paragraphs are coarse: one 6-paragraph reply can synthesize into 15
      // chunks, so several directory rows landed on the same <p> and looked
      // like "nothing happened". Map the chunk back to a real DOM Range so the
      // exact sentence is highlighted and scrolled to.
      function _ttsTextMap(root) {
        if (!root || !root.ownerDocument) return null;
        const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const parts = [];
        let text = "";
        let n;
        while ((n = walker.nextNode())) {
          const s = n.nodeValue || "";
          for (let i = 0; i < s.length; i++) {
            if (/\s/.test(s[i])) continue;
            parts.push({ node: n, offset: i });
            text += s[i];
          }
        }
        return text ? { text, parts } : null;
      }
      function _ttsChunkSlice(idx, total) {
        const full = shared.currentText || "";
        if (!full || !total || idx < 1) return null;
        const sp = shared.chunkSpans;
        let start;
        let end;
        if (Array.isArray(sp) && sp[idx - 1] && Number.isFinite(sp[idx - 1][0])) {
          start = Math.max(0, sp[idx - 1][0]);
          end = Number.isFinite(sp[idx - 1][1]) ? sp[idx - 1][1] : start + 120;
        } else {
          start = Math.floor(full.length * (idx - 1) / Math.max(1, total));
          end = Math.floor(full.length * idx / Math.max(1, total));
        }
        return { text: full.slice(start, Math.min(end, start + 240)) };
      }
      function _ttsChunkRange(root, idx, total) {
        if (!root) return null;
        const slice = _ttsChunkSlice(idx, total);
        if (!slice) return null;
        const packed = slice.text.replace(/\s+/g, "");
        if (packed.length < 4) return null;
        const map = _ttsTextMap(root);
        if (!map) return null;
        // Rendered markdown can differ slightly (emphasis, links, number
        // normalization): try progressively shorter needles before giving up.
        let hit = -1;
        for (const n of [14, 10, 7, 5]) {
          const needle = packed.slice(0, n);
          if (needle.length < 5) continue;
          hit = map.text.indexOf(needle);
          if (hit >= 0) break;
        }
        if (hit < 0) return null;
        // Highlight one sentence, not the whole synthesized chunk (chunks can
        // span 150+ chars and would look like a full-paragraph selection).
        let cut = packed.length;
        const stop = packed.slice(4).search(/[。！？!?；;]/);
        if (stop >= 0) cut = Math.min(cut, 4 + stop + 1);
        cut = Math.min(cut, 120);
        const last = Math.min(map.parts.length - 1, hit + cut - 1);
        const a = map.parts[hit];
        const b = map.parts[last];
        if (!a || !b) return null;
        try {
          const range = document.createRange();
          range.setStart(a.node, a.offset);
          range.setEnd(b.node, b.offset + 1);
          return range;
        } catch (e) { return null; }
      }
      // CSS Custom Highlight API: paints a real text range without touching
      // React's DOM (wrapping nodes would be undone on the next render).
      function _ttsSetHighlight(name, range) {
        try {
          // NOTE: `CSS` in this module is the injected stylesheet string, not
          // the browser's CSS interface — always go through window here.
          const api = typeof window !== "undefined" ? window.CSS : null;
          const HL = typeof window !== "undefined" ? window.Highlight : undefined;
          if (typeof HL === "undefined") return false;
          if (!api || !api.highlights) return false;
          api.highlights.set(name, new HL(range));
          try { _ttsHideRangeVeil(); } catch (e) {}
          try {
            const r = range.getBoundingClientRect();
            window.__dshTtsHlDiag = {
              at: Date.now(), name,
              top: Math.round(r.top), bottom: Math.round(r.bottom),
              h: Math.round(r.height), text: String(range.toString() || "").slice(0, 24),
            };
          } catch (e) {}
          return true;
        } catch (e) { return false; }
      }
      function _ttsDropHighlight(name) {
        try {
          const api = typeof window !== "undefined" ? window.CSS : null;
          if (api && api.highlights) api.highlights.delete(name);
        } catch (e) {}
      }
      function _ttsDropHighlightSoon(name, ms) {
        setTimeout(() => _ttsDropHighlight(name), ms);
      }
      // Fallback for shells without the CSS Custom Highlight API: paint the
      // range's client rects into a pointer-transparent fixed layer. It looks
      // like a text selection and never touches React's DOM.
      let _ttsVeil = null;
      let _ttsVeilRange = null;
      let _ttsVeilStrong = false;
      let _ttsVeilRaf = 0;
      let _ttsVeilBound = false;
      function _ttsPaintVeil() {
        const range = _ttsVeilRange;
        if (!range || !_ttsVeil || !_ttsVeil.isConnected) return false;
        try {
          // Never paint above host dialogs (settings, command palette...).
          if (document.querySelector('[aria-modal="true"],[role="dialog"]')) {
            _ttsVeil.textContent = "";
            return false;
          }
        } catch (e) {}
        let rects = [];
        try { rects = Array.from(range.getClientRects()); } catch (e) { return false; }
        const frag = document.createDocumentFragment();
        for (const r of rects) {
          if (!r || r.width < 2 || r.height < 2) continue;
          if (r.bottom < 0 || r.top > (window.innerHeight || 0)) continue;
          const bar = document.createElement("div");
          bar.className = "dsh-tts-range-bar" + (_ttsVeilStrong ? " strong" : "");
          bar.style.left = r.left + "px";
          bar.style.top = r.top + "px";
          bar.style.width = r.width + "px";
          bar.style.height = r.height + "px";
          frag.appendChild(bar);
        }
        _ttsVeil.textContent = "";
        _ttsVeil.appendChild(frag);
        return true;
      }
      function _ttsBindVeilScroll() {
        if (_ttsVeilBound) return;
        _ttsVeilBound = true;
        const kick = () => {
          if (!_ttsVeilRange) return;
          if (_ttsVeilRaf) return;
          _ttsVeilRaf = requestAnimationFrame(() => {
            _ttsVeilRaf = 0;
            _ttsPaintVeil();
          });
        };
        try { window.addEventListener("scroll", kick, true); } catch (e) {}
        try { window.addEventListener("resize", kick); } catch (e) {}
      }
      function _ttsShowRangeVeil(range, strong) {
        if (!range) return false;
        try {
          if (!_ttsVeil || !_ttsVeil.isConnected) {
            _ttsVeil = document.createElement("div");
            _ttsVeil.className = "dsh-tts-range-veil";
            document.body.appendChild(_ttsVeil);
          }
          _ttsVeilRange = range;
          _ttsVeilStrong = !!strong;
          _ttsBindVeilScroll();
          return _ttsPaintVeil();
        } catch (e) { return false; }
      }
      function _ttsHideRangeVeil() {
        _ttsVeilRange = null;
        try { if (_ttsVeil) _ttsVeil.textContent = ""; } catch (e) {}
      }
      // Scroll the nearest scrollable ancestor so the range is visible.
      function _ttsScrollRange(range, center) {
        if (!range) return false;
        let rect = null;
        try { rect = range.getBoundingClientRect(); } catch (e) { return false; }
        try {
          window.__dshTtsScrollDiag = {
            at: Date.now(), center: !!center, stage: "entry",
            rectTop: Math.round(rect && rect.top), rectBottom: Math.round(rect && rect.bottom),
            h: Math.round(rect && rect.height), text: String(range.toString() || "").slice(0, 20),
          };
        } catch (e) {}
        if (!rect || (!rect.height && !rect.width)) return false;
        let el = range.startContainer && range.startContainer.parentElement;
        let sc = null;
        while (el) {
          try {
            const s = getComputedStyle(el);
            if (s.overflowY === "auto" || s.overflowY === "scroll") { sc = el; break; }
          } catch (e) {}
          el = el.parentElement;
        }
        if (!sc) return false;
        const c = sc.getBoundingClientRect();
        const isCenter = center === true || center === "center";
        // Unified logic: the reading line always lands at 40% of the reading
        // area; while following we only move once it leaves a 12% comfort band,
        // and a jump always re-centres. No more "top vs centre" split.
        const band = isCenter ? 0 : c.height * 0.12;
        if (rect.top >= c.top + band && rect.bottom <= c.bottom - band) return true;
        const anchorY = c.top + c.height * (isCenter ? 0.5 : 0.4);
        const delta = rect.top - anchorY + rect.height / 2;
        if (Math.abs(delta) < 4) return true;
        let calm = false;
        try { calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
        try {
          window.__dshTtsScrollDiag = {
            at: Date.now(), center: !!center, stage: "scroll",
            sc: String(sc.className || "").slice(0, 30),
            rectTop: Math.round(rect.top), rectBottom: Math.round(rect.bottom),
            cTop: Math.round(c.top), cBottom: Math.round(c.bottom),
            delta: Math.round(delta), before: Math.round(sc.scrollTop),
          };
        } catch (e) {}
        ttsFollow.selfUntil = Date.now() + 800;
        try {
          sc.scrollTo({ top: Math.max(0, sc.scrollTop + delta), behavior: calm ? "auto" : "smooth" });
        } catch (e) {
          try { sc.scrollTop = Math.max(0, sc.scrollTop + delta); } catch (e2) {}
        }
        return true;
      }
      // Shows a small floating bar at the right edge, vertically centered, with a
      // pulsing dot, paragraph counter, and text preview. Fades in/out smoothly with
      // CSS transitions so it never feels jarring. Also tries to scroll the
      // conversation to keep the current reading paragraph visible.
      function TtsReadingOverlay() {
        useI18n();
        useSharedForce();
        const speaking = shared.speaking;
        const readingIdx = shared.readingIndex;
        const cp = shared.chunkProgress;
        const visible = shared.showReadingOverlay && speaking && readingIdx != null && cp && cp.total >= 1;

        // --- Scroll-follow v2: visibility-driven minimal scrolling ---
        // Design: docs/maintainer/scroll-follow-v2.md. Block-index stepwise signal (no
        // intra-chunk interpolation — the old equal-slice timing estimate
        // drifted against variable-length chunks and snapped at boundaries);
        // whole-message anchor only; scroll only when the current block
        // leaves the viewport (block:"nearest"); user takeover latches off
        // with manual resume; reduced-motion respected. No polling loop:
        // evaluation runs per chunk-index change + on scroll/touch/viewport
        // events (the old 250ms full-DOM scan forced reflow at 4Hz).
        // NOTE: ttsFollow lives in apply scope (shared singleton) — do NOT
        // redeclare here, or speakText can't see it (0.6.3 ReferenceError).
        const ttsReducedMotion = () => {
          try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
        };
        // Which chunk is sounding (1-based). Stepwise: no fake glide inside
        // a chunk, so pause/playback-rate can never desync the position.
        const ttsBlockIdx = () => {
          const progress = shared.chunkProgress;
          if (!shared.speaking || !progress || !progress.total) return null;
          return Math.min(Math.max(shared.readingIndex || 1, 1), progress.total);
        };
        // Approximate text sounding at block idx (equal division). Used ONLY
        // to locate the paragraph for scroll/highlight — never for timing.
        // Server spans (P1-3) make this exact; until then, advisory mapping.
        const ttsBlockHead = (idx, total) => {
          const full = shared.currentText || "";
          if (!full || !total || total <= 0) return "";
          // Exact server spans when present (P1-3), equal-division fallback.
          const sp = shared.chunkSpans;
          let slice = "";
          if (Array.isArray(sp) && sp[idx - 1] && sp[idx - 1].length === 2 &&
              Number.isFinite(sp[idx - 1][0]) && Number.isFinite(sp[idx - 1][1])) {
            slice = full.slice(Math.max(0, sp[idx - 1][0]), Math.max(0, sp[idx - 1][1]));
          } else {
            slice = full.slice(Math.floor(full.length * (idx - 1) / total), Math.floor(full.length * idx / total));
          }
          return slice.replace(/\s+/g, " ").trim().slice(0, 30);
        };
        // ---- paragraph directory (locate only, never seek) ------------------
        // Each row is one synthesized chunk; its text comes from the Host's
        // exact spans. Clicking scrolls/highlights that paragraph and does NOT
        // touch the playback queue, so no word can be skipped by using it.
        const [chunkListOpen, setChunkListOpen] = react.useState(false);
        const outlinePanelRef = react.useRef(null);
        const outlineToggleRef = react.useRef(null);
        react.useEffect(() => {
          if (!speaking) setChunkListOpen(false);
        }, [speaking]);
        // Outline popover: Esc and pointer-down outside close it; Esc returns
        // focus to its toggle. Clicks on the toggle are left to the toggle.
        react.useEffect(() => {
          if (!chunkListOpen) return undefined;
          const onDown = e => {
            const t = e && e.target;
            if (outlinePanelRef.current && outlinePanelRef.current.contains(t)) return;
            if (outlineToggleRef.current && outlineToggleRef.current.contains(t)) return;
            setChunkListOpen(false);
          };
          const onKey = e => {
            if (!e || e.key !== "Escape") return;
            e.preventDefault();
            e.stopPropagation();
            setChunkListOpen(false);
            try { if (outlineToggleRef.current) outlineToggleRef.current.focus(); } catch (err) {}
          };
          document.addEventListener("pointerdown", onDown, true);
          document.addEventListener("keydown", onKey, true);
          return () => {
            document.removeEventListener("pointerdown", onDown, true);
            document.removeEventListener("keydown", onKey, true);
          };
        }, [chunkListOpen]);
        // On open, move focus to the current (or first) heading and bring it
        // into view so keyboard users land inside the popover immediately.
        react.useEffect(() => {
          if (!chunkListOpen) return undefined;
          const timer = setTimeout(() => {
            const panel = outlinePanelRef.current;
            if (!panel) return;
            const item = panel.querySelector(".dsh-tts-chunk-item.current") || panel.querySelector(".dsh-tts-chunk-item");
            if (!item) return;
            try { item.scrollIntoView({ block: "nearest" }); } catch (err) {}
            try { item.focus({ preventScroll: true }); } catch (err) {}
          }, 0);
          return () => clearTimeout(timer);
        }, [chunkListOpen]);
        const ttsChunkText = (idx, total) => {
          const full = shared.currentText || "";
          if (!full || !total || idx < 1) return "";
          const sp = shared.chunkSpans;
          if (Array.isArray(sp) && sp[idx - 1] && sp[idx - 1].length === 2 &&
              Number.isFinite(sp[idx - 1][0]) && Number.isFinite(sp[idx - 1][1])) {
            return full.slice(Math.max(0, sp[idx - 1][0]), Math.max(0, sp[idx - 1][1]));
          }
          return full.slice(Math.floor(full.length * (idx - 1) / total), Math.floor(full.length * idx / total));
        };
        // ---- outline (headings only; paragraphs as fallback) ----------------
        // The old list exposed raw synthesis chunks, which are cut mid-sentence
        // and read as noise. A heading outline is what people actually navigate.
        const ttsOutlineItems = () => {
          if (!shared.speaking) return [];
          const root = _ttsFindBodyRoot();
          if (!root) return [];
          const out = [];
          let lastLevel = 1;
          let nodes = [];
          try { nodes = root.querySelectorAll("h1,h2,h3,h4,h5,h6,p"); } catch (e) { nodes = []; }
          for (const el of nodes) {
            const text = (el.textContent || "").replace(/\s+/g, " ").trim();
            if (!text) continue;
            const tag = el.tagName || "";
            if (/^H[1-6]$/.test(tag)) {
              const lv = Math.max(1, Math.min(6, Number(tag.charAt(1)) || 1));
              lastLevel = lv;
              out.push({ key: "h" + out.length, level: lv, text, el });
              continue;
            }
            // Pseudo-headings: a paragraph that is entirely bold, or a short
            // label ending with a colon ("普通："). These carry the real
            // hierarchy in model replies that only use one real heading.
            const only = el.children.length === 1 ? el.children[0] : null;
            const strongOnly = !!only && /^(STRONG|B)$/.test(only.tagName || "") &&
              (only.textContent || "").replace(/\s+/g, " ").trim() === text;
            const labelLike = text.length <= 24 && /[:：]$/.test(text) && !/[。！？]/.test(text);
            if (strongOnly || labelLike) {
              out.push({ key: "p" + out.length, level: Math.min(6, lastLevel + 1), text, el });
            }
          }
          if (out.length) return out;
          try {
            const ps = root.querySelectorAll("p,li");
            for (const el of ps) {
              if (el.querySelector("p,li")) continue;
              const text = (el.textContent || "").replace(/\s+/g, " ").trim();
              if (text.length < 8) continue;
              out.push({ key: "p" + out.length, level: 1, text, el });
            }
          } catch (e) {}
          return out;
        };
        const ttsOutlineCurrent = items => {
          if (!items.length) return null;
          const act = shared.followHlEl;
          if (!act) return items[0];
          let cur = items[0];
          for (const it of items) {
            try {
              const pos = it.el.compareDocumentPosition(act);
              if (it.el === act || it.el.contains(act) || (pos & Node.DOCUMENT_POSITION_FOLLOWING)) cur = it;
            } catch (e) {}
          }
          return cur;
        };
        const ttsLocateOutline = item => {
          if (!item || !item.el) return false;
          ttsFollow.selfUntil = Date.now() + 900;
          try {
            item.el.scrollIntoView({ block: "center", behavior: ttsReducedMotion() ? "auto" : "smooth" });
          } catch (e) {}
          // Flash the heading text (locate colour), independent of playback.
          try {
            const r = document.createRange();
            r.selectNodeContents(item.el);
            _ttsSetHighlight("dsh-tts-locate-hl", r);
            _ttsDropHighlightSoon("dsh-tts-locate-hl", 1800);
          } catch (e) {}
          return true;
        };
        // Kept for the per-sentence location feature used by the sandbox demo.
        const ttsChunkItems = () => {
          const total = (shared.chunkProgress && shared.chunkProgress.total) || 0;
          if (total <= 1) return [];
          const items = [];
          for (let i = 1; i <= total; i++) {
            const raw = ttsChunkText(i, total).replace(/\s+/g, " ").trim();
            if (!raw) continue;
            items.push({ idx: i, text: raw, head: raw.slice(0, 40) });
          }
          return items;
        };
        const ttsLocateChunk = idx => {
          const total = (shared.chunkProgress && shared.chunkProgress.total) || 0;
          const raw = ttsChunkText(idx, total).replace(/\s+/g, " ").trim();
          if (!raw) return false;
          // Try progressively shorter prefixes: rendered markdown can differ
          // from the spoken plain text (links, emphasis, code ticks), and a
          // 20-char needle then misses even though the paragraph is there.
          const needles = [];
          for (const n of [20, 12, 8]) {
            const s = raw.slice(0, n).replace(/[`*_~#>\[\]()]/g, "").trim();
            if (s.length >= 6 && needles.indexOf(s) < 0) needles.push(s);
          }
          if (!needles.length) return false;
          const hits = (el, needle) => {
            let t = "";
            try { t = (el.textContent || "").replace(/\s+/g, " "); } catch (e) {}
            return !!t && t.includes(needle);
          };
          const usable = el => {
            if (!el || !el.classList) return false;
            // Our own chrome is off-limits, but the transient highlight classes
            // must NOT make an otherwise valid target un-locatable on re-click.
            const cls = String(el.className || "").replace(/\bdsh-tts-(located|sentence-active|sentence-prev)\b/g, "");
            if (/dsh-tts/.test(cls)) return false;
            // Never locate into our own UI (the paragraph panel lives inside a
            // slot wrapper that itself has no class, so check both directions).
            if (el.closest && el.closest(".dsh-tts-reading-overlay, .dsh-tts-toast")) return false;
            if (el.querySelector && el.querySelector(".dsh-tts-reading-overlay, .dsh-tts-toast")) return false;
            let r = null;
            try { r = el.getBoundingClientRect(); } catch (e) { r = null; }
            if (!r || r.width <= 0 || r.height <= 0) return false;
            return true;
          };
          const narrow = (el, needle) => {
            // Prefer the deepest block that still contains the needle.
            let out = el;
            try {
              const cands = el.querySelectorAll("p,li,div,section,blockquote,pre,td,h1,h2,h3,h4,h5,h6");
              for (const c of cands) {
                if (c.querySelector && c.querySelector("p,li,div,section,blockquote,pre,td,h1,h2,h3,h4,h5,h6")) continue;
                if (hits(c, needle)) { out = c; break; }
              }
            } catch (e) {}
            return out;
          };
          let msgEl = null;
          try {
            msgEl = shared.readingMsgEl ? shared.readingMsgEl.deref() : null;
            if (msgEl && !msgEl.isConnected) msgEl = null;
          } catch (e) { msgEl = null; }
          const scrollEl = _ttsFindScrollContainer();
          const roots = scrollEl ? Array.from(scrollEl.children || []) : [];
          let target = null;
          let rootRef = null;
          let blockCount = 0;
          let fullLen = 0;
          // v3: ratio mapping first — independent of markdown/text drift.
          try {
            const full = _ttsNormText(shared.currentText || "");
            fullLen = full.length;
            const root = _ttsFindBodyRoot();
            rootRef = root;
            const blocks = _ttsBodyBlocks(root);
            blockCount = blocks.length;
            if (full && blocks.length) {
              const sp = shared.chunkSpans;
              const start = sp && sp[idx - 1] && Number.isFinite(sp[idx - 1][0])
                ? sp[idx - 1][0]
                : full.length * ((idx - 1) / Math.max(1, total));
              target = _ttsBlockAtRatio(blocks, start / full.length);
            }
          } catch (e) { target = null; }
          let usedNeedle = "";
          // Ratio target (v3) is authoritative: markdown drift made text
          // needles miss whole paragraphs, so only fall back to them when the
          // position mapping found nothing.
          for (const needle of (target ? [] : needles)) {
            // 1) anchored message, 2) scroll-container roots, 3) document-wide
            // leaf blocks (shells whose scroll container doesn't match our
            // class hints still have to locate).
            if (usable(msgEl) && hits(msgEl, needle)) {
              target = narrow(msgEl, needle);
            }
            if (!target) {
              for (const el of roots) {
                if (!usable(el) || !hits(el, needle)) continue;
                target = narrow(el, needle);
                break;
              }
            }
            if (!target && typeof document !== "undefined") {
              // Most-specific match wins: smallest visible block that still
              // contains the needle. A wrapper/root also contains it but its
              // text is far longer, so the length cap filters it out.
              let best = null;
              let bestLen = Infinity;
              const all = document.querySelectorAll("p,li,blockquote,pre,td,div,section");
              for (const el of all) {
                if (!usable(el) || !hits(el, needle)) continue;
                let len = 0;
                try { len = (el.textContent || "").length; } catch (e) { len = 0; }
                if (len > raw.length + 240) continue;
                if (len < bestLen) { best = el; bestLen = len; }
              }
              if (best) target = best;
            }
            if (target) { usedNeedle = needle; break; }
          }
          let range = null;
          try { range = _ttsChunkRange(rootRef || _ttsFindBodyRoot(), idx, total); } catch (e) { range = null; }
          if (range) {
            try {
              const host = range.startContainer && range.startContainer.parentElement;
              const blk = host && host.closest
                ? (host.closest("p,li,blockquote,pre,h1,h2,h3,h4,h5,h6,td") || host)
                : null;
              if (blk) target = blk;
            } catch (e) {}
          }
          try {
            window.__dshTtsLocate = {
              at: Date.now(), idx, found: !!target, needle: usedNeedle,
              tag: target ? target.tagName : "",
              cls: target ? String(target.className || "").slice(0, 60) : "",
              root: rootRef ? String(rootRef.className || "").slice(0, 40) : null,
              rootLen: rootRef ? (rootRef.textContent || "").length : 0,
              blocks: blockCount,
              range: !!range,
              fullLen,
              total,
            };
          } catch (e) {}
          if (!target && !range) return false;
          // Our own scroll must not count as "user takeover" for follow.
          ttsFollow.selfUntil = Date.now() + 900;
          // Clear a previous locate highlight so only one passage is marked.
          try {
            if (shared.locatedHlEl && shared.locatedHlEl !== target) {
              shared.locatedHlEl.classList.remove("dsh-tts-located");
            }
          } catch (e) {}
          _ttsDropHighlight("dsh-tts-locate-hl");
          if (target && target.classList) {
            try {
              target.classList.remove("dsh-tts-located");
              // Force the locate animation to replay even when the same row is
              // clicked twice (otherwise the second click looks like a no-op).
              void target.offsetWidth;
              target.classList.add("dsh-tts-located");
              shared.locatedHlEl = target;
            } catch (e) {}
          }
          if (range) {
            const ok = _ttsSetHighlight("dsh-tts-locate-hl", range);
            if (!ok) _ttsShowRangeVeil(range, true);
            _ttsScrollRange(range, "center");
            if (!ok && target && target.scrollIntoView) {
              try { target.scrollIntoView({ block: "center", behavior: ttsReducedMotion() ? "auto" : "smooth" }); } catch (e) {}
            }
          } else if (target && target.scrollIntoView) {
            try { target.scrollIntoView({ block: "center", behavior: ttsReducedMotion() ? "auto" : "smooth" }); } catch (e) {}
          }
          // Keep it long enough to actually see (5s), or until the next chunk.
          setTimeout(() => {
            try {
              if (shared.locatedHlEl === target && shared.chunkProgress && shared.chunkProgress.index !== idx) {
                target.classList.remove("dsh-tts-located");
                shared.locatedHlEl = null;
              }
            } catch (e) {}
          }, 5200);
          return true;
        };
        const ttsFollowTick = () => {
          const diag = window.__dshTtsFollowDiag || (window.__dshTtsFollowDiag = { calls: 0, last: "init", byReason: {} });
          const mark = (r) => {
            diag.calls++;
            diag.last = r;
            diag.byReason[r] = (diag.byReason[r] || 0) + 1;
          };
          if (!shared.showScrollFollow || !shared.speaking) { mark("off-or-idle"); return false; }
          // Latched off: the user took over — stay parked until they tap
          // "resume follow". No auto-recovery (the old 5s yield yanked the
          // view back mid-read, the #1 follow complaint).
          if (!ttsFollow.latched) { mark("latched-off"); return false; }
          if (ttsReducedMotion()) { mark("reduced-motion"); return false; }
          if (shared.paused) { mark("paused"); return false; } // paused: hold still, don't drift
          const idx = ttsBlockIdx();
          const total = (shared.chunkProgress && shared.chunkProgress.total) || 0;
          if (idx == null || !total) { mark("no-ratio"); return false; }
          diag.idx = idx;
          try {
            const scrollEl = _ttsFindScrollContainer();
            if (!scrollEl) { mark("no-container"); return false; }

            // v3: locate the sounding paragraph by ratio inside the message
            // body, not by chunk-head text (markdown / number normalization
            // made text matching fail for many paragraphs).
            try {
              const root = _ttsFindBodyRoot();
              const blocks = _ttsBodyBlocks(root);
              try {
                window.__dshTtsLocateDiag = {
                  full: (shared.currentText || "").length,
                  root: root ? String(root.className || "").slice(0, 50) : null,
                  rootLen: root ? (root.textContent || "").length : 0,
                  blocks: blocks.length,
                  idx, total,
                };
              } catch (e) {}
              const ratioBlock = _ttsBlockAtRatio(blocks, (() => {
                const sp = shared.chunkSpans;
                const raw = shared.currentText || "";
                if (sp && sp[idx - 1] && Number.isFinite(sp[idx - 1][0]) && raw.length) {
                  return sp[idx - 1][0] / raw.length;
                }
                return (idx - 1) / Math.max(1, total);
              })());
              if (ratioBlock) {
                const prev = shared.followHlEl;
                if (prev && prev !== ratioBlock) {
                  try { prev.classList.remove("dsh-tts-sentence-active"); } catch (e) {}
                }
                try { ratioBlock.classList.add("dsh-tts-sentence-active"); } catch (e) {}
                shared.followHlEl = ratioBlock;
                // Sentence precision: highlight the exact sounding chunk and
                // scroll to it; the block tint stays as a fallback.
                let range = null;
                try { range = _ttsChunkRange(root, idx, total); } catch (e) { range = null; }
                if (range) {
                  if (!_ttsSetHighlight("dsh-tts-speak-hl", range)) _ttsShowRangeVeil(range, false);
                  _ttsScrollRange(range, "follow");
                  mark("ratio-range");
                  return true;
                }
                const r = ratioBlock.getBoundingClientRect();
                const c = scrollEl.getBoundingClientRect();
                if (r.top < c.top + c.height * 0.2 || r.bottom > c.bottom - c.height * 0.2) {
                  ttsFollow.selfUntil = Date.now() + 700;
                  try {
                    ratioBlock.scrollIntoView({
                      block: "center",
                      behavior: ttsReducedMotion() ? "auto" : "smooth",
                    });
                  } catch (e) {}
                }
                mark("ratio-block");
                return true;
              }
            } catch (e) {}

            // Prefer the anchored message element (climbed from the read-aloud
            // button at click time). Whole-page text search is only a fallback
            // — it used to land on 24px fragments and scroll to wrong offsets.
            let msgEl = null;
            try {
              msgEl = shared.readingMsgEl ? shared.readingMsgEl.deref() : null;
              if (msgEl && !msgEl.isConnected) { msgEl = null; shared.readingMsgEl = null; }
            } catch (e) { msgEl = null; }
            if (!msgEl && shared.readingMsgKey) {
              // Re-locate by fingerprint: the anchored node was detached by a
              // host re-render. Search DIRECT children of the scroll container
              // only (message roots), skipping our own overlay nodes, matching
              // head text + approximate length. Cheap: children count is small.
              try {
                const key = shared.readingMsgKey;
                const kids = scrollEl.children;
                for (let i = 0; i < kids.length; i++) {
                  const el = kids[i];
                  if (!el || !el.classList) continue;
                  if (el.className && /dsh-tts/.test(String(el.className))) continue;
                  let t = "";
                  try { t = ((el.innerText || el.textContent) || "").trim().replace(/\s+/g, " "); } catch (e) {}
                  if (!t || t.length < 100) continue;
                  // Must have a real box: skip display:contents wrappers.
                  let h = 0;
                  try { h = el.getBoundingClientRect ? el.getBoundingClientRect().height : 0; } catch (e) {}
                  if (h < 60) continue;
                  if (key.head && t.slice(0, 40) === key.head &&
                      Math.abs(t.length - key.len) < Math.max(200, key.len * 0.3)) {
                    msgEl = el;
                    try { if (typeof WeakRef !== "undefined") shared.readingMsgEl = new WeakRef(el); } catch (e) {}
                    mark("relocated");
                    break;
                  }
                }
              } catch (e) {}
            }
            if (!msgEl) {
            // Find the message block being read. The needle tracks the LIVE
            // playback position (not the fixed text head): slice text around
            // ratio so long reads locate the current paragraph, not the first
            // one forever (that froze follow at the initial spot).
            const fullNeedle = shared.currentText || "";
            if (!fullNeedle) { mark("no-needle"); return false; }
            const ratio = total ? (idx - 1) / total : 0;
            const pos = Math.floor(fullNeedle.length * Math.min(0.99, Math.max(0, ratio)));
            const needle = fullNeedle.slice(Math.max(0, pos - 50), pos + 50);
            if (!needle) { mark("no-needle"); return false; }

            const sels = [
              "[class*='message']", "[class*='msg']", "[data-message-id]",
              "p", "article", "section",
            ];
            for (const sel of sels) {
              const els = scrollEl.querySelectorAll(sel);
              for (const el of els) {
                const t = (el.innerText || el.textContent || "").trim();
                if (t && t.length > 20 && t.includes(needle.slice(0, 30))) {
                  msgEl = el; break;
                }
              }
              if (msgEl) break;
            }
            if (!msgEl) {
              // Direct children of the scroll container are message roots or the
              // conversation column; pick the one whose text length is closest
              // to the read text. The old "first element containing the needle"
              // landed on a 24px paragraph fragment and failed the box guard.
              let bestFb = null;
              try {
                const kids = scrollEl.children;
                for (let i = 0; i < kids.length; i++) {
                  const el = kids[i];
                  let t = "";
                  try { t = ((el.innerText || el.textContent) || "").trim(); } catch (e) {}
                  if (!t || t.length < 100) continue;
                  if (!t.includes(needle.slice(0, 30))) continue;
                  let h = 0;
                  try { h = el.getBoundingClientRect ? el.getBoundingClientRect().height : 0; } catch (e) {}
                  if (h < 80) continue;
                  const score = Math.abs(t.length - fullNeedle.length);
                  if (!bestFb || score < bestFb.score) bestFb = { el, score };
                }
              } catch (e) {}
              if (bestFb) msgEl = bestFb.el;
            }
            if (!msgEl) {
              const walker = document.createTreeWalker(scrollEl, NodeFilter.SHOW_ELEMENT);
              let n;
              while ((n = walker.nextNode())) {
                try {
                  const t = (n.innerText || n.textContent || "").trim();
                  if (t && t.length > 100 && t.includes(needle.slice(0, 30))) { msgEl = n; break; }
                } catch (e) {}
              }
            }
            if (!msgEl) { mark("no-msgEl"); return false; }
              mark("fragile"); // paragraph fallback: usable for this tick only,
              // never cached as the anchor (caching it froze follow in §C).
            } else { mark("anchored"); }
            // Block locate + highlight happen below; the anchor itself is
            // never replaced by a paragraph hit (see "fragile" above).

            // Current block: the paragraph sounding now. Searched inside the
            // anchor by the block's head text; falls back to the anchor
            // itself (highlighting the whole message is still truthful).
            const containerRect = scrollEl.getBoundingClientRect();
            const head = ttsBlockHead(idx, total);
            let blockEl = msgEl;
            if (head && head.length >= 10 && msgEl.querySelectorAll) {
              try {
                const cands = msgEl.querySelectorAll("p,li,div,section,blockquote,pre,td");
                for (const c of cands) {
                  if (c === msgEl) continue;
                  try {
                    if (c.querySelector && c.querySelector("p,li,div,section,blockquote,pre,td")) continue; // leaf-ish only
                  } catch (e) {}
                  let t = "";
                  try { t = (c.textContent || "").trim().replace(/\s+/g, " "); } catch (e) {}
                  if (t && t.length > 10 && t.includes(head.slice(0, 20))) { blockEl = c; break; }
                }
              } catch (e) {}
            }
            // Absurd-target guard: no box at all, or nowhere near the viewport.
            let bRect = null;
            try { bRect = blockEl.getBoundingClientRect(); } catch (e) {}
            if (!bRect || !(bRect.height > 0) ||
                bRect.bottom < containerRect.top - containerRect.height * 3 ||
                bRect.top > containerRect.bottom + containerRect.height * 3) {
              mark("bad-target");
              diag.guard = {
                h: bRect ? Math.round(bRect.height) : -1,
                contH: Math.round(containerRect.height),
                tag: (blockEl.tagName || "?") + "." + String(blockEl.className || "").slice(0, 60),
              };
              return false;
            }
            // Block highlight (the visual anchor follow was missing): move it
            // as chunks advance. Whole-message fallback still truthful.
            try {
              const prev = shared.followHlEl;
              if (prev && prev !== blockEl) {
                try { prev.classList.remove("dsh-tts-sentence-active"); } catch (e) {}
              }
              if (blockEl.classList) {
                try { blockEl.classList.add("dsh-tts-sentence-active"); } catch (e) {}
                shared.followHlEl = blockEl;
              }
            } catch (e) {}
            // First tick of a click-initiated read: centre once for instant
            // feedback. (readingCenterOnce is only ever set for manual reads;
            // auto-read never yanks the view.)
            if (shared.readingCenterOnce) {
              shared.readingCenterOnce = false;
              let msgTop0 = 0;
              let msgH0 = 0;
              try {
                const msgRect0 = msgEl.getBoundingClientRect();
                msgTop0 = msgRect0.top - containerRect.top + scrollEl.scrollTop;
                msgH0 = msgRect0.height;
              } catch (e) {}
              ttsFollow.selfUntil = Date.now() + 300;
              try {
                scrollEl.scrollTo({ top: Math.max(0, msgTop0 + msgH0 / 2 - containerRect.height / 2), behavior: "auto" });
              } catch (e) {}
              mark("centred");
              return true;
            }
            // Minimal scroll: fully visible (24px grace) → touch nothing.
            // Otherwise scrollIntoView nearest = smallest move that reveals it.
            // (Reduced-motion users never reach here: gated above.)
            const pad = 24;
            if (bRect.top >= containerRect.top + pad && bRect.bottom <= containerRect.bottom - pad) {
              mark("in-view");
              return true;
            }
            ttsFollow.selfUntil = Date.now() + 600;
            try {
              blockEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
            } catch (e) {}
            mark("nearest-scrolled");
            return true;
          } catch (e) { mark("threw:" + String((e && e.message) || e).slice(0, 60)); return false; }
        };
        // Stepwise evaluation: only chunk-index changes can move the target
        // (no intra-chunk glide), so no polling loop is needed.
        react.useEffect(() => {
          ttsFollowTick();
          // Layout after a render/stream tick can settle a frame later, and the
          // first geometry pass may see stale rects (the first sentence ended
          // up above the viewport until the next chunk). Re-run twice.
          const t1 = setTimeout(() => { try { ttsFollowTick(); } catch (e) {} }, 350);
          const t2 = setTimeout(() => { try { ttsFollowTick(); } catch (e) {} }, 1100);
          return () => { clearTimeout(t1); clearTimeout(t2); };
        }, [speaking, readingIdx, cp && cp.index, shared.showScrollFollow]);
        // Takeover detection (event-driven, no polling):
        // - wheel with delta / touchmove gesture / pointer drag with buttons
        //   = confirmed user intent → latch off (stays off until the resume
        //   pill). Host autoscroll during streaming emits none of these, so
        //   live-growing replies no longer freeze follow.
        // - our own smooth scrollIntoView is fenced by selfUntil (cleared
        //   early by scrollend, 600ms fallback) so it never latches us off;
        //   momentum tails after a user flick land post-latch (no-op).
        // - visualViewport resize (mobile URL bar) re-evaluates geometry.
        react.useEffect(() => {
          if (!speaking || !shared.showScrollFollow) return undefined;
          const scrollEl = _ttsFindScrollContainer() ||
            (typeof document !== "undefined" && document.scrollingElement) || null;
          const isSelf = () => Date.now() < ttsFollow.selfUntil;
          const latchOff = () => {
            if (ttsFollow.latched) {
              // Manual-only resume: once the user takes over scrolling, stay
              // parked until they press "resume follow". An 8s silent
              // auto-resume yanked the viewport back mid-read.
              ttsFollow.latched = false;
              ttsFollow.lastUserAt = Date.now();
              try { notify(); } catch (e) {}
            }
          };
          const onWheel = (e) => {
            if (isSelf()) return;
            try {
              if ((e.deltaY || e.deltaX) !== 0) latchOff();
            } catch (err) {}
          };
          const onTouchStart = () => { ttsFollow.touchActive = true; };
          const onTouchMove = () => { if (!isSelf()) latchOff(); };
          const onTouchEnd = () => { ttsFollow.touchActive = false; };
          const onPointerMove = (e) => {
            if (isSelf()) return;
            try { if (e.buttons && e.buttons !== 0) latchOff(); } catch (err) {}
          };
          const onScrollEnd = () => { ttsFollow.selfUntil = 0; };
          const onViewResize = () => { ttsFollowTick(); };
          const regs = [];
          const listen = (target, type, fn) => {
            try {
              if (target) { target.addEventListener(type, fn, { passive: true }); regs.push([target, type, fn]); }
            } catch (e) {}
          };
          listen(scrollEl, "wheel", onWheel);
          listen(scrollEl, "touchstart", onTouchStart);
          listen(scrollEl, "touchmove", onTouchMove);
          listen(scrollEl, "touchend", onTouchEnd);
          listen(scrollEl, "pointermove", onPointerMove);
          listen(scrollEl, "scrollend", onScrollEnd);
          try {
            if (window.visualViewport) {
              window.visualViewport.addEventListener("resize", onViewResize);
              regs.push([window.visualViewport, "resize", onViewResize]);
            }
          } catch (e) {}
          return () => {
            for (const r of regs) {
              try { r[0].removeEventListener(r[1], r[2]); } catch (e) {}
            }
          };
        }, [speaking, shared.showScrollFollow]);

        // --- Sweep stale highlight classes (from older bundles) when idle ---
        react.useEffect(() => {
          if (!speaking) {
            const timer = setTimeout(_ttsClearHighlight, 350);
            return () => clearTimeout(timer);
          }
        }, [speaking]);

        const playerClick = fn => e => {
          try { if (e && e.stopPropagation) e.stopPropagation(); } catch (err) {}
          try { if (e && e.preventDefault) e.preventDefault(); } catch (err) {}
          fn();
        };
        const closeOutline = () => {
          setChunkListOpen(false);
          try { if (outlineToggleRef.current) outlineToggleRef.current.focus(); } catch (err) {}
        };
        const outlineItems = ttsOutlineItems();
        const outlineCur = ttsOutlineCurrent(outlineItems);
        const chunkTotal = (cp && cp.total) || 1;
        const chunkIndex = Math.min(Math.max((cp && cp.index) || 1, 1), chunkTotal);
        const chunkPct = Math.min(100, Math.max(0, Math.round((chunkIndex / chunkTotal) * 100)));
        return react.createElement(
          "div",
          {
            className: "dsh-tts-reading-overlay",
            "data-visible": visible || undefined,
          },
          chunkListOpen && outlineItems.length
            ? react.createElement(
                "div",
                {
                  className: "dsh-tts-reading-chunks",
                  id: "dsh-tts-outline-panel",
                  role: "dialog",
                  "aria-label": t("overlay.outlineTitle"),
                  ref: outlinePanelRef,
                },
                react.createElement(
                  "div",
                  { className: "dsh-tts-outline-head" },
                  react.createElement(
                    "div",
                    { className: "dsh-tts-outline-heading" },
                    react.createElement("span", { className: "dsh-tts-outline-title" }, t("overlay.outlineTitle")),
                    react.createElement("span", { className: "dsh-tts-outline-note" }, t("overlay.chunkNote")),
                  ),
                  react.createElement(
                    "button",
                    {
                      type: "button",
                      className: "dsh-tts-outline-close",
                      "aria-label": t("overlay.outlineClose"),
                      "data-tts-tip": t("overlay.outlineClose"),
                      onClick: playerClick(closeOutline),
                    },
                    "✕",
                  ),
                ),
                react.createElement(
                  "div",
                  { className: "dsh-tts-outline-list", role: "list" },
                  outlineItems.map(c => {
                    const isCur = !!(outlineCur && outlineCur.key === c.key);
                    return react.createElement(
                      "button",
                      {
                        key: c.key,
                        type: "button",
                        role: "listitem",
                        className: "dsh-tts-chunk-item" + (isCur ? " current" : ""),
                        "aria-current": isCur ? "location" : undefined,
                        "data-level": c.level,
                        style: { paddingLeft: (8 + (Math.min(6, c.level) - 1) * 12) + "px" },
                        title: c.text.slice(0, 160),
                        onClick: e => {
                          try { e.stopPropagation(); e.preventDefault(); } catch (err) {}
                          if (ttsLocateOutline(c)) closeOutline();
                          else showToast(t("overlay.chunkNotFound"), "warn");
                        },
                      },
                      react.createElement("span", { className: "dsh-tts-chunk-text" }, c.text),
                      isCur
                        ? react.createElement("span", { className: "dsh-tts-chunk-now" }, t("overlay.chunkNow"))
                        : null,
                    );
                  }),
                ),
              )
            : null,
          react.createElement(
            "div",
            {
              className: "dsh-tts-reading-bar",
              "data-paused": shared.paused || undefined,
              role: "toolbar",
              "aria-label": t("overlay.toolbar"),
            },
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-player-btn dsh-tts-player-primary",
                "aria-label": shared.paused ? t("mini.resume") : t("mini.pause"),
                "data-tts-tip": shared.paused ? t("mini.resume") : t("mini.pause"),
                onClick: playerClick(() => { if (shared.speaking) togglePause(); }),
              },
              shared.paused ? PlayIcon() : PauseIcon(),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-player-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-player-meta" },
                react.createElement("span", { className: "dsh-tts-player-status" }, shared.paused ? t("overlay.paused") : t("overlay.reading")),
                react.createElement("span", { className: "dsh-tts-player-count" }, chunkIndex + "/" + chunkTotal),
              ),
              react.createElement(
                "span",
                { className: "dsh-tts-player-track", "aria-hidden": "true" },
                react.createElement("span", { className: "dsh-tts-player-fill", style: { width: chunkPct + "%" } }),
              ),
            ),
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-player-btn dsh-tts-player-speed",
                "aria-label": t("mini.speed"),
                "data-tts-tip": t("mini.speedTip"),
                onClick: playerClick(cycleSpeed),
              },
              formatRate(shared.rate),
            ),
            outlineItems.length
              ? react.createElement(
                  "button",
                  {
                    type: "button",
                    ref: outlineToggleRef,
                    className: "dsh-tts-player-btn dsh-tts-player-text",
                    "aria-label": t("overlay.chunks"),
                    "data-tts-tip": t("overlay.chunksTip"),
                    "aria-expanded": chunkListOpen ? "true" : "false",
                    "aria-controls": "dsh-tts-outline-panel",
                    onClick: playerClick(() => { if (chunkListOpen) closeOutline(); else setChunkListOpen(true); }),
                  },
                  OutlineIcon(),
                  t("overlay.chunks"),
                )
              : null,
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-player-btn dsh-tts-player-stop",
                "aria-label": t("stopRead"),
                "data-tts-tip": t("stopRead"),
                onClick: playerClick(stopSpeaking),
              },
              StopIcon(),
            ),
          ),
          // Resume-follow pill (v2 latch-off): only after the user takes over.
          (shared.showScrollFollow && speaking && !ttsFollow.latched && !ttsReducedMotion()
            ? react.createElement(
              "button",
              {
                className: "dsh-tts-follow-pill",
                type: "button",
                "data-tts-tip": t("follow.resumeTip"),
                onClick: (e) => {
                  if (e) { try { if (typeof e.stopPropagation === "function") e.stopPropagation(); } catch (err) {} }
                  ttsFollow.latched = true;
                  try { ttsFollowTick(); } catch (err) {}
                  // Immediate feedback: jump the reading line back into view.
                  try {
                    const total = (shared.chunkProgress && shared.chunkProgress.total) || 0;
                    const idx = (shared.chunkProgress && shared.chunkProgress.index) || 1;
                    const range = total ? _ttsChunkRange(_ttsFindBodyRoot(), idx, total) : null;
                    if (range) _ttsScrollRange(range, "center");
                  } catch (err) {}
                  try { notify(); } catch (err) {}
                },
              },
              t("follow.resume"),
            )
            : null),
        );
      }
      slots.inject("shell.overlay", () =>
        slots.register(
          { name: "shell.overlay", key: "tts-reading-overlay", id: "tts-reading-overlay", order: 1003 },
          TtsReadingOverlay,
        ),
      );

      // Tiny subscriber for preview chunk progress. The settings panel skips
      // "chunk"-topic notifications, so only this line re-renders while a long
      // preview advances from one synthesized chunk to the next.
      function TtsPreviewStatus(props) {
        useSharedForce();
        if (!props || !props.playing) return null;
        const cp = shared.chunkProgress;
        if (!cp || cp.total <= 1) return null;
        return react.createElement(
          "div",
          { className: "dsh-tts-status", role: "status" },
          t("chunk.playing.lead") +
            cp.index +
            "/" +
            cp.total +
            (shared.stalling ? t("chunk.stalling") : t("chunk.playing.tail")),
        );
      }

      // ---------- 1) input.left: auto-read toggle + watcher ----------
      // The watcher used to require props.session.nodes with exactly
      // {kind:"assistant", messageId, seq, blocks}. Hosts that pass the
      // session via useSession/sessionId (or a renamed node shape) left this
      // effect early-returning forever, so auto-read never fired while the
      // settings preview (session-free) kept working. Accept every shape.
      // Anti-misfire rules (history must NEVER auto-read):
      //  - session switch -> silent re-baseline (opening history is silent;
      //    only live growth in the CURRENT session may speak);
      //  - bulk growth (> SYNC_BULK_NEW text nodes at once) -> history sync
      //    (refresh/async fill), silent re-baseline. A live reply arrives as
      //    one text node per completion; only a tiny (<=3 msg) history
      //    async-filling right after a switch can still blip once.
      const SYNC_BULK_NEW = 3;
      // A user-side latch only counts once it has AGED: history hydration
      // delivers user-then-assistant renders milliseconds apart, while a live
      // exchange always spans the agent run (seconds). Same-render batches
      // stay silent (live causality makes them impossible; history fill does
      // exactly this).
      const USER_LATCH_AGE_MS = 2000;
      function AutoReadToggle(props) {
        useI18n();
        const [on, setOn] = react.useState(shared.autoRead);
        react.useEffect(
          () => () => {
            stopIfSource("auto");
          },
          [],
        );
        // Snapshots from every content hook the host provides (fixed order).
        // Real-host logs show useSession carries only queue state (no nodes);
        // the message history lives behind a conversation hook, so the watch
        // source is picked dynamically (first list with assistant text).
        const snaps = collectSnaps(props);
        const legacyNodes = pickNodes(props && props.session);
        const picked = pickAutoList(snaps) ||
          (legacyNodes ? { name: "props.session", nodes: legacyNodes } : null);
        const nodes = picked ? picked.nodes : null;
        // Union of every snapshot list: user-side observation must NOT depend
        // on the picked (assistant-text) list — a user-only render would
        // otherwise be skipped and its latch lost.
        const snapLists = [];
        for (const entry of snaps) {
          const nl = pickNodes(entry.snap);
          if (nl && nl.length) snapLists.push(nl);
        }
        const sessSnap = snaps.length ? snaps[0].snap : null;
        // Stable per-session key (no data-source suffix): the watch source
        // legitimately switches from "none" to a hook list as a fresh
        // conversation fills in, and the baseline must survive that switch.
        const key = (props && props.sessionId) ||
          (sessSnap && sessSnap.sessionId) || "default";
        // The REAL session id for the archived-session guard. "default" is
        // only a watch-key fallback (no session bound), so it must never be
        // treated as a session id — otherwise an archived session would be
        // mis-detected and a live one missed.
        const watchSessionId = (props && props.sessionId) ||
          (sessSnap && sessSnap.sessionId) || null;
        logSlotPropsOnce("conversation.input.left", props, snaps);
        // Remember the visible session for profile binding and selection reads
        // (the selection chip slot carries no session id of its own).
        if (watchSessionId) shared.currentSessionId = watchSessionId;
        react.useEffect(() => {
          // Session switch (module-level, survives remounts): opening a
          // historical conversation must stay silent no matter what arrives.
          const switched = shared.lastWatchKey !== undefined &&
            shared.lastWatchKey !== key;
          shared.lastWatchKey = key;
          let maxSeq = -1;
          let newest = null;
          let fresh = 0;
          let userMax = -1;
          const prev = shared.lastSeqBySession.get(key);
          const prevUser = shared.userSeqSeen.get(key);
          // User-side observation runs over the UNION of snapshot lists so a
          // user-only render (picked list absent) still latches.
          for (const nl of snapLists) {
            let uidx = 0;
            for (const n of nl) {
              uidx++;
              if (!n || typeof n !== "object") continue;
              if (!isUserNode(n)) continue;
              const sq = nodeSeq(n);
              const rank = sq !== null ? sq : uidx;
              if (rank > userMax) userMax = rank;
            }
          }
          if (nodes) {
            let idx = 0;
            for (const n of nodes) {
              idx++;
              if (!n || typeof n !== "object") continue;
              if (!isAssistantNode(n)) continue;
              // Text-bearing nodes only: object-map stores (locations, call
              // records) may carry ids but no readable text; electing them as
              // "newest" would swallow real messages behind an empty cursor.
              const body = extractText(n);
              if (!body.trim()) continue;
              const sq = nodeSeq(n);
              const rank = sq !== null ? sq : idx;
              if (prev !== undefined && rank > prev) fresh++;
              if (rank > maxSeq) {
                maxSeq = rank;
                newest = n;
              }
            }
          }
          // Liveness latch, PERSISTENT per key (updated on EVERY render, even
          // silent ones): speech needs proof this session is alive in this
          // page lifetime. Feeders: (1) agent visibly working (running/queue/
          // pending/partial); (2) user-side growth, but only once AGED past
          // USER_LATCH_AGE_MS — history hydration bursts user-then-assistant
          // renders milliseconds apart, a live exchange always spans seconds.
          // First-sight user nodes only record (they may be history). Idle
          // histories opened after refresh/switch never latch and stay silent
          // at ANY size, including <= SYNC_BULK_NEW tiny ones.
          const now = Date.now();
          let lively = shared.livelySeen.get(key) === true;
          let livelySrc = lively ? (shared.livelySrc.get(key) || "latch") : "none";
          if (!lively) {
            for (const entry of snaps) {
              const s = entry.snap;
              if (!s || typeof s !== "object") continue;
              let hit = null;
              if (s.running === true) hit = "running";
              else if (Array.isArray(s.queue) && s.queue.length) hit = "queue";
              else if (Array.isArray(s.pendingSubmissions) && s.pendingSubmissions.length) hit = "pending";
              else if (Array.isArray(s.runningCalls) && s.runningCalls.length) hit = "calls";
              else if (s.partial !== undefined && s.partial !== null) hit = "partial";
              if (hit) {
                shared.livelySeen.set(key, true);
                shared.livelySrc.set(key, entry.name + ":" + hit);
                lively = true;
                livelySrc = entry.name + ":" + hit;
                break;
              }
            }
          }
          if (prevUser === undefined) shared.userSeqSeen.set(key, userMax);
          else if (userMax > prevUser) {
            shared.userSeqSeen.set(key, userMax);
            shared.userLatchAt.set(key, now);
          }
          if (!lively) {
            const uAt = shared.userLatchAt.get(key);
            if (uAt !== undefined && (now - uAt) >= USER_LATCH_AGE_MS) {
              lively = true;
              livelySrc = "user+" + (now - uAt) + "ms";
            }
          }
          if (switched || prev === undefined) {
            // New session key (switch, remount, or first sight incl. refresh):
            // record the baseline WITHOUT speaking so history never replays.
            // An empty session baselines at -1, so its very first live reply
            // (maxSeq > -1, same key, small growth, latched lively) WILL speak.
            shared.lastSeqBySession.set(key, maxSeq);
            return;
          }
          if (fresh > SYNC_BULK_NEW) {
            // Bulk fill after the baseline (refresh/async history load):
            // follow silently instead of reading the whole backlog aloud.
            shared.lastSeqBySession.set(key, maxSeq);
            return;
          }
          if (newest && maxSeq > prev) {
            shared.lastSeqBySession.set(key, maxSeq);
            if (shared.autoRead && lively) {
              const text = extractText(newest);
              if (text.trim()) {
                // Decision audit: pasted from the console this line alone
                // tells which feeder authorized the speech.
                try {
                  console.info("[tts] auto-read speak key=" + key +
                    " fresh=" + fresh + " src=" + livelySrc + " seq=" + maxSeq);
                } catch (e) {}
                speakText(
                  text,
                  "auto",
                  msg => showToast(t("synthFail") + msg, "error"),
                  { sessionId: watchSessionId },
                );
              }
            }
          }
        });
        const onClick = () => {
          const next = !shared.autoRead;
          shared.autoRead = next;
          saveSettings("read");
          setOn(next);
          if (!next) stopIfSource("auto");
        };
        return react.createElement(
          "button",
          {
            type: "button",
            className: "dsh-tts-auto-pill",
            "data-active": on || undefined,
            "aria-label": on ? t("autoRead.on") : t("autoRead.off"),
            "aria-pressed": on ? "true" : "false",
            "data-tts-tip": on
              ? t("autoRead.on.title")
              : t("autoRead.off.title"),
            onClick: onClick,
          },
          react.createElement("span", { className: "dsh-tts-auto-icon", "aria-hidden": "true" }, HeadphonesIcon()),
          react.createElement(
            "span",
            { className: "dsh-tts-auto-label" },
            t("autoRead.label"),
          ),
        );
      }
      slots.inject("conversation.input.left", () =>
        slots.register(
          { name: "conversation.input.left", key: "tts-autoread", id: "tts-autoread", order: 20 },
          AutoReadToggle,
        ),
      );

      // ---------- 2) assistant-actions: per-message read-aloud button ----------
      // Robust counterpart of the auto-read fix: the button used to resolve
      // text only via useSession(s => s.nodes) + kind/messageId/blocks. Any
      // host skew left plain === "" which forced `disabled` -> a permanently
      // grey, unclickable button (while preview/TTS itself was healthy). Now
      // the button resolves from direct props, any snapshot shape, and the
      // surrounding DOM, and stays clickable so a failure surfaces a toast
      // instead of a dead control.
      function ReadAloudButton(props) {
        useI18n();
        useSharedForce();
        const snaps = collectSnaps(props);
        logSlotPropsOnce("conversation.chat.assistant-actions", props, snaps);
        const raw = resolveMessageText(props, snaps);
        const btnRef = react.useRef(null);
        // Session this message belongs to (session-scoped slots receive it as
        // a plain prop). The archived-session guard needs it to know WHICH
        // session must stop when it leaves the workspace.
        const sessionId = (props && props.sessionId) ||
          (snaps.length && snaps[0].snap && snaps[0].snap.sessionId) || null;
        if (sessionId) shared.currentSessionId = sessionId;
        const [domText, setDomText] = react.useState("");
        react.useEffect(() => {
          if (raw && raw.trim()) return;
          let t = "";
          try {
            t = domTextForEl(btnRef.current);
          } catch (e) { t = ""; }
          if (t && t !== domText) setDomText(t);
        });
        const plain = plainText(raw) || plainText(domText);
        const resolveTarget = () => {
          if (plain) return plain;
          try {
            return plainText(domTextForEl(btnRef.current));
          } catch (e) { return ""; }
        };
        const isPlaying =
          shared.speaking && !!plain && shared.currentText === plain;
        const cp = shared.chunkProgress;
        const playingLabel = isPlaying
          ? cp && cp.total > 1
            ? t("stopRead.part.lead") + cp.index + "/" + cp.total + t("stopRead.part.tail", { total: cp.total })
            : t("stopRead")
          : t("readThisMessage");
        const onClick = () => {
          // One button, one toggle: while this message is playing, a second
          // click stops it instead of restarting from the top.
          if (isPlaying) {
            stopSpeaking();
            return;
          }
          const target = resolveTarget();
          if (!target) {
            showToast(t("synthFail") + t("emptyText"), "error");
            return;
          }
          // Anchor the real message element: climb from the button to the
          // nearest ancestor holding the message text AND a real box.
          // (A bare DIV with display:contents has text but height 0 — the old
          // climb stopped there and follow guarded every tick as bad-target.)
          try {
            shared.readingMsgEl = null;
            shared.readingMsgKey = null;
            let el = btnRef.current ? btnRef.current.parentElement : null;
            let best = null;
            let depth = 0;
            const climbLog = [];
            // Prefer the flowItem (single message item) over the column root:
            // the column holds the WHOLE conversation (len 6572 vs target 434)
            // so ratio-over-column barely moves and lags ~10s. A class match
            // on flowItem/message/item wins even if its current text is short
            // (virtualized bodies report len=38 while collapsed).
            const ITEM_RE = /flowitem|flow-item|message|msg-item|chat-item|list-item/i;
            while (el && depth < 10) {
              let len = 0;
              let h = 0;
              try { len = ((el.innerText || el.textContent) || "").trim().length; } catch (e) {}
              try { h = el.getBoundingClientRect ? el.getBoundingClientRect().height : 0; } catch (e) {}
              const cls = String(el.className || "");
              climbLog.push((el.tagName || "?") + "." + cls.slice(0, 40) + " len=" + len + " h=" + Math.round(h));
              if (h > 60 && ITEM_RE.test(cls) && len > 80) {
                best = el;
                break;
              }
              if (!best && h > 60 && len > 100 && len < Math.max(800, target.length * 3)) {
                best = el;
              }
              if (len > Math.max(500, target.length * 0.6) && h > 60 && !/column|list|container|scroll|content/i.test(cls)) break;
              el = el.parentElement;
              depth++;
            }
            try {
              window.__dshTtsClimbLog = { at: Date.now(), targetLen: target.length, layers: climbLog,
                anchored: best ? ((best.tagName || "?") + "." + String(best.className || "").slice(0, 40)) : null };
            } catch (e) {}
            if (best) {
              try { shared.readingMsgEl = new WeakRef(best); } catch (e) { shared.readingMsgEl = null; }
              // Fingerprint for re-location: host React re-renders detach the
              // anchored node, so follow re-finds it by text, not by reference.
              try {
                const bt = ((best.innerText || best.textContent) || "").trim().replace(/\s+/g, " ");
                shared.readingMsgKey = { head: bt.slice(0, 40), len: bt.length };
              } catch (e) {}
            }
          } catch (e) {}
          speakText(target, "manual", msg => {
            // In RVC/Index/Cloud mode offer one-click "read with Edge instead" —
            // always available, independent of the opt-in auto-fallback toggle.
            // A session profile can switch the engine, so decide from the
            // EFFECTIVE provider, not the global picker value.
            const prof = pickProfile(sessionId);
            const effProvider = prof && PROFILE_PROVIDERS.indexOf(prof.provider) >= 0
              ? prof.provider
              : shared.provider;
            const action =
              ["rvc", "index-tts2", "cosyvoice", "breeze-tts2", "google-cloud-tts", "gpt-sovits"].indexOf(effProvider) >= 0
                ? {
                    label: t("toast.useEdge"),
                    onClick: () =>
                      speakText(target, "manual", null, { provider: "edge-tts", sessionId }),
                  }
                : null;
            showToast(t("synthFail") + msg, "error", action);
          }, { sessionId });
        };
        // Download failures go through the shared toast channel instead of
        // inserting an error label into the host's message action row.
        const onDlError = msg => showToast(String(msg || t("download.fail")), "error");
        const onDownload = e => {
          e.stopPropagation();
          const target = resolveTarget();
          if (!target) {
            showToast(t("download.fail") + t("emptyText"), "error");
            return;
          }
          downloadText(target, onDlError, sessionId);
        };
        // The host action row stays structurally stable: only the read toggle
        // and download live here. Pause / speed / progress belong to the
        // floating mini player, so starting a read never shifts host buttons.
        // NOTE: no `disabled` here on purpose. An empty lookup used to freeze
        // the button grey and unclickable with zero feedback; now a click
        // re-resolves (props + DOM) and toasts when there is truly no text.
        return react.createElement(
          "div",
          { className: "dsh-tts-mini", ref: btnRef },
          react.createElement(
            "button",
            {
              type: "button",
              className: "dsh-tts-action dsh-tts-action-dl",
              "aria-label": t("download.audio"),
              "data-tts-tip": t("download.audio"),
              onClick: onDownload,
            },
            DownloadIcon(),
          ),
          react.createElement(
            "button",
            {
              type: "button",
              className: "dsh-tts-action",
              "data-active": isPlaying || undefined,
              "aria-label": playingLabel,
              "data-tts-tip": playingLabel,
              onClick: onClick,
            },
            isPlaying ? EqualizerIcon() : SpeakerIcon(),
          ),
        );
      }
      slots.inject("conversation.chat.assistant-actions", () =>
        slots.register(
          {
            name: "conversation.chat.assistant-actions",
            key: "tts-read",
            id: "tts-read",
            order: 20,
          },
          ReadAloudButton,
        ),
      );

      // ---------- 3) settings.plugins.tab: voice settings panel ----------
      const VOICES = [
        ["zh-CN-XiaoxuanNeural", t("voice.xiaoxuan")],
        ["zh-CN-XiaoyiNeural", t("voice.xiaoyi")],
        ["zh-CN-YunxiNeural", t("voice.yunxi")],
        ["zh-CN-YunyangNeural", t("voice.yunyang")],
        ["zh-CN-XiaoxiaoNeural", t("voice.xiaoxiao")],
        ["zh-CN-YunjianNeural", t("voice.yunjian")],
        ["zh-CN-YunxiaNeural", t("voice.yunxia")],
        [
          "zh-CN-liaoning-XiaobeiNeural",
          t("voice.xiaobei"),
        ],
        [
          "zh-CN-shaanxi-XiaoniNeural",
          t("voice.xiaoni"),
        ],
        ["zh-TW-HsiaoChenNeural", t("voice.hsiaochen")],
        ["zh-TW-HsiaoYuNeural", t("voice.hsiaoyu")],
        ["zh-TW-YunJheNeural", t("voice.yunjhe")],
        ["zh-HK-HiuGaaiNeural", t("voice.hiugaai")],
        ["zh-HK-HiuMaanNeural", t("voice.hiumaan")],
        ["zh-HK-WanLungNeural", t("voice.wanlung")],
        ["en-US-AriaNeural", "Aria（en-US-AriaNeural）"],
        ["en-US-JennyNeural", "Jenny（en-US-JennyNeural）"],
        ["en-US-GuyNeural", "Guy（en-US-GuyNeural）"],
        ["en-GB-SoniaNeural", "Sonia（en-GB-SoniaNeural）"],
        ["ja-JP-NanamiNeural", t("voice.nanami")],
        ["ko-KR-SunHiNeural", "SunHi（ko-KR-SunHiNeural）"],
        ["fr-FR-DeniseNeural", "Denise（fr-FR-DeniseNeural）"],
        ["ru-RU-SvetlanaNeural", t("voice.svetlana")],
        ["ru-RU-DmitryNeural", t("voice.dmitry")],
      ];

      // ---------- provider discovery / candidate library (stage 1+2) ----------
      // Identity is content-level, so the UI shows the evidence chain (keys read
      // from the pickle, YAML manifest, port probe) rather than a bare path.
      function discoveryFetch(url, body) {
        const init = body === undefined ? undefined : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        };
        return fetch(url, init).then(r => r.json().catch(() => null));
      }
      function joinDirPath(dir, name) {
        const base = String(dir || "").replace(/[\\/]+$/, "");
        const sep = base.indexOf("\\") >= 0 ? "\\" : "/";
        return base + sep + name;
      }

      function DiscoverySection(props) {
        useI18n();
        const notifyServiceStarted = (props && props.onServiceStarted) || null;
        const [store, setStore] = react.useState({ roots: [], candidates: [] });
        const [home, setHome] = react.useState("");
        const [drives, setDrives] = react.useState([]);
        const [pickerInput, setPickerInput] = react.useState("");
        const [scan, setScan] = react.useState(null);
        const [busy, setBusy] = react.useState("");
        const [err, setErr] = react.useState("");
        const [note, setNote] = react.useState("");
        const [picker, setPicker] = react.useState(null);
        const [expandedGroups, setExpandedGroups] = react.useState({});
        const [openEvidence, setOpenEvidence] = react.useState({});
        const [openMore, setOpenMore] = react.useState({});
        const [libraryFlash, setLibraryFlash] = react.useState(false);
        const pollRef = react.useRef(0);
        const aliveRef = react.useRef(true);
        react.useEffect(() => () => {
          aliveRef.current = false;
          if (pollRef.current) clearTimeout(pollRef.current);
        }, []);

        const toggleGroup = key => setExpandedGroups(prev => Object.assign({}, prev, { [key]: !prev[key] }));
        const scrollToId = id => {
          try {
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ block: "center", behavior: ttsPrefersReducedMotion() ? "auto" : "smooth" });
          } catch (e) { /* scrolling is cosmetic */ }
        };
        const goLibrary = () => {
          scrollToId("dsh-tts-sec-disc-library");
          setLibraryFlash(true);
          setTimeout(() => setLibraryFlash(false), 1400);
        };
        const goProvider = () => scrollToId("dsh-tts-sec-provider");
        const toastOk = (text, action) => showToast(text, "ok", action || null);
        const toastErr = text => showToast(text, "error", null);

        const applyStore = d => {
          if (!d) return;
          if (typeof d.home === "string") setHome(d.home);
          if (Array.isArray(d.drives)) setDrives(d.drives);
          setStore({
            roots: Array.isArray(d.roots) ? d.roots : [],
            candidates: Array.isArray(d.candidates) ? d.candidates : [],
          });
        };
        const load = () => discoveryFetch("/dsh-tts-api/discovery")
          .then(applyStore)
          .catch(() => {});
        react.useEffect(() => { load(); }, []);

        const pollScan = jobId => {
          const tick = () => {
            if (!aliveRef.current) return;
            discoveryFetch("/dsh-tts-api/discovery-scan-status?job=" + encodeURIComponent(jobId))
              .then(d => {
                if (!d) throw new Error("scan status failed");
                if (d.error && !d.state) throw new Error(d.error);
                setScan(d);
                if (d.state === "running") {
                  pollRef.current = setTimeout(tick, 700);
                  return;
                }
                setBusy("");
                if (d.state === "done") setNote(t("disc.scanDone", { n: (d.results || []).length }));
                else if (d.state === "cancelled") setNote(t("disc.scanCancelled"));
                if (d.state === "done") {
                  toastOk(t("disc.toast.scanDone", { n: (d.results || []).length }));
                } else if (d.state === "cancelled") {
                  toastOk(t("disc.toast.cancelled"));
                } else if (d.state === "error") {
                  toastErr(t("disc.err", { msg: d.error || "" }));
                }
              })
              .catch(e => {
                setBusy("");
                setErr(t("disc.err", { msg: String((e && e.message) || e) }));
              });
          };
          tick();
        };

        const startScan = (targets, mode) => {
          if (busy) return;
          if (targets.indexOf("fs") >= 0 && !store.roots.length) {
            setErr(t("disc.needRoot"));
            return;
          }
          setErr("");
          setNote("");
          setScan(null);
          setBusy("scan");
          discoveryFetch("/dsh-tts-api/discovery-scan", { targets, mode })
            .then(d => {
              if (!d || !d.jobId) throw new Error((d && d.error) || "scan start failed");
              setScan(d);
              pollScan(d.jobId);
            })
            .catch(e => {
              setBusy("");
              const msg = String((e && e.message) || e);
              setErr(t("disc.err", { msg }));
              toastErr(t("disc.err", { msg }));
            });
        };
        const cancelScan = () => {
          if (!scan || !scan.jobId) return;
          discoveryFetch("/dsh-tts-api/discovery-scan-status?job=" + encodeURIComponent(scan.jobId) + "&cancel=1")
            .catch(() => {});
        };

        const action = (payload, onOk) => {
          setErr("");
          discoveryFetch("/dsh-tts-api/discovery-action", payload)
            .then(d => {
              if (!d || d.ok !== true) throw new Error((d && d.error) || "action failed");
              if (d.store) applyStore(d.store);
              if (onOk) onOk(d);
            })
            .catch(e => {
              const msg = String((e && e.message) || e);
              setErr(t("disc.err", { msg }));
              toastErr(t("disc.err", { msg }));
            });
        };

        const applyCandidate = cand => {
          try {
            let applied = false;
            if (cand.provider === "rvc") {
              if (cand.paths && cand.paths.file) {
                shared.rvc.model = cand.paths.file;
                pushHostRvc({ model: cand.paths.file });
                applied = true;
              }
              if (cand.paths && cand.paths.index) {
                shared.rvc.index = cand.paths.index;
                pushHostRvc({ index: cand.paths.index });
                applied = true;
              }
              if (cand.baseUrl) {
                shared.rvc.baseUrl = cand.baseUrl;
                pushHostRvc({ baseUrl: cand.baseUrl });
                applied = true;
              }
            } else if (cand.baseUrl) {
              if (cand.provider === "index-tts2") {
                shared.index.baseUrl = cand.baseUrl;
                pushHostIndex({ baseUrl: cand.baseUrl });
              } else if (cand.provider === "cosyvoice") {
                shared.cosy.baseUrl = cand.baseUrl;
                pushHostCosy({ baseUrl: cand.baseUrl });
              } else if (cand.provider === "gpt-sovits") {
                shared.gsv.baseUrl = cand.baseUrl;
                pushHostGsv({ baseUrl: cand.baseUrl });
              } else if (cand.provider === "breeze-tts-2") {
                shared.breeze.baseUrl = cand.baseUrl;
                pushHostBreeze({ baseUrl: cand.baseUrl });
              }
              applied = true;
            } else if (cand.kind === "install") {
              // A locked install has no live URL yet; fill the conventional
              // port so starting the service later needs no extra typing.
              const defaults = {
                "gpt-sovits": "http://127.0.0.1:9880",
                "index-tts2": "http://127.0.0.1:7880",
                "cosyvoice": "http://127.0.0.1:7890",
                "breeze-tts-2": "http://127.0.0.1:7860",
              };
              const url = defaults[cand.provider];
              if (url) {
                if (cand.provider === "index-tts2") {
                  shared.index.baseUrl = url;
                  pushHostIndex({ baseUrl: url });
                } else if (cand.provider === "cosyvoice") {
                  shared.cosy.baseUrl = url;
                  pushHostCosy({ baseUrl: url });
                } else if (cand.provider === "gpt-sovits") {
                  shared.gsv.baseUrl = url;
                  pushHostGsv({ baseUrl: url });
                } else if (cand.provider === "breeze-tts-2") {
                  shared.breeze.baseUrl = url;
                  pushHostBreeze({ baseUrl: url });
                }
                applied = true;
              }
            }
            // Standard layout: a discovered Index/Cosy install implies the
            // conventional voice folder next to it. Only fills an empty field —
            // never overrides a directory the user already chose.
            {
              const root = cand.paths && (cand.paths.dir || cand.paths.root || "");
              if (root && (cand.provider === "index-tts2" || cand.provider === "cosyvoice")) {
                const suffix = cand.provider === "index-tts2" ? "/api/ckyp" : "/prompts";
                const dir = String(root).replace(/[\\/]+$/, "") + suffix;
                const key = cand.provider === "index-tts2" ? "index" : "cosy";
                if (!shared[key].voicesDir) {
                  shared[key].voicesDir = dir;
                  if (cand.provider === "index-tts2") pushHostIndex({ voicesDir: dir });
                  else pushHostCosy({ voicesDir: dir });
                }
              }
              if (root && cand.provider === "gpt-sovits" && !shared.gsv.modelDir) {
                shared.gsv.modelDir = String(root);
                pushHostGsv({ modelDir: String(root) });
              }
              if (cand.provider === "breeze-tts-2" && cand.meta && cand.meta.modelDir) {
                shared.breeze.modelDir = String(cand.meta.modelDir);
                pushHostBreeze({ modelDir: String(cand.meta.modelDir) });
              }
            }
            if (cand.provider === "google-cloud-tts") {
              if (cand.meta && cand.meta.projectId) {
                shared.cloud.projectId = cand.meta.projectId;
                pushHostCloud({ projectId: cand.meta.projectId });
              }
            }
            const SWITCHABLE = {
              "rvc": 1, "index-tts2": 1, "cosyvoice": 1, "gpt-sovits": 1, "google-cloud-tts": 1, "breeze-tts-2": 1,
            };
            if (SWITCHABLE[cand.provider]) {
              shared.provider = cand.provider;
              if (typeof shared.applyProvider === "function") shared.applyProvider(cand.provider);
            }
            saveSettings("provider");
            notify();
            const known = (store.candidates || []).some((x) => x.id === cand.id);
            if (known) action({ action: "use", id: cand.id });
            else action({ action: "save", candidate: cand });
            const provLabel = providerLabel(cand);
            const defaultUrls = {
              "gpt-sovits": "http://127.0.0.1:9880",
              "index-tts2": "http://127.0.0.1:7880",
              "cosyvoice": "http://127.0.0.1:7890",
              "breeze-tts-2": "http://127.0.0.1:7860",
            };
            const filledUrl = cand.baseUrl || (cand.kind === "install" ? (defaultUrls[cand.provider] || "") : "");
            const filledModel = cand.provider === "rvc" && cand.paths ? (cand.paths.file || "") : "";
            const msg = cand.provider === "google-cloud-tts"
              ? t("disc.toast.switchedCloud")
              : !applied
                ? t("disc.useUnsupported")
                : (cand.provider === "rvc" && filledModel)
                  ? t("disc.toast.switchedModel", {
                      provider: provLabel,
                      name: (cand.label || filledModel.split(/[\\/]/).pop()),
                    })
                  : t("disc.toast.switchedService", { provider: provLabel, url: filledUrl });
            const suffix = (cand.kind === "install" && !cand.baseUrl)
              ? "\n" + t("disc.toast.startHint")
              : "";
            toastOk(msg + suffix + (known ? "" : "\n" + t("disc.toast.autoSaved")),
              { label: t("disc.toast.viewConfig"), onClick: goProvider });
          } catch (e) {
            const msg = String((e && e.message) || e);
            setErr(t("disc.err", { msg }));
            toastErr(t("disc.err", { msg }));
          }
        };

        const listDir = dir => {
          if (!dir) return;
          setPicker({ dir, parent: "", dirs: [], loading: true });
          setPickerInput(dir);
          discoveryFetch("/dsh-tts-api/gsv-fs-list?dir=" + encodeURIComponent(dir))
            .then(d => {
              if (!d || d.ok !== true || d.exists === false) throw new Error((d && d.error) || "list failed");
              if (!aliveRef.current) return;
              setPicker({
                dir: d.dir || dir,
                parent: d.parent || "",
                dirs: Array.isArray(d.dirs) ? d.dirs : [],
                loading: false,
              });
              setPickerInput(d.dir || dir);
            })
            .catch(e => {
              setPicker(null);
              setErr(t("disc.err", { msg: String((e && e.message) || e) }));
            });
        };
        const openPicker = () => listDir(home || "");

        const btn = (label, onClick, cls) => react.createElement(TtsButton, {
          variant: cls === "primary" || cls === "danger" ? cls : "secondary",
          onClick: onClick,
        }, label);

        const providerLabel = c => ({
          "rvc": t("disc.provider.rvc"),
          "gpt-sovits": t("disc.provider.gpt-sovits"),
          "index-tts2": t("disc.provider.index-tts2"),
          "cosyvoice": t("disc.provider.cosyvoice"),
          "breeze-tts-2": t("disc.provider.breeze-tts-2"),
          "google-cloud-tts": t("disc.provider.google-cloud-tts"),
        }[c.provider] || c.provider);
        const confLabel = c => ({
          high: t("disc.conf.high"),
          medium: t("disc.conf.medium"),
          low: t("disc.conf.low"),
        }[c.confidence] || t("disc.conf.medium"));
        const kindLabel = c => ({
          model: t("disc.kind.model"),
          install: t("disc.kind.install"),
          service: t("disc.kind.service"),
          credential: t("disc.kind.credential"),
        }[c.kind] || t("disc.kind.model"));
        const statusLabel = c => ({
          detected: t("disc.status.detected"),
          locked: t("disc.status.locked"),
          verified: t("disc.status.verified"),
        }[c.status] || t("disc.status.detected"));
        const badge = (text, cls, key) => react.createElement("span", {
          className: "dsh-tts-disc-badge" + (cls ? " " + cls : ""),
          key: key,
        }, text);
        const pathLineOf = c => {
          const paths = c.paths || {};
          const parts = [];
          if (paths.file) parts.push(t("disc.path.file") + ": " + paths.file);
          if (paths.index) parts.push(t("disc.path.index") + ": " + paths.index);
          if (paths.dir) parts.push(t("disc.path.dir") + ": " + paths.dir);
          if (!paths.file && !paths.dir && c.baseUrl) parts.push(t("disc.baseUrl") + ": " + c.baseUrl);
          return parts.join("  ·  ");
        };
        // Candidate card hierarchy: name + one confidence badge, provider/kind/
        // status as muted metadata, path, evidence folded behind a disclosure,
        // then one primary action with secondary actions folded behind "More".
        const card = (c, index, primary, secondary) => {
          const key = c.id || ((c.label || c.provider || "cand") + ":" + index);
          const evidence = Array.isArray(c.evidence) ? c.evidence : [];
          const evOpen = !!openEvidence[key];
          const moreOpen = !!openMore[key];
          const extras = (secondary || []).filter(Boolean);
          const meta = [providerLabel(c), kindLabel(c), statusLabel(c)].filter(Boolean).join(" · ");
          const pathText = pathLineOf(c);
          return react.createElement("div", { className: "dsh-tts-callout dsh-tts-disc-card", key },
            react.createElement("div", { className: "dsh-tts-disc-head" },
              react.createElement("span", { className: "dsh-tts-disc-name", title: c.label }, c.label || c.provider),
              badge(confLabel(c), "dsh-tts-disc-badge-" + (c.confidence || "medium"), "c")
            ),
            react.createElement("div", { className: "dsh-tts-disc-meta" }, meta),
            react.createElement("div", { className: "dsh-tts-disc-path", title: pathText }, pathText),
            (c.confidence === "low" && evidence.some(e => /discriminator/i.test(e)))
              ? react.createElement("div", { className: "dsh-tts-disc-error" }, t("disc.discriminator"))
              : null,
            evidence.length
              ? react.createElement("div", { className: "dsh-tts-disc-evwrap" },
                  react.createElement("button", {
                    type: "button",
                    className: "dsh-tts-disc-ev-toggle",
                    "aria-expanded": evOpen ? "true" : "false",
                    onClick: () => setOpenEvidence(prev => Object.assign({}, prev, { [key]: !prev[key] })),
                  },
                    t("disc.evidence"),
                    react.createElement("span", { className: "dsh-tts-disc-ev-count" }, String(evidence.length)),
                  ),
                  evOpen
                    ? react.createElement("div", { className: "dsh-tts-disc-ev" },
                        evidence.map((e, i) => react.createElement("span", {
                          className: "dsh-tts-disc-chip",
                          key: i,
                          title: e,
                        }, e))
                      )
                    : null
                )
              : null,
            (primary || extras.length)
              ? react.createElement("div", { className: "dsh-tts-disc-foot" },
                  react.createElement("div", { className: "dsh-tts-disc-actions" }, primary || null),
                  extras.length
                    ? react.createElement(TtsButton, {
                        variant: "ghost",
                        "aria-expanded": moreOpen ? "true" : "false",
                        onClick: () => setOpenMore(prev => Object.assign({}, prev, { [key]: !prev[key] })),
                      }, moreOpen ? t("disc.moreLess") : t("disc.more"))
                    : null
                )
              : null,
            moreOpen && extras.length
              ? react.createElement("div", { className: "dsh-tts-disc-more" }, extras)
              : null
          );
        };

        const pickerModal = () => {
          const layer = react.createElement(TtsDialog, {
            onClose: () => setPicker(null),
            label: t("disc.picker.title"),
          },
              react.createElement("div", { className: "dsh-tts-disc-picker-head" },
                react.createElement("div", { className: "dsh-tts-disc-picker-title" }, t("disc.picker.title")),
                btn(t("disc.picker.close"), () => setPicker(null))
              ),
              react.createElement("div", { className: "dsh-tts-disc-picker-path" }, picker.dir),
              drives.length
                ? react.createElement("div", { className: "dsh-tts-disc-picker-drives" },
                    drives.map(drive => {
                      const current = String(picker.dir || "").toLowerCase().startsWith(drive.toLowerCase());
                      return btn(drive.replace(/[\\/]+$/, ""), () => listDir(drive),
                        current ? "primary" : "");
                    })
                  )
                : null,
              react.createElement("div", { className: "dsh-tts-disc-picker-pathrow" },
                react.createElement("input", {
                  className: "dsh-tts-disc-picker-input",
                  value: pickerInput,
                  spellCheck: false,
                  placeholder: t("disc.picker.pathPh"),
                  onChange: e => setPickerInput(e.target.value),
                  onKeyDown: e => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    const next = String(pickerInput || "").trim();
                    if (next) listDir(next);
                  },
                }),
                btn(t("disc.picker.go"), () => {
                  const next = String(pickerInput || "").trim();
                  if (next) listDir(next);
                })
              ),
              react.createElement("div", { className: "dsh-tts-disc-actions" },
                picker.parent ? btn("↑ " + t("disc.picker.up"), () => listDir(picker.parent)) : null,
                btn(t("disc.picker.use"), () => {
                  const dir = picker.dir;
                  setPicker(null);
                  action({ action: "addRoot", dir }, () => toastOk(t("disc.toast.rootAdded")));
                }, "primary")
              ),
              react.createElement("div", { className: "dsh-tts-disc-picker-list" },
                picker.loading
                  ? react.createElement("div", { className: "dsh-tts-disc-note" }, "…")
                  : (picker.dirs.length
                    ? picker.dirs.map(name => react.createElement("button", {
                        key: name,
                        type: "button",
                        className: "dsh-tts-disc-picker-item",
                        onClick: () => listDir(joinDirPath(picker.dir, name)),
                      }, name))
                    : react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.picker.empty")))
              )
          );
          // Portal to <body>: inside the settings dialog the sticky sub-nav owns
          // a higher stacking context and paints over an inline fixed layer.
          if (reactDom && typeof reactDom.createPortal === "function" && typeof document !== "undefined") {
            return reactDom.createPortal(layer, document.body);
          }
          return layer;
        };

        const running = !!(scan && scan.state === "running");
        const results = (scan && scan.results) || [];
        const installs = results.filter(c => c.kind !== "model");
        const weights = results.filter(c => c.kind === "model");
        const weightGroups = {};
        for (const c of weights) (weightGroups[c.provider] = weightGroups[c.provider] || []).push(c);
        const subhead = (label, count) => react.createElement("div", { className: "dsh-tts-disc-subhead" },
          react.createElement("span", null, label),
          react.createElement("span", { className: "dsh-tts-disc-badge" }, String(count))
        );
        // Scanned installs double as service launchers: turn the folder into a
        // concrete command (launcher script or python entry) and ask for
        // confirmation before spawning anything.
        const SERVICE_LOCAL = { rvc: 1, "index-tts2": 1, cosyvoice: 1, "gpt-sovits": 1, "breeze-tts-2": 1 };
        // A Breeze checkpoint is not launchable on its own (the repo is); the
        // detector marks it canStart:false so we don't offer a failing button.
        const canStartService = c =>
          c.kind === "install" && SERVICE_LOCAL[c.provider] && !(c.meta && c.meta.canStart === false);
        const suggestStartService = async cand => {
          const dir = cand && cand.paths && cand.paths.dir;
          if (!dir) {
            toastErr(t("svc.suggestFail"));
            return;
          }
          try {
            const r = await fetch("/dsh-tts-api/service-suggest", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ dir, provider: cand.provider }),
            });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
            const shown = String(d.command || "").replace(/\s+/g, " ").slice(0, 160);
            showToast(t("svc.confirmStart", { cmd: shown }), "warn", {
              label: t("svc.start"),
              onClick: async () => {
                try {
                  const saveRes = await fetch("/dsh-tts-api/service-save", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ provider: cand.provider, command: d.command, cwd: d.cwd, port: d.port }),
                  });
                  const saveBody = await saveRes.json().catch(() => null);
                  if (!saveRes.ok || !saveBody || saveBody.error) throw new Error(hostErrText(saveBody) || ("HTTP " + saveRes.status));
                  const sr = await fetch("/dsh-tts-api/service-start", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ provider: cand.provider }),
                  });
                  const sd = await sr.json().catch(() => null);
                  if (!sr.ok || !sd || sd.error) throw new Error(hostErrText(sd) || ("HTTP " + sr.status));
                  showToast(t("svc.started", { pid: sd.pid || "?" }), "ok");
                  if (notifyServiceStarted) notifyServiceStarted(cand.provider);
                } catch (e) {
                  showToast(t("svc.startFail") + String((e && e.message) || e), "error");
                }
              },
            });
          } catch (e) {
            toastErr(t("svc.suggestFail") + String((e && e.message) || e));
          }
        };
        const resultCard = (c, i) => card(
          c,
          i,
          btn(t("disc.save"), () => action({ action: "save", candidate: c }, d => {
            const n = (d.store && Array.isArray(d.store.candidates)) ? d.store.candidates.length : 0;
            toastOk(t("disc.toast.saved", { n }), { label: t("disc.toast.viewLibrary"), onClick: goLibrary });
          }), "primary"),
          [
            btn(t("disc.use"), () => applyCandidate(c)),
            canStartService(c)
              ? btn(t("svc.startService"), () => suggestStartService(c))
              : null,
          ],
        );
        return react.createElement("div", { className: "dsh-tts-disc" },
          react.createElement("div", { className: "dsh-tts-disc-actions" },
            btn(t("disc.addRoot"), openPicker, "primary"),
            btn(t("disc.scanPorts"), () => startScan(["ports"], "quick"), "primary"),
            btn(t("disc.scanQuick"), () => startScan(["fs"], "quick")),
            btn(t("disc.scanDeep"), () => startScan(["fs"], "deep")),
            running ? btn(t("disc.cancel"), cancelScan, "danger") : null
          ),
          react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.portHint")),
          react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.scanHint")),
          react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.roots")),
          store.roots.length
            ? react.createElement("div", { className: "dsh-tts-disc-roots" },
                store.roots.map(root => react.createElement("div", { className: "dsh-tts-disc-root", key: root },
                  react.createElement("span", { className: "dsh-tts-disc-root-path", title: root }, root),
                  btn(t("disc.rootRemove"), () => action({ action: "removeRoot", dir: root }, () => toastOk(t("disc.toast.rootRemoved"))))
                ))
              )
            : react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.noRoots")),
          running && scan.progress
            ? react.createElement("div", { className: "dsh-tts-disc-note" },
                t("disc.scanning", { dirs: scan.progress.dirs, files: scan.progress.files }))
            : null,
          results.length
            ? react.createElement("div", { className: "dsh-tts-disc-list" },
                react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.results")),
                // Installs/services first: these are the entries that actually
                // unlock a provider. Weight files are evidence, not a to-do list,
                // and a drive can hold hundreds — they get their own block and
                // collapse past two rows per provider.
                installs.length ? subhead(t("disc.section.installs"), installs.length) : null,
                installs.map((c, i) => resultCard(c, i)),
                weights.length ? subhead(t("disc.section.weights"), weights.length) : null,
                Object.keys(weightGroups).map(prov => {
                  const arr = weightGroups[prov];
                  const key = "w:" + prov;
                  const open = !!expandedGroups[key];
                  const shown = (open || arr.length <= 2) ? arr : arr.slice(0, 2);
                  return react.createElement("div", { className: "dsh-tts-disc-group", key },
                    react.createElement("div", { className: "dsh-tts-disc-grouphead" },
                      react.createElement("span", null, providerLabel({ provider: prov })),
                      react.createElement("span", { className: "dsh-tts-disc-badge" }, String(arr.length)),
                      arr.length > 2
                        ? btn(open ? t("disc.groupLess") : t("disc.groupMore", { n: arr.length - 2 }), () => toggleGroup(key))
                        : null
                    ),
                    shown.map((c, i) => resultCard(c, i))
                  );
                })
              )
            : (scan && scan.state === "done"
                ? react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.noResults"))
                : null),
          react.createElement("div", {
            className: "dsh-tts-disc-list dsh-tts-disc-library" + (libraryFlash ? " dsh-tts-disc-library-flash" : ""),
            id: "dsh-tts-sec-disc-library",
          },
            react.createElement("div", { className: "dsh-tts-disc-subhead" },
              react.createElement("span", null, t("disc.library")),
              react.createElement("span", { className: "dsh-tts-disc-badge" }, String(store.candidates.length))
            ),
            react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.libraryWhat")),
            store.candidates.length
              ? store.candidates.map((c, i) => card(
                  c,
                  i,
                  btn(t("disc.use"), () => applyCandidate(c), "primary"),
                  [
                    btn(t("disc.verify"), () => action({ action: "verify", id: c.id }, () => toastOk(t("disc.toast.verifyOk")))),
                    canStartService(c)
                      ? btn(t("svc.startService"), () => suggestStartService(c))
                      : null,
                    btn(t("disc.remove"), () => action({ action: "remove", id: c.id }, () => toastOk(t("disc.toast.removed"))), "danger"),
                  ],
                ))
              : react.createElement("div", { className: "dsh-tts-disc-note" }, t("disc.libraryEmpty"))
          ),
          err ? react.createElement("div", { className: "dsh-tts-disc-error" }, err) : null,
          note ? react.createElement("div", { className: "dsh-tts-disc-note" }, note) : null,
          picker ? pickerModal() : null
        );
      }

      function VoiceSettingsPanel() {
        useI18n();
        // Chunk-progress ticks are handled by TtsPreviewStatus, so the heavy
        // settings tree does not re-render on every synthesized chunk.
        useSharedForce({ ignore: ["chunk"] });
        const [lang, setLangState] = react.useState(I18N.lang);
        const changeLang = v => {
          const next = typeof v === "string" ? v : v.target.value;
          I18N.setLang(next);
          setLangState(next);
        };
        const [voice, setVoice] = react.useState(shared.voice);
        // Preview text is remembered locally: re-opening settings or reloading
        // should not throw away the sentence you were tuning.
        const PREVIEW_TEXT_KEY = "dsh-tts-preview-text";
        const [preview, setPreview] = react.useState(() => {
          try {
            const v = globalThis.localStorage && globalThis.localStorage.getItem(PREVIEW_TEXT_KEY);
            if (typeof v === "string" && v !== "") return v;
          } catch (e) { /* private mode */ }
          return t("preview.defaultText");
        });
        const setPreviewText = v => {
          setPreview(v);
          try {
            if (globalThis.localStorage) globalThis.localStorage.setItem(PREVIEW_TEXT_KEY, String(v));
          } catch (e) { /* non-fatal */ }
        };
        const [playingText, setPlayingText] = react.useState(null);
        const [error, setError] = react.useState(null);
        // Re-render hook for the preprocessing rules list (issue #6): the
        // rules live on `shared`, so edits bump this counter to repaint.
        const [, setPrepTick] = react.useState(0);
        const repaintPrep = () => setPrepTick(n => n + 1);
        const errorTimer = react.useRef(null);
        const resetTimer = react.useRef(null);
        const isPreviewPlaying =
          shared.speaking &&
          !!playingText &&
          shared.currentText === playingText;
        react.useEffect(() => {
          if (!shared.speaking) setPlayingText(null);
        }, [shared.speaking]);
        const changeVoice = v => {
          const next = typeof v === "string" ? v : v.target.value;
          shared.voice = next;
          saveSettings("voice");
          setVoice(next);
        };
        const [resetMsg, setResetMsg] = react.useState(null);
        // Two-step reset: a single stray click must not wipe every provider.
        const [resetArmed, setResetArmed] = react.useState(false);
        const resetArmTimer = react.useRef(null);
        const onResetClick = () => {
          if (!resetArmed) {
            setResetArmed(true);
            if (resetArmTimer.current) clearTimeout(resetArmTimer.current);
            resetArmTimer.current = setTimeout(() => setResetArmed(false), 5000);
            return;
          }
          if (resetArmTimer.current) clearTimeout(resetArmTimer.current);
          setResetArmed(false);
          onResetSettings();
        };
        const [dataDir, setDataDir] = react.useState("");
        const [cacheInfo, setCacheInfo] = react.useState(null);
        const fmtBytes = n => {
          const v = Number(n) || 0;
          if (v >= 1024 * 1024) return (v / (1024 * 1024)).toFixed(1) + " MB";
          if (v >= 1024) return Math.round(v / 1024) + " KB";
          return v + " B";
        };
        const refreshCacheInfo = () => {
          fetch("/dsh-tts-api/cache-info")
            .then(r => r.json().catch(() => null))
            .then(d => { if (d && d.ok) setCacheInfo(d); })
            .catch(() => {});
        };
        react.useEffect(() => {
          let dead = false;
          fetch("/dsh-tts-api/data-dir")
            .then(r => r.json().catch(() => null))
            .then(d => { if (!dead && d && d.dir) setDataDir(d.dir); })
            .catch(() => {});
          refreshCacheInfo();
          return () => { dead = true; };
        }, []);
        const openDataDir = async () => {
          try {
            const r = await fetch("/dsh-tts-api/open-data-dir", { method: "POST" });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
          } catch (e) {
            showToast(t("settings.dataDirFail") + String((e && e.message) || e), "error");
          }
        };
        const clearSynthCache = async () => {
          try {
            const r = await fetch("/dsh-tts-api/cache-clear", { method: "POST" });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
            if (d.after) setCacheInfo(Object.assign({ ok: true }, d.after));
            showToast(t("settings.cacheCleared", { files: (d.cleared && d.cleared.files) || 0 }), "ok");
          } catch (e) {
            showToast(t("settings.cacheClearFail") + String((e && e.message) || e), "error");
          }
        };
        const askClearCache = () => {
          showToast(t("settings.cacheClearAsk"), "warn", { label: t("settings.cacheClearDo"), onClick: clearSynthCache });
        };
        const onResetSettings = () => {
          resetSettings();
          setVoice(shared.voice);
          setProvider(shared.provider);
          showError(null);
          setResetMsg(t("settings.resetDone"));
          if (resetTimer.current) clearTimeout(resetTimer.current);
          resetTimer.current = setTimeout(() => setResetMsg(null), 3000);
        };
        const showError = msg => {
          if (errorTimer.current) {
            clearTimeout(errorTimer.current);
            errorTimer.current = null;
          }
          setError(msg);
          if (msg) {
            errorTimer.current = setTimeout(() => {
              setError(null);
              errorTimer.current = null;
            }, 5000);
          }
        };
        const onPreview = () => {
          const target = plainText(preview);
          if (!target) {
            showError(t("preview.emptyError"));
            return;
          }
          if (shared.provider === "gpt-sovits" && gsvWeights && gsvWeights.busy) {
            showError(t("gsv.models.waitApply"));
            return;
          }
          if (isPreviewPlaying) {
            stopSpeaking();
            setPlayingText(null);
            return;
          }
          showError(null);
          setPlayingText(target);
          // speakText already reports every real failure through onError with
          // the raw message (or voice.removed); the returned promise only
          // resets the preview state here (avoiding double-display).
          // fresh: a preview is a settings probe — never play a URL cached
          // before the user changed weights/voice/parameters.
          speakText(target, "manual", msg =>
            showError(t("synthFail") + msg),
          { fresh: true }).then(r => {
            if (r && !r.ok) setPlayingText(null);
          });
        };
        const voiceOptions = VOICES
          .filter(v => !shared.removedVoices.has(v[0]))
          .map(v => [v[0], v[1]]);
        const [provider, setProvider] = react.useState(shared.provider);
        const [dragOverProvider, setDragOverProvider] = react.useState(false);
        const [search, setSearch] = react.useState("");
        // Section jump targets in page order. The sticky toolbar shows the
        // current section in a single compact picker instead of wrapping pills.
        const navSections = [
          [t("provider.label"), "dsh-tts-sec-provider"],
          [t("nav.profiles"), "dsh-tts-sec-profiles"],
          [t("diag.title"), "dsh-tts-sec-diag"],
          [t("nav.follow"), "dsh-tts-sec-follow"],
          [t("notify.title"), "dsh-tts-sec-notify"],
          [t("disc.nav"), "dsh-tts-sec-disc"],
          [t("prep.title"), "dsh-tts-sec-prep"],
          [t("settings.dataDir"), "dsh-tts-sec-data"],
        ];
        const [activeSection, setActiveSection] = react.useState("dsh-tts-sec-provider");
        // Settings search: every field (and non-field module) is filtered by
        // matching `search` against its label + note (or title + desc). Empty
        // modules collapse via the effect below so the panel never shows a
        // bare title with no fields.
        const searchHit = text => {
          const q = search.trim().toLowerCase();
          if (!q) return true;
          return String(text || "").toLowerCase().includes(q);
        };
        // Collapse modules that have no visible field (and whose own title/desc
        // doesn't match) while a search is active, so the panel never shows a
        // bare section title. The provider card stays put (its selector is
        // always relevant). Re-runs on provider switch too, since that swaps the
        // field set inside the provider card.
        react.useEffect(() => {
          const root = document.querySelector(".dsh-tts-settings");
          if (!root) return;
          const q = search.trim().toLowerCase();
          root.querySelectorAll(".dsh-tts-module").forEach(mod => {
            if (mod.id === "dsh-tts-sec-provider") {
              mod.classList.remove("dsh-tts-module-hidden");
              return;
            }
            const fields = mod.querySelectorAll(".dsh-tts-field");
            let visibleFields = 0;
            for (let i = 0; i < fields.length; i++) {
              if (!fields[i].classList.contains("dsh-tts-hidden")) visibleFields++;
            }
            const titleEl = mod.querySelector(".dsh-tts-module-title");
            const descEl = mod.querySelector(".dsh-tts-module-desc");
            const modText = (titleEl ? titleEl.textContent : "") + " " + (descEl ? descEl.textContent : "");
            const modMatch = !q || modText.toLowerCase().includes(q);
            const hide = q && !modMatch && visibleFields === 0;
            mod.classList.toggle("dsh-tts-module-hidden", !!hide);
          });
        }, [search, provider]);
        // Track which section is at the top of the reading area so the jump
        // picker always reflects where the user actually is. Scroll doesn't
        // bubble, hence the capture listener (covers window and modal scrolls).
        react.useEffect(() => {
          let raf = 0;
          const measure = () => {
            raf = 0;
            const root = document.querySelector(".dsh-tts-settings");
            if (!root) return;
            const stickyEl = root.querySelector(".dsh-tts-sticky");
            const threshold = (stickyEl ? stickyEl.getBoundingClientRect().bottom : 120) + 24;
            let current = "";
            // Only the sections offered by the jump picker can be active;
            // nested anchors such as dsh-tts-sec-disc-library must not blank it.
            for (const [, id] of navSections) {
              const el = document.getElementById(id);
              if (!el) continue;
              const r = el.getBoundingClientRect();
              if (!r.height || !r.width) continue;
              if (r.top <= threshold) current = id;
              else break;
            }
            if (!current) current = "dsh-tts-sec-provider";
            setActiveSection(prev => (prev === current ? prev : current));
          };
          const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(measure);
          };
          measure();
          document.addEventListener("scroll", onScroll, true);
          window.addEventListener("resize", onScroll, { passive: true });
          const mo = typeof MutationObserver !== "undefined" ? new MutationObserver(onScroll) : null;
          const root = document.querySelector(".dsh-tts-settings");
          if (mo && root) mo.observe(root, { attributes: true, attributeFilter: ["class", "open"], subtree: true });
          return () => {
            if (raf) cancelAnimationFrame(raf);
            document.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("resize", onScroll);
            if (mo) mo.disconnect();
          };
        }, [provider, search]);
        const changeProvider = v => {
          const next = typeof v === "string" ? v : v.target.value;
          shared.provider = next;
          saveSettings("provider");
          setProvider(next);
        };
        // Bridge for other sections (model scan → 使用): the provider select is
        // controlled by local state, so mutating shared.provider alone leaves
        // the visible select on the old engine. The scan panel calls this.
        react.useEffect(() => {
          shared.applyProvider = next => {
            if (typeof next !== "string" || next === "") return;
            shared.provider = next;
            saveSettings("provider");
            setProvider(next);
          };
          return () => {
            if (shared.applyProvider) shared.applyProvider = null;
          };
        }, []);
        const setRvc = (key, value) => {
          shared.rvc[key] = value;
          saveSettings("rvc");
          if (HOST_RVC_KEYS.indexOf(key) >= 0) {
            const patch = {};
            patch[key] = value;
            pushHostRvc(patch);
          }
          setRvcTick(n => n + 1);
        };
        // ---- 本地 Index-TTS2（参考音频音色）----
        const [, setIndexTick] = react.useState(0);
        const setIndex = (key, value) => {
          shared.index[key] = value;
          saveSettings("index");
          if (HOST_INDEX_KEYS.indexOf(key) >= 0) {
            const patch = {};
            patch[key] = value;
            pushHostIndex(patch);
          }
          setIndexTick(n => n + 1);
        };
        const [indexVoices, setIndexVoices] = react.useState({ loading: false, error: null, list: [], dir: "", exists: true });
        const refreshIndexVoices = async () => {
          setIndexVoices({ loading: true, error: null, list: [], dir: shared.index.voicesDir || "", exists: true });
          try {
            const dirQs = shared.index.voicesDir
              ? "&dir=" + encodeURIComponent(shared.index.voicesDir)
              : "";
            const r = await fetch(
              "/dsh-tts-api/index-voices?baseUrl=" + encodeURIComponent(shared.index.baseUrl) + dirQs,
            );
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            const list = Array.isArray(data.voices) ? data.voices : [];
            const dir = data.directory || shared.index.voicesDir || "";
            const exists = data.exists !== false;
            setIndexVoices({ loading: false, error: null, list, dir, exists });
            // auto-select the first voice when nothing is chosen yet
            if (!shared.index.voice && list.length) setIndex("voice", list[0]);
            else setIndexTick(n => n + 1);
          } catch (e) {
            setIndexVoices({
              loading: false,
              error: t("index.voices.fail") + String((e && e.message) || e),
              list: [],
              dir: shared.index.voicesDir || "",
              exists: true,
            });
          }
        };
        const [indexUpload, setIndexUpload] = react.useState(null); // { busy, error, ok }
        const uploadIndexVoice = async file => {
          if (!file) return;
          setIndexUpload({ busy: true, error: null, ok: null });
          try {
            const buf = await file.arrayBuffer();
            let binary = "";
            const bytes = new Uint8Array(buf);
            const CHUNK = 32768;
            for (let i = 0; i < bytes.length; i += CHUNK) {
              binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
            }
            const r = await fetch("/dsh-tts-api/index-upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                baseUrl: shared.index.baseUrl,
                dir: shared.index.voicesDir || "",
                filename: file.name,
                audioBase64: btoa(binary),
              }),
            });
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            const name = data.filename || file.name;
            setIndexUpload({ busy: false, error: null, ok: t("index.upload.ok") + name });
            await refreshIndexVoices();
            if (name) setIndex("voice", name);
          } catch (e) {
            setIndexUpload({ busy: false, error: t("index.upload.fail") + String((e && e.message) || e), ok: null });
          }
        };
        // entering the Index-TTS2 provider auto-loads the voice list once
        react.useEffect(() => {
          if (provider === "index-tts2" && !indexVoices.loading && !indexVoices.list.length && !indexVoices.error) {
            refreshIndexVoices();
          }
        }, [provider]);
        // ---- provider status dots: one light probe per panel open ----
        // Connectivity only (no synthesis) — a status summary must never spend
        // GPU seconds or play audio just to paint five dots.
        const [providerStatus, setProviderStatus] = react.useState(shared.providerStatus);
        const applyStatusFromChecks = checks => {
          shared.providerStatus = providerStatusFromChecks(checks);
          setProviderStatus(shared.providerStatus);
        };
        // Immediate feedback for actions that already proved connectivity
        // (service started, GSV probe answered). No extra polling: the light
        // probe still runs once when the panel opens.
        const markProviderStatus = (key, state) => {
          if (!key) return;
          setProviderStatus(prev => {
            const next = Object.assign({}, prev, { [key]: state });
            shared.providerStatus = next;
            return next;
          });
        };
        react.useEffect(() => {
          let dead = false;
          (async () => {
            try {
              const r = await fetch("/dsh-tts-api/diagnose", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  probe: "light",
                  rvcBaseUrl: shared.rvc.baseUrl,
                  indexBaseUrl: shared.index.baseUrl,
                  indexVoicesDir: shared.index.voicesDir || "",
                  cosyBaseUrl: shared.cosy.baseUrl,
                  cosyVoicesDir: shared.cosy.voicesDir || "",
                  gsvActive: shared.provider === "gpt-sovits" ? "1" : "",
                  gsvBaseUrl: shared.gsv.baseUrl,
                }),
              });
              const d = await r.json().catch(() => null);
              if (!dead && d && d.checks) applyStatusFromChecks(d.checks);
            } catch (e) { /* dots stay "unset" until a diagnostics run */ }
          })();
          return () => { dead = true; };
        }, []);
        // ---- 本地 CosyVoice（提示音频克隆）----
        const [, setCosyTick] = react.useState(0);
        const setCosy = (key, value) => {
          shared.cosy[key] = value;
          saveSettings("cosy");
          if (HOST_COSY_KEYS.indexOf(key) >= 0) {
            const patch = {};
            patch[key] = value;
            pushHostCosy(patch);
          }
          setCosyTick(n => n + 1);
        };
        const [cosyVoices, setCosyVoices] = react.useState({ loading: false, error: null, list: [], dir: "", exists: true });
        const refreshCosyVoices = async () => {
          setCosyVoices({ loading: true, error: null, list: [], dir: shared.cosy.voicesDir || "", exists: true });
          try {
            const dirQs = shared.cosy.voicesDir
              ? "&dir=" + encodeURIComponent(shared.cosy.voicesDir)
              : "";
            const r = await fetch(
              "/dsh-tts-api/cosy-voices?baseUrl=" + encodeURIComponent(shared.cosy.baseUrl) + dirQs,
            );
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            const list = Array.isArray(data.voices) ? data.voices : [];
            const dir = data.directory || shared.cosy.voicesDir || "";
            const exists = data.exists !== false;
            setCosyVoices({ loading: false, error: null, list, dir, exists });
            // auto-select the first voice when nothing is chosen yet
            if (!shared.cosy.voice && list.length) setCosy("voice", list[0]);
            else setCosyTick(n => n + 1);
          } catch (e) {
            setCosyVoices({
              loading: false,
              error: t("cosy.voices.fail") + String((e && e.message) || e),
              list: [],
              dir: shared.cosy.voicesDir || "",
              exists: true,
            });
          }
        };
        const [cosyUpload, setCosyUpload] = react.useState(null); // { busy, error, ok }
        const uploadCosyVoice = async file => {
          if (!file) return;
          setCosyUpload({ busy: true, error: null, ok: null });
          try {
            const buf = await file.arrayBuffer();
            let binary = "";
            const bytes = new Uint8Array(buf);
            const CHUNK = 32768;
            for (let i = 0; i < bytes.length; i += CHUNK) {
              binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
            }
            const r = await fetch("/dsh-tts-api/cosy-upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                baseUrl: shared.cosy.baseUrl,
                dir: shared.cosy.voicesDir || "",
                filename: file.name,
                audioBase64: btoa(binary),
              }),
            });
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            const name = data.filename || file.name;
            setCosyUpload({ busy: false, error: null, ok: t("cosy.upload.ok") + name });
            await refreshCosyVoices();
            if (name) setCosy("voice", name);
          } catch (e) {
            setCosyUpload({ busy: false, error: t("cosy.upload.fail") + String((e && e.message) || e), ok: null });
          }
        };
        // ---- 本地 Breeze TTS 2（参考音频克隆 / 声音描述）----
        const [, setBreezeTick] = react.useState(0);
        const setBreeze = (key, value) => {
          shared.breeze[key] = value;
          saveSettings("breeze");
          if (HOST_BREEZE_KEYS.indexOf(key) >= 0) {
            const patch = {};
            patch[key] = value;
            pushHostBreeze(patch);
          }
          setBreezeTick(n => n + 1);
        };
        const [breezeVoices, setBreezeVoices] = react.useState({ loading: false, error: null, list: [], dir: "", exists: true });
        const refreshBreezeVoices = async () => {
          setBreezeVoices({ loading: true, error: null, list: [], dir: shared.breeze.voicesDir || "", exists: true });
          try {
            const dirQs = shared.breeze.voicesDir
              ? "?dir=" + encodeURIComponent(shared.breeze.voicesDir)
              : "";
            const r = await fetch("/dsh-tts-api/breeze-voices" + dirQs);
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            const list = Array.isArray(data.voices) ? data.voices : [];
            const dir = data.directory || shared.breeze.voicesDir || "";
            const exists = data.exists !== false;
            setBreezeVoices({ loading: false, error: null, list, dir, exists });
            if (!shared.breeze.voice && list.length) setBreeze("voice", list[0]);
            else setBreezeTick(n => n + 1);
          } catch (e) {
            setBreezeVoices({
              loading: false,
              error: t("breeze.voices.fail") + String((e && e.message) || e),
              list: [],
              dir: shared.breeze.voicesDir || "",
              exists: true,
            });
          }
        };
        const [breezeUpload, setBreezeUpload] = react.useState(null); // { busy, error, ok }
        const uploadBreezeVoice = async file => {
          if (!file) return;
          setBreezeUpload({ busy: true, error: null, ok: null });
          try {
            const buf = await file.arrayBuffer();
            let binary = "";
            const bytes = new Uint8Array(buf);
            const CHUNK = 32768;
            for (let i = 0; i < bytes.length; i += CHUNK) {
              binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
            }
            const r = await fetch("/dsh-tts-api/breeze-upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                dir: shared.breeze.voicesDir || "",
                filename: file.name,
                audioBase64: btoa(binary),
              }),
            });
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            const name = data.filename || file.name;
            setBreezeUpload({ busy: false, error: null, ok: t("breeze.upload.ok") + name });
            await refreshBreezeVoices();
            if (name) setBreeze("voice", name);
          } catch (e) {
            setBreezeUpload({ busy: false, error: t("breeze.upload.fail") + String((e && e.message) || e), ok: null });
          }
        };
        react.useEffect(() => {
          if (provider === "breeze-tts2" && !breezeVoices.loading && !breezeVoices.list.length && !breezeVoices.error && shared.breeze.voicesDir) {
            refreshBreezeVoices();
          }
        }, [provider]);
        // ---- paired reference voices (audio + transcript) ----
        // One Host-owned list shared by Breeze and CosyVoice. The reference
        // dropdown itself is the library (GSV-style): every row shows whether
        // its transcript is saved, selecting a row fills the transcript, and
        // transcript edits write back to that row.
        const [voicePairTick, setVoicePairTick] = react.useState(0);
        const [voicePickQuery, setVoicePickQuery] = react.useState("");
        const voicePairTimers = react.useRef({});
        const refreshVoicePairs = async () => {
          try {
            const r = await fetch("/dsh-tts-api/voice-pairs");
            const d = await r.json().catch(() => null);
            if (r.ok && d && Array.isArray(d.pairs)) {
              shared.voicePairs = d.pairs;
              setVoicePairTick(n => n + 1);
            }
          } catch (e) {}
        };
        react.useEffect(() => {
          if (provider === "breeze-tts2" || provider === "cosyvoice") refreshVoicePairs();
        }, [provider]);
        react.useEffect(() => { setVoicePickQuery(""); }, [provider]);
        const pairCompareKey = p => String(p || "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
        const pairLookup = path =>
          (shared.voicePairs || []).find(p => pairCompareKey(p.path) === pairCompareKey(path)) || null;
        const pairTextLang = text => {
          const s = String(text || "");
          if (/[\u3040-\u30ff]/.test(s)) return "ja";
          if (/[\uac00-\ud7af]/.test(s)) return "ko";
          if (/[\u4e00-\u9fff]/.test(s)) return "zh";
          if (/[A-Za-z]/.test(s)) return "en";
          return "";
        };
        const pairHint = text => {
          const s = String(text || "").trim();
          if (!s) return t("pair.missingText");
          return pairTextLang(s) || t("pair.hasText");
        };
        const voicePathFor = (kind, name) => {
          const v = String(name || "").trim();
          if (!v) return "";
          if (/^[A-Za-z]:[\\/]/.test(v) || v.startsWith("\\\\") || v.startsWith("//")) return v;
          const dir = kind === "breeze" ? shared.breeze.voicesDir : shared.cosy.voicesDir;
          if (!dir) return "";
          const sep = String(dir).indexOf("\\") >= 0 ? "\\" : "/";
          return String(dir).replace(/[\\/]+$/, "") + sep + v;
        };
        const voicePickRows = (kind, list) => {
          const q = String(voicePickQuery || "").trim().toLowerCase();
          const cur = String((kind === "breeze" ? shared.breeze.voice : shared.cosy.voice) || "").trim();
          const curPath = voicePathFor(kind, cur) || cur;
          const curText = kind === "breeze" ? shared.breeze.refText : shared.cosy.promptText;
          const items = (Array.isArray(list) ? list : []).map(name => {
            const path = voicePathFor(kind, name) || name;
            const rec = pairLookup(path);
            return { value: name, name, path, text: rec ? rec.refText : "" };
          });
          const shown = q
            ? items.filter(x => (x.name + " " + x.path).toLowerCase().indexOf(q) >= 0)
            : items;
          const rows = [["", "—"]];
          for (const x of shown) {
            const live = !x.text && pairCompareKey(x.path) === pairCompareKey(curPath) ? curText : "";
            rows.push([x.value, x.name, pairHint(x.text || live)]);
          }
          const inList = items.some(x =>
            pairCompareKey(x.value) === pairCompareKey(cur) || pairCompareKey(x.path) === pairCompareKey(curPath));
          if (cur && !inList) {
            const rec = pairLookup(curPath);
            const text = rec ? rec.refText : curText;
            rows.push(["__sep", t("pair.currentGroup")]);
            rows.push([cur, cur.split(/[\\/]/).pop(), pairHint(text)]);
          }
          return rows;
        };
        const applyPickedVoice = (kind, value) => {
          const v = String(value || "").trim();
          const cur = String((kind === "breeze" ? shared.breeze.voice : shared.cosy.voice) || "").trim();
          if (v && pairCompareKey(voicePathFor(kind, v) || v) === pairCompareKey(voicePathFor(kind, cur) || cur)) {
            return; // re-picking the active voice must not wipe a fresh transcript
          }
          if (!v) {
            if (kind === "breeze") setBreeze("voice", "");
            else setCosy("voice", "");
            return;
          }
          const rec = pairLookup(voicePathFor(kind, v) || v);
          const text = rec ? (rec.refText || "") : "";
          if (kind === "breeze") {
            setBreeze("voice", v);
            setBreeze("refText", text);
          } else {
            setCosy("voice", v);
            setCosy("promptText", text);
          }
        };
        // Transcript edits write through to the pair for the selected clip.
        // Empty text removes the pair (the row flips back to 缺文本).
        const saveVoicePairFor = (kind, text) => {
          if (voicePairTimers.current[kind]) clearTimeout(voicePairTimers.current[kind]);
          voicePairTimers.current[kind] = setTimeout(() => {
            voicePairTimers.current[kind] = null;
            const voice = kind === "breeze" ? shared.breeze.voice : shared.cosy.voice;
            const path = voicePathFor(kind, voice);
            if (!path) return;
            const refText = String(text || "").trim();
            const done = d => {
              if (d && Array.isArray(d.pairs)) {
                shared.voicePairs = d.pairs;
                setVoicePairTick(n => n + 1);
              }
            };
            if (!refText) {
              const rec = pairLookup(path);
              if (!rec) return;
              fetch("/dsh-tts-api/voice-pairs-delete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: rec.id }),
              }).then(r => r.json().catch(() => null)).then(done).catch(() => {});
              return;
            }
            fetch("/dsh-tts-api/voice-pairs-save", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ pair: { path, refText, source: kind } }),
            }).then(r => r.json().catch(() => null)).then(done).catch(() => {});
          }, 700);
        };
        // ---- shared directory picker for the voice/prompt libraries ----
        // Mouse-first: browse drives/folders, create one if missing, then use it.
        const [voiceDirPicker, setVoiceDirPicker] = react.useState(null);
        // Windows drive roots end in a separator, POSIX roots are just "/" —
        // join without doubling and without losing the root.
        const joinVoiceDirPath = (base, name) => {
          const dir = String(base || "").replace(/[\\/]+$/, "");
          const sep = dir.indexOf("\\") >= 0 ? "\\" : "/";
          return dir + sep + name;
        };
        // Single click already opens a folder; the double-click handler is
        // debounced so a real double click cannot descend two levels.
        const voiceFolderNavAt = react.useRef(0);
        const navVoiceFolder = full => {
          const now = Date.now();
          if (now - voiceFolderNavAt.current < 300) return;
          voiceFolderNavAt.current = now;
          listVoiceDir(full);
        };
        const listVoiceDir = async dir => {
          const target = String(dir || "").trim();
          if (!target) return;
          setVoiceDirPicker(prev => prev ? Object.assign({}, prev, { loading: true, error: null, dir: target }) : prev);
          try {
            const r = await fetch("/dsh-tts-api/gsv-fs-list?dir=" + encodeURIComponent(target));
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) {
              throw new Error(hostErrText(d) || ("HTTP " + r.status));
            }
            setVoiceDirPicker(prev => prev ? Object.assign({}, prev, {
              loading: false,
              error: null,
              dir: d.dir || target,
              dirInput: d.dir || target,
              exists: d.exists !== false,
              parent: d.parent || "",
              crumbs: Array.isArray(d.crumbs) ? d.crumbs : [],
              dirs: d.dirs || [],
              dirAudio: d.dirAudio || {},
              files: d.files || [],
              creating: false,
            }) : prev);
          } catch (e) {
            setVoiceDirPicker(prev => prev ? Object.assign({}, prev, {
              loading: false,
              error: String((e && e.message) || e),
            }) : prev);
          }
        };
        const openVoiceDirPicker = (kind, opts) => {
          const opt = opts || {};
          const current = opt.dir !== undefined
            ? String(opt.dir || "")
            : kind === "index"
              ? shared.index.voicesDir
              : kind === "cosy"
                ? shared.cosy.voicesDir
                : kind === "breeze"
                  ? shared.breeze.voicesDir
                : kind === "breezeModel"
                  ? shared.breeze.modelDir
                : kind === "gsv"
                  ? (shared.gsv.refsDir || shared.gsv.defaultDir || "")
                  : (shared.gsv.modelDir || "");
          setVoiceDirPicker({
            open: true,
            kind,
            relocateId: opt.relocateId || "",
            loading: true,
            error: null,
            dir: current || "",
            dirInput: current || "",
            exists: true,
            parent: "",
            dirs: [],
            files: [],
            drives: [],
            home: "",
            newName: "",
            creating: false,
          });
          fetch("/dsh-tts-api/discovery")
            .then(r => r.json().catch(() => null))
            .then(d => {
              setVoiceDirPicker(prev => prev ? Object.assign({}, prev, {
                drives: (d && d.drives) || [],
                home: (d && d.home) || "",
              }) : prev);
              const start = current || (d && d.home) || "";
              if (start) listVoiceDir(start);
              else setVoiceDirPicker(prev => prev ? Object.assign({}, prev, { loading: false }) : prev);
            })
            .catch(e => {
              setVoiceDirPicker(prev => prev ? Object.assign({}, prev, {
                loading: false,
                error: String((e && e.message) || e),
              }) : prev);
            });
        };
        const createVoiceDir = async () => {
          const p = voiceDirPicker;
          if (!p || !p.open) return;
          const name = String(p.newName || "").trim();
          if (!name) return;
          const base = p.exists === false ? p.parent : p.dir;
          setVoiceDirPicker(prev => prev ? Object.assign({}, prev, { creating: true, error: null }) : prev);
          try {
            const r = await fetch("/dsh-tts-api/fs-mkdir", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ dir: base, name }),
            });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) {
              throw new Error(hostErrText(d) || ("HTTP " + r.status));
            }
            await listVoiceDir(d.dir);
            setVoiceDirPicker(prev => prev ? Object.assign({}, prev, { newName: "", creating: false }) : prev);
          } catch (e) {
            setVoiceDirPicker(prev => prev ? Object.assign({}, prev, {
              creating: false,
              error: t("dir.picker.createFail") + String((e && e.message) || e),
            }) : prev);
          }
        };
        const rememberVoiceDir = (list, dir) => {
          const d = String(dir || "").trim();
          if (!d) return Array.isArray(list) ? list : [];
          return [d].concat((Array.isArray(list) ? list : []).filter(x => x !== d)).slice(0, 5);
        };
        const setIndexVoiceDir = dir => {
          const d = String(dir || "").trim();
          const recents = rememberVoiceDir(shared.index.recentVoiceDirs, d);
          setIndex("voicesDir", d);
          shared.index.recentVoiceDirs = recents;
          pushHostIndex({ recentVoiceDirs: recents });
          refreshIndexVoices();
        };
        const setCosyVoiceDir = dir => {
          const d = String(dir || "").trim();
          const recents = rememberVoiceDir(shared.cosy.recentVoiceDirs, d);
          setCosy("voicesDir", d);
          shared.cosy.recentVoiceDirs = recents;
          pushHostCosy({ recentVoiceDirs: recents });
          refreshCosyVoices();
        };
        const setBreezeVoiceDir = dir => {
          const d = String(dir || "").trim();
          const recents = rememberVoiceDir(shared.breeze.recentVoiceDirs, d);
          setBreeze("voicesDir", d);
          shared.breeze.recentVoiceDirs = recents;
          pushHostBreeze({ recentVoiceDirs: recents });
          refreshBreezeVoices();
        };
        const applyVoiceDir = () => {
          const p = voiceDirPicker;
          if (!p) return;
          const dir = String(p.dir || "").trim();
          setVoiceDirPicker(null);
          if (p.kind === "index") {
            setIndexVoiceDir(dir);
          } else if (p.kind === "cosy") {
            setCosyVoiceDir(dir);
          } else if (p.kind === "breeze") {
            setBreezeVoiceDir(dir);
          } else if (p.kind === "breezeModel") {
            setBreeze("modelDir", dir);
          } else if (p.kind === "gsv") {
            if (p.relocateId) {
              relocateGsvVoiceToDir(p.relocateId, dir);
              return;
            }
            saveGsvLibrary({ refsDir: dir, recentDirs: rememberGsvDir(dir) });
            refreshGsvDir(dir);
          } else if (p.kind === "gsvModel") {
            saveGsvLibrary({ modelDir: dir });
            refreshGsvModels(dir);
          }
        };
        const resetVoiceDir = () => {
          const kind = voiceDirPicker && voiceDirPicker.kind;
          setVoiceDirPicker(null);
          if (kind === "index") {
            setIndex("voicesDir", "");
            refreshIndexVoices();
          } else if (kind === "cosy") {
            setCosy("voicesDir", "");
            refreshCosyVoices();
          } else if (kind === "breeze") {
            setBreeze("voicesDir", "");
            refreshBreezeVoices();
          } else if (kind === "breezeModel") {
            setBreeze("modelDir", "");
          } else if (kind === "gsv") {
            const fallback = shared.gsv.defaultDir || "";
            saveGsvLibrary({ refsDir: fallback });
            refreshGsvDir(fallback);
          } else if (kind === "gsvModel") {
            saveGsvLibrary({ modelDir: "" });
            setGsvModels({ loading: false, error: null, dir: "", gpt: [], sovits: [] });
          }
        };
        const closeVoiceDirPicker = () => setVoiceDirPicker(null);
        const revealVoiceDir = async () => {
          const p = voiceDirPicker;
          if (!p || !p.dir) return;
          try {
            const r = await fetch("/dsh-tts-api/fs-open", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ dir: p.dir }),
            });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) {
              throw new Error(hostErrText(d) || ("HTTP " + r.status));
            }
          } catch (e) {
            setVoiceDirPicker(prev => prev ? Object.assign({}, prev, {
              error: t("dir.picker.revealFail") + String((e && e.message) || e),
            }) : prev);
          }
        };
        const copyVoiceDir = () => {
          const p = voiceDirPicker;
          if (!p || !p.dir) return;
          if (copyToClipboard(p.dir)) showToast(t("dir.picker.copied"), "ok");
          else showToast(t("dir.picker.copyFail"), "error");
        };
        // Relocation works on the folder level: the picker is directory-only
        // (same as every other folder field), so we look for the same file name
        // inside the chosen folder and only then update the record.
        const relocateGsvVoiceToDir = (id, dir) => {
          const v = gsvVoiceById(id);
          const base = v ? String(v.path || "").split(/[\\/]/).pop() : "";
          if (!v || !dir || !base) return;
          const target = joinVoiceDirPath(dir, base);
          fetch("/dsh-tts-api/gsv-fs-stat?path=" + encodeURIComponent(target))
            .then(r => r.json().catch(() => null))
            .then(d => {
              if (!d || !d.ok || d.exists === false) {
                showToast(t("gsv.voice.relocateMissing", { name: base }), "error");
                return;
              }
              updateGsvVoiceById(id, { path: target, exists: true });
              saveGsvLibrary({ refsDir: dir, recentDirs: rememberGsvDir(dir) });
              refreshGsvDir(dir);
              showToast(t("gsv.voice.relocated") + (v.name || base), "ok");
            })
            .catch(() => showToast(t("gsv.voice.relocateMissing", { name: base }), "error"));
        };
        const voiceDirPickerLayer = () => {
          const p = voiceDirPicker;
          if (!p || !p.open) return null;
          const title = p.kind === "index"
            ? t("index.field.dir")
            : p.kind === "cosy"
              ? t("cosy.field.dir")
              : p.kind === "gsv"
                ? (p.relocateId ? t("gsv.voice.relocateTitle") : t("gsv.dir.label"))
                : t("gsv.field.modelDir");
          const layer = react.createElement(
            TtsDialog,
            { onClose: closeVoiceDirPicker, label: title },
              react.createElement(
                "div",
                { className: "dsh-tts-disc-picker-head" },
                react.createElement("div", { className: "dsh-tts-disc-picker-title" }, title),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: closeVoiceDirPicker,
                }, t("dir.picker.close")),
              ),
              (p.crumbs || []).length
                ? react.createElement("div", { className: "dsh-tts-disc-picker-crumbs" }, (() => {
                    const nodes = [];
                    (p.crumbs || []).forEach((c, i) => {
                      if (i) {
                        nodes.push(react.createElement(
                          "span",
                          { key: "sep" + i, className: "dsh-tts-crumb-sep", "aria-hidden": "true" },
                          "›",
                        ));
                      }
                      nodes.push(react.createElement("button", {
                        key: "crumb" + i + ":" + c.path,
                        type: "button",
                        className: "dsh-tts-crumb-btn" + (i === p.crumbs.length - 1 ? " dsh-tts-crumb-current" : ""),
                        title: c.path,
                        onClick: () => listVoiceDir(c.path),
                      }, c.name));
                    });
                    return nodes;
                  })())
                : null,
              (() => {
                const recent = p.kind === "index"
                  ? (shared.index.recentVoiceDirs || [])
                  : p.kind === "cosy"
                    ? (shared.cosy.recentVoiceDirs || [])
                    : p.kind === "gsv"
                      ? (shared.gsv.recentDirs || [])
                      : [];
                if (!recent.length) return null;
                return react.createElement(
                  "div",
                  { className: "dsh-tts-disc-recent" },
                  react.createElement("span", { className: "dsh-tts-disc-recent-label" }, t("dir.recent")),
                  recent.slice(0, 5).map(d => react.createElement("button", {
                    key: "recent:" + d,
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    title: d,
                    onClick: () => listVoiceDir(d),
                  }, d.split(/[\\/]/).filter(Boolean).slice(-1)[0] || d)),
                );
              })(),
              (p.drives || []).length
                ? react.createElement("div", { className: "dsh-tts-disc-picker-drives" },
                    p.drives.map(drive => react.createElement("button", {
                      key: drive,
                      type: "button",
                      className: "dsh-tts-btn dsh-tts-btn-secondary",
                      onClick: () => listVoiceDir(drive),
                    }, String(drive).replace(/[\\/]+$/, ""))))
                : null,
              react.createElement(
                "div",
                { className: "dsh-tts-disc-actions" },
                p.parent
                  ? react.createElement("button", {
                      type: "button",
                      className: "dsh-tts-btn dsh-tts-btn-secondary",
                      onClick: () => listVoiceDir(p.parent),
                    }, "↑ " + t("dir.picker.up"))
                  : null,
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-primary",
                  onClick: applyVoiceDir,
                  disabled: p.exists === false || undefined,
                }, t("dir.picker.use")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: resetVoiceDir,
                }, p.kind === "gsv" ? t("dir.picker.default") : p.kind === "gsvModel" ? t("dir.picker.clearDir") : t("dir.picker.clear")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: revealVoiceDir,
                  disabled: !p.dir || p.exists === false || undefined,
                }, t("dir.picker.reveal")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: copyVoiceDir,
                  disabled: !p.dir || undefined,
                }, t("dir.picker.copy")),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-disc-picker-pathrow" },
                react.createElement("input", {
                  className: "dsh-tts-disc-picker-input",
                  value: p.dirInput || "",
                  spellCheck: false,
                  placeholder: t("dir.picker.pathPh"),
                  onChange: e => {
                    const v = e.target.value;
                    setVoiceDirPicker(prev => prev ? Object.assign({}, prev, { dirInput: v }) : prev);
                  },
                  onKeyDown: e => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    const next = String(p.dirInput || "").trim();
                    if (next) listVoiceDir(next);
                  },
                }),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => {
                    const next = String(p.dirInput || "").trim();
                    if (next) listVoiceDir(next);
                  },
                }, t("dir.picker.go")),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-disc-picker-pathrow" },
                react.createElement("input", {
                  className: "dsh-tts-disc-picker-input",
                  value: p.newName,
                  spellCheck: false,
                  placeholder: t("dir.picker.newPh"),
                  onChange: e => {
                    const v = e.target.value;
                    setVoiceDirPicker(prev => prev ? Object.assign({}, prev, { newName: v }) : prev);
                  },
                  onKeyDown: e => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    createVoiceDir();
                  },
                }),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: createVoiceDir,
                  disabled: !!p.creating || !String(p.newName || "").trim() || undefined,
                }, p.creating ? "…" : t("dir.picker.create")),
              ),
              p.exists === false
                ? react.createElement("div", { className: "dsh-tts-note" }, t("dir.picker.missing", { dir: p.dir }))
                : null,
              p.relocateId
                ? react.createElement(
                    "div",
                    { className: "dsh-tts-note" },
                    t("gsv.voice.relocateHint", { name: (gsvVoiceById(p.relocateId) || {}).name || "" }),
                  )
                : null,
              p.error
                ? errorBox(p.error, { id: "dir-picker", diagnose: false, onRetry: () => listVoiceDir(p.dir) })
                : null,
              react.createElement("div", { className: "dsh-tts-disc-picker-list" },
                p.loading
                  ? react.createElement("div", { className: "dsh-tts-disc-note" }, "…")
                  : ((p.dirs || []).length
                      ? p.dirs.map(name => {
                          const full = joinVoiceDirPath(p.dir, name);
                          const n = p.dirAudio ? p.dirAudio[name] : null;
                          const count = typeof n === "number" && n >= 0
                            ? " · " + t("dir.picker.audioCount", { n })
                            : "";
                          return react.createElement("button", {
                            key: name,
                            type: "button",
                            className: "dsh-tts-disc-picker-item",
                            title: full,
                            onClick: () => navVoiceFolder(full),
                            onDoubleClick: () => navVoiceFolder(full),
                          }, "📁 " + name + count);
                        })
                      : react.createElement("div", { className: "dsh-tts-disc-note" }, t("dir.picker.empty")))),
          );
          if (reactDom && typeof reactDom.createPortal === "function" && typeof document !== "undefined") {
            return reactDom.createPortal(layer, document.body);
          }
          return layer;
        };
        // entering the CosyVoice provider auto-loads the voice list once
        react.useEffect(() => {
          if (provider === "cosyvoice" && !cosyVoices.loading && !cosyVoices.list.length && !cosyVoices.error) {
            refreshCosyVoices();
          }
        }, [provider]);
        // ---- 本地 GPT-SoVITS（api_v2.py /tts 原生接口）----
        const [, setGsvTick] = react.useState(0);
        const setGsv = (key, value) => {
          shared.gsv[key] = value;
          saveSettings("gsv");
          if (HOST_GSV_KEYS.indexOf(key) >= 0) {
            const patch = {};
            patch[key] = value;
            pushHostGsv(patch);
          }
          setGsvTick(n => n + 1);
        };
        // ---- GPT-SoVITS 音色库（单机：Host 读目录 + 落盘）----
        // 一个音色 = 一个 wav + 这段 wav 的逐字稿。浏览器 <input type=file>
        // 拿不到绝对路径，api_v2.py 又必须自己打开它，所以列目录与落盘都在
        // Host 侧完成，UI 只负责显示与选择。
        const gsvVoices = () => (Array.isArray(shared.gsv.voices) ? shared.gsv.voices : []);
        // The reference dropdown lists the audio files of the selected folder —
        // same model as Index-TTS2 / CosyVoice. The stored library only holds
        // each file's transcript (keyed by absolute path), so switching folders
        // never loses text you already typed.
        const gsvDirVoices = () => {
          const dir = String(shared.gsv.refsDir || shared.gsv.defaultDir || "").trim();
          const list = (gsvDirList && gsvDirList.dir === dir) ? (gsvDirList.files || []) : [];
          const byPath = new Map(gsvVoices().map(v => [v && v.path, v]));
          const out = list.map(f => {
            const full = joinVoiceDirPath(dir, f.name);
            const rec = byPath.get(full) || null;
            return {
              id: (rec && rec.id) || gsvVoiceId(full),
              name: (rec && rec.name) || f.name,
              path: full,
              promptText: (rec && rec.promptText) || "",
              promptLang: (rec && rec.promptLang) || "zh",
              lastUsedAt: (rec && rec.lastUsedAt) || 0,
              mtime: (f && f.mtime) || 0,
              exists: true,
            };
          });
          return out.sort((a, b) =>
            (b.lastUsedAt || 0) - (a.lastUsedAt || 0) ||
            (b.mtime || 0) - (a.mtime || 0) ||
            String(a.name).localeCompare(String(b.name)));
        };
        const gsvVoiceById = id =>
          gsvVoices().find(v => v && v.id === id) ||
          gsvDirVoices().find(v => v && v.id === id) ||
          null;
        const gsvVoiceHealth = v => ({
          missingText: !String((v && v.promptText) || "").trim(),
          missingFile: !!(v && v.exists === false),
          lang: String((v && v.promptLang) || "zh"),
        });
        const gsvVoiceHint = v => {
          const h = gsvVoiceHealth(v);
          const out = [];
          if (h.missingFile) out.push(t("gsv.voice.health.missingFile"));
          if (h.missingText) out.push(t("gsv.voice.health.missingText"));
          out.push(h.lang);
          return out.join(" · ");
        };
        const [gsvVoiceQuery, setGsvVoiceQuery] = react.useState("");
        const gsvVoiceOptions = () => {
          const q = gsvVoiceQuery.trim().toLowerCase();
          const all = gsvDirVoices();
          const shown = q
            ? all.filter(v => (v.name + " " + v.path).toLowerCase().indexOf(q) >= 0)
            : all;
          const rows = [["", "—"]];
          for (const v of shown) rows.push([v.id, v.name, gsvVoiceHint(v)]);
          const activeId = String(shared.gsv.activeVoiceId || "");
          if (activeId && !shown.some(v => v.id === activeId)) {
            const act = gsvVoiceById(activeId);
            if (act) {
              rows.push(["__sep", t("gsv.voice.currentGroup")]);
              rows.push([act.id, act.name, gsvVoiceHint(act)]);
            }
          }
          return rows;
        };
        const updateGsvVoiceById = (id, patch) => {
          const voices = gsvVoices().map(v => v && v.id === id ? Object.assign({}, v, patch, { lastUsedAt: Date.now() }) : v);
          const active = shared.gsv.activeVoiceId === id;
          if (active) {
            if (patch.promptText !== undefined) shared.gsv.promptText = patch.promptText;
            if (patch.promptLang !== undefined) shared.gsv.promptLang = patch.promptLang;
            if (patch.path !== undefined) shared.gsv.refAudio = patch.path;
          }
          saveGsvLibrary({ voices });
          if (active && patch.path !== undefined) checkGsvVoiceFile(patch.path);
        };
        const deleteGsvVoiceById = id => {
          const v = gsvVoiceById(id);
          if (!v) return;
          const voices = gsvVoices().filter(x => !(x && x.id === id));
          const active = shared.gsv.activeVoiceId === id;
          saveGsvLibrary(active ? { voices, activeVoiceId: "" } : { voices });
          if (active) {
            shared.gsv.refAudio = "";
            shared.gsv.promptText = "";
            saveSettings("gsv");
          }
        };
        const [gsvLibOpen, setGsvLibOpen] = react.useState(false);
        const [gsvLibFilter, setGsvLibFilter] = react.useState("all");
        const [gsvRenameId, setGsvRenameId] = react.useState("");
        const [gsvRenameValue, setGsvRenameValue] = react.useState("");
        const [gsvDeleteId, setGsvDeleteId] = react.useState("");
        const openGsvRelocate = v => {
          if (!v) return;
          const dir = String(v.path || "").replace(/[\\/][^\\/]+$/, "");
          setGsvLibOpen(false);
          openVoiceDirPicker("gsv", { dir, relocateId: v.id });
        };
        const gsvLibLayer = () => {
          if (!gsvLibOpen) return null;
          const all = gsvVoices();
          const match = v => {
            if (gsvLibFilter === "missingText") return !String(v.promptText || "").trim();
            if (gsvLibFilter === "missingFile") return v.exists === false;
            return true;
          };
          const rows = all.filter(match);
          const badge = (text, tone) =>
            react.createElement("span", { className: "dsh-tts-voice-badge" + (tone ? " dsh-tts-voice-badge-" + tone : "") }, text);
          const layer = react.createElement(
            TtsDialog,
            { onClose: () => setGsvLibOpen(false), label: t("gsv.voice.libTitle"), style: { width: "min(680px, 100%)" } },
              react.createElement(
                "div",
                { className: "dsh-tts-disc-picker-head" },
                react.createElement("div", { className: "dsh-tts-disc-picker-title" }, t("gsv.voice.libTitle")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => { refreshGsvConfig(); },
                }, t("gsv.voice.refreshStatus")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => setGsvLibOpen(false),
                }, t("gsv.voice.close")),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-disc-actions" },
                [
                  ["all", t("gsv.voice.filter.all"), all.length],
                  ["missingText", t("gsv.voice.filter.missingText"), all.filter(v => !String(v.promptText || "").trim()).length],
                  ["missingFile", t("gsv.voice.filter.missingFile"), all.filter(v => v.exists === false).length],
                ].map(([id, label, n]) =>
                  react.createElement("button", {
                    key: id,
                    type: "button",
                    className: "dsh-tts-btn " + (gsvLibFilter === id ? "dsh-tts-btn-primary" : "dsh-tts-btn-secondary"),
                    onClick: () => setGsvLibFilter(id),
                  }, label + " (" + n + ")"),
                ),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-disc-picker-list" },
                rows.length
                  ? rows.map(v => {
                      const h = gsvVoiceHealth(v);
                      const active = shared.gsv.activeVoiceId === v.id;
                      const renaming = gsvRenameId === v.id;
                      return react.createElement(
                        "div",
                        { key: v.id, className: "dsh-tts-voice-row" + (active ? " dsh-tts-voice-row-active" : "") },
                        react.createElement(
                          "div",
                          { className: "dsh-tts-voice-head" },
                          renaming
                            ? react.createElement(TextInput, {
                                value: gsvRenameValue,
                                placeholder: t("gsv.voice.renamePh"),
                                autoFocus: true,
                                onChange: setGsvRenameValue,
                                onKeyDown: e => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    updateGsvVoiceById(v.id, { name: gsvRenameValue });
                                    setGsvRenameId("");
                                  } else if (e.key === "Escape") {
                                    setGsvRenameId("");
                                  }
                                },
                                onBlur: () => {
                                  if (String(gsvRenameValue || "").trim()) updateGsvVoiceById(v.id, { name: gsvRenameValue });
                                  setGsvRenameId("");
                                },
                              })
                            : react.createElement("span", { className: "dsh-tts-voice-name", title: v.path }, v.name),
                          react.createElement(
                            "div",
                            { className: "dsh-tts-voice-badges" },
                            h.missingFile ? badge(t("gsv.voice.health.missingFile"), "error") : null,
                            h.missingText ? badge(t("gsv.voice.health.missingText"), "warn") : null,
                            badge(h.lang, ""),
                          ),
                        ),
                        react.createElement(
                          "div",
                          { className: "dsh-tts-voice-actions" },
                          react.createElement("button", {
                            type: "button",
                            className: "dsh-tts-btn dsh-tts-btn-secondary",
                            onClick: () => { selectGsvVoice(v.id); setGsvLibOpen(false); },
                          }, t("gsv.voice.use")),
                          react.createElement("button", {
                            type: "button",
                            className: "dsh-tts-btn dsh-tts-btn-secondary",
                            onClick: () => {
                              setGsvRenameId(v.id);
                              setGsvRenameValue(v.name);
                            },
                          }, t("gsv.voice.rename")),
                          react.createElement("button", {
                            type: "button",
                            className: "dsh-tts-btn dsh-tts-btn-secondary",
                            onClick: () => openGsvRelocate(v),
                          }, t("gsv.voice.relocate")),
                          react.createElement("button", {
                            type: "button",
                            className: "dsh-tts-btn " + (gsvDeleteId === v.id ? "dsh-tts-btn-danger" : "dsh-tts-btn-secondary"),
                            onClick: () => {
                              if (gsvDeleteId === v.id) {
                                deleteGsvVoiceById(v.id);
                                setGsvDeleteId("");
                              } else {
                                setGsvDeleteId(v.id);
                              }
                            },
                          }, gsvDeleteId === v.id ? t("gsv.voice.deleteConfirm") : t("gsv.voice.delete")),
                        ),
                      );
                    })
                  : react.createElement("div", { className: "dsh-tts-disc-note" }, t("gsv.voice.empty")),
              ),
          );
          if (reactDom && typeof reactDom.createPortal === "function" && typeof document !== "undefined") {
            return reactDom.createPortal(layer, document.body);
          }
          return layer;
        };
        const [gsvDirList, setGsvDirList] = react.useState({ loading: false, error: null, dir: "", files: [] });
        const [gsvUpload, setGsvUpload] = react.useState(null); // { busy, error, ok }
        const [gsvProbeState, setGsvProbeState] = react.useState(null); // { busy, tone, message }
        const [gsvMissing, setGsvMissing] = react.useState(false);
        const gsvJoin = (dir, name) => {
          const d = String(dir || "");
          const sep = d.indexOf("\\") >= 0 ? "\\" : "/";
          return d.replace(/[\\/]+$/, "") + sep + name;
        };
        const gsvVoiceId = p => {
          const s = String(p || "");
          let h = 0;
          for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
          return "v" + Math.abs(h).toString(36) + s.length.toString(36);
        };
        const saveGsvLibrary = patch => {
          if (Array.isArray(patch.voices)) shared.gsv.voices = patch.voices;
          if (patch.refsDir !== undefined) shared.gsv.refsDir = patch.refsDir;
          if (patch.modelDir !== undefined) shared.gsv.modelDir = patch.modelDir;
          if (patch.gptWeights !== undefined) shared.gsv.gptWeights = patch.gptWeights;
          if (patch.sovitsWeights !== undefined) shared.gsv.sovitsWeights = patch.sovitsWeights;
          if (patch.activeVoiceId !== undefined) shared.gsv.activeVoiceId = patch.activeVoiceId;
          if (Array.isArray(patch.recentDirs)) shared.gsv.recentDirs = patch.recentDirs;
          saveSettings("gsv");
          pushHostGsv(patch);
          setGsvTick(n => n + 1);
        };
        const rememberGsvDir = dir => {
          const d = String(dir || "").trim();
          if (!d) return shared.gsv.recentDirs || [];
          return [d].concat((shared.gsv.recentDirs || []).filter(x => x !== d)).slice(0, 5);
        };
        const checkGsvVoiceFile = p => {
          const path = String(p || "").trim();
          if (!path) { setGsvMissing(false); return; }
          fetch("/dsh-tts-api/gsv-fs-stat?path=" + encodeURIComponent(path))
            .then(r => r.json().catch(() => null))
            .then(d => setGsvMissing(!!(d && d.ok && d.exists === false)))
            .catch(() => setGsvMissing(false));
        };
        const refreshGsvDir = dir => {
          const target = String(dir !== undefined ? dir : (shared.gsv.refsDir || shared.gsv.defaultDir || "")).trim();
          if (!target) {
            setGsvDirList({ loading: false, error: null, dir: "", files: [] });
            return;
          }
          setGsvDirList(prev => ({ loading: true, error: null, dir: target, files: (prev && prev.files) || [] }));
          fetch("/dsh-tts-api/gsv-fs-list?dir=" + encodeURIComponent(target))
            .then(async r => {
              const d = await r.json().catch(() => null);
              if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
              if (!d.exists) throw new Error(t("gsv.dir.missing"));
              setGsvDirList({ loading: false, error: null, dir: d.dir, files: d.files || [] });
            })
            .catch(e => setGsvDirList({ loading: false, error: String((e && e.message) || e), dir: target, files: [] }));
        };
        // ---- switchable GPT / SoVITS weights (api_v2 /set_*_weights) ----
        const [gsvModels, setGsvModels] = react.useState({ loading: false, error: null, dir: "", gpt: [], sovits: [], current: null });
        const [gsvWeights, setGsvWeights] = react.useState(null); // { busy, error, ok, applied }
        const [gsvApplySec, setGsvApplySec] = react.useState(0);
        react.useEffect(() => {
          if (!(gsvWeights && gsvWeights.busy)) {
            setGsvApplySec(0);
            return undefined;
          }
          const started = Date.now();
          const id = setInterval(() => {
            setGsvApplySec(Math.floor((Date.now() - started) / 1000));
          }, 500);
          return () => clearInterval(id);
        }, [gsvWeights && gsvWeights.busy]);
        // Long fine-tune folders (dozens of epochs per speaker) are folded to
        // the newest three; the key is field + derived speaker, so nothing here
        // depends on a specific speaker or model name.
        const WEIGHT_PREVIEW = 3;
        const [gsvWeightMore, setGsvWeightMore] = react.useState({});
        const [gsvWeightQuery, setGsvWeightQuery] = react.useState("");
        const gsvWeightDate = ms => {
          const n = Number(ms) || 0;
          if (!n) return "";
          const d = new Date(n);
          const pad = v => String(v).padStart(2, "0");
          return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
        };
        const gsvWeightHint = x =>
          [gsvWeightDate(x && x.mtime), (x && x.group) || ""].filter(Boolean).join(" · ");
        const gsvWeightOptions = (list, current, fieldKey) => {
          const rows = [["", "—"]];
          const all = Array.isArray(list) ? list : [];
          const q = gsvWeightQuery.trim().toLowerCase();
          const items = q
            ? all.filter(x => [x.name, x.speaker, x.group].filter(Boolean).join(" ").toLowerCase().indexOf(q) >= 0)
            : all;
          const base = items.filter(x => x.base);
          if (base.length) {
            rows.push(["__sep", t("gsv.models.baseTag")]);
            for (const x of base) rows.push([x.path, x.name, gsvWeightHint(x)]);
          }
          const groups = new Map();
          for (const x of items.filter(x => !x.base)) {
            const key = String(x.speaker || x.group || "");
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(x);
          }
          for (const [speaker, arr] of groups) {
            const sorted = arr.slice().sort((a, b) =>
              (Number(b.mtime) || 0) - (Number(a.mtime) || 0) || String(a.name).localeCompare(String(b.name)));
            const key = fieldKey + "|" + speaker;
            const expanded = !!gsvWeightMore[key];
            const fold = !q && sorted.length > WEIGHT_PREVIEW;
            let visible = fold && !expanded ? sorted.slice(0, WEIGHT_PREVIEW) : sorted;
            // A folded group must still surface its selected entry, otherwise
            // the trigger label goes blank for a selection outside the newest 3.
            const curPath = String(current || "");
            if (fold && !expanded && curPath && !visible.some(x => x.path === curPath)) {
              const keep = sorted.filter(x => x.path === curPath);
              if (keep.length) visible = visible.concat(keep);
            }
            rows.push(["__sep", speaker || t("gsv.models.otherGroup")]);
            for (const x of visible) rows.push([x.path, x.name, gsvWeightHint(x)]);
            if (fold) {
              rows.push(expanded
                ? ["__act", t("gsv.models.showLess"), "", key]
                : ["__act", t("gsv.models.showAll", { n: sorted.length - WEIGHT_PREVIEW, total: sorted.length }), "", key]);
            }
          }
          const cur = String(current || "");
          if (cur && !all.some(x => x.path === cur)) {
            rows.push(["__sep", t("gsv.models.currentGroup")]);
            rows.push([cur, cur.split(/[\\/]/).pop(), t("gsv.models.outside")]);
          }
          return rows;
        };
        const toggleGsvWeightFold = key =>
          setGsvWeightMore(prev => Object.assign({}, prev, { [key]: !prev[key] }));
        const normSpeaker = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
        const refreshGsvModels = async dir => {
          const target = String(dir !== undefined ? dir : (shared.gsv.modelDir || "")).trim();
          if (!target) {
            setGsvModels({ loading: false, error: null, dir: "", gpt: [], sovits: [], current: null });
            return;
          }
          setGsvModels(prev => ({ loading: true, error: null, dir: target, gpt: prev.gpt || [], sovits: prev.sovits || [], current: prev.current || null }));
          try {
            const r = await fetch("/dsh-tts-api/gsv-models?dir=" + encodeURIComponent(target));
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
            setGsvModels({ loading: false, error: null, dir: d.dir || target, gpt: d.gpt || [], sovits: d.sovits || [], current: d.current || null });
          } catch (e) {
            setGsvModels({ loading: false, error: String((e && e.message) || e), dir: target, gpt: [], sovits: [], current: null });
          }
        };
        const applyGsvWeights = async (gpt, sovits) => {
          setGsvWeights({ busy: true, error: null, ok: null });
          try {
            const r = await fetch("/dsh-tts-api/gsv-set-weights", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ baseUrl: shared.gsv.baseUrl, gpt: gpt || "", sovits: sovits || "" }),
            });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
            saveGsvLibrary({ gptWeights: gpt || shared.gsv.gptWeights, sovitsWeights: sovits || shared.gsv.sovitsWeights });
            const sec = ((Number(d.ms) || 0) / 1000).toFixed(1);
            const okText = t("gsv.models.ok", { sec });
            setGsvWeights({
              busy: false,
              error: null,
              ok: okText,
              applied: {
                gpt: d.gpt || gpt || shared.gsv.gptWeights,
                sovits: d.sovits || sovits || shared.gsv.sovitsWeights,
              },
            });
            showToast(okText, "ok");
          } catch (e) {
            setGsvWeights({ busy: false, error: t("gsv.models.fail") + String((e && e.message) || e), ok: null, applied: null });
          }
        };
        const useBaseGsvWeights = () => {
          const baseGpt = (gsvModels.gpt || []).find(x => x.base);
          const baseSovits = (gsvModels.sovits || []).find(x => x.base);
          if (!baseGpt || !baseSovits) return;
          setGsv("gptWeights", baseGpt.path);
          setGsv("sovitsWeights", baseSovits.path);
          applyGsvWeights(baseGpt.path, baseSovits.path);
        };
        const fileToBase64 = async file => {
          const buf = await file.arrayBuffer();
          const bytes = new Uint8Array(buf);
          let binary = "";
          const CHUNK = 32768;
          for (let i = 0; i < bytes.length; i += CHUNK) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
          }
          return btoa(binary);
        };
        const upsertGsvVoice = (p, name, extra) => {
          const path = String(p || "").trim();
          if (!path) return null;
          const voices = gsvVoices().slice();
          const idx = voices.findIndex(v => v && v.path === path);
          const prev = idx >= 0 ? voices[idx] : null;
          const entry = {
            id: (prev && prev.id) || gsvVoiceId(path),
            name: String((prev && prev.name) || name || path.split(/[\\/]/).pop() || "voice").slice(0, 120),
            path,
            promptText: String((extra && extra.promptText !== undefined ? extra.promptText : (prev && prev.promptText)) || ""),
            promptLang: String((extra && extra.promptLang) || (prev && prev.promptLang) || "zh"),
            lastUsedAt: Date.now(),
            exists: true,
          };
          if (idx >= 0) voices[idx] = entry;
          else voices.unshift(entry);
          shared.gsv.refAudio = entry.path;
          shared.gsv.promptText = entry.promptText;
          shared.gsv.promptLang = entry.promptLang;
          saveGsvLibrary({ voices, activeVoiceId: entry.id });
          checkGsvVoiceFile(entry.path);
          return entry;
        };
        const selectGsvVoice = id => {
          const v = gsvVoiceById(id);
          if (!v) return;
          const voices = gsvVoices().slice();
          const idx = voices.findIndex(x => x && (x.id === id || x.path === v.path));
          const entry = {
            id: (idx >= 0 && voices[idx].id) || v.id,
            name: v.name,
            path: v.path,
            promptText: v.promptText || "",
            promptLang: v.promptLang || "zh",
            lastUsedAt: Date.now(),
            exists: true,
          };
          if (idx >= 0) voices[idx] = Object.assign({}, voices[idx], entry);
          else voices.unshift(entry);
          shared.gsv.refAudio = v.path;
          shared.gsv.promptText = v.promptText || "";
          shared.gsv.promptLang = v.promptLang || "zh";
          saveGsvLibrary({ voices, activeVoiceId: entry.id });
          checkGsvVoiceFile(v.path);
        };
        const editGsvVoice = patch => {
          const id = shared.gsv.activeVoiceId;
          if (!id) return;
          const voices = gsvVoices().map(v => (v && v.id === id) ? Object.assign({}, v, patch, { lastUsedAt: Date.now() }) : v);
          if (patch.promptText !== undefined) shared.gsv.promptText = patch.promptText;
          if (patch.promptLang !== undefined) shared.gsv.promptLang = patch.promptLang;
          saveGsvLibrary({ voices });
        };
        const removeGsvVoice = () => {
          const id = shared.gsv.activeVoiceId;
          if (!id) return;
          const voices = gsvVoices().filter(v => !(v && v.id === id));
          saveGsvLibrary({ voices, activeVoiceId: "" });
        };
        const uploadGsvRef = async file => {
          if (!file) return;
          setGsvUpload({ busy: true, error: null, ok: null });
          try {
            const b64 = await fileToBase64(file);
            const r = await fetch("/dsh-tts-api/gsv-refs-upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ filename: file.name, audioBase64: b64 }),
            });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
            const entry = upsertGsvVoice(d.path, d.name || file.name);
            setGsvUpload({ busy: false, error: null, ok: t("gsv.upload.ok") + ((entry && entry.name) || d.name || "") });
            // The managed refs dir is authoritative once we have stored a file.
            const refsParent = String(d.path || "").replace(/[\\/][^\\/]+$/, "");
            if (refsParent && refsParent !== shared.gsv.refsDir) {
              saveGsvLibrary({ refsDir: refsParent, recentDirs: rememberGsvDir(refsParent) });
            }
            refreshGsvDir();
          } catch (e) {
            setGsvUpload({ busy: false, error: t("gsv.upload.fail") + String((e && e.message) || e), ok: null });
          }
        };
        const probeGsvService = async () => {
          setGsvProbeState({ busy: true, tone: "", message: "" });
          try {
            const r = await fetch("/dsh-tts-api/gsv-probe?baseUrl=" + encodeURIComponent(shared.gsv.baseUrl || ""));
            const d = await r.json().catch(() => null);
            if (!r.ok || !d) throw new Error("HTTP " + r.status);
            if (d.api) {
              if (d.api !== shared.gsv.baseUrl) setGsv("baseUrl", d.api);
              markProviderStatus("gsv", "ok");
              setGsvProbeState({ busy: false, tone: "ok", message: t("gsv.probe.found.api") + d.api });
            } else if (d.webui) {
              markProviderStatus("gsv", "warn");
              setGsvProbeState({ busy: false, tone: "warn", message: t("gsv.probe.found.webui") + d.webui + t("gsv.probe.found.webui.tail") });
            } else {
              markProviderStatus("gsv", "fail");
              setGsvProbeState({ busy: false, tone: "warn", message: t("gsv.probe.none") });
            }
          } catch (e) {
            markProviderStatus("gsv", "fail");
            setGsvProbeState({ busy: false, tone: "warn", message: t("gsv.probe.fail") + String((e && e.message) || e) });
          }
        };
        // 进入面板即按目录列出可选音色，并核验当前音色的 wav 还在不在。
        react.useEffect(() => {
          if (provider !== "gpt-sovits") return;
          refreshGsvDir();
          if (shared.gsv.modelDir) refreshGsvModels();
          checkGsvVoiceFile(shared.gsv.refAudio);
        }, [provider]);
        react.useEffect(() => {
          if (provider !== "gpt-sovits") return;
          const id = shared.gsv.activeVoiceId;
          if (!id) return;
          if (shared.gsv.refAudio && shared.gsv.promptText !== undefined) return;
          const v = gsvVoiceById(id);
          if (v) selectGsvVoice(id);
        }, [provider, shared.gsv.voices]);

        // ---- Google Cloud TTS（付费在线音色）----
        const [, setCloudTick] = react.useState(0);
        const setCloud = (key, value) => {
          shared.cloud[key] = value;
          saveSettings("cloud");
          setCloudTick(n => n + 1);
        };
        // Key input is write-only local state (never saved, never from Host).
        const [cloudKey, setCloudKey] = react.useState("");
        const [cloudProject, setCloudProject] = react.useState(null); // null = not loaded yet
        const [cloudSave, setCloudSave] = react.useState(null); // { busy, ok, error }
        const [cloudTest, setCloudTest] = react.useState(null); // { busy, ok, error }
        const [cloudUsage, setCloudUsage] = react.useState(null); // { loading, error, month, tiers } | null
        // entering the Cloud provider pulls key-status + usage once
        react.useEffect(() => {
          if (provider === "google-cloud-tts") {
            refreshCloudConfig();
            refreshCloudUsage();
          }
        }, [provider]);
        // keep the Project ID input in sync with the Host value once loaded
        react.useEffect(() => {
          if (cloudProject === null && shared.cloudHost && typeof shared.cloudHost.projectId === "string") {
            setCloudProject(shared.cloudHost.projectId);
          }
        });
        const refreshCloudUsage = async () => {
          setCloudUsage({ loading: true, error: null, month: "", tiers: null });
          try {
            const r = await fetch("/dsh-tts-api/cloud-usage");
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            setCloudUsage({ loading: false, error: null, month: data.month || "", tiers: data.tiers || null });
          } catch (e) {
            setCloudUsage({ loading: false, error: String((e && e.message) || e), month: "", tiers: null });
          }
        };
        const saveCloudConfig = async () => {
          const patch = {};
          if (cloudKey.trim() !== "") patch.apiKey = cloudKey.trim();
          if (cloudProject !== null) patch.projectId = cloudProject.trim();
          if (!patch.apiKey && cloudProject === null) return;
          setCloudSave({ busy: true, ok: null, error: null });
          try {
            const r = await fetch("/dsh-tts-api/cloud-config-save", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ cloud: patch }),
            });
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            setCloudKey("");
            refreshCloudConfig();
            refreshCloudUsage();
            setCloudSave({ busy: false, ok: t("cloud.saved"), error: null });
          } catch (e) {
            setCloudSave({ busy: false, ok: null, error: String((e && e.message) || e) });
          }
        };
        const clearCloudKey = async () => {
          if (!window.confirm(t("cloud.confirmClear.lead") + t("cloud.confirmClear.tail"))) return;
          setCloudSave({ busy: true, ok: null, error: null });
          try {
            const r = await fetch("/dsh-tts-api/cloud-config-save", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ cloud: { apiKey: "" } }),
            });
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            setCloudKey("");
            refreshCloudConfig();
            setCloudSave({ busy: false, ok: t("cloud.cleared"), error: null });
          } catch (e) {
            setCloudSave({ busy: false, ok: null, error: String((e && e.message) || e) });
          }
        };
        const testCloudKey = async () => {
          setCloudTest({ busy: true, ok: null, error: null });
          try {
            const r = await fetch("/dsh-tts-api/cloud-test", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ voice: shared.cloud.voice || "cmn-CN-Wavenet-A" }),
            });
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            refreshCloudUsage();
            setCloudTest({ busy: false, ok: t("cloud.test.ok"), error: null });
          } catch (e) {
            setCloudTest({ busy: false, ok: null, error: String((e && e.message) || e) });
          }
        };
        // ---- 文件选择器（RVC 服务文件发现）----
        const [picker, setPicker] = react.useState(null);
        // Esc closes the file picker; click on the transparent overlay also closes it
        react.useEffect(() => {
          const onKey = e => {
            if (e.key === "Escape") setPicker(null);
          };
          window.addEventListener("keydown", onKey);
          return () => window.removeEventListener("keydown", onKey);
        }, []);
        const openPicker = async kind => {
          setPicker({ kind, files: [], loading: true, error: null });
          try {
            const r = await fetch(
              "/dsh-tts-api/rvc-files?baseUrl=" +
                encodeURIComponent(shared.rvc.baseUrl) +
                "&kind=" +
                kind,
            );
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            setPicker({ kind, files: data.files || [], loading: false, error: null });
          } catch (e) {
            setPicker({
              kind,
              files: [],
              loading: false,
              error: t("fileListFail") + String((e && e.message) || e),
            });
          }
        };
        const pickFile = (kind, f) => {
          setRvc(kind === "pth" ? "model" : "index", f.path);
          setPicker(null);
        };
        // ---- 音色包（注册表 + 下载安装）----
        const PKG_SETTINGS_KEY = "dsh-tts-pack-settings"; // { registry, proxy }
        const PKG_ACTIVE_KEY = "dsh-tts-pack-active";      // { key, packId }
        const [registryUrl, setRegistryUrl] = react.useState("");
        const [packProxy, setPackProxy] = react.useState("");
        const [packs, setPacks] = react.useState(null); // { loading, error, list }
        const [installed, setInstalled] = react.useState({});
        const [installing, setInstalling] = react.useState(null);
        const [packNote, setPackNote] = react.useState(null);
        const [packIdx, setPackIdx] = react.useState({}); // packId -> selected index variant id
        const [installProg, setInstallProg] = react.useState(null); // { packId, pct, phase, speed }
        const [packsDir, setPacksDir] = react.useState(null);
        const savePackSettings = () => {
          try {
            localStorage.setItem(
              PKG_SETTINGS_KEY,
              JSON.stringify({ registry: registryUrl.trim(), proxy: packProxy.trim() }),
            );
          } catch (e) { /* non-fatal */ }
        };
        const refreshInstalled = async () => {
          try {
            const r = await fetch("/dsh-tts-api/rvc-packs-installed");
            const d = await r.json().catch(() => null);
            if (d && d.installed) setInstalled(d.installed);
            if (d && d.packsDir) setPacksDir(d.packsDir);
          } catch (e) { /* non-fatal */ }
        };
        // restore persisted settings + re-attach to an in-flight download
        react.useEffect(() => {
          refreshInstalled();
          try {
            const s = JSON.parse(localStorage.getItem(PKG_SETTINGS_KEY) || "null");
            if (s) {
              if (s.registry) setRegistryUrl(s.registry);
              if (s.proxy) setPackProxy(s.proxy);
            }
          } catch (e) { /* non-fatal */ }
          try {
            const a = JSON.parse(localStorage.getItem(PKG_ACTIVE_KEY) || "null");
            if (a && a.key && a.packId) restoreActiveInstall(a.key, a.packId);
            else localStorage.removeItem(PKG_ACTIVE_KEY);
          } catch (e) { /* non-fatal */ }
        }, []);
        // re-attach to a download started before the panel was closed
        const restoreActiveInstall = (key, packId) => {
          let waitingCount = 0;
          const poll = async () => {
            for (let i = 0; i < 120; i++) {
              await new Promise(res => setTimeout(res, 500));
              try {
                const pr = await fetch("/dsh-tts-api/rvc-pack-progress?key=" + encodeURIComponent(key));
                const d = await pr.json().catch(() => null);
                if (d && d.finished) {
                  setInstalling(null);
                  setInstallProg(null);
                  localStorage.removeItem(PKG_ACTIVE_KEY);
                  refreshInstalled();
                  return;
                }
                if (d && d.waiting !== true && d.total) {
                  waitingCount = 0;
                  setInstalling(packId);
                  setInstallProg({
                    packId,
                    pct: Math.min(100, Math.round((d.done / d.total) * 100)),
                    phase: (d.phaseKey && t("host.phase." + d.phaseKey) !== "host.phase." + d.phaseKey)
                      ? t("host.phase." + d.phaseKey)
                      : (d.phase === t("tab.index") ? t("tab.index") : t("tab.model")),
                    speed: d.speed || 0,
                  });
                  continue;
                }
                // no entry yet — either still preparing or already gone
                waitingCount++;
                if (waitingCount > 4) {
                  // give up: entry expired without a finish flag
                  localStorage.removeItem(PKG_ACTIVE_KEY);
                  setInstalling(null);
                  setInstallProg(null);
                  refreshInstalled();
                  return;
                }
                setInstalling(packId);
                setInstallProg({ packId, pct: 0, phase: t("busy.preparing"), speed: 0 });
              } catch (e) { /* transient */ }
            }
          };
          poll();
        };
        const fetchPacks = async () => {
          const reg = registryUrl.trim();
          if (!reg) {
            setPacks({ loading: false, error: t("packs.needUrl"), list: [] });
            return;
          }
          savePackSettings();
          setPacks({ loading: true, error: null, list: [] });
          try {
            const r = await fetch(
              "/dsh-tts-api/rvc-packs?registry=" +
                encodeURIComponent(reg) +
                (packProxy.trim() ? "&proxy=" + encodeURIComponent(packProxy.trim()) : ""),
            );
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) {
              throw new Error(hostErrText(d) || ("HTTP " + r.status));
            }
            setPacks({ loading: false, error: null, list: d.packs || [] });
            refreshInstalled(); // reconcile installed state (files may have been removed)
          } catch (e) {
            setPacks({
              loading: false,
              error: t("packs.listFail") + String((e && e.message) || e),
              list: [],
            });
          }
        };
        const installPack = async (pack, indexId) => {
          const progressKey = pack.id + "-" + Date.now();
          try {
            localStorage.setItem(PKG_ACTIVE_KEY, JSON.stringify({ key: progressKey, packId: pack.id }));
          } catch (e) { /* non-fatal */ }
          setInstalling(pack.id);
          setPackNote(null);
          setInstallProg({ packId: pack.id, pct: 0, phase: t("packs.waitingStart"), speed: 0 });
          const fmtSpeed = bps =>
            bps >= 1048576
              ? (bps / 1048576).toFixed(1) + " MB/s"
              : Math.round(bps / 1024) + " KB/s";
          let settled = false;
          const req = fetch("/dsh-tts-api/rvc-pack-install", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              registry: registryUrl.trim(),
              packId: pack.id,
              indexId: indexId || "",
              progressKey: progressKey,
              proxy: packProxy.trim(),
            }),
          })
            .then(r => r.json().catch(() => null))
            .catch(e => ({ error: String((e && e.message) || e) }));
          const poll = (async () => {
            const pollStart = Date.now();
            while (!settled) {
              await new Promise(res => setTimeout(res, 250));
              if (settled) break;
              if (Date.now() - pollStart > 720000) break; // safety cap (12 min)
              try {
                const pr = await fetch(
                  "/dsh-tts-api/rvc-pack-progress?key=" + encodeURIComponent(progressKey),
                );
                const d = await pr.json().catch(() => null);
                if (!d || d.waiting) {
                  // install not reporting yet (manifest fetch etc.) — keep polling
                  setInstallProg(p =>
                    p && p.packId === pack.id ? { ...p, pct: 0, phase: t("busy.preparing"), speed: 0 } : p,
                  );
                  continue;
                }
                const finished = !!d.finished;
                const pct = d.total
                  ? Math.min(100, Math.round((d.done / d.total) * 100))
                  : 0;
                setInstallProg({
                  packId: pack.id,
                  pct: finished ? 100 : pct,
                  phase: finished ? t("packs.done")
                    : (d.phaseKey && t("host.phase." + d.phaseKey) !== "host.phase." + d.phaseKey)
                      ? t("host.phase." + d.phaseKey)
                      : (d.phase === t("tab.index") ? t("tab.index") : t("tab.model")),
                  speed: d.speed || 0,
                });
              } catch (e) { /* transient poll error — keep trying */ }
            }
          })();
          const d = await req;
          settled = true;
          if (d && !d.error && d.ok !== false) {
            setRvc("model", d.modelPath);
            if (d.indexPath) setRvc("index", d.indexPath);
            if (pack.baseVoice) setRvc("baseVoice", pack.baseVoice);
            if (typeof pack.indexRate === "number") setRvc("indexRate", pack.indexRate);
            if (pack.f0Method) setRvc("f0Method", pack.f0Method);
            setPackNote({
              ok: true,
              text: t("packs.installedEnabled") + (d.name || pack.id) + "」" + (d.skipped ? t("packs.alreadyLatest") : ""),
            });
            refreshInstalled();
          } else {
            setPackNote({
              ok: false,
              text: t("packs.installFail") + hostErrText(d) || t("packs.unknownError"),
            });
          }
          setInstallProg(null);
          setInstalling(null);
          try {
            localStorage.removeItem(PKG_ACTIVE_KEY);
          } catch (e) { /* non-fatal */ }
        };
        const uninstallPack = async pack => {
          if (!window.confirm(t("packs.confirmUninstall.lead") + (pack.name || pack.id) + t("packs.confirmUninstall.tail"))) return;
          setPackNote(null);
          try {
            const r = await fetch("/dsh-tts-api/rvc-pack-uninstall", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ packId: pack.id }),
            });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
            // clear the rvc paths if they pointed into the removed pack dir
            const inst = installed[pack.id];
            if (inst) {
              if (shared.rvc.model && inst.modelPath && shared.rvc.model === inst.modelPath) setRvc("model", "");
              if (shared.rvc.index && inst.indexPath && shared.rvc.index === inst.indexPath) setRvc("index", "");
            }
            setPackNote({ ok: true, text: t("packs.uninstalled") + (pack.name || pack.id) + "」" });
            refreshInstalled();
          } catch (e) {
            setPackNote({ ok: false, text: t("packs.uninstallFail") + String((e && e.message) || e) });
          }
        };
        // ---- 一键诊断（Edge 合成 / RVC 服务 / Index-TTS2 服务）----
        const [diag, setDiag] = react.useState(null); // { running, checks, error, recent, worker, plugin, activeJobs }
        const [diagRetryId, setDiagRetryId] = react.useState("");
        const runDiagnose = async () => {
          // Keep the previous rows visible while re-running: a retry should not
          // blank the whole list (and the per-row spinner needs the row).
          setDiag(prev => ({
            running: true,
            checks: prev && prev.checks ? prev.checks : null,
            error: null,
            recent: prev && prev.recent ? prev.recent : [],
            worker: prev ? prev.worker : null,
            plugin: prev ? prev.plugin : null,
            activeJobs: prev && prev.activeJobs ? prev.activeJobs : [],
          }));
          try {
            const r = await fetch("/dsh-tts-api/diagnose", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                rvcBaseUrl: shared.rvc.baseUrl,
                indexBaseUrl: shared.index.baseUrl,
                indexVoicesDir: shared.index.voicesDir || "",
                cosyBaseUrl: shared.cosy.baseUrl,
                cosyVoicesDir: shared.cosy.voicesDir || "",
                cloudProbe: shared.provider === "google-cloud-tts" ? "1" : "",
                cloudVoice: shared.cloud.voice || "",
                // GPT-SoVITS: only probed when it is the active provider,
                // otherwise an unused default :9880 would sit red for
                // everyone using Edge / RVC (same rule as the Cloud check).
                gsvActive: shared.provider === "gpt-sovits" ? "1" : "",
                gsvBaseUrl: shared.gsv.baseUrl,
                gsvRefAudio: shared.gsv.refAudio,
                gsvPromptText: shared.gsv.promptText,
                gsvPromptLang: shared.gsv.promptLang,
                gsvTextLang: shared.gsv.textLang,
                gsvMediaType: shared.gsv.mediaType,
                gsvSpeed: shared.gsv.speed,
                gsvSplitMethod: shared.gsv.splitMethod,
                gsvExtraBody: shared.gsv.extraBody,
              }),
            });
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) {
              if (d && d.error) throw new Error(hostErrText(d));
              if (r.status === 405 || r.status === 404)
                throw new Error(t("diag.httpUnavailable") + r.status + t("diag.httpUnavailable.tail"));
              throw new Error(t("diag.httpFail") + r.status + t("diag.httpFail.tail"));
            }
            setDiag({ running: false, checks: d.checks || [], error: null, recent: d.recent || [], worker: d.worker || null, plugin: d.plugin || null, activeJobs: d.activeJobs || [] });
            applyStatusFromChecks(d.checks || []);
            return d;
          } catch (e) {
            setDiag({ running: false, checks: null, error: String((e && e.message) || e), recent: [], worker: null, plugin: null, activeJobs: [] });
            return null;
          }
        };
        // Per-row retry. The Host suite is a few seconds and its checks share
        // context (a server check feeds the model/voice checks), so "retry this
        // row" re-runs the suite and refreshes every row — the button spinner
        // stays on the row the user actually clicked.
        const retryDiagCheck = async id => {
          setDiagRetryId(id);
          try {
            await runDiagnose();
          } finally {
            setDiagRetryId("");
          }
        };
        // ---- 导出诊断日志（JSON 文件，AI/开发者可直接用）----
        // Client-side mirror of the Host classifyHostError (same kind codes,
        // same order — keep in sync). Codes only, no UI strings.
        const classifyDiagError = msg => {
          const s = String(msg || "");
          if (/1007|unsupported voice|voice\.removed/i.test(s)) return "voice";
          if (/403|401|Sec-MS-GEC/i.test(s)) return "auth";
          if (/abort-timeout|synthTimeout|timeout|超时/i.test(s)) return "timeout";
          if (/1006|websocket|closed early|closed code|reset|fetch failed|network|load failed|decode/i.test(s)) return "network";
          if (/chunk|prewarm|stall/i.test(s)) return "chunk";
          return "unknown";
        };
        // Build the export object (JSON-serializable, no message text, no keys).
        const buildDiagExport = payload => {
          const hostRecent = ((payload && payload.recent) || []).map(e => ({
            at: new Date(e.at).toISOString(),
            source: "host",
            kind: e.kind || classifyDiagError(e.error),
            provider: e.provider,
            voice: e.voice,
            textLen: e.textLen,
            stage: e.stage || "",
            ms: e.ms,
            // job-summary entries (stage "job") carry counts, not errors.
            total: e.total,
            served: e.served,
            skipped: e.skipped,
            error: e.error || "",
          }));
          const clientRecent = shared.diagLog.map(e => {
            if (e.kind === "speak") {
              return {
                at: new Date(e.at).toISOString(),
                source: "client",
                event: "speak",
                kind: e.ok ? "speak-ok" : classifyDiagError(e.error),
                provider: e.provider,
                voice: e.voice,
                textLen: Number(e.textLen),
                ms: e.ms,
                cached: !!e.cached,
                error: e.ok ? "" : (e.error || ""),
              };
            }
            return {
              at: new Date(e.at).toISOString(),
              source: "client",
              event: "toast",
              kind: e.kind || "toast",
              error: e.text || "",
            };
          });
          const byKind = {};
          const countKind = k => { if (k && k !== "info") byKind[k] = (byKind[k] || 0) + 1; };
          for (const e of hostRecent) countKind(e.kind || "unknown");
          for (const e of clientRecent) {
            if (e.event === "speak") { if (e.kind !== "speak-ok") countKind(e.kind); }
            else countKind(e.kind);
          }
          const speaks = clientRecent.filter(e => e.event === "speak");
          const speakAttempts = speaks.length;
          return {
            tool: "dsh-tts-diag",
            exportedAt: new Date().toISOString(),
            ua: (() => { try { return navigator.userAgent; } catch (e) { return ""; } })(),
            plugin: (payload && payload.plugin) || null,
            // Build tags pin down WHICH code produced the log: package
            // versions only move on releases, so two different builds are
            // otherwise indistinguishable (exactly what stalled the 1/3/2
            // swap triage — the failing runs predated the fix).
            clientBuild: CLIENT_BUILD,
            hostBuild: (payload && payload.hostBuild) || null,
            // True when the Host predates the extended diagnose response
            // (plugin updated but dsh web not restarted): checks are valid,
            // but worker/recent/plugin are missing — re-run after a restart.
            hostStale: !!(payload && payload.hostStale),
            worker: (payload && payload.worker) || null,
            settings: {
              provider: shared.provider,
              voice: shared.voice,
              prosody: { rate: shared.rvc.baseRate, pitch: shared.rvc.basePitch, volume: shared.rvc.baseVolume },
              rvcBaseUrl: shared.rvc.baseUrl,
              indexBaseUrl: shared.index.baseUrl,
              indexVoice: shared.index.voice || "",
              indexVoicesDir: shared.index.voicesDir || "",
              cosyBaseUrl: shared.cosy.baseUrl,
              cosyVoice: shared.cosy.voice || "",
              cosyVoicesDir: shared.cosy.voicesDir || "",
              cosyPromptLen: String(shared.cosy.promptText || "").length,
              cloudVoice: shared.cloud.voice || "",
              cloudApiKeySet: !!shared.cloudHost.apiKeySet,
            },
            playback: {
              speaking: !!shared.speaking,
              jobId: shared.currentJobId || null,
              chunkProgress: shared.chunkProgress,
              stalling: !!shared.stalling,
            },
            activeJobs: (payload && payload.activeJobs) || [],
            checks: ((payload && payload.checks) || []).map(c => ({
              id: c.id || "",
              name: c.name,
              ok: !!c.ok,
              cls: c.cls || "",
              detail: c.detail || "",
            })),
            summary: {
              hostErrors: hostRecent.length,
              clientEvents: clientRecent.length,
              speakAttempts,
              speakFails: speaks.filter(e => e.kind !== "speak-ok").length,
              cachedHits: speaks.filter(e => e.kind === "speak-ok" && e.cached).length,
              byKind,
            },
            hostRecent,
            clientRecent,
          };
        };
        const exportDiagLog = async () => {
          try {
            // Always a fresh run: reusing cached checks risks exporting a stale
            // state (e.g. plugin/worker null from before a dsh restart), which
            // is indistinguishable from a stale Host in the log.
            const payload = await runDiagnose();
            if (!payload || !payload.checks) throw new Error(t("diag.fail") + ((diag && diag.error) || "?"));
            payload.hostStale = !(payload.plugin && payload.worker);
            const text = JSON.stringify(buildDiagExport(payload), null, 2);
            const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "");
            const filename = "dsh-tts-diag-" + stamp + ".json";
            let done = false;
            try {
              // BOM first: without it, Windows Notepad opens the file as GBK
              // on Chinese systems and all CJK comes out mojibake (seen live).
              const blob = new Blob(["\uFEFF" + text], { type: "application/json;charset=utf-8" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = filename;
              document.body.appendChild(a);
              a.click();
              try { document.body.removeChild(a); } catch (e2) {}
              setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e3) {} }, 5000);
              done = true;
            } catch (e) { /* fall through to clipboard */ }
            if (!done) {
              await navigator.clipboard.writeText(text);
              done = true;
            }
            if (!done) throw new Error(t("diag.exportFail"));
            showToast(t("diag.exported"), "ok");
          } catch (e) {
            showToast(String((e && e.message) || e), "error");
          }
        };
        // ---- 一键复制诊断报告（纯文本，贴 issue 用）----
        // 与「导出诊断日志」(JSON，给 AI/开发者) 互补：这里是人读版，
        // 把版本号 + 逐项检查 + 在途任务压成一段纯文本，报 issue 时直接粘贴。
        const buildDiagText = d => {
          const L = [];
          L.push(t("diag.reportTitle"));
          L.push(t("diag.reportAt") + " " + new Date().toLocaleString());
          L.push("");
          L.push(t("diag.reportVersions"));
          L.push(t("diag.reportClientBuild") + " " + CLIENT_BUILD);
          L.push(t("diag.reportPlugin") + " " + ((d && d.plugin) || t("diag.reportUnknown")));
          L.push(t("diag.reportWorker") + " " + ((d && d.worker) || t("diag.reportUnknown")));
          L.push("");
          if (d && d.error) {
            L.push(t("diag.reportError") + " " + d.error);
            L.push("");
          }
          const checks = (d && d.checks) || [];
          L.push(t("diag.reportChecks"));
          if (!checks.length) {
            L.push(t("diag.reportNoResult"));
          } else {
            checks.forEach(c => {
              const st = c.ok
                ? "OK"
                : (c.cls === "warn" ? "WARN" : (c.cls === "skip" ? "SKIP" : "FAIL"));
              L.push("  [" + st + "] " + c.name + (c.detail ? " — " + c.detail : ""));
            });
          }
          const jobs = (d && d.activeJobs) || [];
          L.push("");
          L.push(t("diag.reportJobs") + " " + jobs.length);
          jobs.forEach((j, i) => {
            const bits = [
              j.provider || "?",
              j.voice || "",
              typeof j.progress === "number" ? j.progress + "%" : "",
            ].filter(Boolean);
            L.push("  " + (i + 1) + ". " + bits.join(" · "));
          });
          return L.join("\n");
        };
        const copyDiagReport = async () => {
          if (!diag || !diag.checks) {
            showToast(t("diag.copyNoResult"), "warn");
            return;
          }
          const text = buildDiagText(diag);
          const write = async () => {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(text);
            } else {
              throw new Error("no clipboard api");
            }
          };
          try {
            await write();
            showToast(t("diag.copied"), "ok");
          } catch (e) {
            // 回退：textarea + execCommand（非安全上下文 / 旧内核）
            try {
              const ta = document.createElement("textarea");
              ta.value = text;
              ta.style.position = "fixed";
              ta.style.top = "-9999px";
              ta.style.opacity = "0";
              document.body.appendChild(ta);
              ta.focus();
              ta.select();
              const ok = document.execCommand("copy");
              document.body.removeChild(ta);
              if (!ok) throw new Error("execCommand failed");
              showToast(t("diag.copied"), "ok");
            } catch (e2) {
              showToast(t("diag.copyFail") + String((e2 && e2.message) || e2), "error");
            }
          }
        };
        // One 16px glyph per state, drawn as a ring + stroke so the rows read
        // like the shell's list items instead of ASCII check marks.
        const diagIcon = c => {
          const kind = c.ok ? "ok" : (c.cls === "warn" ? "warn" : (c.cls === "skip" ? "skip" : "fail"));
          const glyph = {
            ok: "M5.1 8.2l2 2 3.8-4.1",
            fail: "M6 6l4 4M10 6l-4 4",
            warn: "M8 4.9v3.4M8 10.9v.2",
            skip: "M5.5 8h5",
          }[kind];
          return react.createElement(
            "svg",
            {
              width: 16, height: 16, viewBox: "0 0 16 16", fill: "none",
              strokeWidth: 1, "aria-hidden": "true",
            },
            react.createElement("circle", {
              cx: 8, cy: 8, r: 6.5, stroke: "currentColor", strokeOpacity: 0.28,
            }),
            react.createElement("path", {
              d: glyph, stroke: "currentColor", strokeWidth: 1.5,
              strokeLinecap: "round", strokeLinejoin: "round",
            }),
          );
        };
        // Split a host detail string into state / inline meta / actionable hint.
        // "无法连接（http://…）——请先启动…" → main=无法连接, meta=url, hint=请先启动…
        const diagSplit = detail => {
          const s = String(detail || "").trim();
          let head = s;
          let hint = "";
          const dash = s.indexOf("——");
          if (dash >= 0) {
            head = s.slice(0, dash).trim();
            hint = s.slice(dash + 2).trim();
          }
          let meta = "";
          const m = head.match(/^(.*?)（([^（）]*)）$/);
          if (m) {
            head = m[1].trim();
            meta = m[2].trim();
          }
          if (head.indexOf(" · ") > 0) {
            const seg = head.split(" · ");
            head = seg[0].trim();
            meta = seg.slice(1).join(" · ") + (meta ? " · " + meta : "");
          }
          return { main: head, meta, hint };
        };
        const diagRow = c => {
          const parts = diagSplit(c.detail);
          // Short metadata stays on the state line; anything longer drops to a
          // second line so it cannot squeeze the check name.
          const inline = parts.meta && parts.meta.length <= 16 ? parts.meta : "";
          const moved = parts.meta && !inline ? parts.meta : "";
          const hint = [moved, parts.hint].filter(Boolean).join(" · ");
          const kind = c.ok ? "ok" : (c.cls === "warn" ? "warn" : (c.cls === "skip" ? "skip" : "fail"));
          return react.createElement(
            "div",
            { className: "dsh-tts-diag-row", "data-cls": kind },
            react.createElement("span", { className: "dsh-tts-diag-mark" }, diagIcon(c)),
            react.createElement("span", { className: "dsh-tts-diag-name" }, c.name),
            react.createElement(
              "span",
              { className: "dsh-tts-diag-state" },
              inline ? parts.main + " · " + inline : parts.main,
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-diag-retry",
                  title: t("diag.retryTip"),
                  disabled: !!(diag && diag.running) || undefined,
                  onClick: e => {
                    try { e.stopPropagation(); } catch (err) {}
                    retryDiagCheck(c.id);
                  },
                },
                diagRetryId === c.id && diag && diag.running ? "…" : t("diag.retry"),
              ),
            ),
            hint
              ? react.createElement("span", { className: "dsh-tts-diag-hint" }, hint)
              : null,
          );
        };
        const diagModule = () =>
          react.createElement(
            "div",
            { className: "dsh-tts-module dsh-tts-module-stack", id: "dsh-tts-sec-diag" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                t("diag.title"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                t("diag.desc"),
              ),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-preview-row" },
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: runDiagnose,
                  disabled: !!diag && diag.running,
                },
                diag && diag.running ? t("diag.running") : t("diag.run"),
              ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: exportDiagLog,
                  disabled: !!diag && diag.running,
                },
                t("diag.exportLog"),
              ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: copyDiagReport,
                  disabled: !diag || !diag.checks || diag.running,
                },
                t("diag.copy"),
              ),
            ),
            diag && diag.checks
              ? react.createElement("div", { className: "dsh-tts-diag" }, diag.checks.map(diagRow))
              : null,
            diag && diag.error
              ? errorBox(t("diag.fail") + diag.error, { id: "diag", diagnose: false, onRetry: runDiagnose })
              : null,
          );
        const packSection = () =>
          react.createElement(
            "div",
            { className: "dsh-tts-module dsh-tts-module-stack dsh-tts-rvc" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                t("packs.title"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                t("packs.desc"),
              ),
              packsDir
                ? react.createElement(
                    "div",
                    { className: "dsh-tts-compact-info" },
                    t("packs.installTo") + packsDir + t("packs.installTo.tail"),
                  )
                : null,
            ),
            field(
              t("packs.registryUrl"),
              react.createElement(TextInput, {
                value: registryUrl,
                placeholder: "https://example.com/tts-packs",
                onChange: v => {
                  setRegistryUrl(v);
                  savePackSettings();
                },
                suffix: react.createElement(
                  "button",
                  {
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    onClick: fetchPacks,
                    disabled: !!packs && packs.loading,
                  },
                  packs && packs.loading ? t("packs.loading") : t("packs.fetchList"),
                ),
              }),
              t("packs.registryHelp"),
            ),
            field(
              t("packs.proxy"),
              react.createElement(TextInput, {
                value: packProxy,
                placeholder: t("packs.proxyPlaceholder"),
                onChange: v => {
                  setPackProxy(v);
                  savePackSettings();
                },
              }),
              t("packs.proxyHelp"),
            ),
            packs && packs.loading
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-compact-info" },
                  t("packs.fetching"),
                )
              : null,
            packs && packs.error
              ? errorBox(packs.error, { id: "packs", diagnose: false, onRetry: fetchPacks })
              : null,
            packs && packs.list.length
              ? packs.list.map(p =>
                  react.createElement(
                    "div",
                    { key: p.id, className: "dsh-tts-callout dsh-tts-pack-card" },
                    react.createElement(
                      "div",
                      { className: "dsh-tts-pack-head" },
                      react.createElement(
                        "span",
                        { className: "dsh-tts-pack-name" },
                        p.name || p.id,
                      ),
                      installed[p.id]
                        ? react.createElement(
                            "div",
                            { className: "dsh-tts-pack-head-actions" },
                            react.createElement(
                              "button",
                              {
                                type: "button",
                                className: "dsh-tts-btn dsh-tts-btn-primary",
                                "data-done": true,
                                disabled: true,
                              },
                              t("packs.installedV") + (installed[p.id].version || ""),
                            ),
                            react.createElement(
                              "button",
                              {
                                type: "button",
                                className: "dsh-tts-btn dsh-tts-btn-danger",
                                onClick: () => uninstallPack(p),
                              },
                              t("packs.uninstall"),
                            ),
                          )
                        : installing === p.id && installProg && installProg.packId === p.id
                          ? react.createElement(
                              "div",
                              { className: "dsh-tts-pack-progress" },
                              react.createElement(
                                "div",
                                { className: "dsh-tts-pack-progress-bar" },
                                react.createElement("div", {
                                  className: "dsh-tts-pack-progress-fill",
                                  style: { width: (installProg.pct || 0) + "%" },
                                }),
                              ),
                              react.createElement(
                                "span",
                                { className: "dsh-tts-pack-progress-text" },
                                installProg.phase +
                                  " " +
                                  (installProg.pct || 0) +
                                  "%" +
                                  (installProg.speed
                                    ? " · " +
                                      (installProg.speed >= 1048576
                                        ? (installProg.speed / 1048576).toFixed(1) + " MB/s"
                                        : Math.round(installProg.speed / 1024) + " KB/s")
                                    : ""),
                              ),
                            )
                          : react.createElement(
                              "button",
                              {
                                type: "button",
                                className: "dsh-tts-btn dsh-tts-btn-primary",
                                disabled: installing === p.id,
                                onClick: () =>
                                  installPack(
                                    p,
                                    (Array.isArray(p.indexes) && p.indexes.length && packIdx[p.id]) ||
                                      (Array.isArray(p.indexes) && p.indexes.length ? p.indexes[0].id : ""),
                                  ),
                              },
                              installing === p.id ? t("packs.downloading") : t("packs.downloadEnable"),
                            ),
                    ),
                    Array.isArray(p.indexes) && p.indexes.length > 1
                      ? react.createElement(
                          "div",
                          { className: "dsh-tts-compact-row", style: { marginTop: 6 } },
                          react.createElement(
                            "span",
                            { className: "dsh-tts-compact-src" },
                            t("packs.indexVersion"),
                          ),
                          react.createElement(TtsSelect, {
                            className: "dsh-tts-compact-dd",
                            wide: true,
                            value: packIdx[p.id] || p.indexes[0].id,
                            disabled: installing === p.id,
                            options: p.indexes.map(i => [i.id, i.name || i.id]),
                            onChange: v => setPackIdx(s => ({ ...s, [p.id]: v })),
                          }),
                        )
                      : null,
                    react.createElement(
                      "div",
                      { className: "dsh-tts-pack-meta" },
                      (p.description || "") +
                        t("packs.modelSep") +
                        fmtMb(p.model && p.model.size) +
                        (Array.isArray(p.indexes) && p.indexes.length
                          ? t("packs.plusIdx") +
                            p.indexes.length +
                            t("packs.count") +
                            p.indexes.map(i => fmtMb(i.size)).join("/") +
                            "）"
                          : p.index && p.index.size
                            ? t("packs.plusIndex") + fmtMb(p.index.size)
                            : t("packs.noIndex")) +
                        t("packs.licenseSep") +
                        (p.license || t("packs.unknown")) +
                        (p.author ? t("packs.authorSep") + p.author : ""),
                    ),
                  ),
                )
              : null,
            packNote
              ? react.createElement(
                  "div",
                  {
                    className: packNote.ok ? "dsh-tts-compact-info dsh-tts-compact-ok" : "dsh-tts-error",
                  },
                  packNote.text,
                )
              : null,
            react.createElement(
              "div",
              { className: "dsh-tts-footnote" },
              t("packs.copyright"),
            ),
          );
        // ---- 紧凑索引生成器 ----
        const [compact, setCompact] = react.useState(null);
        const COMPACT_TARGETS = [
          [2000, t("compact.size2k")],
          [5000, t("compact.size5k")],
          [10000, t("compact.size10k")],
          [20000, t("compact.size20k")],
        ];
        const runCompact = async () => {
          if (!shared.rvc.index) {
            setCompact(c => ({ ...c, error: t("compact.needIndex") }));
            return;
          }
          setCompact(c => ({ ...c, busy: true, error: null, result: null }));
          try {
            const r = await fetch("/dsh-tts-api/rvc-compact-index", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                baseUrl: shared.rvc.baseUrl,
                index: shared.rvc.index,
                target_vectors: compact.target,
              }),
            });
            const data = await r.json().catch(() => null);
            if (!r.ok || !data || data.error) {
              throw new Error(hostErrText(data) || ("HTTP " + r.status));
            }
            if (data.already_small) {
              setCompact(c => ({
                ...c,
                busy: false,
                error: null,
                result: { alreadySmall: true, size: data.size, vectors: data.vectors },
              }));
              return;
            }
            setRvc("index", data.path); // 生成成功自动填入索引路径
            setCompact(c => ({
              ...c,
              busy: false,
              error: null,
              result: data,
            }));
          } catch (e) {
            setCompact(c => ({
              ...c,
              busy: false,
              error: t("compact.fail") + String((e && e.message) || e),
            }));
          }
        };
        const compactPanel = () => {
          if (!compact || !compact.open) return null;
          const fmtMb = n => ((n || 0) / 1048576).toFixed(1) + " MB";
          const srcName = shared.rvc.index
            ? shared.rvc.index.split(/[\\/]/).pop()
            : t("compact.noIndex");
          return react.createElement(
            "div",
            { className: "dsh-tts-callout dsh-tts-compact" },
            react.createElement(
              "div",
              { className: "dsh-tts-picker-title" },
              t("compact.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-compact-src" },
              t("compact.source") + srcName,
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-compact-row" },
              react.createElement(TtsSelect, {
                className: "dsh-tts-compact-dd",
                wide: true,
                value: compact.target,
                disabled: !!compact.busy,
                options: COMPACT_TARGETS,
                onChange: v => setCompact(c => ({ ...c, target: Number(v) })),
              }),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  disabled: !!compact.busy,
                  onClick: runCompact,
                },
                compact.busy ? t("compact.building") : t("compact.generate"),
              ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  disabled: !!compact.busy,
                  onClick: () => setCompact(null),
                },
                t("compact.close"),
              ),
            ),
            compact.busy
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-compact-info" },
                  t("compact.reading"),
                )
              : null,
            compact.error
              ? errorBox(compact.error, { id: "compact", diagnose: false, onRetry: runCompact })
              : null,
            compact.result
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-compact-info dsh-tts-compact-ok" },
                  compact.result.alreadySmall
                    ? t("compact.alreadySmall.lead") + fmtMb(compact.result.size) + t("compact.alreadySmall.tail")
                    : t("compact.generated") +
                      compact.result.path.split(/[\\/]/).pop() +
                      "（" +
                      fmtMb(compact.result.size) +
                      t("compact.orig") +
                      fmtMb(compact.result.source_size) +
                      "，-" +
                      compact.result.reduction_pct +
                      t("compact.autoFill"),
                )
              : null,
          );
        };
        const pickerList = kind => {
          const p = picker;
          if (!p || p.kind !== kind) return null;
          if (p.loading)
            return react.createElement(
              "div",
              { className: "dsh-tts-picker" },
              t("picker.readingFiles"),
            );
          if (p.error)
            return react.createElement(
              "div",
              { className: "dsh-tts-picker dsh-tts-error" },
              p.error,
            );
          return react.createElement(
            "div",
            { className: "dsh-tts-picker" },
            react.createElement(
              "div",
              { className: "dsh-tts-picker-title" },
              p.files.length
                ? t("picker.found") + p.files.length + t("picker.foundTail")
                : t("picker.none"),
            ),
            p.files.map(f =>
              react.createElement(
                "button",
                {
                  key: f.path,
                  type: "button",
                  className: "dsh-tts-picker-item",
                  onClick: () => pickFile(kind, f),
                },
                react.createElement(
                  "span",
                  { className: "dsh-tts-picker-name" },
                  f.name,
                ),
                react.createElement(
                  "span",
                  { className: "dsh-tts-picker-size" },
                  (f.size / 1048576).toFixed(1) + " MB",
                ),
              ),
            ),
          );
        };
        // Collapsible setup note: one line by default, full onboarding on click.
        // Used by every local-engine panel so none opens with a wall of grey text.
        const helpFold = (...body) =>
          react.createElement(
            "details",
            { className: "dsh-tts-help" },
            react.createElement("summary", null, t("help.setup")),
            react.createElement("div", { className: "dsh-tts-help-body" }, body),
          );
        // ---- actionable error box -------------------------------------------
        // Long host errors used to be a grey wall that got truncated by the
        // dialog. Every box now clamps to two lines, can expand, can copy the
        // exact text, and offers the next concrete step (retry / jump to the
        // service field / run diagnostics). Classification is token-based only:
        // no provider names, ports or paths are hardcoded here.
        const [errOpen, setErrOpen] = react.useState({});
        const [errCopied, setErrCopied] = react.useState("");
        const copyErrText = (text, id) => {
          copyToClipboard(text);
          setErrCopied(id);
          setTimeout(() => setErrCopied(cur => (cur === id ? "" : cur)), 1600);
        };
        const errorNextStep = message => {
          const s = String(message || "");
          if (/绝对路径|目录不存在|不是目录|路径|absolute path|ENOENT|no such file|not a directory/i.test(s)) {
            return t("err.next.path");
          }
          if (/fetch failed|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|connection refused|network error|无法连接|未启动|没运行|websocket error/i.test(s)) {
            return t("err.next.service");
          }
          if (/HTTP\s*40[13]|forbidden|unauthorized|invalid[_ ]?api[_ ]?key|api key|鉴权|密钥|凭据/i.test(s)) {
            return t("err.next.auth");
          }
          if (/HTTP\s*400|\b400\b|必填|missing|required|invalid|格式/i.test(s)) {
            return t("err.next.fields");
          }
          return t("err.next.diag");
        };
        const jumpToDiagnose = () => {
          try {
            if (typeof runDiagnose === "function") runDiagnose();
          } catch (e) { /* diagnostics is best-effort */ }
          try {
            const el = document.getElementById("dsh-tts-sec-diag");
            if (el) el.scrollIntoView({ behavior: ttsPrefersReducedMotion() ? "auto" : "smooth", block: "start" });
          } catch (e) {}
        };
        const errorBox = (message, opts) => {
          const o = opts || {};
          const text = String(message || "");
          if (!text) return null;
          const id = o.id || text.slice(0, 48);
          const long = o.long === undefined ? (text.length > 150 || text.indexOf("\n") >= 0) : !!o.long;
          const open = !!errOpen[id];
          const next = o.nextStep === undefined ? errorNextStep(text) : o.nextStep;
          const action = (label, fn, key) =>
            react.createElement(TtsButton, {
              key,
              variant: "ghost",
              size: "xs",
              onClick: fn,
            }, label);
          return react.createElement(
            "div",
            { className: "dsh-tts-errbox", role: "alert" },
            react.createElement(
              "div",
              { className: "dsh-tts-errbox-text" + (long && !open ? " dsh-tts-errbox-clamp" : "") },
              text,
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-errbox-actions" },
              long
                ? action(
                    open ? t("err.collapse") : t("err.expand"),
                    () => setErrOpen(prev => Object.assign({}, prev, { [id]: !prev[id] })),
                    "more",
                  )
                : null,
              action(errCopied === id ? t("err.copied") : t("err.copy"), () => copyErrText(text, id), "copy"),
              o.field ? action(t("err.jump"), () => focusPreviewField(o.field), "field") : null,
              o.onRetry ? action(t("err.retry"), o.onRetry, "retry") : null,
              o.diagnose === false ? null : action(t("err.diagnose"), jumpToDiagnose, "diag"),
            ),
            next && o.nextStep !== "" ? react.createElement("div", { className: "dsh-tts-errbox-next" }, next) : null,
          );
        };
        // Red asterisk for the fields that actually block synthesis (or would
        // silently pick the wrong voice). Optional fields stay unmarked.
        const tagMark = tag =>
          tag === "req"
            ? react.createElement(
                "span",
                { className: "dsh-tts-req", "aria-hidden": "true" },
                "*",
              )
            : null;
        // Advanced sections: count how many fields differ from the engine
        // defaults and offer a per-section reset. The field list is passed in by
        // each provider, so nothing here knows a specific engine or key name.
        const advSame = (a, b) => {
          const norm = v => (v === undefined || v === null ? "" : String(v));
          return norm(a) === norm(b);
        };
        const advChangedCount = entries =>
          (entries || []).filter(([current, def]) => !advSame(current, def)).length;
        const advSummary = (count, fallback) =>
          count > 0 ? t("adv.changed", { n: count }) : fallback;
        const advResetRow = (count, onReset) =>
          react.createElement(
            "div",
            { className: "dsh-tts-adv-actions" },
            react.createElement("button", {
              type: "button",
              className: "dsh-tts-btn dsh-tts-btn-secondary",
              onClick: onReset,
              disabled: count > 0 ? undefined : true,
              title: t("adv.resetTip"),
            }, t("adv.reset")),
          );
        // Middle-ellipsis for directory rows: the drive (or root) and the
        // innermost folder matter, the machine-specific middle does not. Pure
        // string work, so it behaves the same on Windows and POSIX paths.
        const shortPath = (value, emptyText) => {
          const s = String(value || "").trim();
          if (!s) return emptyText || "";
          const sep = s.indexOf("\\") >= 0 ? "\\" : "/";
          if (s.length <= 34) return s;
          const parts = s.split(/[\\/]+/).filter(Boolean);
          if (parts.length <= 2) return s;
          const drive = /^[A-Za-z]:/.test(s) ? s.slice(0, 2) : "";
          const head = drive ? drive + sep : sep;
          return head + "…" + sep + parts[parts.length - 1];
        };
        const field = (label, control, note, tag, fieldKey) =>
          react.createElement(
            "div",
            { className: "dsh-tts-field" + (searchHit(label + (note || "")) ? "" : " dsh-tts-hidden"), "data-tts-field": fieldKey || undefined },
            react.createElement(
              "div",
              { className: "dsh-tts-rvc-row" },
              react.createElement(
                "span",
                { className: "dsh-tts-rvc-label" },
                label,
                tagMark(tag),
              ),
              control,
            ),
            note
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-note" },
                  note,
                )
              : null,
          );
        const textIn = (key, placeholder) =>
          react.createElement(TextInput, {
            value: shared.rvc[key],
            placeholder: placeholder,
            onChange: v => setRvc(key, v),
          });
        const num = (key, step, min) =>
          react.createElement("input", {
            className: "dsh-tts-rvc-input dsh-tts-rvc-input-num",
            type: "number",
            step: step,
            min: min,
            value: shared.rvc[key],
            onChange: e => setRvc(key, Number(e.target.value)),
          });
        const sel = (key, options) =>
          react.createElement(TtsSelect, {
            value: shared.rvc[key],
            options: options,
            onChange: v => setRvc(key, v),
          });
        const selNum = (key, options) =>
          react.createElement(TtsSelect, {
            value: shared.rvc[key],
            options: options,
            onChange: v => setRvc(key, Number(v)),
          });
        // A single slider shape for every provider. RVC / CosyVoice /
        // Index-TTS2 / GPT-SoVITS render the same DOM so the CSS and the live
        // audit have one source of truth. Native range + accent-color is the
        // project's own control -- @deepseek-ai ships no Slider primitive.
        const rangeControl = (value, onChange, min, max, step, fmt) =>
          react.createElement(
            "div",
            { className: "dsh-tts-slider" },
            react.createElement("input", {
              type: "range",
              min: min,
              max: max,
              step: step,
              value: value,
              onChange: e => onChange(Number(e.target.value)),
            }),
            react.createElement(
              "div",
              { className: "dsh-tts-slider-scale" },
              react.createElement(
                "span",
                { className: "dsh-tts-slider-end" },
                fmt(min),
              ),
              react.createElement("span", { className: "dsh-tts-slider-spacer" }),
              react.createElement(
                "span",
                { className: "dsh-tts-slider-end" },
                fmt(max),
              ),
              react.createElement(
                "span",
                { className: "dsh-tts-slider-value" },
                fmt(value),
              ),
            ),
          );
        const slider = (key, min, max, step, fmt) =>
          rangeControl(shared.rvc[key], v => setRvc(key, v), min, max, step, fmt);

        const pctFmt = v => Math.round(v * 100) + "%";
        const pct100Fmt = v =>
          v === 0 ? t("f0.default") : (v > 0 ? "+" : "") + v + "%";
        const semiFmt = v => (v > 0 ? "+" : "") + v + t("f0.semitones");
        const indexTextIn = (key, placeholder) =>
          react.createElement(TextInput, {
            value: shared.index[key],
            placeholder: placeholder,
            onChange: v => setIndex(key, v),
          });
        const cosyTextIn = (key, placeholder) =>
          react.createElement(TextInput, {
            value: shared.cosy[key],
            placeholder: placeholder,
            onChange: v => setCosy(key, v),
          });
        const cosyNum = (key, step, min) =>
          react.createElement("input", {
            className: "dsh-tts-rvc-input dsh-tts-rvc-input-num",
            type: "number",
            step: step,
            min: min,
            value: shared.cosy[key],
            onChange: e => setCosy(key, Number(e.target.value)),
          });
        const cosySlider = (key, min, max, step, fmt) =>
          rangeControl(shared.cosy[key], v => setCosy(key, v), min, max, step, fmt);
        const breezeTextIn = (key, placeholder) =>
          react.createElement(TextInput, {
            value: shared.breeze[key],
            placeholder: placeholder,
            onChange: v => setBreeze(key, v),
          });
        const breezeNum = (key, step, min) =>
          react.createElement("input", {
            className: "dsh-tts-rvc-input dsh-tts-rvc-input-num",
            type: "number",
            step: step,
            min: min,
            value: shared.breeze[key],
            onChange: e => setBreeze(key, Number(e.target.value)),
          });
        const breezeSlider = (key, min, max, step, fmt) =>
          rangeControl(shared.breeze[key], v => setBreeze(key, v), min, max, step, fmt);

        const indexSel = (key, options) =>
          react.createElement(TtsSelect, {
            value: shared.index[key],
            options: options,
            onChange: v => setIndex(key, v),
          });
        const indexSelNum = (key, options) =>
          react.createElement(TtsSelect, {
            value: shared.index[key],
            options: options,
            onChange: v => setIndex(key, Number(v)),
          });
        const indexSlider = (key, min, max, step, fmt) =>
          rangeControl(shared.index[key], v => setIndex(key, v), min, max, step, fmt);

        const EMO_OPTIONS = [
          [0, t("index.emo.0")],
          [1, t("index.emo.1")],
          [2, t("index.emo.2")],
          [3, t("index.emo.3")],
        ];
        const fmtMb = n =>
          n ? (n / 1048576 >= 100 ? (n / 1048576 / 1024).toFixed(1) + " GB" : (n / 1048576).toFixed(1) + " MB") : "0 MB";
        const BASE_VOICES = [
          ["zh-CN-YunyangNeural", t("baseVoice.yunyang")],
          ["zh-CN-YunxiNeural", t("baseVoice.yunxi")],
          ["zh-CN-YunxiaNeural", t("baseVoice.yunxia")],
          ["zh-CN-XiaoxiaoNeural", t("baseVoice.xiaoxiao")],
          ["zh-CN-XiaoyiNeural", t("baseVoice.xiaoyi")],
          ["en-US-GuyNeural", t("baseVoice.guy")],
          ["en-US-JennyNeural", t("baseVoice.jenny")],
        ];
        const F0_OPTIONS = [
          ["rmvpe", t("f0.rmvpe")],
          ["pm", t("f0.pm")],
          ["harvest", t("f0.harvest")],
          ["crepe", t("f0.crepe")],
        ];
        const SR_OPTIONS = [
          [16000, "16 kHz"],
          [24000, "24 kHz"],
          [32000, "32 kHz"],
          [40000, "40 kHz"],
          [48000, "48 kHz"],
        ];

        // 声音调节 —— Edge TTS 属性，两种 provider 通用
        const soundSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              t("section.voiceTuning"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              provider === "rvc"
                ? t("voiceTuning.desc")
                : t("voiceTuning.edgeDesc"),
            ),
          ),
          field(
            t("field.rate"),
            slider("baseRate", -50, 50, 1, pct100Fmt),
            t("field.rate.tip"),
          ),
          field(
            t("field.pitch"),
            slider("basePitch", -50, 50, 1, pct100Fmt),
            t("field.pitch.tip"),
          ),
          field(
            t("field.volume"),
            slider("baseVolume", -50, 50, 1, pct100Fmt),
            t("field.volume.tip"),
          ),
        );

        // Only the fields that live inside the <details> section count.
        // ---- local service lifecycle ----------------------------------------
        // Engines are started by the user today (double-click a .bat). This
        // panel stores that command on the Host and can run/stop it. Command,
        // cwd and port are user data, so the plugin ships no paths or scripts.
        const [svcState, setSvcState] = react.useState({ loading: false, error: null, data: null });
        const [svcForm, setSvcForm] = react.useState({});
        const [svcBusy, setSvcBusy] = react.useState("");
        const [svcMsg, setSvcMsg] = react.useState(null);
        const refreshServices = async () => {
          setSvcState(prev => ({ loading: true, error: null, data: prev.data }));
          try {
            const r = await fetch("/dsh-tts-api/services");
            const d = await r.json().catch(() => null);
            if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
            setSvcState({ loading: false, error: null, data: d.services || {} });
          } catch (e) {
            setSvcState({ loading: false, error: String((e && e.message) || e), data: null });
          }
        };
        react.useEffect(() => {
          refreshServices();
          // Poll while the settings panel is mounted: a crashed engine should
          // flip to "stopped" on its own, without a manual refresh.
          const id = setInterval(() => { refreshServices(); }, 6000);
          return () => clearInterval(id);
        }, []);
        const svcCfg = providerId => (svcState.data && svcState.data[providerId]) || { command: "", cwd: "", port: 0 };
        const svcFormOf = providerId => {
          if (svcForm[providerId]) return svcForm[providerId];
          const cfg = svcCfg(providerId);
          return { command: cfg.command || "", cwd: cfg.cwd || "", port: cfg.port || "" };
        };
        const setSvcField = (providerId, key, value) =>
          setSvcForm(prev => Object.assign({}, prev, {
            [providerId]: Object.assign({}, svcFormOf(providerId), { [key]: value }),
          }));
        const persistService = async providerId => {
          const f = svcFormOf(providerId);
          const r = await fetch("/dsh-tts-api/service-save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              provider: providerId,
              command: f.command,
              cwd: f.cwd,
              port: String(f.port || "").trim() === "" ? 0 : Number(f.port),
            }),
          });
          const d = await r.json().catch(() => null);
          if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
          setSvcForm(prev => Object.assign({}, prev, { [providerId]: Object.assign({}, f, d.service || {}) }));
          return d.service || {};
        };
        const saveService = async providerId => {
          setSvcBusy(providerId);
          setSvcMsg(null);
          try {
            await persistService(providerId);
            setSvcMsg({ provider: providerId, kind: "ok", text: t("svc.saved") });
            await refreshServices();
          } catch (e) {
            setSvcMsg({ provider: providerId, kind: "error", text: t("svc.saveFail") + String((e && e.message) || e) });
          } finally {
            setSvcBusy("");
          }
        };
        const serviceAction = async (providerId, action) => {
          setSvcBusy(providerId);
          setSvcMsg(null);
          try {
            if (action !== "stop") await persistService(providerId);
            const steps = action === "restart" ? ["stop", "start"] : [action];
            let last = null;
            for (const step of steps) {
              const r = await fetch("/dsh-tts-api/service-" + step, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ provider: providerId }),
              });
              const d = await r.json().catch(() => null);
              if (!r.ok || !d || d.error) throw new Error(hostErrText(d) || ("HTTP " + r.status));
              last = d;
              if (action === "restart" && step === "stop") await new Promise(done => setTimeout(done, 400));
            }
            await refreshServices();
            markProviderStatus(providerStatusKey(providerId), action === "stop" ? "fail" : "ok");
            setSvcMsg({
              provider: providerId,
              kind: "ok",
              text: action === "stop"
                ? t("svc.stoppedMsg")
                : t("svc.started", { pid: (last && last.pid) || "?" }),
            });
          } catch (e) {
            const failLead = action === "start"
              ? t("svc.startFail")
              : action === "stop"
                ? t("svc.stopFail")
                : t("svc.restartFail");
            setSvcMsg({ provider: providerId, kind: "error", text: failLead + String((e && e.message) || e) });
          } finally {
            setSvcBusy("");
          }
        };
        const svcRow = (label, control) =>
          react.createElement(
            "div",
            { className: "dsh-tts-field" },
            react.createElement(
              "div",
              { className: "dsh-tts-rvc-row" },
              react.createElement("span", { className: "dsh-tts-rvc-label" }, label),
              control,
            ),
          );
        const servicePanel = providerId => {
          const cfg = svcCfg(providerId);
          const f = svcFormOf(providerId);
          const running = !!cfg.running;
          const busy = svcBusy === providerId;
          const msg = svcMsg && svcMsg.provider === providerId ? svcMsg : null;
          const status = running
            ? t("svc.running") + (cfg.pid ? " · PID " + cfg.pid : "") + (cfg.port ? " · " + cfg.port : "")
            : (cfg.portOpen && cfg.port
                ? t("svc.external", { port: cfg.port })
                : (cfg.command ? t("svc.stopped") : t("svc.unset")));
          return react.createElement(
            "details",
            { className: "dsh-tts-advanced dsh-tts-svc", id: "dsh-tts-svc-" + providerId },
            react.createElement(
              "summary",
              null,
              react.createElement("span", {
                className: "dsh-tts-dot",
                "data-st": running || (cfg.portOpen && cfg.port) ? "ok" : (cfg.command ? "warn" : ""),
              }),
              t("svc.title") + " · " + status,
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-svc-body" },
              svcRow(t("svc.command"), react.createElement(TextInput, {
                value: f.command,
                placeholder: t("svc.commandPh"),
                autoComplete: "off",
                onChange: v => setSvcField(providerId, "command", v),
              })),
              svcRow(t("svc.cwd"), react.createElement(TextInput, {
                value: f.cwd,
                placeholder: t("svc.cwdPh"),
                autoComplete: "off",
                onChange: v => setSvcField(providerId, "cwd", v),
              })),
              svcRow(t("svc.port"), react.createElement("input", {
                className: "dsh-tts-rvc-input dsh-tts-rvc-input-num",
                type: "number",
                min: 0,
                max: 65535,
                placeholder: t("svc.portPh"),
                value: f.port,
                onChange: e => setSvcField(providerId, "port", e.target.value),
              })),
              react.createElement(
                "div",
                { className: "dsh-tts-svc-actions" },
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => saveService(providerId),
                  disabled: busy || undefined,
                }, t("svc.save")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-primary",
                  onClick: () => serviceAction(providerId, "start"),
                  disabled: busy || running || !String(f.command || "").trim() || undefined,
                }, busy ? t("svc.busy") : t("svc.start")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => serviceAction(providerId, "stop"),
                  disabled: busy || !running || undefined,
                }, t("svc.stop")),
                react.createElement("button", {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => serviceAction(providerId, "restart"),
                  disabled: busy || !running || undefined,
                }, t("svc.restart")),
              ),
              msg
                ? (msg.kind === "error"
                    ? errorBox(msg.text, { id: "svc-" + providerId, diagnose: false, nextStep: "" })
                    : react.createElement("div", { className: "dsh-tts-note dsh-tts-svc-msg" }, msg.text))
                : null,
              (cfg.log || []).length
                ? react.createElement(
                    "div",
                    { className: "dsh-tts-svc-logbox" },
                    react.createElement("div", { className: "dsh-tts-svc-loglabel" }, t("svc.log")),
                    react.createElement("pre", { className: "dsh-tts-svc-log" }, (cfg.log || []).slice(-8).join("\n")),
                  )
                : null,
              react.createElement("div", { className: "dsh-tts-note dsh-tts-svc-msg" }, t("svc.note")),
            ),
          );
        };
        const RVC_ADV_KEYS = ["spkId", "f0Method", "f0UpKey", "indexRate", "resampleSr", "rmsMixRate", "protect", "filterRadius", "f0File"];
        const rvcAdvEntries = () => RVC_ADV_KEYS.map(k => [shared.rvc[k] === undefined ? RVC_DEFAULTS[k] : shared.rvc[k], RVC_DEFAULTS[k]]);
        const INDEX_ADV_KEYS = [
          "maxTextTokensPerSegment", "temperature", "topP", "topK", "doSample",
          "numBeams", "lengthPenalty", "repetitionPenalty", "maxMelTokens",
        ];
        const indexAdvEntries = () => INDEX_ADV_KEYS.map(k => [shared.index[k] === undefined ? INDEX_DEFAULTS[k] : shared.index[k], INDEX_DEFAULTS[k]]);
        // #12+: manage per-session voice profiles without exposing session ids.
        // A profile captures the active engine + a config snapshot, so any TTS
        // backend can be bound to a session, not just RVC.
        const profilePanel = () => {
          const current = shared.currentSessionId;
          const active = pickProfile(current);
          const persist = () => { saveSettings("rvc"); notify(); };
          const saveCurrent = () => {
            const name = String(shared.profileNameDraft || "").trim() || t("rvc.profiles.untitled");
            const id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
            const next = (shared.voiceProfiles || []).concat([{
              id,
              name: name.slice(0, 60),
              sessionId: current || null,
              provider: shared.provider,
              config: snapshotProfileConfig(shared.provider),
            }]);
            shared.voiceProfiles = next;
            shared.profileNameDraft = "";
            persist();
            showToast(t("rvc.profiles.toast.saved"), "ok");
          };
          const rows = (shared.voiceProfiles || []).map((p, i) => {
            const bound = !!current && p.sessionId === current;
            const setCurrent = (patch, toastText) => {
              shared.voiceProfiles = (shared.voiceProfiles || []).map((q, j) => j === i ? Object.assign({}, q, patch) : q);
              persist();
              if (toastText) showToast(toastText, "ok");
            };
            return react.createElement(
              "div",
              { className: "dsh-tts-profile-row", key: p.id || i },
              react.createElement("span", { className: "dsh-tts-profile-name" }, p.name || t("rvc.profiles.untitled")),
              react.createElement("span", { className: "dsh-tts-profile-bind" }, t("rvc.profiles.engine") + ": " + (p.provider || "rvc")),
              react.createElement(
                "span",
                { className: "dsh-tts-profile-bind" },
                !p.sessionId ? t("rvc.profiles.unbound") : bound ? t("rvc.profiles.bound") : t("rvc.profiles.boundOther"),
              ),
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: () => setCurrent({ sessionId: current }, t("rvc.profiles.toast.bound")),
                disabled: !current || bound || undefined,
              }, t("rvc.profiles.bind")),
              // Refresh the snapshot from global settings: this is the one-click
              // answer to "I changed a global knob, why is my session stale?".
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: () => setCurrent({
                  provider: shared.provider,
                  config: snapshotProfileConfig(shared.provider),
                }, t("rvc.profiles.toast.synced")),
              }, t("rvc.profiles.sync")),
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: () => {
                  const target = p.provider && PROFILE_PROVIDERS.indexOf(p.provider) >= 0 ? p.provider : "rvc";
                  applyProfileConfig(target, p.config);
                  if (shared.applyProvider) shared.applyProvider(target);
                  persist();
                  showToast(t("rvc.profiles.toast.applied"), "ok");
                },
              }, t("rvc.profiles.apply")),
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-danger",
                onClick: () => {
                  shared.voiceProfiles = (shared.voiceProfiles || []).filter((q, j) => j !== i);
                  persist();
                  showToast(t("rvc.profiles.toast.removed"), "ok");
                },
              }, t("rvc.profiles.remove")),
            );
          });
          return react.createElement(
            "div",
            { className: "dsh-tts-card dsh-tts-profile-panel" },
            react.createElement("div", { className: "dsh-tts-profile-desc" }, t("rvc.profiles.tip")),
            active
              ? react.createElement("div", { className: "dsh-tts-profile-empty" }, t("rvc.profiles.active", { name: active.name || t("rvc.profiles.untitled") }))
              : null,
            rows.length ? rows : react.createElement("div", { className: "dsh-tts-profile-empty" }, t("rvc.profiles.empty")),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement(TextInput, {
                value: shared.profileNameDraft || "",
                placeholder: t("rvc.profiles.namePh"),
                autoComplete: "off",
                onChange: v => { shared.profileNameDraft = String(v || ""); },
              }),
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: saveCurrent,
              }, t("rvc.profiles.save")),
            ),
          );
        };
        const rvcSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack dsh-tts-rvc" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              react.createElement(StatusDot, { state: providerStatus.rvc }),
              t("section.rvc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("rvc.short"),
            ),
          ),
          helpFold(
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("rvc.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-title" },
              t("onboard.title"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("onboard.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-steps" },
              t("onboard.steps"),
            ),
            react.createElement(
              "pre",
              { className: "dsh-tts-onboard-cmd" },
              t("onboard.cmd"),
            ),
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: runDiagnose,
                disabled: (diag && diag.running) || undefined,
              },
              t("diag.run"),
            ),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-switch-row" },
            react.createElement(
              "div",
              { className: "dsh-tts-switch-row-text" },
              react.createElement(
                "div",
                { className: "dsh-tts-switch-row-label" },
                t("rvc.fallbackOn"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-switch-row-desc" },
                t("rvc.fallbackTip"),
              ),
            ),
            react.createElement(TtsSwitch, {
              checked: !!shared.rvcAutoFallback,
              label: t("rvc.fallbackOn"),
              onChange: v => {
                shared.rvcAutoFallback = v;
                saveSettings("rvc");
                notify();
              },
            }),
          ),
          field(
            t("field.baseUrl"),
            textIn("baseUrl", "http://127.0.0.1:4892"),
            t("field.baseUrl.tip"),
            undefined,
            "rvc.baseUrl",
          ),
          servicePanel("rvc"),
          field(
            t("field.baseVoice"),
            sel("baseVoice", BASE_VOICES),
            t("field.baseVoice.tip"),
          ),
          field(
            t("field.modelPath"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              textIn("model", "E:\\...\\assets\\weights\\xxx.pth"),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => openPicker("pth"),
                },
                t("field.browse"),
              ),
            ),
            picker && picker.kind === "pth"
              ? pickerList("pth")
              : t("field.modelPath.tip"),
            "req",
            "rvc.model",
          ),
          field(
            t("field.indexPath"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              textIn("index", t("indexPath.empty")),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => openPicker("index"),
                },
                t("field.browse"),
              ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  title: t("indexPath.compactTip"),
                  onClick: () =>
                    setCompact({ open: true, busy: false, error: null, result: null, target: 10000 }),
                },
                t("indexPath.compact"),
              ),
            ),
            react.createElement(
              react.Fragment,
              null,
              picker && picker.kind === "index"
                ? pickerList("index")
                : t("indexPath.tip"),
              compactPanel(),
            ),
          ),
          react.createElement(
            "details",
            { className: "dsh-tts-advanced" },
            react.createElement("summary", null, advSummary(advChangedCount(rvcAdvEntries()), t("section.advanced"))),
            advResetRow(advChangedCount(rvcAdvEntries()), () => RVC_ADV_KEYS.forEach(k => setRvc(k, RVC_DEFAULTS[k]))),
            field(
              t("field.spkId"),
              num("spkId", 1, 0),
              t("field.spkId.tip"),
            ),
            field(
              t("field.f0Method"),
              sel("f0Method", F0_OPTIONS),
              t("field.f0Method.tip"),
            ),
            field(
              t("field.f0UpKey"),
              slider("f0UpKey", -12, 12, 1, semiFmt),
              t("field.f0UpKey.tip"),
            ),
            field(
              t("field.indexRate"),
              slider("indexRate", 0, 1, 0.05, pctFmt),
              t("field.indexRate.tip"),
            ),
            field(
              t("field.resampleSr"),
              selNum("resampleSr", SR_OPTIONS),
              t("field.resampleSr.tip"),
            ),
            field(
              t("field.rmsMixRate"),
              slider("rmsMixRate", 0, 1, 0.05, pctFmt),
              t("field.rmsMixRate.tip"),
            ),
            field(
              t("field.protect"),
              slider("protect", 0, 1, 0.05, pctFmt),
              t("field.protect.tip"),
            ),
            field(
              t("field.filterRadius"),
              slider("filterRadius", 0, 7, 1, v => String(v)),
              t("field.filterRadius.tip"),
            ),
            field(
              t("field.f0File"),
              textIn("f0File", t("f0File.empty")),
              t("f0File.tip"),
            ),
          ),
        );
        // Per-session profiles are engine-agnostic: one module outside the
        // RVC section so users of every engine can find it.
        const profileSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack", id: "dsh-tts-sec-profiles" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement("div", { className: "dsh-tts-module-title" }, t("rvc.profiles")),
          ),
          profilePanel(),
        );

        const indexField = (label, control, note, tag, fieldKey) =>
          react.createElement(
            "div",
            { className: "dsh-tts-field" + (searchHit(label + (note || "")) ? "" : " dsh-tts-hidden"), "data-tts-field": fieldKey || undefined },
            react.createElement(
              "div",
              { className: "dsh-tts-rvc-row" },
              react.createElement(
                "span",
                { className: "dsh-tts-rvc-label" },
                label,
                tagMark(tag),
              ),
              control,
            ),
            note
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-note" },
                  note,
                )
              : null,
          );
        const indexSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack dsh-tts-rvc" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              react.createElement(StatusDot, { state: providerStatus.index }),
              t("section.index"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("index.short"),
            ),
          ),
          helpFold(
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("index.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-title" },
              t("index.onboard.title"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("index.onboard.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-steps" },
              t("index.onboard.steps"),
            ),
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: runDiagnose,
                disabled: (diag && diag.running) || undefined,
              },
              t("diag.run"),
            ),
          ),
          indexField(
            t("index.field.baseUrl"),
            indexTextIn("baseUrl", "http://127.0.0.1:7880"),
            t("index.field.baseUrl.tip"),
            undefined,
            "index.baseUrl",
          ),
          servicePanel("index-tts2"),
          indexField(
            t("index.field.dir"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-dirfield" + (shared.index.voicesDir ? "" : " dsh-tts-dirfield-empty"),
                title: shared.index.voicesDir || t("dir.notSet"),
                onClick: () => openVoiceDirPicker("index"),
              }, react.createElement(
                "span",
                { className: "dsh-tts-dirfield-path" },
                shortPath(shared.index.voicesDir, t("dir.notSet")),
              )),
              shared.index.voicesDir
                ? react.createElement("button", {
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    onClick: () => {
                      setIndex("voicesDir", "");
                      refreshIndexVoices();
                    },
                  }, "×")
                : null,
            ),
            t("index.field.dir.tip"),
          ),
          (shared.index.recentVoiceDirs || []).length > 1
            ? react.createElement(
                "div",
                { className: "dsh-tts-recent" },
                react.createElement("div", { className: "dsh-tts-recent-label" }, t("dir.recent")),
                react.createElement(
                  "div",
                  { className: "dsh-tts-recent-list" },
                  shared.index.recentVoiceDirs.map((d, i) =>
                    react.createElement(
                      "button",
                      {
                        key: i,
                        type: "button",
                        className: "dsh-tts-btn dsh-tts-btn-secondary",
                        title: d,
                        onClick: () => setIndexVoiceDir(d),
                      },
                      d.split(/[\\/]/).filter(Boolean).slice(-1)[0] || d,
                    ),
                  ),
                ),
              )
            : null,
          indexField(
            t("index.field.voice"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              indexVoices.list.length
                ? react.createElement(TtsSelect, {
                    value: shared.index.voice,
                    options: [["", "—"]].concat(indexVoices.list.map(v => [v, v])),
                    onChange: v => setIndex("voice", v),
                  })
                : indexTextIn("voice", "xxx.wav"),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: refreshIndexVoices,
                  disabled: !!indexVoices.loading,
                },
                indexVoices.loading ? t("index.refreshing") : t("index.refresh"),
              ),
            ),
            indexVoices.error
              ? errorBox(indexVoices.error, {
                  id: "index-voices",
                  field: "index.baseUrl",
                  onRetry: refreshIndexVoices,
                })
              : (indexVoices.exists === false
                  ? t("index.dir.missing", { dir: indexVoices.dir })
                  : (indexVoices.dir && !indexVoices.loading && !indexVoices.list.length
                      ? t("index.dir.empty", { dir: indexVoices.dir })
                      : (!indexVoices.loading && !indexVoices.list.length
                          ? t("index.voices.none")
                          : t("index.field.voice.tip")))),
            "req",
            "index.voice",
          ),
          indexField(
            t("index.upload"),
            react.createElement(UploadZone, {
              accept: ".wav,.mp3,.flac,.m4a,.ogg,audio/*",
              busy: !!(indexUpload && indexUpload.busy),
              busyText: t("index.uploading"),
              label: t("index.upload"),
              onFile: uploadIndexVoice,
            }),
            (indexUpload && (indexUpload.error || indexUpload.ok))
              ? react.createElement(
                  "div",
                  { className: indexUpload.error ? "dsh-tts-error" : "dsh-tts-compact-info dsh-tts-compact-ok" },
                  indexUpload.error || indexUpload.ok,
                )
              : t("index.upload.tip"),
          ),
          indexField(
            t("index.cleanText"),
            react.createElement(TtsSwitch, {
              checked: !!shared.index.cleanText && !shared.rawMarkdown,
              disabled: !!shared.rawMarkdown,
              title: shared.rawMarkdown ? t("index.cleanText.raw") : undefined,
              label: t("index.cleanText"),
              onChange: v => setIndex("cleanText", v),
            }),
            shared.rawMarkdown ? t("index.cleanText.raw") : t("index.cleanText.tip"),
          ),
          indexField(
            t("index.emo.method"),
            indexSelNum("emoControlMethod", EMO_OPTIONS),
            t("index.emo.method.tip"),
          ),
          shared.index.emoControlMethod === 1
            ? indexField(
                t("index.emo.ref"),
                indexTextIn("emoRefPath", "emotion.wav"),
                t("index.emo.ref.tip"),
              )
            : null,
          shared.index.emoControlMethod === 3
            ? indexField(
                t("index.emo.text"),
                indexTextIn("emoText", t("index.emo.text.tip")),
                t("index.emo.text.tip"),
              )
            : null,
          indexField(
            t("index.emo.weight"),
            indexSlider("emoWeight", 0, 1, 0.05, pctFmt),
            t("index.emo.weight.tip"),
          ),
          indexField(
            t("index.emo.random"),
            react.createElement(TtsSwitch, {
              checked: !!shared.index.emoRandom,
              label: t("index.emo.random"),
              onChange: v => setIndex("emoRandom", v),
            }),
            t("index.emo.random.tip"),
          ),
          react.createElement(
            "details",
            { className: "dsh-tts-advanced" },
            react.createElement("summary", null, advSummary(advChangedCount(indexAdvEntries()), t("section.advanced"))),
            advResetRow(advChangedCount(indexAdvEntries()), () => INDEX_ADV_KEYS.forEach(k => setIndex(k, INDEX_DEFAULTS[k]))),
            indexField(
              t("index.field.maxSeg"),
              rangeControl(
                shared.index.maxTextTokensPerSegment,
                v => setIndex("maxTextTokensPerSegment", v),
                20,
                200,
                10,
                v => String(v),
              ),
              t("index.field.maxSeg.tip"),
            ),
            indexField(
              t("index.field.temperature"),
              indexSlider("temperature", 0, 1.5, 0.05, v => String(v)),
              t("index.field.temperature.tip"),
            ),
            indexField(
              t("index.field.topP"),
              indexSlider("topP", 0, 1, 0.05, pctFmt),
              t("index.field.topP.tip"),
            ),
            indexField(
              t("index.field.topK"),
              rangeControl(shared.index.topK, v => setIndex("topK", Math.round(v)), 0, 100, 1, v => String(v)),
              t("index.field.topK.tip"),
            ),
            indexField(
              t("index.field.doSample"),
              react.createElement(TtsSwitch, {
                checked: !!shared.index.doSample,
                label: t("index.field.doSample"),
                onChange: v => setIndex("doSample", v),
              }),
              t("index.field.doSample.tip"),
            ),
            indexField(
              t("index.field.numBeams"),
              rangeControl(shared.index.numBeams, v => setIndex("numBeams", Math.round(v)), 1, 10, 1, v => String(v)),
              t("index.field.numBeams.tip"),
            ),
            indexField(
              t("index.field.lengthPenalty"),
              rangeControl(shared.index.lengthPenalty, v => setIndex("lengthPenalty", v), 0, 2, 0.1, v => String(v)),
              t("index.field.lengthPenalty.tip"),
            ),
            indexField(
              t("index.field.repetitionPenalty"),
              rangeControl(shared.index.repetitionPenalty, v => setIndex("repetitionPenalty", v), 1, 20, 0.5, v => String(v)),
              t("index.field.repetitionPenalty.tip"),
            ),
            indexField(
              t("index.field.maxMelTokens"),
              rangeControl(shared.index.maxMelTokens, v => setIndex("maxMelTokens", Math.round(v)), 100, 3000, 50, v => String(v)),
              t("index.field.maxMelTokens.tip"),
            ),
          ),
        );

        const cosyField = (label, control, note, tag, fieldKey) =>
          react.createElement(
            "div",
            { className: "dsh-tts-field" + (searchHit(label + (note || "")) ? "" : " dsh-tts-hidden"), "data-tts-field": fieldKey || undefined },
            react.createElement(
              "div",
              { className: "dsh-tts-rvc-row" },
              react.createElement(
                "span",
                { className: "dsh-tts-rvc-label" },
                label,
                tagMark(tag),
              ),
              control,
            ),
            note
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-note" },
                  note,
                )
              : null,
          );
        const cosySection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack dsh-tts-rvc" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              react.createElement(StatusDot, { state: providerStatus.cosy }),
              t("section.cosy"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("cosy.short"),
            ),
          ),
          helpFold(
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("cosy.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-title" },
              t("cosy.onboard.title"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("cosy.onboard.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-steps" },
              t("cosy.onboard.steps"),
            ),
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: runDiagnose,
                disabled: (diag && diag.running) || undefined,
              },
              t("diag.run"),
            ),
          ),
          cosyField(
            t("cosy.field.baseUrl"),
            cosyTextIn("baseUrl", "http://127.0.0.1:7890"),
            t("cosy.field.baseUrl.tip"),
            undefined,
            "cosy.baseUrl",
          ),
          servicePanel("cosyvoice"),
          cosyField(
            t("cosy.field.dir"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-dirfield" + (shared.cosy.voicesDir ? "" : " dsh-tts-dirfield-empty"),
                title: shared.cosy.voicesDir || t("dir.notSet"),
                onClick: () => openVoiceDirPicker("cosy"),
              }, react.createElement(
                "span",
                { className: "dsh-tts-dirfield-path" },
                shortPath(shared.cosy.voicesDir, t("dir.notSet")),
              )),
              shared.cosy.voicesDir
                ? react.createElement("button", {
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    onClick: () => {
                      setCosy("voicesDir", "");
                      refreshCosyVoices();
                    },
                  }, "×")
                : null,
            ),
            t("cosy.field.dir.tip"),
          ),
          (shared.cosy.recentVoiceDirs || []).length > 1
            ? react.createElement(
                "div",
                { className: "dsh-tts-recent" },
                react.createElement("div", { className: "dsh-tts-recent-label" }, t("dir.recent")),
                react.createElement(
                  "div",
                  { className: "dsh-tts-recent-list" },
                  shared.cosy.recentVoiceDirs.map((d, i) =>
                    react.createElement(
                      "button",
                      {
                        key: i,
                        type: "button",
                        className: "dsh-tts-btn dsh-tts-btn-secondary",
                        title: d,
                        onClick: () => setCosyVoiceDir(d),
                      },
                      d.split(/[\\/]/).filter(Boolean).slice(-1)[0] || d,
                    ),
                  ),
                ),
              )
            : null,
          cosyField(
            t("cosy.field.voice"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              cosyVoices.list.length
                ? react.createElement(TtsSelect, {
                    value: shared.cosy.voice,
                    options: voicePickRows("cosy", cosyVoices.list),
                    onChange: v => applyPickedVoice("cosy", v),
                    tall: true,
                    menuHeader: cosyVoices.list.length > 12
                      ? react.createElement(TextInput, {
                          className: "dsh-tts-dd-search",
                          value: voicePickQuery,
                          placeholder: t("pair.search"),
                          autoComplete: "off",
                          autoFocus: true,
                          onChange: setVoicePickQuery,
                        })
                      : null,
                  })
                : cosyTextIn("voice", "prompt.wav"),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: refreshCosyVoices,
                  disabled: !!cosyVoices.loading,
                },
                cosyVoices.loading ? t("cosy.refreshing") : t("cosy.refresh"),
              ),
            ),
            cosyVoices.error
              ? errorBox(cosyVoices.error, {
                  id: "cosy-voices",
                  field: "cosy.baseUrl",
                  onRetry: refreshCosyVoices,
                })
              : (cosyVoices.exists === false
                  ? t("cosy.dir.missing", { dir: cosyVoices.dir })
                  : (cosyVoices.dir && !cosyVoices.loading && !cosyVoices.list.length
                      ? t("cosy.dir.empty", { dir: cosyVoices.dir })
                      : (!cosyVoices.loading && !cosyVoices.list.length
                          ? t("cosy.voices.none")
                          : t("cosy.field.voice.tip")))),
            "req",
            "cosy.voice",
          ),
          cosyField(
            t("cosy.upload"),
            react.createElement(UploadZone, {
              accept: ".wav,.mp3,.flac,.m4a,.ogg,audio/*",
              busy: !!(cosyUpload && cosyUpload.busy),
              busyText: t("cosy.uploading"),
              label: t("cosy.upload"),
              onFile: uploadCosyVoice,
            }),
            (cosyUpload && (cosyUpload.error || cosyUpload.ok))
              ? react.createElement(
                  "div",
                  { className: cosyUpload.error ? "dsh-tts-error" : "dsh-tts-compact-info dsh-tts-compact-ok" },
                  cosyUpload.error || cosyUpload.ok,
                )
              : t("cosy.upload.tip"),
          ),
          cosyField(
            t("cosy.field.speed"),
            cosySlider("speed", 0.5, 2.0, 0.1, v => String(v)),
            t("cosy.field.speed.tip"),
          ),
          cosyField(
            t("cosy.field.seed"),
            cosyNum("seed", 1, 0),
            t("cosy.field.seed.tip"),
          ),
          cosyField(
            t("cosy.field.promptText"),
            react.createElement(AutoGrowTextarea, {
              className: "dsh-tts-rvc-input dsh-tts-rvc-textarea",
              minRows: 2,
              maxRows: 3,
              value: shared.cosy.promptText,
              placeholder: t("cosy.field.promptText.placeholder"),
              onChange: v => {
                setCosy("promptText", v);
                saveVoicePairFor("cosy", v);
              },
            }),
            t("cosy.field.promptText.tip"),
            "req",
            "cosy.promptText",
          ),
        );

        const breezeField = (label, control, note, tag, fieldKey) =>
          react.createElement(
            "div",
            { className: "dsh-tts-field" + (searchHit(label + (note || "")) ? "" : " dsh-tts-hidden"), "data-tts-field": fieldKey || undefined },
            react.createElement(
              "div",
              { className: "dsh-tts-rvc-row" },
              react.createElement(
                "span",
                { className: "dsh-tts-rvc-label" },
                label,
                tag === "req"
                  ? react.createElement("span", { className: "dsh-tts-req", "aria-hidden": "true" }, "*")
                  : null,
              ),
              control,
            ),
            note
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-note" },
                  note,
                )
              : null,
          );
        const breezeMode = shared.breeze.voice
          ? (shared.breeze.instruction ? t("breeze.mode.direction") : t("breeze.mode.clone"))
          : (shared.breeze.instruction ? t("breeze.mode.design") : t("breeze.mode.none"));
        const breezeSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack dsh-tts-rvc" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              react.createElement(StatusDot, { state: providerStatus.breeze }),
              t("section.breeze"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("breeze.short"),
            ),
          ),
          helpFold(
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("breeze.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-title" },
              t("breeze.onboard.title"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("breeze.onboard.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-steps" },
              t("breeze.onboard.steps"),
            ),
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: runDiagnose,
                disabled: (diag && diag.running) || undefined,
              },
              t("diag.run"),
            ),
          ),
          breezeField(
            t("breeze.field.baseUrl"),
            breezeTextIn("baseUrl", "http://127.0.0.1:7860"),
            t("breeze.field.baseUrl.tip"),
            undefined,
            "breeze.baseUrl",
          ),
          servicePanel("breeze-tts-2"),
          breezeField(
            t("breeze.field.modelDir"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-dirfield" + (shared.breeze.modelDir ? "" : " dsh-tts-dirfield-empty"),
                title: shared.breeze.modelDir || t("dir.notSet"),
                onClick: () => openVoiceDirPicker("breezeModel"),
              }, react.createElement(
                "span",
                { className: "dsh-tts-dirfield-path" },
                shortPath(shared.breeze.modelDir, t("dir.notSet")),
              )),
              shared.breeze.modelDir
                ? react.createElement("button", {
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    onClick: () => setBreeze("modelDir", ""),
                  }, "×")
                : null,
            ),
            t("breeze.field.modelDir.tip"),
            undefined,
            "breeze.modelDir",
          ),
          breezeField(
            t("breeze.mode"),
            react.createElement("div", { className: "dsh-tts-compact-info" }, breezeMode),
            t("breeze.mode.tip"),
          ),
          breezeField(
            t("breeze.field.dir"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-dirfield" + (shared.breeze.voicesDir ? "" : " dsh-tts-dirfield-empty"),
                title: shared.breeze.voicesDir || t("dir.notSet"),
                onClick: () => openVoiceDirPicker("breeze"),
              }, react.createElement(
                "span",
                { className: "dsh-tts-dirfield-path" },
                shortPath(shared.breeze.voicesDir, t("dir.notSet")),
              )),
              shared.breeze.voicesDir
                ? react.createElement("button", {
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    onClick: () => {
                      setBreeze("voicesDir", "");
                      refreshBreezeVoices();
                    },
                  }, "×")
                : null,
            ),
            t("breeze.field.dir.tip"),
          ),
          (shared.breeze.recentVoiceDirs || []).length > 1
            ? react.createElement(
                "div",
                { className: "dsh-tts-recent" },
                react.createElement("div", { className: "dsh-tts-recent-label" }, t("dir.recent")),
                react.createElement(
                  "div",
                  { className: "dsh-tts-recent-list" },
                  shared.breeze.recentVoiceDirs.map((d, i) =>
                    react.createElement(
                      "button",
                      {
                        key: i,
                        type: "button",
                        className: "dsh-tts-btn dsh-tts-btn-secondary",
                        title: d,
                        onClick: () => setBreezeVoiceDir(d),
                      },
                      d.split(/[\\/]/).filter(Boolean).slice(-1)[0] || d,
                    ),
                  ),
                ),
              )
            : null,
          breezeField(
            t("breeze.field.voice"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              breezeVoices.list.length
                ? react.createElement(TtsSelect, {
                    value: shared.breeze.voice,
                    options: voicePickRows("breeze", breezeVoices.list),
                    onChange: v => applyPickedVoice("breeze", v),
                    tall: true,
                    menuHeader: breezeVoices.list.length > 12
                      ? react.createElement(TextInput, {
                          className: "dsh-tts-dd-search",
                          value: voicePickQuery,
                          placeholder: t("pair.search"),
                          autoComplete: "off",
                          autoFocus: true,
                          onChange: setVoicePickQuery,
                        })
                      : null,
                  })
                : breezeTextIn("voice", "reference.wav"),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: refreshBreezeVoices,
                  disabled: !!breezeVoices.loading,
                },
                breezeVoices.loading ? t("breeze.refreshing") : t("breeze.refresh"),
              ),
            ),
            breezeVoices.error
              ? errorBox(breezeVoices.error, {
                  id: "breeze-voices",
                  field: "breeze.baseUrl",
                  onRetry: refreshBreezeVoices,
                })
              : (breezeVoices.exists === false
                  ? t("breeze.dir.missing", { dir: breezeVoices.dir })
                  : (breezeVoices.dir && !breezeVoices.loading && !breezeVoices.list.length
                      ? t("breeze.dir.empty", { dir: breezeVoices.dir })
                      : (!breezeVoices.loading && !breezeVoices.list.length
                          ? t("breeze.voices.none")
                          : t("breeze.field.voice.tip")))),
            undefined,
            "breeze.voice",
          ),
          breezeField(
            t("breeze.upload"),
            react.createElement(UploadZone, {
              accept: ".wav,.mp3,.flac,.m4a,.ogg,audio/*",
              busy: !!(breezeUpload && breezeUpload.busy),
              busyText: t("breeze.uploading"),
              label: t("breeze.upload"),
              onFile: uploadBreezeVoice,
            }),
            (breezeUpload && (breezeUpload.error || breezeUpload.ok))
              ? react.createElement(
                  "div",
                  { className: breezeUpload.error ? "dsh-tts-error" : "dsh-tts-compact-info dsh-tts-compact-ok" },
                  breezeUpload.error || breezeUpload.ok,
                )
              : t("breeze.upload.tip"),
          ),
          breezeField(
            t("breeze.field.refText"),
            react.createElement(AutoGrowTextarea, {
              className: "dsh-tts-rvc-input dsh-tts-rvc-textarea",
              minRows: 2,
              maxRows: 3,
              value: shared.breeze.refText,
              placeholder: t("breeze.field.refText.placeholder"),
              onChange: v => {
                setBreeze("refText", v);
                saveVoicePairFor("breeze", v);
              },
            }),
            t("breeze.field.refText.tip"),
            undefined,
            "breeze.refText",
          ),
          breezeField(
            t("breeze.field.instruction"),
            react.createElement(AutoGrowTextarea, {
              className: "dsh-tts-rvc-input dsh-tts-rvc-textarea",
              minRows: 2,
              maxRows: 3,
              value: shared.breeze.instruction,
              placeholder: t("breeze.field.instruction.placeholder"),
              onChange: v => setBreeze("instruction", v),
            }),
            t("breeze.field.instruction.tip"),
          ),
          breezeField(
            t("breeze.field.cfg"),
            breezeSlider("cfgScale", 0.5, 6.0, 0.1, v => String(v)),
            t("breeze.field.cfg.tip"),
          ),
          breezeField(
            t("breeze.field.seed"),
            breezeNum("seed", 1, 0),
            t("breeze.field.seed.tip"),
          ),
        );

        // tag: "req" | "opt" — mark the required minority with a red asterisk
        // (GOV.UK / USWDS convention) instead of badging every optional field.
        const gsvTag = tag =>
          tag === "req"
            ? react.createElement(
                "span",
                { className: "dsh-tts-req", "aria-hidden": "true" },
                "*",
              )
            : null;
        // Advanced params are still carried by the host's extraBody JSON
        // string, but the panel exposes ONE control per native /tts field.
        // Unknown keys from an older hand-written JSON survive every edit.
        const gsvAdvObj = () => {
          try {
            const v = JSON.parse(shared.gsv.extraBody || "{}");
            return v && typeof v === "object" && !Array.isArray(v) ? v : {};
          } catch (e) {
            return {};
          }
        };
        const setGsvAdv = (nativeKey, value) => {
          const o = gsvAdvObj();
          o[nativeKey] = value;
          setGsv("extraBody", JSON.stringify(o));
        };
        const gsvAdvVal = (nativeKey, def) => {
          const v = gsvAdvObj()[nativeKey];
          return typeof v === "number" && Number.isFinite(v) ? v : def;
        };
        const gsvAdvBool = (nativeKey, def) => {
          const v = gsvAdvObj()[nativeKey];
          return typeof v === "boolean" ? v : def;
        };
        // Native /tts keys the panel exposes, mapped to GSV_ADV_DEFAULTS.
        const GSV_ADV_NATIVE = {
          top_k: "topK",
          top_p: "topP",
          temperature: "temperature",
          repetition_penalty: "repetitionPenalty",
          batch_size: "batchSize",
          seed: "seed",
          parallel_infer: "parallelInfer",
        };
        const gsvAdvEntries = () => {
          const o = gsvAdvObj();
          return Object.keys(GSV_ADV_NATIVE).map(k => {
            const def = GSV_ADV_DEFAULTS[GSV_ADV_NATIVE[k]];
            return [Object.prototype.hasOwnProperty.call(o, k) ? o[k] : def, def];
          });
        };
        const resetGsvAdv = () => {
          const o = gsvAdvObj();
          for (const k of Object.keys(GSV_ADV_NATIVE)) delete o[k];
          setGsv("extraBody", Object.keys(o).length ? JSON.stringify(o) : "");
        };
        const gsvRange = (nativeKey, def, min, max, step, fmt) =>
          rangeControl(gsvAdvVal(nativeKey, def), v => setGsvAdv(nativeKey, v), min, max, step, fmt);
        const gsvAdvNum = (nativeKey, def, min, max, step) =>
          react.createElement("input", {
            className: "dsh-tts-rvc-input dsh-tts-rvc-input-num",
            type: "number",
            min: min,
            max: max,
            step: step,
            value: gsvAdvVal(nativeKey, def),
            onChange: e => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) setGsvAdv(nativeKey, n);
            },
          });
        const gsvField = (label, control, note, tag, fieldKey) =>
          react.createElement(
            "div",
            { className: "dsh-tts-field" + (searchHit(label + (note || "")) ? "" : " dsh-tts-hidden"), "data-tts-field": fieldKey || undefined },
            react.createElement(
              "div",
              { className: "dsh-tts-rvc-row" },
              react.createElement(
                "span",
                { className: "dsh-tts-rvc-label" },
                label,
                gsvTag(tag),
              ),
              control,
            ),
            note
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-note" },
                  note,
                )
              : null,
          );
        const gsvGptSelected = (gsvModels.gpt || []).find(x => x.path === shared.gsv.gptWeights) || null;
        const gsvSovitsSelected = (gsvModels.sovits || []).find(x => x.path === shared.gsv.sovitsWeights) || null;
        const gsvWeightMismatch = !!(gsvGptSelected && gsvSovitsSelected &&
          !gsvGptSelected.base && !gsvSovitsSelected.base &&
          normSpeaker(gsvGptSelected.speaker) && normSpeaker(gsvSovitsSelected.speaker) &&
          normSpeaker(gsvGptSelected.speaker) !== normSpeaker(gsvSovitsSelected.speaker));
        const gsvSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack dsh-tts-rvc" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              react.createElement(StatusDot, { state: providerStatus.gsv }),
              t("section.gsv"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("gsv.desc"),
            ),
          ),
          // The always-on explainer used to push the first field below the
          // fold; it now lives behind a one-line summary.
          helpFold(
            react.createElement(
              "ol",
              { className: "dsh-tts-steps" },
              [
                t("gsv.help.step1"),
                t("gsv.help.step2"),
                t("gsv.help.step3"),
                t("gsv.help.step4"),
              ].map((text, i) =>
                react.createElement("li", { key: i }, text),
              ),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-help-note" },
              t("gsv.help.note"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-steps" },
              t("gsv.need"),
            ),
          ),
          gsvField(
            t("gsv.field.baseUrl"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement(TextInput, {
                value: shared.gsv.baseUrl,
                placeholder: "http://127.0.0.1:9880",
                autoComplete: "off",
                onChange: v => {
                  // baseUrl is service-class: persist locally + push to the Host
                  shared.gsv.baseUrl = v;
                  setGsvTick(n => n + 1);
                },
                onBlur: e => {
                  const v = String(e.target.value || "").trim();
                  if (v && !/^https?:\/\//i.test(v)) return;
                  setGsv("baseUrl", v || GSV_DEFAULTS.baseUrl);
                },
              }),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: probeGsvService,
                  disabled: !!(gsvProbeState && gsvProbeState.busy) || undefined,
                },
                gsvProbeState && gsvProbeState.busy ? t("gsv.probe.busy") : t("gsv.probe.run"),
              ),
            ),
            t("gsv.field.baseUrl.tip"),
            "req",
            "gsv.baseUrl",
          ),
          gsvProbeState && gsvProbeState.message
            ? react.createElement(
                "div",
                { className: (gsvProbeState.tone === "ok" ? "dsh-tts-compact-info dsh-tts-compact-ok" : "dsh-tts-compact-info") + " dsh-tts-field-note" },
                gsvProbeState.message,
              )
            : null,
          servicePanel("gpt-sovits"),
          // 音色目录：与 Index-TTS2 / CosyVoice 一致，点开目录选择器；
          // 选中目录里的音频可以直接点名字加入音色库。
          gsvField(
            t("gsv.dir.label"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-dirfield" + ((shared.gsv.refsDir || shared.gsv.defaultDir) ? "" : " dsh-tts-dirfield-empty"),
                title: shared.gsv.refsDir || shared.gsv.defaultDir || t("dir.notSet"),
                onClick: () => openVoiceDirPicker("gsv"),
              }, react.createElement(
                "span",
                { className: "dsh-tts-dirfield-path" },
                shortPath(shared.gsv.refsDir || shared.gsv.defaultDir, t("dir.notSet")),
              )),
              shared.gsv.refsDir
                ? react.createElement("button", {
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    onClick: () => {
                      const fallback = shared.gsv.defaultDir || "";
                      saveGsvLibrary({ refsDir: fallback });
                      refreshGsvDir(fallback);
                    },
                  }, "×")
                : null,
            ),
            gsvDirList.error
              ? errorBox(gsvDirList.error, { id: "gsv-dir", field: "gsv.dir", onRetry: () => refreshGsvDir() })
              : t("gsv.dir.tip", { dir: shared.gsv.defaultDir || "…" }),
            undefined,
            "gsv.dir",
          ),
          (shared.gsv.recentDirs || []).length > 1
            ? react.createElement(
                "div",
                { className: "dsh-tts-recent" },
                react.createElement("div", { className: "dsh-tts-recent-label" }, t("dir.recent")),
                react.createElement(
                  "div",
                  { className: "dsh-tts-recent-list" },
                  shared.gsv.recentDirs.map((d, i) =>
                    react.createElement(
                      "button",
                      {
                        key: i,
                        type: "button",
                        className: "dsh-tts-btn dsh-tts-btn-secondary",
                        title: d,
                        onClick: () => {
                          saveGsvLibrary({ refsDir: d, recentDirs: rememberGsvDir(d) });
                          refreshGsvDir(d);
                        },
                      },
                      d.split(/[\\/]/).filter(Boolean).slice(-1)[0] || d,
                    ),
                  ),
                ),
              )
            : null,
          // 音色参考 = 当前音色目录里的音频 + 它的逐字稿。下拉给的是「名字」，
          // 长路径只在 tooltip 里；文件很多时菜单顶部出现搜索框。
          gsvField(
            t("gsv.voice.label"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              gsvDirVoices().length
                ? react.createElement(TtsSelect, {
                    value: shared.gsv.activeVoiceId || "",
                    options: gsvVoiceOptions(),
                    onChange: v => (v ? selectGsvVoice(v) : saveGsvLibrary({ activeVoiceId: "" })),
                    tall: true,
                    menuHeader: gsvDirVoices().length > 12
                      ? react.createElement(TextInput, {
                          className: "dsh-tts-dd-search",
                          value: gsvVoiceQuery,
                          placeholder: t("gsv.voice.search"),
                          autoComplete: "off",
                          autoFocus: true,
                          onChange: setGsvVoiceQuery,
                        })
                      : null,
                  })
                : react.createElement(TextInput, {
                    value: shared.gsv.refAudio,
                    placeholder: t("gsv.field.refAudio.placeholder"),
                    autoComplete: "off",
                    onChange: v => setGsv("refAudio", v),
                  }),
              react.createElement(
                "button",
                { type: "button", className: "dsh-tts-btn dsh-tts-btn-secondary", onClick: () => refreshGsvDir() },
                gsvDirList.loading ? t("gsv.dir.refreshing") : t("gsv.dir.refresh"),
              ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => { setGsvDeleteId(""); setGsvLibOpen(true); },
                },
                t("gsv.voice.manage"),
              ),
            ),
            (gsvMissing || ((gsvVoiceById(shared.gsv.activeVoiceId) || {}).exists === false))
              ? t("gsv.voice.fileMissing")
              : (gsvDirVoices().length === 0
                  ? t("gsv.voice.none")
                  : (shared.gsv.promptText
                      ? t("gsv.field.refAudio.tip")
                      : t("gsv.voice.textMissing"))),
            "req",
            "gsv.refAudio",
          ),
          shared.gsv.activeVoiceId
            ? react.createElement(
                "div",
                { className: "dsh-tts-note" },
                shared.gsv.refAudio,
              )
            : null,
          // 模型权重：扫描安装目录里的 GPT_weights* / SoVITS_weights*，可在不重启
          // 服务的情况下切换（api_v2 /set_gpt_weights + /set_sovits_weights）。
          gsvField(
            t("gsv.field.modelDir"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement("button", {
                type: "button",
                className: "dsh-tts-dirfield" + (shared.gsv.modelDir ? "" : " dsh-tts-dirfield-empty"),
                title: shared.gsv.modelDir || t("dir.notSetModel"),
                onClick: () => openVoiceDirPicker("gsvModel"),
              }, react.createElement(
                "span",
                { className: "dsh-tts-dirfield-path" },
                shortPath(shared.gsv.modelDir, t("dir.notSetModel")),
              )),
              shared.gsv.modelDir
                ? react.createElement("button", {
                    type: "button",
                    className: "dsh-tts-btn dsh-tts-btn-secondary",
                    onClick: () => {
                      saveGsvLibrary({ modelDir: "" });
                      setGsvModels({ loading: false, error: null, dir: "", gpt: [], sovits: [], current: null });
                    },
                  }, "×")
                : null,
            ),
            t("gsv.field.modelDir.tip"),
            undefined,
            "gsv.modelDir",
          ),
          (gsvModels.gpt.length + gsvModels.sovits.length) > 6
            ? react.createElement(
                "div",
                { className: "dsh-tts-weights-search" },
                react.createElement(TextInput, {
                  value: gsvWeightQuery,
                  placeholder: t("gsv.models.search"),
                  autoComplete: "off",
                  onChange: setGsvWeightQuery,
                }),
                gsvWeightQuery
                  ? react.createElement("button", {
                      type: "button",
                      className: "dsh-tts-btn dsh-tts-btn-secondary",
                      onClick: () => setGsvWeightQuery(""),
                    }, t("gsv.models.searchClear"))
                  : null,
              )
            : null,
          gsvField(
            t("gsv.field.gptWeights"),
            react.createElement(TtsSelect, {
              value: shared.gsv.gptWeights || "",
              options: gsvWeightOptions(gsvModels.gpt, shared.gsv.gptWeights, "gpt"),
              onChange: v => setGsv("gptWeights", v),
              onAction: key => toggleGsvWeightFold(key),
              tall: true,
            }),
            t("gsv.field.weights.tip"),
          ),
          gsvField(
            t("gsv.field.sovitsWeights"),
            react.createElement(TtsSelect, {
              value: shared.gsv.sovitsWeights || "",
              options: gsvWeightOptions(gsvModels.sovits, shared.gsv.sovitsWeights, "sovits"),
              onChange: v => setGsv("sovitsWeights", v),
              onAction: key => toggleGsvWeightFold(key),
              tall: true,
            }),
            gsvModels.error
              ? errorBox(gsvModels.error, {
                  id: "gsv-models",
                  field: "gsv.modelDir",
                  onRetry: () => refreshGsvModels(),
                })
              : gsvWeightMismatch
                ? react.createElement(
                    "div",
                    { className: "dsh-tts-error" },
                    t("gsv.models.mismatch", {
                      gpt: gsvGptSelected.speaker,
                      sovits: gsvSovitsSelected.speaker,
                    }),
                  )
                : (!shared.gsv.modelDir
                    ? t("gsv.models.needDir")
                    : (gsvModels.loading
                        ? t("gsv.models.scanning")
                        : ((gsvModels.gpt || []).length || (gsvModels.sovits || []).length
                            ? null
                            : t("gsv.models.empty")))),
          ),
          shared.gsv.modelDir
            ? react.createElement(
                "div",
                { className: "dsh-tts-weights-current" },
                react.createElement("span", { className: "dsh-tts-weights-current-label" }, t("gsv.models.currentLabel")),
                gsvModels.current && gsvModels.current.ok
                  ? react.createElement(
                      "span",
                      {
                        className: "dsh-tts-weights-current-value" + (
                          gsvModels.current.gptExists && gsvModels.current.sovitsExists ? "" : " dsh-tts-weights-current-warn"),
                        title: [gsvModels.current.gpt, gsvModels.current.sovits].filter(Boolean).join("\n"),
                      },
                      [gsvModels.current.gptName, gsvModels.current.sovitsName].filter(Boolean).join("  +  ") || "—",
                      gsvModels.current.version ? "  ·  " + gsvModels.current.version : "",
                      (gsvModels.current.gptExists && gsvModels.current.sovitsExists)
                        ? ""
                        : "  ·  " + t("gsv.models.currentMissing"),
                    )
                  : react.createElement(
                      "span",
                      { className: "dsh-tts-weights-current-value" },
                      gsvModels.loading ? t("gsv.models.scanning") : t("gsv.models.currentUnknown"),
                    ),
              )
            : null,
          react.createElement(
            "div",
            { className: "dsh-tts-weights-actions" },
            react.createElement("button", {
              type: "button",
              className: "dsh-tts-btn dsh-tts-btn-secondary",
              onClick: () => refreshGsvModels(),
              disabled: !!gsvModels.loading || !shared.gsv.modelDir || undefined,
            }, gsvModels.loading ? t("gsv.models.refreshing") : t("gsv.models.refresh")),
            react.createElement("button", {
              type: "button",
              className: "dsh-tts-btn dsh-tts-btn-primary",
              onClick: () => applyGsvWeights(shared.gsv.gptWeights || "", shared.gsv.sovitsWeights || ""),
              disabled: !!(gsvWeights && gsvWeights.busy) || (!shared.gsv.gptWeights && !shared.gsv.sovitsWeights) || undefined,
            }, gsvWeights && gsvWeights.busy ? t("gsv.models.applying") : t("gsv.models.apply")),
            react.createElement("button", {
              type: "button",
              className: "dsh-tts-btn dsh-tts-btn-secondary",
              onClick: useBaseGsvWeights,
              disabled: !!(gsvWeights && gsvWeights.busy) ||
                !(gsvModels.gpt || []).some(x => x.base) ||
                !(gsvModels.sovits || []).some(x => x.base) || undefined,
            }, t("gsv.models.base")),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-compact-info dsh-tts-field-note" },
            t("gsv.models.whyApply"),
          ),
          gsvWeights && gsvWeights.busy
            ? react.createElement(
                "div",
                { className: "dsh-tts-compact-info dsh-tts-field-note" },
                t("gsv.models.applyWait", { sec: gsvApplySec }),
              )
            : null,
          gsvWeights && (gsvWeights.error || gsvWeights.ok)
            ? react.createElement(
                "div",
                { className: (gsvWeights.error ? "dsh-tts-error" : "dsh-tts-compact-info dsh-tts-compact-ok") + " dsh-tts-field-note" },
                gsvWeights.error || gsvWeights.ok,
              )
            : null,
          gsvWeights && gsvWeights.ok && gsvWeights.applied
            ? react.createElement(
                "div",
                { className: "dsh-tts-compact-info dsh-tts-compact-ok dsh-tts-field-note" },
                t("gsv.models.applied", {
                  gpt: String(gsvWeights.applied.gpt || "").split(/[\\/]/).pop() || "—",
                  sovits: String(gsvWeights.applied.sovits || "").split(/[\\/]/).pop() || "—",
                }),
              )
            : null,
          gsvField(
            t("gsv.upload.label"),
            react.createElement(UploadZone, {
              accept: ".wav,.mp3,.flac,.m4a,.ogg,audio/*",
              busy: !!(gsvUpload && gsvUpload.busy),
              busyText: t("gsv.uploading"),
              label: t("gsv.upload.label"),
              onFile: uploadGsvRef,
            }),
            (gsvUpload && (gsvUpload.error || gsvUpload.ok))
              ? react.createElement(
                  "div",
                  { className: gsvUpload.error ? "dsh-tts-error" : "dsh-tts-compact-info dsh-tts-compact-ok" },
                  gsvUpload.error || gsvUpload.ok,
                )
              : t("gsv.upload.tip"),
          ),
          gsvField(
            t("gsv.field.promptText"),
            react.createElement(TextInput, {
              value: shared.gsv.promptText,
              placeholder: t("gsv.field.promptText.placeholder"),
              autoComplete: "off",
              onChange: v => {
                // A transcript belongs to the voice, so edits write through the
                // library entry (or the loose string when no voice is active).
                if (shared.gsv.activeVoiceId) editGsvVoice({ promptText: v });
                else setGsv("promptText", v);
              },
            }),
            t("gsv.field.promptText.tip"),
            "req",
            "gsv.promptText",
          ),
          gsvField(
            t("gsv.field.promptLang"),
            react.createElement(TtsSelect, {
              value: shared.gsv.promptLang,
              options: GSV_PROMPT_LANGS.map(x => [x, x]),
              onChange: v => {
                if (shared.gsv.activeVoiceId) editGsvVoice({ promptLang: v });
                else setGsv("promptLang", v);
              },
            }),
            t("gsv.field.promptLang.tip"),
            "opt",
          ),
          gsvField(
            t("gsv.field.textLang"),
            react.createElement(TtsSelect, {
              value: shared.gsv.textLang,
              options: GSV_LANGS.map(x => [x, x]),
              onChange: v => setGsv("textLang", v),
            }),
            t("gsv.field.textLang.tip"),
            "opt",
          ),
          gsvField(
            t("gsv.field.mediaType"),
            react.createElement(TtsSelect, {
              value: shared.gsv.mediaType,
              options: GSV_MEDIA_TYPES.map(x => [x, x]),
              onChange: v => setGsv("mediaType", v),
            }),
            t("gsv.field.mediaType.tip"),
            "opt",
          ),
          gsvField(
            t("gsv.field.speed"),
            rangeControl(
              shared.gsv.speed,
              v => setGsv("speed", v),
              0.25,
              4,
              0.05,
              v => Number(v).toFixed(2),
            ),
            t("gsv.field.speed.tip"),
            "opt",
          ),
          gsvField(
            t("gsv.field.splitMethod"),
            react.createElement(TtsSelect, {
              value: shared.gsv.splitMethod,
              options: GSV_SPLIT_METHODS.map(x => [x, x]),
              onChange: v => setGsv("splitMethod", v),
            }),
            t("gsv.field.splitMethod.tip"),
            "opt",
          ),
          react.createElement(
            "details",
            { className: "dsh-tts-advanced" },
            react.createElement("summary", null, advSummary(advChangedCount(gsvAdvEntries()), t("section.advanced"))),
            advResetRow(advChangedCount(gsvAdvEntries()), resetGsvAdv),
            gsvField(
              t("gsv.adv.topK"),
              gsvRange("top_k", GSV_ADV_DEFAULTS.topK, 1, 50, 1, v => String(v)),
              t("gsv.adv.topK.tip"),
            ),
            gsvField(
              t("gsv.adv.topP"),
              gsvRange("top_p", GSV_ADV_DEFAULTS.topP, 0, 1, 0.05, v => Number(v).toFixed(2)),
              t("gsv.adv.topP.tip"),
            ),
            gsvField(
              t("gsv.adv.temperature"),
              gsvRange("temperature", GSV_ADV_DEFAULTS.temperature, 0, 1.5, 0.05, v => Number(v).toFixed(2)),
              t("gsv.adv.temperature.tip"),
            ),
            gsvField(
              t("gsv.adv.repetitionPenalty"),
              gsvRange("repetition_penalty", GSV_ADV_DEFAULTS.repetitionPenalty, 0.5, 2, 0.05, v => Number(v).toFixed(2)),
              t("gsv.adv.repetitionPenalty.tip"),
            ),
            gsvField(
              t("gsv.adv.batchSize"),
              gsvRange("batch_size", GSV_ADV_DEFAULTS.batchSize, 1, 20, 1, v => String(v)),
              t("gsv.adv.batchSize.tip"),
            ),
            gsvField(
              t("gsv.adv.seed"),
              gsvAdvNum("seed", GSV_ADV_DEFAULTS.seed, -1, 999999, 1),
              t("gsv.adv.seed.tip"),
            ),
            gsvField(
              t("gsv.adv.parallelInfer"),
              react.createElement(TtsSwitch, {
                checked: gsvAdvBool("parallel_infer", GSV_ADV_DEFAULTS.parallelInfer),
                label: t("gsv.adv.parallelInfer"),
                onChange: v => setGsvAdv("parallel_infer", v),
              }),
              t("gsv.adv.parallelInfer.tip"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-note dsh-tts-adv-note" },
              t("gsv.adv.note"),
            ),
          ),
        );
        const cloudField = (label, control, note, tag, fieldKey) =>
          react.createElement(
            "div",
            { className: "dsh-tts-field", "data-tts-field": fieldKey || undefined },
            react.createElement(
              "div",
              { className: "dsh-tts-rvc-row" },
              react.createElement(
                "span",
                { className: "dsh-tts-rvc-label" },
                label,
                tagMark(tag),
              ),
              control,
            ),
            note
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-note" },
                  note,
                )
              : null,
          );
        const cloudHost = shared.cloudHost || {};        const cloudUsageRows = (cloudUsage && cloudUsage.tiers)
          ? ["standard", "wavenet", "neural2", "chirp3"].map(tier =>
              react.createElement(
                "div",
                { key: tier, className: "dsh-tts-diag-row dsh-tts-usage-row" },
                react.createElement("span", { className: "dsh-tts-diag-name" }, t("cloud.usage." + tier)),
                react.createElement(
                  "span",
                  { className: "dsh-tts-diag-state" },
                  (cloudUsage.tiers[tier].used || 0).toLocaleString() + " / " +
                    (cloudUsage.tiers[tier].limit || 0).toLocaleString() + " " + t("cloud.usage.unit"),
                ),
              ),
            )
          : null;
        const cloudSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack dsh-tts-rvc" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              react.createElement(StatusDot, { state: providerStatus.cloud }),
              t("section.cloud"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("cloud.short"),
            ),
          ),
          helpFold(
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("cloud.desc"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-title" },
              t("cloud.onboard.title"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-onboard-desc" },
              t("cloud.onboard.desc"),
            ),
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-btn dsh-tts-btn-secondary",
                onClick: runDiagnose,
                disabled: (diag && diag.running) || undefined,
              },
              t("diag.run"),
            ),
          ),
          cloudField(
            t("cloud.voice"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement(TtsSelect, {
                value: CLOUD_VOICES.indexOf(shared.cloud.voice) >= 0 ? shared.cloud.voice : "__custom",
                options: CLOUD_VOICES.map(v => [v, v]).concat([[ "__custom", t("cloud.voice.custom") ]]),
                onChange: v => {
                  if (v !== "__custom") setCloud("voice", v);
                },
              }),
              CLOUD_VOICES.indexOf(shared.cloud.voice) >= 0
                ? null
                : react.createElement(TextInput, {
                    value: shared.cloud.voice,
                    placeholder: "cmn-CN-Neural2-A",
                    onChange: v => setCloud("voice", v),
                  }),
            ),
            t("cloud.voice.tip"),
          ),
          cloudField(
            t("cloud.key"),
            react.createElement(TextInput, {
              type: "password",
              value: cloudKey,
              placeholder: t("cloud.key.placeholder"),
              autoComplete: "off",
              clearable: false,
              onChange: v => setCloudKey(v),
              suffix: react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: saveCloudConfig,
                  disabled: !!(cloudSave && cloudSave.busy),
                },
                (cloudSave && cloudSave.busy) ? t("cloud.saving") : t("cloud.save"),
              ),
            }),
            (cloudHost.apiKeySet ? t("cloud.key.saved") + cloudHost.apiKeyTail + "。" : "") + t("cloud.key.tip"),
            "req",
            "cloud.apiKey",
          ),
          cloudField(
            t("cloud.project"),
            react.createElement(TextInput, {
              value: cloudProject === null ? (cloudHost.projectId || "") : cloudProject,
              placeholder: "my-gcp-project",
              autoComplete: "off",
              onChange: v => setCloudProject(v),
            }),
            t("cloud.project.tip"),
          ),
          (cloudSave && (cloudSave.error || cloudSave.ok))
            ? react.createElement(
                "div",
                { className: cloudSave.error ? "dsh-tts-error" : "dsh-tts-compact-info dsh-tts-compact-ok" },
                cloudSave.error || cloudSave.ok,
              )
            : null,
          cloudField(
            t("cloud.test"),
            react.createElement(
              "div",
              { className: "dsh-tts-path" },
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: testCloudKey,
                  disabled: !!(cloudTest && cloudTest.busy) || !cloudHost.apiKeySet,
                },
                (cloudTest && cloudTest.busy) ? t("cloud.testing") : t("cloud.test"),
              ),
              cloudHost.apiKeySet
                ? react.createElement(
                    "button",
                    {
                      type: "button",
                      className: "dsh-tts-btn dsh-tts-btn-danger",
                      onClick: clearCloudKey,
                      disabled: !!(cloudSave && cloudSave.busy),
                    },
                    t("cloud.clear"),
                  )
                : react.createElement("span", { className: "dsh-tts-compact-info" }, t("host.cloudNoKey")),
            ),
            (cloudTest && (cloudTest.error || cloudTest.ok))
              ? react.createElement(
                  "div",
                  { className: cloudTest.error ? "dsh-tts-error" : "dsh-tts-compact-info dsh-tts-compact-ok" },
                  cloudTest.error || cloudTest.ok,
                )
              : t("cloud.voice.tip"),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              t("cloud.usage.title") + (cloudUsage && cloudUsage.month ? " · " + cloudUsage.month : ""),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-preview-row" },
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: refreshCloudUsage,
                  disabled: !!(cloudUsage && cloudUsage.loading),
                },
                (cloudUsage && cloudUsage.loading) ? t("cloud.usage.loading") : t("cloud.usage.refresh"),
              ),
            ),
          ),
          cloudUsage && cloudUsage.error
            ? errorBox(cloudUsage.error, {
                id: "cloud-usage",
                field: "cloud.apiKey",
                onRetry: refreshCloudUsage,
                nextStep: "",
              })
            : null,
          cloudUsageRows,
          react.createElement(
            "div",
            { className: "dsh-tts-module-desc" },
            t("cloud.usage.localNote"),
          ),
        );

        const overlaySection = react.createElement(
          "div",
          { className: "dsh-tts-module", id: "dsh-tts-sec-follow" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              t("overlay.showToggle"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("overlay.showToggle.desc"),
            ),
          ),
          react.createElement(TtsSwitch, {
            checked: !!shared.showReadingOverlay,
            label: t("overlay.showToggle"),
            onChange: v => {
              shared.showReadingOverlay = v;
              saveSettings("display");
              notify();
            },
          }),
        );

        const scrollFollowSection = react.createElement(
          "div",
          { className: "dsh-tts-module" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-title" },
              t("scrollFollow.label"),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-module-desc" },
              t("scrollFollow.desc"),
            ),
          ),
          react.createElement(TtsSwitch, {
            checked: !!shared.showScrollFollow,
            label: t("scrollFollow.label"),
            onChange: v => {
              shared.showScrollFollow = v;
              saveSettings("display");
              notify();
            },
          }),
        );

        // One switch row for the feature, then — only when it is on — the two
        // event rows and the voice picker. A column of 13px labels with native
        // boxes read as a form; the shell nests these as indented rows instead.
        const notifySection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack", id: "dsh-tts-sec-notify" },
          switchRow(
            t("notify.title"),
            t("notify.desc"),
            !!shared.notify.enabled,
            v => {
              shared.notify.enabled = v;
              saveSettings("notify");
              notify();
            },
            t("notify.enabled"),
          ),
          shared.notify.enabled
            ? react.createElement(
                "div",
                { className: "dsh-tts-switch-group" },
                switchRow(
                  t("notify.approval"),
                  null,
                  !!shared.notify.approval,
                  v => {
                    shared.notify.approval = v;
                    saveSettings("notify");
                    notify();
                  },
                  t("notify.approval"),
                ),
                switchRow(
                  t("notify.approvalResult"),
                  null,
                  !!shared.notify.approvalResult,
                  v => {
                    shared.notify.approvalResult = v;
                    saveSettings("notify");
                    notify();
                  },
                  t("notify.approvalResult"),
                ),
                react.createElement(
                  "div",
                  { className: "dsh-tts-rvc-row" },
                  react.createElement(
                    "span",
                    { className: "dsh-tts-rvc-label" },
                    t("notify.voice"),
                  ),
                  react.createElement(TtsSelect, {
                    value: shared.notify.voice,
                    options: VOICES
                      .filter(v => !shared.removedVoices.has(v[0]))
                      .map(v => [v[0], v[1]]),
                    onChange: v => {
                      shared.notify.voice = v;
                      saveSettings("notify");
                      notify();
                    },
                  }),
                ),
              )
            : null,
        );
        // ---- sticky section nav ----
        // The panel is long (provider card + reading + notify + preprocess +
        // preview); a pill row pinned under the dialog header jumps anywhere.
        // Anchors are plain DOM ids on the section roots (scroll-margin-top in
        // CSS clears the sticky bar's own height).
        // Provider capability table for the preview action: only engine-level
        // required fields live here (no user/model/path assumptions).
        const previewMissing = [];
        {
          const need = (field, label) => {
            if (!String(label || "").trim()) return;
            previewMissing.push({ field, label });
          };
          if (provider === "rvc") {
            if (!String(shared.rvc.model || "").trim()) need("rvc.model", t("field.modelPath"));
          } else if (provider === "index-tts2") {
            if (!String(shared.index.voice || "").trim()) need("index.voice", t("index.field.voice"));
          } else if (provider === "cosyvoice") {
            if (!String(shared.cosy.voice || "").trim()) need("cosy.voice", t("cosy.field.voice"));
            if (!String(shared.cosy.promptText || "").trim()) need("cosy.promptText", t("cosy.field.promptText"));
          } else if (provider === "breeze-tts2") {
            const hasVoice = !!String(shared.breeze.voice || "").trim();
            const hasRefText = !!String(shared.breeze.refText || "").trim();
            const hasInstruction = !!String(shared.breeze.instruction || "").trim();
            if (hasVoice && !hasRefText) need("breeze.refText", t("breeze.field.refText"));
            if (!hasVoice && !hasInstruction) need("breeze.voice", t("breeze.field.voice"));
          } else if (provider === "gpt-sovits") {
            if (!String(shared.gsv.refAudio || "").trim()) need("gsv.refAudio", t("gsv.voice.label"));
            if (!String(shared.gsv.promptText || "").trim()) need("gsv.promptText", t("gsv.field.promptText"));
          } else if (provider === "google-cloud-tts") {
            if (!(cloudHost && cloudHost.apiKeySet)) need("cloud.apiKey", t("cloud.key"));
          }
        }
        const previewReady = previewMissing.length === 0;
        const focusPreviewField = field => {
          const el = document.querySelector('[data-tts-field="' + String(field || "").replace(/"/g, '') + '"]');
          if (!el) return;
          el.scrollIntoView({ behavior: ttsPrefersReducedMotion() ? "auto" : "smooth", block: "center" });
          el.classList.add("dsh-tts-field-flash");
          setTimeout(() => el.classList.remove("dsh-tts-field-flash"), 1400);
        };
        const previewMissingNote = () =>
          previewReady
            ? null
            : react.createElement(
                "div",
                { className: "dsh-tts-preview-missing" },
                t("preview.missing"),
                previewMissing.map(m =>
                  react.createElement(
                    "button",
                    {
                      key: m.field,
                      type: "button",
                      className: "dsh-tts-preview-chip",
                      onClick: () => focusPreviewField(m.field),
                    },
                    m.label,
                  ),
                ),
              );
        const previewBar = react.createElement(
          "div",
          { className: "dsh-tts-preview-bar" },
          react.createElement("input", {
            className: "dsh-tts-preview-input dsh-tts-preview-bar-input",
            value: preview,
            "aria-label": t("preview.text"),
            placeholder: t("preview.text"),
            onChange: e => setPreviewText(e.target.value),
          }),
          react.createElement(
            TtsButton,
            {
              variant: "primary",
              onClick: onPreview,
              disabled: (!previewReady && !isPreviewPlaying) || undefined,
              title: previewReady ? t("preview.play") : t("preview.missing"),
            },
            isPreviewPlaying ? t("preview.stop") : "▶ " + t("preview.play"),
          ),
        );
        // Preview lives in its own card next to the engine/voice controls, not
        // permanently pinned in the sticky toolbar. Errors stay in this card;
        // chunk progress renders through TtsPreviewStatus so only that line
        // subscribes to high-frequency progress notifications.
        const previewStatus = react.createElement(TtsPreviewStatus, { playing: isPreviewPlaying });
        const previewSection = react.createElement(
          "div",
          { className: "dsh-tts-module dsh-tts-module-stack", id: "dsh-tts-preview" },
          react.createElement(
            "div",
            { className: "dsh-tts-module-info" },
            react.createElement("div", { className: "dsh-tts-module-title" }, t("preview.title")),
            react.createElement("div", { className: "dsh-tts-module-desc" }, t("preview.desc")),
          ),
          previewBar,
          previewMissingNote(),
          previewStatus,
          error
            ? errorBox(error, {
                id: "preview",
                field: previewMissing.length ? previewMissing[0].field : undefined,
                nextStep: previewMissing.length ? "" : undefined,
              })
            : null,
        );
        // Auto-save indicator: timestamp + which settings group was written.
        // Literal t() calls (not a dynamic key) keep the i18n dead-key guard
        // honest: every scope string here is really used.
        const saveScopeText = () => {
          switch (lastSavedScope) {
            case "rvc": return t("save.scope.rvc");
            case "index": return t("save.scope.index");
            case "cosy": return t("save.scope.cosy");
            case "breeze": return t("save.scope.breeze");
            case "gsv": return t("save.scope.gsv");
            case "cloud": return t("save.scope.cloud");
            case "provider": return t("save.scope.provider");
            case "voice": return t("save.scope.voice");
            case "read": return t("save.scope.read");
            case "notify": return t("save.scope.notify");
            case "preprocess": return t("save.scope.preprocess");
            case "display": return t("save.scope.display");
            case "reset": return t("save.scope.reset");
            default: return "";
          }
        };
        const savedAtText = lastSavedAt
          ? (() => {
              const d = new Date(lastSavedAt);
              const pad = v => String(v).padStart(2, "0");
              const time = pad(d.getHours()) + ":" + pad(d.getMinutes());
              const scope = saveScopeText();
              return scope
                ? t("save.savedWhat", { scope, time })
                : t("save.savedAt", { time });
            })()
          : "";
        // Keyed by timestamp so every save remounts the chip and replays its
        // fade-out animation; it never participates in sticky layout.
        const saveIndicator = savedAtText
          ? react.createElement(
              "div",
              {
                key: lastSavedAt || 0,
                className: "dsh-tts-saved",
                title: t("save.tip"),
                role: "status",
              },
              savedAtText,
            )
          : null;
        const jumpToSection = id => {
          const el = document.getElementById(id);
          if (!el) return;
          if (el.tagName === "DETAILS") el.open = true;
          setActiveSection(id);
          // Defer one tick: TtsSelect refocuses its trigger right after
          // onChange, and a synchronous focus cancels the smooth scroll.
          setTimeout(() => {
            try { el.scrollIntoView({ behavior: ttsPrefersReducedMotion() ? "auto" : "smooth", block: "start" }); } catch (e) {}
          }, 0);
        };
        const sectionNav = react.createElement(TtsSelect, {
          className: "dsh-tts-nav-dd",
          label: t("nav.jump"),
          value: activeSection,
          // TtsSelect options are [value, label]; the nav list is [label, id].
          options: navSections.map(([label, id]) => [id, label]),
          onChange: id => jumpToSection(id),
        });
        // Settings search box: filters every field by keyword (see searchHit in
        // the field helpers). Lives in the same sticky toolbar row as the
        // section jump picker so both stay put while the panel scrolls.
        const searchBox = react.createElement(TextInput, {
          value: search,
          placeholder: t("search.placeholder"),
          clearable: true,
          className: "dsh-tts-search",
          onChange: setSearch,
        });
        // ---- global drag & drop ----
        // Window-level file receiving (the official composer does the same):
        // while a file is dragged anywhere over the panel and the current
        // provider accepts reference audio (Index-TTS2 / CosyVoice), the whole
        // panel highlights and a drop uploads it — not just the dedicated zone.
        // The inner UploadZone stops propagation on its own drop, so dropping on
        // the zone never double-fires this handler.
        const AUDIO_EXTS = AUDIO_UPLOAD_EXTS;
        const onPanelDragOver = e => {
          if (provider !== "index-tts2" && provider !== "cosyvoice" && provider !== "breeze-tts2") return;
          const dt = e.dataTransfer;
          if (!dt || (dt.types && Array.prototype.indexOf.call(dt.types, "Files") < 0)) return;
          // don't double-highlight when already over the dedicated zone
          if (e.target && e.target.closest && e.target.closest(".dsh-tts-dropzone")) return;
          e.preventDefault();
          setDragOverProvider(true);
        };
        const onPanelDragLeave = e => {
          const root = e.currentTarget;
          if (e.relatedTarget && root.contains(e.relatedTarget)) return;
          setDragOverProvider(false);
        };
        const onPanelDrop = e => {
          e.preventDefault();
          e.stopPropagation();
          // The shell's document-level drop overlay tracks its own drag depth
          // and only resets on drop/dragleave/dragend. Our stopPropagation
          // hides the drop from it, so send the reset explicitly or the mask
          // stays on screen.
          try { window.dispatchEvent(new Event("dragend")); } catch (err) {}
          setDragOverProvider(false);
          if (provider !== "index-tts2" && provider !== "cosyvoice" && provider !== "breeze-tts2") return;
          const files = e.dataTransfer && e.dataTransfer.files;
          const f = files && files[0];
          if (!f) return;
          const ext = String(f.name || "").split(".").pop().toLowerCase();
          if (AUDIO_EXTS.indexOf(ext) < 0) return;
          if (provider === "index-tts2") uploadIndexVoice(f);
          else if (provider === "breeze-tts2") uploadBreezeVoice(f);
          else uploadCosyVoice(f);
        };
        return react.createElement(
          "div",
          {
            className: "dsh-tts-settings",
            onDragOver: onPanelDragOver,
            onDragLeave: onPanelDragLeave,
            onDrop: onPanelDrop,
          },
          react.createElement(
            "div",
            { className: "dsh-tts-sticky" },
            react.createElement(
              "div",
              { className: "dsh-tts-toolbar" },
              searchBox,
              sectionNav,
            ),
            saveIndicator,
          ),
          dragOverProvider
            ? react.createElement(
                "div",
                { className: "dsh-tts-dropoverlay" },
                react.createElement(
                  "div",
                  { className: "dsh-tts-dropoverlay-inner" },
                  t("upload.dropHere"),
                ),
              )
            : null,
          react.createElement(
            "div",
            { className: "dsh-tts-module" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                t("lang.label"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                I18N.lang === "auto" ? t("lang.modeAuto") : t("lang.modeManual"),
              ),
            ),
            react.createElement(TtsSelect, {
              className: "dsh-tts-dd-lang",
              value: lang,
              options: [
                ["auto", t("lang.auto")],
                ["zh", t("lang.zh")],
                ["en", t("lang.en")],
              ],
              onChange: v => changeLang(v),
            }),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-module", id: "dsh-tts-sec-provider" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                react.createElement(StatusDot, { state: providerStatus[providerStatusKey(provider)] }),
                t("provider.label"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                // One short line for the selected provider only — the old
                // all-providers paragraph ran to eight lines and wrecked the
                // row height. Written as literal t() calls (not a computed
                // key) so the i18n dead-key scanner can see them.
                provider === "rvc" ? t("provider.help.rvc")
                  : provider === "index-tts2" ? t("provider.help.index")
                  : provider === "cosyvoice" ? t("provider.help.cosy")
                  : provider === "breeze-tts2" ? t("provider.help.breeze")
                  : provider === "google-cloud-tts" ? t("provider.help.cloud")
                  : provider === "gpt-sovits" ? t("provider.help.gsv")
                  : t("provider.help.edge"),
              ),
            ),
            react.createElement(TtsSelect, {
              className: "dsh-tts-dd-provider",
              wide: true,
              value: provider,
              options: [
                ["__sep", t("provider.kind.online")],
                ["edge-tts", "Edge TTS", t("provider.kind.online")],
                ["google-cloud-tts", t("provider.cloud"), t("provider.kind.online")],
                ["__sep", t("provider.kind.local")],
                ["rvc", t("provider.rvc"), t("provider.kind.local")],
                ["index-tts2", t("provider.index"), t("provider.kind.local")],
                ["cosyvoice", t("provider.cosy"), t("provider.kind.local")],
                ["breeze-tts2", t("provider.breeze"), t("provider.kind.local")],
                ["gpt-sovits", t("provider.gsv"), t("provider.kind.local")],
              ],
              onChange: v => changeProvider(v),
            }),
          ),
          // Provider-specific config sits directly under the provider picker.
          // It used to render after Reset (600px down), so switching provider
          // looked like nothing happened.
          profileSection,
          provider === "rvc" ? rvcSection : null,
          provider === "rvc" ? packSection() : null,
          provider === "index-tts2" ? indexSection : null,
          provider === "cosyvoice" ? cosySection : null,
          provider === "breeze-tts2" ? breezeSection : null,
          voiceDirPickerLayer(),
          gsvLibLayer(),
          provider === "gpt-sovits" ? gsvSection : null,
          provider === "google-cloud-tts" ? soundSection : null,
          provider === "google-cloud-tts" ? cloudSection : null,
          provider !== "rvc" && provider !== "index-tts2" && provider !== "cosyvoice" && provider !== "breeze-tts2" && provider !== "google-cloud-tts" && provider !== "gpt-sovits"
            ? react.createElement(
                "div",
                { className: "dsh-tts-module" },
                react.createElement(
                  "div",
                  { className: "dsh-tts-module-info" },
                  react.createElement(
                    "div",
                    { className: "dsh-tts-module-title" },
                    t("field.voice"),
                  ),
                  react.createElement(
                    "div",
                    { className: "dsh-tts-module-desc" },
                    t("field.voice.tip"),
                  ),
                ),
                react.createElement(TtsSelect, {
                  className: "dsh-tts-dd-voice",
                  wide: true,
                  value: voice,
                  options: voiceOptions,
                  onChange: v => changeVoice(v),
                }),
              )
            : null,
          previewSection,
          provider === "index-tts2" || provider === "cosyvoice" || provider === "breeze-tts2" || provider === "google-cloud-tts" || provider === "gpt-sovits" ? null : soundSection,
          diagModule(),
          overlaySection,
          scrollFollowSection,
          notifySection,
          // ---- provider discovery / candidate library (stage 1+2) ----
          // Collapsed by default: it is a setup-time tool, not part of the
          // everyday provider controls above.
          react.createElement(
            "details",
            { className: "dsh-tts-fold", id: "dsh-tts-sec-disc" },
            react.createElement(
              "summary",
              null,
              react.createElement(
                "div",
                { className: "dsh-tts-module-info" },
                react.createElement(
                  "div",
                  { className: "dsh-tts-module-title" },
                  t("disc.title"),
                ),
                react.createElement(
                  "div",
                  { className: "dsh-tts-module-desc" },
                  t("disc.desc"),
                ),
              ),
              react.createElement(
                "span",
                { className: "dsh-tts-fold-hint" },
                react.createElement("span", { className: "dsh-tts-fold-open-hint" }, t("disc.fold.open")),
                react.createElement("span", { className: "dsh-tts-fold-close-hint" }, t("disc.fold.close")),
              ),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-fold-body" },
              react.createElement(DiscoverySection, {
                onServiceStarted: provider => markProviderStatus(providerStatusKey(provider), "ok"),
              }),
            ),
          ),
          // ---- text preprocessing rules (issue #6) ----
          react.createElement(
            "div",
            { className: "dsh-tts-module dsh-tts-module-stack", id: "dsh-tts-sec-prep" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                t("prep.title"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                t("prep.desc"),
              ),
            ),
            shared.preprocess.length
              ? react.createElement(
                  "div",
                  { className: "dsh-tts-prep-list" },
                  shared.preprocess.map((rule, i) => {
                    const patternOk =
                      typeof rule.pattern === "string" && rule.pattern === ""
                        ? true
                        : !!compilePreprocessRule(rule);
                    const setRule = (key, value) => {
                      shared.preprocess[i][key] = value;
                      saveSettings("preprocess");
                      repaintPrep();
                    };
                    return react.createElement(
                      "div",
                      {
                        key: i,
                        className: "dsh-tts-prep-row",
                        "data-invalid": patternOk ? "false" : "true",
                      },
                      react.createElement(TextInput, {
                        className: "dsh-tts-prep-pattern",
                        value: rule.pattern,
                        "aria-label": t("prep.pattern"),
                        placeholder: t("prep.patternPh"),
                        onChange: v => setRule("pattern", v),
                      }),
                      react.createElement(TextInput, {
                        className: "dsh-tts-prep-replace",
                        value: rule.replace,
                        "aria-label": t("prep.replace"),
                        placeholder: t("prep.replacePh"),
                        onChange: v => setRule("replace", v),
                      }),
                      react.createElement(TtsSwitch, {
                        checked: rule.enabled !== false,
                        label: t("prep.pattern") + " " + (i + 1),
                        onChange: v => setRule("enabled", v),
                      }),
                      react.createElement(
                        "button",
                        {
                          type: "button",
                          className: "dsh-tts-btn dsh-tts-btn-secondary",
                          "aria-label": t("prep.remove"),
                          title: t("prep.remove"),
                          onClick: () => {
                            shared.preprocess.splice(i, 1);
                            saveSettings("preprocess");
                            repaintPrep();
                          },
                        },
                        t("prep.remove"),
                      ),
                      patternOk
                        ? null
                        : react.createElement(
                            "span",
                            { className: "dsh-tts-prep-invalid" },
                            t("prep.invalid"),
                          ),
                    );
                  }),
                )
              : react.createElement(
                  "div",
                  { className: "dsh-tts-prep-empty" },
                  t("prep.empty"),
                ),
            react.createElement(
              "div",
              { className: "dsh-tts-prep-actions" },
              shared.preprocess.length < PREPROCESS_MAX_RULES
                ? react.createElement(
                    "button",
                    {
                      type: "button",
                      className: "dsh-tts-btn dsh-tts-btn-secondary",
                      onClick: () => {
                        shared.preprocess.push({ pattern: "", replace: "", enabled: true });
                        saveSettings("preprocess");
                        repaintPrep();
                      },
                    },
                    t("prep.add"),
                  )
                : react.createElement(
                    "span",
                    { className: "dsh-tts-prep-hint" },
                    t("prep.max"),
                  ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => {
                    if (shared.preprocess.length >= PREPROCESS_MAX_RULES) return;
                    shared.preprocess.push({ pattern: "（[^）]*）", replace: "", enabled: true });
                    saveSettings("preprocess");
                    repaintPrep();
                  },
                },
                t("prep.tplZh"),
              ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: () => {
                    if (shared.preprocess.length >= PREPROCESS_MAX_RULES) return;
                    shared.preprocess.push({ pattern: "\\([^)]*\\)", replace: "", enabled: true });
                    saveSettings("preprocess");
                    repaintPrep();
                  },
                },
                t("prep.tplEn"),
              ),
            ),
            // Live before/after of the rules against a sample sentence, so a
            // broken pattern is visible without starting a real read.
            react.createElement(
              "div",
              { className: "dsh-tts-callout dsh-tts-prep-test" },
              react.createElement(
                "div",
                { className: "dsh-tts-prep-test-label" },
                t("prep.testTitle") + "：" + t("prep.testIn"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-prep-test-out" },
                applyPreprocess(t("prep.testIn")) || t("prep.testEmpty"),
              ),
            ),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-module" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                t("read.raw"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                t("read.rawTip"),
              ),
            ),
            react.createElement(TtsSwitch, {
              checked: !!shared.rawMarkdown,
              label: t("read.raw"),
              onChange: v => {
                shared.rawMarkdown = v;
                saveSettings("display");
                notify();
              },
            }),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-module dsh-tts-reset", id: "dsh-tts-sec-data" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                t("settings.dataDir"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                dataDir ? dataDir + " · " + t("settings.dataDirTip") : t("settings.dataDirTip"),
                cacheInfo
                  ? " · " + t("settings.cacheLine", { files: cacheInfo.files, size: fmtBytes(cacheInfo.bytes) })
                  : null,
              ),
            ),
            react.createElement(
              "div",
              { className: "dsh-tts-disc-actions" },
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: openDataDir,
                },
                t("settings.openDataDir"),
              ),
              react.createElement(
                "button",
                {
                  type: "button",
                  className: "dsh-tts-btn dsh-tts-btn-secondary",
                  onClick: askClearCache,
                  disabled: !cacheInfo || !cacheInfo.files || undefined,
                },
                t("settings.cacheClear"),
              ),
            ),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-module dsh-tts-reset" },
            react.createElement(
              "div",
              { className: "dsh-tts-module-info" },
              react.createElement(
                "div",
                { className: "dsh-tts-module-title" },
                t("settings.reset"),
              ),
              react.createElement(
                "div",
                { className: "dsh-tts-module-desc" },
                resetArmed ? t("settings.resetWarn") : (resetMsg || " "),
              ),
            ),
            react.createElement(
              "button",
              {
                type: "button",
                className: "dsh-tts-btn " + (resetArmed ? "dsh-tts-btn-danger dsh-tts-btn-armed" : "dsh-tts-btn-secondary"),
                onClick: onResetClick,
              },
              resetArmed ? t("settings.resetConfirm") : t("settings.reset"),
            ),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-footnote" },
            t("footnote"),
          ),
          react.createElement(
            "div",
            { className: "dsh-tts-footnote" },
            t("report.hint.lead"),
            react.createElement(
              "a",
              {
                href: "https://github.com/1624318455/dsh-plugin-tts/issues",
                target: "_blank",
                rel: "noreferrer",
              },
              "https://github.com/1624318455/dsh-plugin-tts/issues",
            ),
            t("report.hint.tail"),
          ),
          picker
            ? react.createElement("div", {
                className: "dsh-tts-overlay",
                onClick: () => setPicker(null),
              })
            : null,
        );
      }
      // ---- voice settings panel: register on every host slot that can carry it ----
      // Three shells are in the wild:
      //  a) the standard shell declares `settings.plugins.tab`
      //     (Settings → Plugins → Voice), through
      //     @deepseek-ai/dsh-client-ui-settings-plugins;
      //  b) some desktop builds (DSH NEXT, @deepseek-ai/dsh 0.2.2-rc.x) ship a
      //     self-drawn Plugins page that never declares that slot and instead
      //     dispatches `plugins.bundle.config` once per installed bundle, keyed
      //     by the package name;
      //  c) those same builds have no plugins tab inside the Settings dialog at
      //     all, so the panel also needs a first-level `settings.section` page
      //     (see the registration below) or users find nothing under Settings.
      // Registering only on (a) is a silent no-op under (b)/(c): the panel
      // exists nowhere and the plugin looks installed-but-unconfigurable
      // (issue #9).
      const BUNDLE_SLOT = "plugins.bundle.config";
      function slotDeclared(name) {
        try {
          if (slots && typeof slots.specDynamic === "function") {
            // undefined while the slot is undeclared (spec: "empty while
            // undeclared"), so this is exact rather than a heuristic.
            return slots.specDynamic(name) !== undefined;
          }
          if (slots && typeof slots.declarationEpoch === "function") {
            return slots.declarationEpoch(name) > 0;
          }
        } catch (e) { /* fall through: unknown service shape */ }
        // Older service without either probe: never assume a declaration.
        return false;
      }
      function tabSlotDeclared() {
        return slotDeclared("settings.plugins.tab");
      }
      // Bundle-card copy of the same panel. Null when the host declares the
      // settings tab, so a shell offering BOTH slots still shows ONE panel
      // instead of two live copies of the same toggles.
      function BundleConfigPanel(props) {
        if (tabSlotDeclared()) return null;
        return react.createElement(VoiceSettingsPanel, props);
      }
      slots.inject("settings.plugins.tab", () =>
        slots.register(
          {
            name: "settings.plugins.tab",
            key: "tts",
            id: "tts",
            order: 20,
            label: () => t("tab.voice"),
          },
          VoiceSettingsPanel,
        ),
      );
      // ---- top-level Settings page for shells that have no plugins tab ----
      // dsh 0.2.2-rc.x keeps the plugin page outside the Settings dialog and
      // never declares `settings.plugins.tab`, so a tab-only registration
      // leaves the voice panel with no discoverable entry (users open Settings
      // and find nothing). Put it at the first level there instead — the same
      // rank as General / Models / Agent presets. order 25 sits right after
      // "Agent presets" (20) and before the market's "Plugins market" (40).
      // Shells that DO declare the tab keep the old location only, so the
      // panel never shows up twice.
      try {
        if (!tabSlotDeclared()) {
          slots.inject("settings.section", () => {
            // A legacy shell may declare the tab only when its own settings
            // shell mounts. Re-check here so that shell still gets one entry.
            if (tabSlotDeclared()) return () => {};
            return slots.register(
              {
                name: "settings.section",
                id: "tts",
                order: 25,
                label: () => t("tab.voice"),
              },
              VoiceSettingsPanel,
            );
          });
        }
      } catch (e) {
        // Never take client boot down for a missing slot: worst case the panel
        // stays on the bundle card.
        try { console.warn("[tts] settings section slot unavailable: " + String((e && e.message) || e)); } catch (e2) {}
      }
      // Custom nav icon for the first-level Settings page. The slot expects a
      // component (size/active props), so an <img> with the project logo works;
      // shells without the slot simply keep their default glyph.
      try {
        if (!tabSlotDeclared()) {
          slots.inject("settings.section.icon", () =>
            slots.register(
              { name: "settings.section.icon", id: "tts", order: 25, label: "" },
              TtsSectionIcon,
            ),
          );
        }
      } catch (e) {
        try { console.warn("[tts] settings icon slot unavailable: " + String((e && e.message) || e)); } catch (e2) {}
      }
      // Never let a missing slot definition break client boot: `inject` is the
      // only call here that touches host machinery this plugin does not own.
      // A throw would take the whole client bundle down (the "DSH won't open"
      // failure mode), which is far worse than a missing settings card.
      try {
        slots.inject(BUNDLE_SLOT, () =>
          slots.register({ name: BUNDLE_SLOT, key: "@memef1f1y/dsh-plugin-tts" }, BundleConfigPanel),
        );
      } catch (e) {
        try { console.warn("[tts] bundle config slot unavailable: " + String((e && e.message) || e)); } catch (e2) {}
      }
    };

    exports.inject = inject;
    exports.apply = apply;
    return module.exports;
  },
});
