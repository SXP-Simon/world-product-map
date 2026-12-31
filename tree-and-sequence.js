/**
 * Plain-language Cross-Platform Action Sequences + Single-Focus Command & Interface Tree.
 *
 * Writing rule:
 * - Surface labels speak human scenarios (what happens & why), never unexplained internal acronyms.
 * - Concrete commands, function names, and exact source line links live cleanly in the step
 *   inspector code box and the slide-over technical drawer.
 */
import { glyph, platformIconSvg } from "./brand-icons.js";
import { esc, ghLink } from "./drawer.js";

// ---------------------------------------------------------------------------
// 1. Platform-Specific Adapter Profiles (plain surface copy + exact code links)
// ---------------------------------------------------------------------------
export const PLATFORM_L2_PROFILES = {
  qq: {
    id: "qq",
    label: "QQ",
    lane0: "QQ 群 / 私聊",
    lane1: "QQ 适配层",
    inTrigger: "用户发图片或文件",
    inTriggerSub: "收到群聊 / 私聊附件",
    inTriggerFile: "src/transports/qq/qq-gateway.ts",
    inTriggerLine: 381,
    inDownload: "下载保存到本机目录",
    inDownloadSub: "记录本机路径供后续使用",
    inDownloadCode: "qq-transport.ts:508 → downloadAttachment() → 落盘并写入 localPath",
    inDownloadFile: "src/transports/qq/qq-transport.ts",
    inDownloadLine: 508,
    outUpload: "安全复核并上传文件",
    outUploadSub: "转为 QQ 媒体资源凭证",
    outUploadCode: "POST /v2/groups/:id/files { file_type: 1|3|4, file_data: base64 }",
    outUploadFile: "src/transports/qq/qq-transport.ts",
    outUploadLine: 566,
    outSend: "发回原群并记下消息 ID",
    outSendSub: "超时自动切换为主动发送",
    outSendCode: "POST /v2/groups/:id/messages { msg_type: 7, media: { file_info } }",
    outSendFile: "src/transports/qq/qq-transport.ts",
    outSendLine: 597,
    chatIn: "群里 @机器人 提问",
    chatInSub: "自动清理表情与 @ 编号",
    chatInFile: "src/engine/normalizers/qq.ts",
    chatInLine: 1,
    chatOut: "把结果发回 QQ 群",
    chatOutSub: "超时自动降级主动发，不丢回复",
    note: "QQ 原路回复有 5 分钟时效，超时后会自动切换为主动发送；普通文件受 QQ 官方群权限限制，图片发送最稳定。",
  },
  feishu: {
    id: "feishu",
    label: "飞书",
    lane0: "飞书群 / 话题",
    lane1: "飞书适配层",
    inTrigger: "用户发图片或文件",
    inTriggerSub: "收到群聊 / 话题附件",
    inTriggerFile: "src/transports/feishu/feishu-transport.ts",
    inTriggerLine: 1,
    inDownload: "拉取附件保存到本机",
    inDownloadSub: "顺带补全发言人真名",
    inDownloadCode: "GET /open-apis/im/v1/messages/:id/resources/:file_key → localPath",
    inDownloadFile: "src/transports/feishu/feishu-transport.ts",
    inDownloadLine: 1,
    outUpload: "安全复核并上传文件",
    outUploadSub: "按扩展名换取飞书资源 key",
    outUploadCode: "uploadFeishuImage() / feishuFileTypeOf(name) → im/v1/images|files",
    outUploadFile: "src/transports/feishu/feishu-api.ts",
    outUploadLine: 197,
    outSend: "发回原群或话题",
    outSendSub: "支持卡片与按钮交互",
    outSendCode: "POST /open-apis/im/v1/messages { msg_type: 'image'|'file'|'interactive' }",
    outSendFile: "src/transports/feishu/feishu-api.ts",
    outSendLine: 197,
    chatIn: "群或话题里 @机器人",
    chatInSub: "自动识别编辑、撤回与群成员真名",
    chatInFile: "src/transports/feishu/feishu-enrichment.ts",
    chatInLine: 1,
    chatOut: "回复到原话题或更新卡片",
    chatOutSub: "长任务可原地刷新进度",
    note: "飞书支持直接拉取群历史、话题回复与按钮卡片；若未开通群成员读取权限，会自动保留原始 ID 不报错。",
  },
  discord: {
    id: "discord",
    label: "Discord",
    lane0: "Discord 频道 / 子区",
    lane1: "Discord 适配层",
    inTrigger: "用户发图片或文件",
    inTriggerSub: "收到频道 / 子区附件",
    inTriggerFile: "src/transports/discord/discord-gateway.ts",
    inTriggerLine: 1,
    inDownload: "下载附件保存到本机",
    inDownloadSub: "记录本机路径供后续使用",
    inDownloadCode: "discord-gateway.ts → downloadAttachment(cdnUrl) → localPath",
    inDownloadFile: "src/transports/discord/discord-gateway.ts",
    inDownloadLine: 1,
    outUpload: "安全复核并打包附件",
    outUploadSub: "支持一次附带多个文件",
    outUploadCode: "FormData: payload_json + form.append('files[i]', Blob, fileName)",
    outUploadFile: "src/transports/discord/discord-actions.ts",
    outUploadLine: 196,
    outSend: "发回原频道或子区",
    outSendSub: "长文自动分段，支持按钮",
    outSendCode: "POST /api/v10/channels/:id/messages (multipart + ActionRow)",
    outSendFile: "src/transports/discord/discord-actions.ts",
    outSendLine: 196,
    chatIn: "频道 @ 或敲 / 命令",
    chatInSub: "支持编辑、撤回与原生斜杠菜单",
    chatInFile: "src/transports/discord/discord-gateway.ts",
    chatInLine: 1,
    chatOut: "回复到原频道或子区",
    chatOutSub: "超长回复自动分段，支持实时更新进度",
    note: "Discord 支持频道子区、原生斜杠菜单与按钮审批；需在开发者后台开启消息内容读取权限。",
  },
  telegram: {
    id: "telegram",
    label: "Telegram",
    lane0: "Telegram 群 / 私聊",
    lane1: "Telegram 适配层",
    inTrigger: "用户发图片或文件",
    inTriggerSub: "收到群聊 / 私聊附件",
    inTriggerFile: "src/transports/telegram/telegram-polling.ts",
    inTriggerLine: 434,
    inDownload: "下载附件保存到本机",
    inDownloadSub: "记录本机路径供后续使用",
    inDownloadCode: "telegram-transport.ts:344 → getFile(file_id) → localPath",
    inDownloadFile: "src/transports/telegram/telegram-transport.ts",
    inDownloadLine: 344,
    outUpload: "安全复核并选择发送方式",
    outUploadSub: "自动区分图片与普通文档",
    outUploadCode: "att.kind === 'image' ? 'sendPhoto' : 'sendDocument' (multipart)",
    outUploadFile: "src/transports/telegram/telegram-actions.ts",
    outUploadLine: 197,
    outSend: "发回原群或对应话题",
    outSendSub: "支持内联按钮与原位编辑",
    outSendCode: "POST /bot<token>/sendPhoto|sendDocument { chat_id, message_thread_id? }",
    outSendFile: "src/transports/telegram/telegram-actions.ts",
    outSendLine: 197,
    chatIn: "群里 @ 或点 / 命令",
    chatInSub: "支持话题与消息编辑感知",
    chatInFile: "src/transports/telegram/telegram-polling.ts",
    chatInLine: 1,
    chatOut: "回复到原对话并更新进度",
    chatOutSub: "按钮点击即时响应不转圈",
    note: "Telegram 支持话题、内联按钮与消息编辑感知；平台本身不提供云端群历史与撤回事件，需依赖本机记录。",
  },
  wechat: {
    id: "wechat",
    label: "微信",
    lane0: "微信对话",
    lane1: "微信适配层",
    inTrigger: "用户发图片或文件",
    inTriggerSub: "收到对话附件消息",
    inTriggerFile: "src/transports/wechat/wechat-transport.ts",
    inTriggerLine: 401,
    inDownload: "下载解密并保存到本机",
    inDownloadSub: "记录本机路径供后续使用",
    inDownloadCode: "wechat-transport.ts → download & decrypt(AES-128-ECB) → localPath",
    inDownloadFile: "src/transports/wechat/wechat-transport.ts",
    inDownloadLine: 6,
    outUpload: "安全复核并加密上传",
    outUploadSub: "按微信通道要求加密传输",
    outUploadCode: "POST /ilink/bot/getuploadurl → AES-128-ECB 加密上传",
    outUploadFile: "src/transports/wechat/wechat-transport.ts",
    outUploadLine: 7,
    outSend: "在有效窗口内发回对话",
    outSendSub: "自动携带原对话回复凭据",
    outSendCode: "POST /ilink/bot/sendmessage { context_token, item }",
    outSendFile: "src/transports/wechat/wechat-transport.ts",
    outSendLine: 49,
    chatIn: "对话收到新消息",
    chatInSub: "自动保存回复凭据",
    chatInFile: "src/transports/wechat/wechat-transport.ts",
    chatInLine: 1,
    chatOut: "10 分钟内回复原对话",
    chatOutSub: "支持本机留存历史消息",
    note: "微信通过扫码通道接入，回复有效期为 10 分钟，支持文字、图片与文件收发。",
  },
};

export const GROUP_MODE_PROFILES = {
  mention: {
    id: "mention",
    label: "仅 @ 唤醒（推荐）",
    badge: "省开销 · 保留群聊背景",
    lanes: ["单群聊天", "平台推送", "World 引擎", "Penguin AI"],
    phaseLabels: [
      { afterIndex: -1, text: "未 @ 机器人时：只安静记录当背景音，不唤醒 AI（0 模型开销）", tone: "in" },
      { afterIndex: 1, text: "有人 @ 机器人时：自动带上刚聊的几句背景唤醒 AI，听得懂上下文", tone: "out" },
    ],
    steps: [
      {
        from: 0, to: 1, label: "群友日常闲聊（未 @）", sub: "平台开了全量消息才会推过来",
        code: "on: 'mention' + retainHistory: true",
        detail: "如果平台侧开通了全量群消息推送，普通闲聊会进入 World；若平台只推 @ 消息，则普通闲聊根本不会发过来。",
        file: "src/engine/lifecycle.ts", line: 777,
      },
      {
        from: 1, to: 2, label: "静默存进本机历史即结束", sub: "不唤醒 AI · 0 开销 · 不插嘴",
        code: "recordInboundHistory() → outcome: 'ignored' (reason: 'not_mentioned')",
        detail: "消息按群安静保存到本机记录，直接跳过大模型调用，既不打扰群友也不花一分钱。",
        file: "src/engine/lifecycle.ts", line: 802,
      },
      {
        from: 0, to: 2, label: "有人 @机器人 提问（或敲 /指令）", sub: "支持空 @ 唤醒 · /stop /new 直接生效",
        code: "mentioned: true（或命中 /stop /new /status 与扩展 /指令）",
        detail: "只要 @ 到机器人（哪怕没附带文字）就会唤醒；像 /stop、/new、回复提问选项等控制命令会走快通道立即生效。",
        file: "src/engine/lifecycle.ts", line: 794,
      },
      {
        from: 2, to: 3, label: "附带最近 4 条未读群聊给 AI", sub: "15 分钟内背景音 · AI 不失忆",
        code: "formatUnreadAmbientGroupContext() // 最多 4 条 · 标注每条发件人权限",
        detail: "把大家刚聊的几句（15 分钟内最多 4 条）作为背景参考一起交给 AI，并严格标明发件人身份，防止闲聊冒充指令。",
        file: "src/engine/inbound-envelope.ts", line: 140,
      },
      {
        from: 3, to: 0, label: "给出自然回复并写回历史", sub: "按原群回复 · 绝不串群",
        code: "sendChecked() → transport.sendMessage() → 写回本机历史",
        detail: "AI 结合刚才的讨论给出贴合语境的回答，通过安全校验后发回原群。",
        file: "src/engine/delivery-checked.ts", line: 52,
      },
    ],
    note: "提示：「平台推不推未 @ 消息」由 QQ/飞书/Discord 后台权限决定，「本机唤不唤醒 AI」由这里的模式决定。电脑离线重启后默认跳过旧消息防刷屏，也可改摘要补看。",
    contractId: "inbound-payload",
    testFile: "test/world-progressive-history-ambient.test.ts",
  },
  unbound: {
    id: "unbound",
    label: "刚进新群（未绑定）",
    badge: "默认安全静默 · 绝不乱插嘴",
    lanes: ["刚拉进的新群", "平台适配层", "World 引擎", "主人控制台"],
    phaseLabels: [
      { afterIndex: -1, text: "机器人被拉进任何陌生新群时默认保持安静，等你确认后再开启对话", tone: "in" },
    ],
    steps: [
      {
        from: 0, to: 1, label: "新群里发出消息（含 @机器人）", sub: "平台把新群事件推给本机",
        code: "groupJoinPolicy: 'discover_only'（账号默认策略）",
        detail: "只要机器人被拉进新群并收到第一条消息，系统就能自动发现这个群，无需手填群号。",
        file: "src/cli/http-client.ts", line: 186,
      },
      {
        from: 1, to: 2, label: "检查关联：该群尚未绑定会话", sub: "默认不自动建对话、不回话",
        code: "bindings.length === 0 → handleUnboundInboundFrame()",
        detail: "除非你专门把该账号改成了「新群自动建会话」，否则未绑定的群绝不会自动唤醒 AI 或发欢迎语。",
        file: "src/engine/lifecycle.ts", line: 760,
      },
      {
        from: 2, to: 3, label: "登记进「待绑定群列表」", sub: "面板与 CLI 立即可见",
        code: "world_discovered_scopes → 远程控制面板 / penguin world ls",
        detail: "新群会自动出现在 Penguin 远程控制侧边栏里，标注为未启用状态。",
        file: "src/storage/world-db.ts", line: 128,
      },
      {
        from: 3, to: 2, label: "主人一键关联并选择接收模式", sub: "可选仅 @ / 只记不回 / 全量",
        code: "world_manage_binding({ scopeKey, on: 'mention', retainHistory: true })",
        detail: "你点一下关联对话并选好模式后，这个群才正式开始按规则运转。",
        file: "src/agent/tool-defs-governance.ts", line: 392,
      },
    ],
    note: "如果希望拉进新群立刻可用，也可以在账号设置里把新群策略切换为「自动创建独立会话」，仍默认只响应 @。",
    contractId: "inbound-payload",
    testFile: "test/world-live-controller.test.ts",
  },
  observe: {
    id: "observe",
    label: "只记不回（静默留痕）",
    badge: "全程零打扰 · 专供回顾与汇总",
    lanes: ["信息源群", "平台适配层", "World 本地历史", "电脑端 / 汇总任务"],
    phaseLabels: [
      { afterIndex: -1, text: "群里全程不说话，只把消息安静存进你电脑，需要时随时让 AI 回顾总结", tone: "in" },
    ],
    steps: [
      {
        from: 0, to: 1, label: "群里持续产生聊天与文件", sub: "无论是否 @ 机器人",
        code: "binding: { on: 'off', retainHistory: true }",
        detail: "适合行业资讯群、项目通知群或临时禁言期——机器人只做安静的记录员。",
        file: "src/engine/lifecycle.ts", line: 775,
      },
      {
        from: 1, to: 2, label: "静默写入本机历史与附件目录", sub: "永不唤醒 AI · 0 模型消耗",
        code: "recordInboundHistory() → outcome: 'observed' (reason: 'observe_only')",
        detail: "所有消息和发言人真名都只保存在你自己的电脑数据库里，绝不会向群里发任何内容。",
        file: "src/engine/lifecycle.ts", line: 816,
      },
      {
        from: 3, to: 2, label: "你在电脑端或定时任务按需读取", sub: "按游标只拉上次之后的新消息",
        code: "world_read_history(scopeKey, sinceSeq)  // 或 penguin world history --json",
        detail: "想看群里聊了什么时，直接在电脑端问 AI 或跑定时汇总，只读新增内容，不打扰群友。",
        file: "src/agent/tool-defs-read.ts", line: 544,
      },
      {
        from: 2, to: 3, label: "在本机或私密看板输出摘要", sub: "源群继续保持安静",
        code: "电脑端直接展示，或经确认后再发往指定汇报群",
        detail: "总结结果默认只给你自己看；即使电脑端继续追问讨论，也不会误发回原来的群。",
        file: "src/engine/approval-cards.ts", line: 183,
      },
    ],
    note: "依赖平台开通群消息接收权限；如果平台本身不推送普通闲聊（如仅开启 @ 权限的 QQ 群），本机也只能记录被 @ 到的消息。",
    contractId: "inbound-payload",
    testFile: "test/world-presets-settings-cursor.test.ts",
  },
  all: {
    id: "all",
    label: "全量接收（防抖与过滤）",
    badge: "适合专属小群 · 可叠规则降噪",
    lanes: ["高频群聊", "防抖与过滤", "World 引擎", "Penguin AI"],
    phaseLabels: [
      { afterIndex: -1, text: "无需每次 @ 机器人，但通过防抖合并与过滤规则避免每句闲聊都烧大模型", tone: "in" },
    ],
    steps: [
      {
        from: 0, to: 1, label: "群友连续发多条短消息", sub: "无需 @ 机器人即可进入处理",
        code: "binding: { on: 'all', inboundFilter: 'burst_debounce_3s' }",
        detail: "适合只有你和少数协作者的专属群、告警群或客服频道，说话不用每次都敲 @。",
        file: "src/engine/lifecycle.ts", line: 777,
      },
      {
        from: 1, to: 2, label: "防抖合并 + 规则脚本过滤闲聊", sub: "3 秒连发合 1 条 · 无关闲聊直接丢弃",
        code: "debounce(3000ms) → filter script => { action: 'drop' | 'dispatch' }",
        detail: "先合并连发消息，再按关键词/抽样脚本筛掉「哈哈」「好的」等纯闲聊，避免无意义的大模型开销。",
        file: "src/engine/turn-dispatcher.ts", line: 1,
      },
      {
        from: 2, to: 3, label: "命中的有效消息唤醒 AI", sub: "普通群友仍受工具权限守卫保护",
        code: "runner.startTask(sessionId, envelope) + HostToolGuard",
        detail: "全量接收不等于放开权限——普通群友即使不用 @ 也能说话，依然不能越权操作你电脑上的文件。",
        file: "src/agent/tool-guard.ts", line: 205,
      },
      {
        from: 3, to: 0, label: "按设定方式回复（或仅记录不外发）", sub: "可选原路回复 / 主动发 / 仅后台思考",
        code: "back: 'reply' | 'send' | 'off'  // 服务离线重启默认 skip_to_now 防刷屏",
        detail: "可自由选择把回复直接发回群里，或设为只思考不外发；电脑断线重启后默认跳过离线积压，避免连环刷屏。",
        file: "src/engine/account-settings.ts", line: 233,
      },
    ],
    note: "不建议在几十人的热闹大群直接裸开全量模式——配合防抖/关键词过滤，或切回「仅 @ 唤醒」体验更省钱也更安静。",
    contractId: "host-runner",
    testFile: "test/world-live-controller.test.ts",
  },
};

export const SEQUENCE_SCENARIOS = [
  {
    id: "group-modes",
    tab: "单群 4 种接收模式",
    icon: "sliders",
    variantKind: "mode",
    variantPrompt: "切换单群接收模式，看机器人什么时候安静记录、什么时候才唤醒 AI：",
    variants: ["mention", "unbound", "observe", "all"],
    badge: "刚进新群 · 只记不回 · 仅 @ 唤醒 · 全量接收",
    build(modeId) {
      return GROUP_MODE_PROFILES[modeId] || GROUP_MODE_PROFILES.mention;
    },
  },
  {
    id: "media-flow",
    tab: "文件与图片收发",
    icon: "image",
    variantKind: "platform",
    variantPrompt: "切换平台，看左侧适配层如何自动翻译（右侧引擎、AI 与 CLI 不变）：",
    variants: ["qq", "feishu", "discord", "telegram", "wechat"],
    badge: "切换平台，右侧引擎与命令完全一致",
    build(pfId) {
      const p = PLATFORM_L2_PROFILES[pfId] || PLATFORM_L2_PROFILES.qq;
      return {
        lanes: [p.lane0, p.lane1, "World 引擎", "Penguin AI", "CLI 命令"],
        phaseLabels: [
          { afterIndex: -1, text: `收到文件 / 图片：从 ${p.label} 自动保存到本机，AI 直接可见，CLI 也能直接拿到路径`, tone: "in" },
          { afterIndex: 3, text: `发回文件 / 图片：由 AI 主动挑选最终产物，安全检查后按 ${p.label} 方式上传发回`, tone: "out" },
        ],
        steps: [
          {
            from: 0, to: 1, label: p.inTrigger, sub: p.inTriggerSub,
            code: `${p.inTriggerFile} → WorldTransportInboundPayload`,
            detail: `你在 ${p.label} 发来图片或文档后，适配层先把平台原始消息整理成统一格式。`,
            file: p.inTriggerFile, line: p.inTriggerLine,
          },
          {
            from: 1, to: 2, label: p.inDownload, sub: p.inDownloadSub,
            code: p.inDownloadCode,
            detail: "不管是哪个平台，附件都会先下载保存到本机目录，并把本机路径记进消息历史，后面随时可查。",
            file: p.inDownloadFile, line: p.inDownloadLine,
          },
          {
            from: 2, to: 3, label: "让 AI 直接看图或读文件", sub: "图片直接识别 · 文件提供路径",
            code: "inbound-envelope.ts:48 → imageUrlMessage() / attachedFileLine(localPath)",
            detail: "小图片会自动转成模型可直接观看的画面；普通文档会把本机路径交给 AI（小文本还会顺带附一段预览），AI 按需读取。",
            file: "src/engine/inbound-envelope.ts", line: 48,
          },
          {
            from: 4, to: 2, label: "CLI 拉取消息与文件路径", sub: "加 --json 直接拿到本机路径",
            code: `penguin world history ${p.id}/<bot>/group/<id> --json  # 返回 attachments[].localPath`,
            detail: "终端或脚本想取用户发来的文件时，运行 history --json 就能拿到已经下好的本机绝对路径，不用再找平台重新下载。",
            file: "src/cli/history-cursor-cmds.ts", line: 118,
          },
          {
            from: 3, to: 2, label: "AI 挑选要发回的文件", sub: "显式指定 · 不乱发中间产物",
            code: 'world_send_message({ attachments: [{ filePath: "/path/report.png" }], text: "结果如下" })\n// CLI 等价：penguin world call send <群路径> --image ./report.png --file ./out.pdf',
            detail: "AI 干活时目录里会有很多临时文件，所以不会自动扫描整个文件夹乱发；而是由 AI（或 CLI）明确指定要发出的最终文件，跨群发送还会先请主人审批。",
            file: "src/agent/tool-defs-messaging.ts", line: 140,
          },
          {
            from: 2, to: 1, label: p.outUpload, sub: p.outUploadSub,
            code: p.outUploadCode,
            detail: `发出前会核对目标群与敏感信息过滤规则，通过后再由 ${p.label} 适配层按平台要求上传文件。`,
            file: p.outUploadFile, line: p.outUploadLine,
          },
          {
            from: 1, to: 0, label: p.outSend, sub: p.outSendSub,
            code: p.outSendCode,
            detail: "发出后会把平台返回的真实消息 ID 和文件名记回本机——后面你在群里「引用这张图回复」时，AI 能准确知道你指哪一张。",
            file: p.outSendFile, line: p.outSendLine,
          },
        ],
        note: `${p.note}（另外：CLI 取本机文件路径需加 --json；跨机器连远程服务时暂未提供独立的媒体下载接口。）`,
        contractId: "outbound-result",
        testFile: "test/world-r41-qq-quoted-ids.test.ts",
      };
    },
  },
  {
    id: "im-chat-steer",
    tab: "群聊中途插话与权限",
    icon: "message",
    variantKind: "platform",
    variantPrompt: "切换平台，看左侧适配层如何自动翻译（右侧调度与权限逻辑不变）：",
    variants: ["qq", "feishu", "discord", "telegram", "wechat"],
    badge: "干活途中可补充要求 · 耗时自动报进度",
    build(pfId) {
      const p = PLATFORM_L2_PROFILES[pfId] || PLATFORM_L2_PROFILES.feishu;
      return {
        lanes: [p.lane0, p.lane1, "World 引擎", "Penguin AI"],
        phaseLabels: [],
        steps: [
          {
            from: 0, to: 1, label: p.chatIn, sub: p.chatInSub,
            code: `WorldTransportInboundPayload { platform: '${p.id}', mentioned: true }`,
            detail: `${p.label} 收到消息后，适配层会整理好文本、引用内容和发送者信息再交给引擎。`,
            file: p.chatInFile, line: p.chatInLine,
          },
          {
            from: 1, to: 2, label: "核对身份并开始处理", sub: "区分主人与普通群友权限",
            code: "dispatchToSession() → 按真实发件人标定权限，同群串行、跨群并行",
            detail: "系统按平台真实账号确认对方是主人还是普通群友；同一个群按顺序处理不乱套，不同群可以同时干活。",
            file: "src/engine/turn-dispatcher.ts", line: 1,
          },
          {
            from: 2, to: 3, label: "交给 AI 开始执行", sub: "复杂任务先简短回一句进展",
            code: "runner.startTask(sessionId, envelopeRecords, { queueIfBusy: true })",
            detail: "简单问答直接给答案；复杂多步任务会先简短同步一下准备做什么，避免群里干等。",
            file: "src/shared/ports.ts", line: 75,
          },
          {
            from: 0, to: 2, label: "任务途中补充新要求", sub: "直接插话改方向，不用重来",
            code: "runner.startTask(sid, input, { queueIfBusy: true, steerIfBusy: true })",
            detail: "主人中途追发补充要求时，会直接递给正在思考的 AI 并更新回复目标；普通群友的消息绝不会插进主人正在跑的任务里。",
            file: "src/engine/turn-dispatcher.ts", line: 1,
          },
          {
            from: 2, to: 3, label: "耗时较长时提醒 AI 报进度", sub: "由 AI 自然汇报，不发机械模板",
            code: "turn-ack.ts:81 → 静默 45s 仅注入内部提醒（每轮最多 2 次）",
            detail: "绝不背着 AI 往群里发固定死板的提示句，而是轻轻提醒 AI 自己用自然口吻告诉大家当前做到哪一步。",
            file: "src/engine/turn-ack.ts", line: 81,
          },
          {
            from: 3, to: 0, label: p.chatOut, sub: p.chatOutSub,
            code: "verifySendChecked() → transport.sendMessage() → { ok: true, receiptId }",
            detail: `核对目标无误后将结果发回 ${p.label}，只留精简回执，节省对话上下文。`,
            file: "src/engine/delivery-checked.ts", line: 52,
          },
        ],
        note: p.note,
        contractId: "host-runner",
        testFile: "test/world-r41-steer-heartbeat.test.ts",
      };
    },
  },
  {
    id: "im-github-loop",
    tab: "群聊 × GitHub 协作修 PR",
    icon: "gitPr",
    variantKind: "none",
    variants: [],
    badge: "群里派活 · 独立目录改代码 · 私聊审批合并",
    build() {
      return {
        lanes: ["聊天群 / 私聊", "GitHub PR", "World 调度与审批", "独立代码任务"],
        phaseLabels: [
          { afterIndex: -1, text: "跨平台研发闭环：在常用聊天软件里查 PR 派活，代码修改互不干扰，合并由你私聊拍板", tone: "in" },
        ],
        steps: [
          {
            from: 0, to: 2, label: "在群里查 PR 并安排修改", sub: "直接查仓库与变更文件",
            code: "world_call_action({ action: 'github.pr.files', args: { repo, number: 42 } })",
            detail: "在 QQ、飞书、Discord 或 Telegram 里都能直接查看 PR 内容，并通过授权的 GitHub App 身份互动，不冒充个人账号。",
            file: "src/agent/github-scope-routing.ts", line: 1,
          },
          {
            from: 2, to: 3, label: "为该 PR 分配独立代码目录", sub: "同时修多个 PR 互不覆盖",
            code: "world_handover_scope({ action: 'background', scopeKey: 'github/.../pr/42' })",
            detail: "系统会为这个 PR 单独建一个隔离工作目录和专属会话，在后台慢慢改代码，完全不卡住前台群聊。",
            file: "src/agent/tool-defs-automation.ts", line: 273,
          },
          {
            from: 1, to: 3, label: "评审留言直达对应任务", sub: "精准路由，不打扰其他群",
            code: "github-poller.ts → 精确绑定直通该 PR 专属会话",
            detail: "评审人在 GitHub 某一行代码下留意见时，会直接送到负责这个 PR 的后台任务里继续修改和跑测试。",
            file: "src/transports/github/github-poller.ts", line: 1,
          },
          {
            from: 3, to: 1, label: "修完直接回复到原代码行", sub: "提交修复并贴回原评审线程",
            code: "world_send_message({ scopeKey: 'github/.../pr/42', text: '已补单测并推送' })",
            detail: "改完代码、单测通过并推送后，自动把结果回复到评审人留言的那一行下面。",
            file: "src/agent/tool-defs-messaging.ts", line: 190,
          },
          {
            from: 3, to: 0, label: "发合并申请卡到主人私聊", sub: "公共群里不能点同意合并",
            code: "world_request_action({ action: 'github_pr_merge', repo, prNumber: 42 })",
            detail: "合入主分支属于高风险操作，必须由你本人在私聊卡片或电脑桌面点批准，防止被误触发。",
            file: "src/server/routes/approval-routes.ts", line: 179,
          },
          {
            from: 0, to: 1, label: "点同意后自动合并并清理", sub: "调用真合并接口 · 回收临时目录",
            code: "POST /api/world/approvals/:id/resolve { decision: 'approved' } → Merge",
            detail: "你在手机上点一下批准，系统立刻完成真正的代码合并，并自动清理按钮和临时工作目录。",
            file: "src/server/routes/approval-routes.ts", line: 248,
          },
        ],
        note: "当前通过轮询/事件响应新评审留言；提完 PR 后自动休眠等 CI 回调再续跑的能力正在下一阶段演进。",
        contractId: "platform-transport",
        testFile: "test/world-github-repo-read-and-cli-guard.test.ts",
      };
    },
  },
  {
    id: "cross-group-ext",
    tab: "跨群汇总与轻量扩展",
    icon: "zap",
    variantKind: "none",
    variants: [],
    badge: "固定规则不费模型 · 跨群按进度增量总结",
    build() {
      return {
        lanes: ["多个信息源群", "World 引擎", "独立扩展沙箱", "临时总结会话", "汇报目标群"],
        phaseLabels: [
          { afterIndex: -1, text: "像签到、查数这类固定规则直接秒回不调大模型；跨群日报只读新增消息，不撑大主群记忆", tone: "in" },
        ],
        steps: [
          {
            from: 0, to: 1, label: "源群平时只记录不插嘴", sub: "跨平台安静收集群聊",
            code: "binding: { on: 'off', retainHistory: true }",
            detail: "你可以把多个 QQ、飞书、Discord 或 Telegram 群设为「只留存记录、不主动回复」，平时完全不打扰大家。",
            file: "src/engine/lifecycle.ts", line: 1,
          },
          {
            from: 1, to: 2, label: "按上次进度只取新增消息", sub: "没新消息直接跳过，不重复发",
            code: "world_cursor(get) → world_read_history(sinceSeq)",
            detail: "扩展跑在拿不到任何账号密钥的独立进程里；每次只拉上次总结之后的新增消息，没动静就不浪费开销。",
            file: "src/agent/tool-defs-status.ts", line: 87,
          },
          {
            from: 2, to: 3, label: "单独开小会话提炼重点", sub: "不污染主群上下文",
            code: "await ctx.session.run({ prompt, isolate: true, json: true })",
            detail: "需要 AI 总结时单开临时小会话处理，几百条群聊不会塞爆主群对话；简单指令如 /签到 则完全不调 AI 直接秒回。",
            file: "src/engine/extension-worker-ctx.ts", line: 120,
          },
          {
            from: 2, to: 4, label: "发往汇报群并保存新进度", sub: "确认送达后再推进游标",
            code: "world_send_message(targetScopeKey, digest) → world_cursor(set, latestSeq)",
            detail: "确认汇报发出后才更新已读进度，断网重试也不会漏消息。扩展可以从你自己的 GitHub 仓库体检后按需导入。",
            file: "src/server/routes/extension-bundle-routes.ts", line: 163,
          },
        ],
        note: "World 主仓不预装业务示例插件，保持干净底座；外部导入的扩展默认在受限沙箱里运行，可先试跑再启用。",
        contractId: "extension-decision",
        testFile: "test/world-extension-packages.test.ts",
      };
    },
  },
];

export function renderSequenceDiagram(atlas, scenarioId, variantId, activeStepIdx, playing) {
  const sc = SEQUENCE_SCENARIOS.find((s) => s.id === scenarioId) || SEQUENCE_SCENARIOS[0];
  const variants = sc.variants || [];
  const validVar = variants.includes(variantId) ? variantId : variants[0] || "";
  const built = sc.build(validVar);
  const lanes = built.lanes;
  const nLanes = lanes.length;
  const W = 1020;
  const leftStart = 114;
  const rightEnd = W - 78;
  const laneStep = (rightEnd - leftStart) / (nLanes - 1);
  const laneX = (i) => Math.round(leftStart + i * laneStep);

  const safeIdx = Math.min(activeStepIdx, built.steps.length - 1);
  const cur = built.steps[safeIdx] || built.steps[0];

  const rows = [];
  let y = 84;
  const phaseByAfter = new Map((built.phaseLabels || []).map((p) => [p.afterIndex, p]));
  if (phaseByAfter.has(-1)) {
    rows.push({ kind: "phase", y, ...phaseByAfter.get(-1) });
    y += 38;
  }
  built.steps.forEach((st, idx) => {
    rows.push({ kind: "step", idx, y, step: st });
    y += 66;
    if (phaseByAfter.has(idx)) {
      rows.push({ kind: "phase", y: y - 10, ...phaseByAfter.get(idx) });
      y += 34;
    }
  });
  const H = y + 22;

  const variantSwitcher = variants.length
    ? `<div class="pf-switch-bar">
        <span class="pf-switch-label">${esc(sc.variantPrompt || "切换视角：")}</span>
        <div class="pf-switch-pills">
          ${variants
            .map((vid) => {
              if (sc.variantKind === "mode") {
                const prof = GROUP_MODE_PROFILES[vid];
                return `<button type="button" class="pf-mini" data-seq-var="${esc(vid)}" aria-selected="${vid === validVar}">
                  <span>${esc(prof.label)}</span>
                </button>`;
              }
              const prof = PLATFORM_L2_PROFILES[vid];
              return `<button type="button" class="pf-mini" data-seq-var="${esc(vid)}" aria-selected="${vid === validVar}">
                ${platformIconSvg(vid, 15)}<span>${esc(prof.label)}</span>
              </button>`;
            })
            .join("")}
        </div>
      </div>`
    : "";

  const svg = `
    <svg class="seq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sc.tab)} 流程图">
      <defs>
        <marker id="seq-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,1 L9,5 L0,9 Z" fill="var(--fg-muted)" />
        </marker>
        <marker id="seq-arr-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,1 L9,5 L0,9 Z" fill="var(--accent)" />
        </marker>
      </defs>

      ${lanes
        .map((name, i) => {
          const x = laneX(i);
          const isActorActive = cur.from === i || cur.to === i;
          return `<g>
            <line x1="${x}" y1="52" x2="${x}" y2="${H - 12}" stroke="${isActorActive ? "var(--accent-border)" : "var(--border)"}" stroke-width="${isActorActive ? 1.5 : 1}" stroke-dasharray="4 4" />
            <rect x="${x - 68}" y="12" width="136" height="36" rx="9" fill="${isActorActive ? "var(--accent-soft)" : "var(--bg-card)"}" stroke="${isActorActive ? "var(--accent)" : "var(--border-strong)"}" stroke-width="${isActorActive ? 1.5 : 1.1}" />
            <text x="${x}" y="35" text-anchor="middle" fill="var(--fg)" font-size="12" font-weight="600">${esc(name)}</text>
          </g>`;
        })
        .join("")}

      ${rows
        .map((row) => {
          if (row.kind === "phase") {
            const bg = row.tone === "in" ? "var(--accent-soft)" : "var(--green-soft)";
            const fg = row.tone === "in" ? "var(--accent)" : "var(--green)";
            return `<g>
              <rect x="14" y="${row.y - 16}" width="${W - 28}" height="24" rx="6" fill="${bg}" />
              <text x="28" y="${row.y}" fill="${fg}" font-size="11.5" font-weight="600">${esc(row.text)}</text>
            </g>`;
          }
          const { idx, step } = row;
          const x1 = laneX(step.from);
          const x2 = laneX(step.to);
          const dir = x2 > x1 ? 1 : -1;
          const startX = x1 + dir * 6;
          const endX = x2 - dir * 8;
          const midX = Math.round((x1 + x2) / 2);
          const isActive = idx === safeIdx;
          const strokeColor = isActive ? "var(--accent)" : "var(--fg-muted)";
          const labelFill = isActive ? "var(--fg)" : "var(--fg-muted)";
          return `<g class="seq-step ${isActive ? "active" : ""}" data-seq-step="${idx}">
            <rect x="14" y="${row.y - 25}" width="${W - 28}" height="54" rx="9" fill="${isActive ? "var(--accent-soft)" : "transparent"}" opacity="${isActive ? 0.42 : 0}" />
            <rect x="20" y="${row.y - 7}" width="26" height="20" rx="6" fill="${isActive ? "var(--accent)" : "var(--bg-card)"}" stroke="${isActive ? "var(--accent)" : "var(--border-strong)"}" />
            <text x="33" y="${row.y + 7}" text-anchor="middle" fill="${isActive ? "#ffffff" : "var(--fg-muted)"}" font-size="10.5" font-family="var(--mono)" font-weight="700">0${idx + 1}</text>
            <circle cx="${x1}" cy="${row.y + 4}" r="4" fill="${strokeColor}" />
            <line x1="${startX}" y1="${row.y + 4}" x2="${endX}" y2="${row.y + 4}" stroke="${strokeColor}" stroke-width="${isActive ? 2.2 : 1.4}" marker-end="${isActive ? "url(#seq-arr-active)" : "url(#seq-arr)"}" />
            <text x="${midX}" y="${row.y - 6}" text-anchor="middle" fill="${labelFill}" font-size="12" font-weight="${isActive ? 700 : 500}" paint-order="stroke" stroke="var(--bg)" stroke-width="5" stroke-linejoin="round">${esc(step.label)}</text>
            <text x="${midX}" y="${row.y + 21}" text-anchor="middle" fill="var(--fg-subtle)" font-size="10.5" paint-order="stroke" stroke="var(--bg)" stroke-width="4" stroke-linejoin="round">${esc(step.sub)}</text>
          </g>`;
        })
        .join("")}
    </svg>
  `;

  return `<div class="seq-shell">
    <div class="seq-head">
      <div class="seq-head-left">
        <h3>${esc(sc.tab)}</h3>
        <span class="badge info">${esc(built.badge || sc.badge)}</span>
      </div>
      <div class="seq-head-actions">
        <button type="button" class="pill active" data-open-contract="${esc(built.contractId)}">${glyph("code", 13)} 查看接口定义</button>
        <a href="${esc(ghLink(atlas, built.testFile))}" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem">自动化测试 ↗</a>
      </div>
    </div>

    ${variantSwitcher}
    <div class="seq-scroll">${svg}</div>

    <div class="seq-inspector">
      <button type="button" class="play-btn" id="seqPlayBtn" title="${playing ? "暂停播放" : "逐步播放"}" aria-label="${playing ? "暂停" : "播放"}">
        ${glyph(playing ? "pause" : "play", 15)}
      </button>
      <div class="seq-inspector-body">
        <div class="seq-inspector-top">
          <span class="badge info">第 ${safeIdx + 1} / ${built.steps.length} 步</span>
          <strong>${esc(lanes[cur.from])} → ${esc(lanes[cur.to])}</strong>
          <a href="${esc(ghLink(atlas, cur.file, cur.line))}" target="_blank" rel="noopener noreferrer" style="font-family:var(--mono);font-size:0.74rem;margin-left:auto">${esc(cur.file.replace("src/", ""))}:${cur.line} ↗</a>
        </div>
        <p>${esc(cur.detail)}</p>
        <pre class="code-snippet"><code>${esc(cur.code)}</code></pre>
      </div>
    </div>

    ${built.note ? `<div class="seq-gaps"><strong>说明：</strong>${esc(built.note)}</div>` : ""}
  </div>`;
}

// ---------------------------------------------------------------------------
// 2. Single-Focus Plain-Language Command & Interface Tree
// ---------------------------------------------------------------------------
function groupBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const k = keyFn(item);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(item);
  }
  return [...map.entries()];
}

const PLAIN_TOOL_GROUP = {
  "主动只读与诊断": "查看群聊、历史与能力",
  "游标与状态观测": "查进度游标与后台任务",
  "主动收发与会话控制": "发消息、传文件与控制对话",
  "绑定与高危审批": "群聊规则与高危审批",
  "后台工作树与过滤脚本": "派后台任务与消息过滤",
  "常驻扩展引擎": "管理与运行群聊扩展",
  "Day 0 接入与认主": "机器人接入与认领主人",
};

const PLAIN_TRUST = {
  "按策略只读": "只读查询",
  "需授权 / sendChecked": "需权限与发送复核",
  "trusted_controller / 审批": "主人权限 / 需审批",
  trusted_controller: "仅授权主人",
  "run 继承触发者 / 写需主人": "运行随本人权限 · 修改需主人",
  "local_desktop 认主": "仅本机桌面可认主",
};

const CLI_QUICKSTART_STEPS = [
  {
    leafId: "auth-status",
    cmd: "penguin world auth status",
    comment: "查看 6 平台机器人在线状态（未接入可运行 auth start / auth login --qr）",
  },
  {
    leafId: "ls-scopekey",
    cmd: "penguin world ls",
    comment: "列出已自动发现的群聊与频道，复制目标 scopeKey",
  },
  {
    leafId: "binding-set",
    cmd: "penguin world binding set --scope qq/1906706705/group/8821 --session sess_main --on mention --retain-history",
    comment: "将单群设为「仅 @ 唤醒 + 留存本机历史」，省开销且保留上下文",
  },
  {
    leafId: "history-scopekey",
    cmd: "penguin world history qq/1906706705/group/8821 --limit 30 --json",
    comment: "拉取消息历史；JSON 中直接返回群友发来图片/文件的本机路径 localPath",
  },
  {
    leafId: "call-send-scopekey",
    cmd: 'penguin world call send qq/1906706705/group/8821 --text "最新图表" --image ./chart.png --file ./report.pdf',
    comment: "主动投递本地图片与文件（--image / --file 可多次传入）",
  },
  {
    leafId: "approvals-ls",
    cmd: "penguin world approvals ls --status pending",
    comment: "查看并审批高危请求（合并 PR、跨群传数据、发敏感文件等）",
  },
];

function formatCliFlagsText(flags) {
  if (!Array.isArray(flags)) return String(flags || "");
  return flags.map((f) => `${f.flag}${f.value ? ` ${f.value}` : ""}`).join(" ");
}

function highlightCliLine(raw) {
  // Subtle Mingle-style restrained syntax tinting on already-escaped command strings
  const safe = esc(raw);
  return safe
    .replace(/(&quot;[^&]*?&quot;|'[^']*?')/g, '<span class="tc-str">$1</span>')
    .replace(/(^|\s)(--[a-z0-9-]+(?:\|--[a-z0-9-]+)*)/gi, '$1<span class="tc-flag">$2</span>')
    .replace(/(&lt;[^&]+?&gt;)/g, '<span class="tc-arg">$1</span>');
}

function findCliLeafById(atlas, leafId) {
  if (!leafId) return null;
  for (const parent of atlas.cliCommands) {
    for (const child of parent.children || []) {
      if (child.id === leafId) return { parent, leaf: child };
    }
  }
  return null;
}

function renderCliTerminalCard(atlas, selectedLeafId) {
  const totalLeaves = atlas.cliCommands.reduce((sum, c) => sum + (c.children?.length || 0), 0);
  const found = findCliLeafById(atlas, selectedLeafId);

  if (!found) {
    const allScript = CLI_QUICKSTART_STEPS.map((s) => `# ${s.comment}\n${s.cmd}`).join("\n\n");
    return `<aside class="term-card" aria-label="CLI 终端上手示例">
      <div class="term-head">
        <div class="term-head-left">
          <span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="term-title">6 步终端上手 · 从接入到收发文件</span>
        </div>
        <button type="button" class="term-copy-btn" data-copy-text="${esc(allScript)}">
          ${glyph("copy", 13)}<span>复制全部</span>
        </button>
      </div>
      <div class="term-body">
        ${CLI_QUICKSTART_STEPS.map(
          (st, i) => `<div class="term-step-row">
            <button type="button" class="term-step-main" data-select-cli-leaf="${esc(st.leafId)}">
              <div class="term-cmd-line"><span class="tc-prompt">$</span><code>${highlightCliLine(st.cmd)}</code></div>
              <div class="term-comment-line"># ${i + 1}. ${esc(st.comment)}</div>
            </button>
            <button type="button" class="term-mini-copy" data-copy-text="${esc(st.cmd)}" title="复制此命令" aria-label="复制此命令">
              ${glyph("copy", 13)}
            </button>
          </div>`,
        ).join("")}
      </div>
      <div class="term-foot">
        <span>点击任意一行或左侧 ${totalLeaves} 条子命令，右侧展开完整语法与参数表</span>
      </div>
    </aside>`;
  }

  const { parent, leaf } = found;
  const flags = Array.isArray(leaf.flags) ? leaf.flags : [];
  const requiredCount = flags.filter((f) => f.required).length;

  return `<aside class="term-card" aria-label="命令详情：${esc(leaf.cmd)}">
    <div class="term-head">
      <div class="term-head-left">
        <button type="button" class="term-back-btn" data-cli-reset="1" title="返回 6 步总览">
          ${glyph("arrowLeft", 13)}<span>6 步总览</span>
        </button>
        <span class="term-title-mono">${esc(leaf.cmd)}</span>
      </div>
      <button type="button" class="term-copy-btn" data-copy-text="${esc(leaf.example || leaf.usage)}">
        ${glyph("copy", 13)}<span>复制示例</span>
      </button>
    </div>

    <div class="term-scroll">
      <div class="term-desc">${esc(leaf.note)}</div>

      <div class="term-section">
        <div class="term-sec-bar">
          <span>运行示例</span>
          <button type="button" class="term-inline-copy" data-copy-text="${esc(leaf.example)}">
            ${glyph("copy", 12)}<span>复制</span>
          </button>
        </div>
        <div class="term-code-box">
          <div class="term-cmd-line"><span class="tc-prompt">$</span><code>${highlightCliLine(leaf.example)}</code></div>
          <div class="term-comment-line"># ${esc(leaf.note)}</div>
        </div>
      </div>

      <div class="term-section">
        <div class="term-sec-bar">
          <span>完整语法</span>
          <button type="button" class="term-inline-copy" data-copy-text="${esc(leaf.usage)}">
            ${glyph("copy", 12)}<span>复制</span>
          </button>
        </div>
        <div class="term-code-box compact">
          <div class="term-cmd-line"><code>${highlightCliLine(leaf.usage)}</code></div>
        </div>
      </div>

      <div class="term-section">
        <div class="term-sec-bar">
          <span>参数与选项（${flags.length} 项${requiredCount ? ` · ${requiredCount} 必填` : ""}）</span>
        </div>
        ${
          flags.length
            ? `<div class="term-flag-list">
                ${flags
                  .map((f) => {
                    const isEnum = f.value && f.value.includes("|") && !f.value.startsWith("<");
                    const valHtml = isEnum
                      ? `<span class="tf-enums">${f.value
                          .split("|")
                          .map((v) => `<code class="tf-enum">${esc(v)}</code>`)
                          .join("")}</span>`
                      : f.value
                        ? `<code class="tf-val">${esc(f.value)}</code>`
                        : `<span class="tf-bool">开关</span>`;
                    return `<div class="term-flag-row">
                      <code class="tf-name">${esc(f.flag)}</code>
                      ${valHtml}
                      <span class="tf-req ${f.required ? "req" : ""}">${f.required ? "必填" : "可选"}</span>
                    </div>`;
                  })
                  .join("")}
              </div>`
            : `<div class="term-no-flags">该子命令无额外选项参数，直接传入位置参数即可。</div>`
        }
      </div>
    </div>

    <div class="term-foot">
      <a href="${esc(ghLink(atlas, leaf.file, leaf.line))}" target="_blank" rel="noopener noreferrer">${esc(leaf.file.replace("src/", ""))}#L${leaf.line} ↗</a>
      <button type="button" class="term-parent-link" data-open-cli="${esc(parent.name)}">查看 ${esc(parent.name)} 全部子命令 →</button>
    </div>
  </aside>`;
}

const CLI_GROUP_ORDER = [
  "收发消息与执行平台动作",
  "查看群聊、历史与增量游标",
  "机器人接入、绑定与安全治理",
  "群聊扩展插件与消息过滤",
  "并发工作树与对话控制",
];

function buildCliTreeHtml(atlas, q, selectedLeafId) {
  const groups = groupBy(atlas.cliCommands, (c) => c.group || "其他").sort((a, b) => {
    const ia = CLI_GROUP_ORDER.indexOf(a[0]);
    const ib = CLI_GROUP_ORDER.indexOf(b[0]);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  const selectedParentName = findCliLeafById(atlas, selectedLeafId)?.parent?.name || null;

  const branchHtml = groups
    .map(([gName, cmds], idx) => {
      const matchedEntries = cmds
        .map((c) => {
          const allKids = c.children || [];
          const parentHit = !q || c.command.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q);
          const matchedKids = parentHit
            ? allKids
            : allKids.filter((ch) =>
                `${ch.cmd} ${ch.usage} ${ch.note} ${ch.example} ${formatCliFlagsText(ch.flags)}`.toLowerCase().includes(q),
              );
          if (!parentHit && matchedKids.length === 0) return null;
          return { cmd: c, kids: matchedKids };
        })
        .filter(Boolean);

      if (matchedEntries.length === 0) return "";
      const leafTotal = matchedEntries.reduce((s, e) => s + Math.max(1, e.kids.length), 0);
      const containsSelected = matchedEntries.some((e) => e.cmd.name === selectedParentName);
      const isOpen = q.length > 0 || containsSelected || idx < 2;

      return `<details class="tree-branch" ${isOpen ? "open" : ""}>
        <summary><span class="tree-folder">${glyph("terminal", 14)} ${esc(gName)}</span><span class="tree-cnt">${leafTotal} 条</span></summary>
        <ul class="tree-ul">
          ${matchedEntries
            .map(({ cmd: c, kids }) => {
              if (kids.length === 1) {
                const k = kids[0];
                const isSel = k.id === selectedLeafId;
                const flagCnt = Array.isArray(k.flags) ? k.flags.length : 0;
                return `<li>
                  <button type="button" class="cli-leaf-btn ${isSel ? "active" : ""}" data-select-cli-leaf="${esc(k.id)}">
                    <div class="cli-leaf-top">
                      <code><strong>${esc(k.cmd)}</strong></code>
                      ${flagCnt ? `<span class="cli-flag-cnt">${flagCnt} 选项</span>` : ""}
                    </div>
                    <span class="cli-leaf-note">${esc(k.note)}</span>
                  </button>
                </li>`;
              }
              return `<li>
                <div class="cli-group-parent">
                  <button type="button" class="cli-parent-head" data-open-cli="${esc(c.name)}">
                    <code><strong>${esc(c.name)}</strong></code>
                    <span class="tree-note">${esc(c.summary)}</span>
                  </button>
                </div>
                <ul class="tree-ul sub">
                  ${kids
                    .map((k) => {
                      const isSel = k.id === selectedLeafId;
                      const flagCnt = Array.isArray(k.flags) ? k.flags.length : 0;
                      const primaryFlag = (Array.isArray(k.flags) ? k.flags : []).find((f) => f.flag !== "--json");
                      const badgeHtml =
                        k.cmd.length <= 22 && primaryFlag
                          ? `<span class="cli-flag-preview">${esc(primaryFlag.flag)}${flagCnt > 2 ? ` +${flagCnt - 1}` : ""}</span>`
                          : flagCnt
                            ? `<span class="cli-flag-cnt">${flagCnt} 选项</span>`
                            : "";
                      return `<li>
                        <button type="button" class="cli-leaf-btn sub ${isSel ? "active" : ""}" data-select-cli-leaf="${esc(k.id)}">
                          <div class="cli-leaf-top">
                            <code>${esc(k.cmd)}</code>
                            ${badgeHtml}
                          </div>
                          <span class="cli-leaf-note">${esc(k.note)}</span>
                        </button>
                      </li>`;
                    })
                    .join("")}
                </ul>
              </li>`;
            })
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return `<div class="cli-workbench">
    <div class="cli-tree-col">
      ${branchHtml || '<p class="tree-empty">没有找到匹配的 CLI 命令或参数</p>'}
    </div>
    <div class="cli-term-col">
      ${renderCliTerminalCard(atlas, selectedLeafId)}
    </div>
  </div>`;
}

function buildToolsTreeHtml(atlas, q) {
  const groups = groupBy(atlas.agentTools, (t) => PLAIN_TOOL_GROUP[t.group] || t.group);
  const branchHtml = groups
    .map(([gName, tools], idx) => {
      const matched = tools.filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.params.some((p) => p.toLowerCase().includes(q)),
      );
      if (matched.length === 0) return "";
      const isOpen = q.length > 0 || idx < 3;
      return `<details class="tree-branch" ${isOpen ? "open" : ""}>
        <summary><span class="tree-folder">${glyph("zap", 14)} ${esc(gName)}</span><span class="tree-cnt">${matched.length} 个</span></summary>
        <ul class="tree-ul">
          ${matched
            .map(
              (t) => `<li>
                <div class="tree-leaf">
                  <button type="button" class="tree-node-btn" data-open-tool="${esc(t.name)}">
                    <code><strong>${esc(t.name)}</strong></code>
                    ${t.params.length ? `<code class="tree-flags">(${esc(t.params.slice(0, 3).join(", "))}${t.params.length > 3 ? ", …" : ""})</code>` : ""}
                    <span class="tree-note">${esc(PLAIN_TRUST[t.trust] || t.trust)}</span>
                  </button>
                </div>
              </li>`,
            )
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return branchHtml || '<p class="tree-empty">没有找到匹配的 AI 工具</p>';
}

function buildHttpTreeHtml(atlas, q) {
  const groups = groupBy(atlas.httpRoutes, (r) => {
    const seg = r.path.replace(/^\/api\/world\/?/, "").split("/")[0] || "root";
    return `/api/world/${seg}`;
  }).sort((a, b) => a[0].localeCompare(b[0]));

  const branchHtml = groups
    .map(([prefix, routes]) => {
      const matched = routes.filter(
        (r) => !q || r.path.toLowerCase().includes(q) || r.group.toLowerCase().includes(q) || r.method.toLowerCase().includes(q),
      );
      if (matched.length === 0) return "";
      const isOpen = q.length > 0 || ["/api/world/runtime", "/api/world/scopes", "/api/world/approvals"].includes(prefix);
      return `<details class="tree-branch" ${isOpen ? "open" : ""}>
        <summary><span class="tree-folder"><code>${esc(prefix)}</code> <small>${esc(matched[0].group)}</small></span><span class="tree-cnt">${matched.length} 条</span></summary>
        <ul class="tree-ul">
          ${matched
            .map(
              (r) => `<li>
                <a class="tree-subleaf" href="${esc(ghLink(atlas, r.file, r.line))}" target="_blank" rel="noopener noreferrer">
                  <span class="method-pill method-${esc(r.method)}">${esc(r.method)}</span>
                  <code>${esc(r.path.replace(/^\/api\/world/, "") || "/")}</code>
                  <span class="tree-note">${r.auth === "signature" ? "签名校验" : "需登录"}</span>
                </a>
              </li>`,
            )
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return branchHtml || '<p class="tree-empty">没有找到匹配的 HTTP 接口</p>';
}

function buildPortsTreeHtml(atlas, q) {
  const reqs = atlas.hostPluginContract.requires.filter(
    (r) => !q || r.key.toLowerCase().includes(q) || r.iface.toLowerCase().includes(q),
  );
  const contracts = atlas.contracts.filter(
    (c) => !q || c.short.toLowerCase().includes(q) || c.plain.toLowerCase().includes(q),
  );
  return `
    <details class="tree-branch" open>
      <summary><span class="tree-folder">${glyph("code", 14)} 核心 TypeScript 接口（点任意一条看完整定义）</span><span class="tree-cnt">${contracts.length} 个</span></summary>
      <ul class="tree-ul">
        ${contracts
          .map(
            (c) => `<li>
              <div class="tree-leaf">
                <button type="button" class="tree-node-btn" data-open-contract="${esc(c.id)}">
                  <code><strong>${esc(c.short)}</strong></code>
                  <span class="tree-note">${esc(c.plain.split("。")[0])}</span>
                </button>
              </div>
            </li>`,
          )
          .join("")}
      </ul>
    </details>
    <details class="tree-branch">
      <summary><span class="tree-folder">${glyph("layers", 14)} 对接 Penguin 宿主所需的 9 个端口</span><span class="tree-cnt">${reqs.length} 个</span></summary>
      <ul class="tree-ul">
        ${reqs
          .map(
            (r) => `<li>
              <div class="tree-leaf">
                <button type="button" class="tree-node-btn" data-open-contract="host-sessions">
                  <code><strong>${esc(r.key)}</strong></code>
                  <span class="tree-note">${esc(r.iface.split("#")[1] || r.iface)}</span>
                </button>
              </div>
            </li>`,
          )
          .join("")}
      </ul>
    </details>
  `;
}

export function renderInterfaceTree(atlas, treeMode, query, selectedCliLeaf = null) {
  const q = (query || "").trim().toLowerCase();
  const mode = ["cli", "tools", "http", "ports"].includes(treeMode) ? treeMode : "cli";
  const totalCliLeaves = atlas.cliCommands.reduce((s, c) => s + (c.children?.length || 0), 0);
  const body =
    mode === "cli"
      ? buildCliTreeHtml(atlas, q, selectedCliLeaf)
      : mode === "tools"
        ? buildToolsTreeHtml(atlas, q)
        : mode === "http"
          ? buildHttpTreeHtml(atlas, q)
          : buildPortsTreeHtml(atlas, q);

  const placeholder =
    mode === "cli"
      ? "搜命令或参数，如 --image、--on、--qr…"
      : "过滤命令、工具或路径…";

  return `<div class="tree-shell">
    <div class="tree-toolbar">
      <div class="seg-switch" role="tablist" aria-label="命令与接口树切换">
        <button type="button" role="tab" data-tree-mode="cli" aria-selected="${mode === "cli"}">CLI 命令 (${totalCliLeaves})</button>
        <button type="button" role="tab" data-tree-mode="tools" aria-selected="${mode === "tools"}">AI 工具 (${atlas.agentTools.length})</button>
        <button type="button" role="tab" data-tree-mode="http" aria-selected="${mode === "http"}">HTTP 接口 (${atlas.httpRoutes.length})</button>
        <button type="button" role="tab" data-tree-mode="ports" aria-selected="${mode === "ports"}">开发接口</button>
      </div>
      <input id="treeFilterInput" class="tree-search" type="search" value="${esc(query)}" placeholder="${placeholder}" />
    </div>
    <div class="tree-list">${body}</div>
  </div>`;
}
