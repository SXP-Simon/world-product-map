/**
 * Cross-Platform Multi-Swimlane Sequence Diagrams + Airy Single-Focus Command & Interface Tree.
 *
 * Key visual insight:
 * Flipping the platform selector (QQ / Feishu / Discord / Telegram / WeChat / GitHub) swaps ONLY
 * the left L2 transport lane while L4 Engine, Harness/Agent, and CLI remain 100% identical—
 * proving platform-agnostic architecture visually rather than with paragraphs of prose.
 */
import { glyph, platformIconSvg } from "./brand-icons.js";
import { esc, ghLink } from "./drawer.js";

// ---------------------------------------------------------------------------
// 1. Platform-Specific L2 Profiles (all anchored to real source files & lines)
// ---------------------------------------------------------------------------
export const PLATFORM_L2_PROFILES = {
  qq: {
    id: "qq",
    label: "QQ",
    lane0: "QQ 群 / 私聊",
    lane1: "L2 QQ 传输",
    inTrigger: "发图片 / 文件 (URL)",
    inTriggerSub: "Gateway 入站帧",
    inTriggerFile: "src/transports/qq/qq-gateway.ts",
    inTriggerLine: 381,
    inDownload: "downloadAttachment() 落盘",
    inDownloadSub: "60s 下载 → mediaStagingDir",
    inDownloadCode: "qq-transport.ts:508 → fetch(url) → localPath 写入 SQLite",
    inDownloadFile: "src/transports/qq/qq-transport.ts",
    inDownloadLine: 508,
    outUpload: "sendChecked → POST /files",
    outUploadSub: "base64 上传换 file_info",
    outUploadCode: "POST /v2/groups/:id/files { file_type: 1|3|4, file_data: base64, srv_send_msg: false }",
    outUploadFile: "src/transports/qq/qq-transport.ts",
    outUploadLine: 566,
    outSend: "POST /messages (msg_type:7)",
    outSendSub: "5m 原路 · 超窗降级主动 · 记 ID",
    outSendCode: "POST /v2/groups/:id/messages { msg_type: 7, media: { file_info }, msg_id? }",
    outSendFile: "src/transports/qq/qq-transport.ts",
    outSendLine: 597,
    chatIn: "群内 @机器人 提问",
    chatInSub: "清洗 <@OPENID> 与表情标签",
    chatInFile: "src/engine/normalizers/qq.ts",
    chatInLine: 1,
    chatOut: "原路回复或超 5m 降级主动发",
    chatOutSub: "剥离过期 msg_id 防蒸发",
    chatGap: "QQ 被动回复窗 5 分钟（超窗已自动降级主动发，受平台主动配额制约）；通用文件 file_type:4 受群白名单限制。",
  },
  feishu: {
    id: "feishu",
    label: "飞书",
    lane0: "飞书群 / 话题",
    lane1: "L2 飞书传输",
    inTrigger: "发图片 / 文件 (key)",
    inTriggerSub: "WS 长连接 / 卡片回调",
    inTriggerFile: "src/transports/feishu/feishu-transport.ts",
    inTriggerLine: 1,
    inDownload: "拉取 message.resource 落盘",
    inDownloadSub: "自动补全成员真名 + 存 localPath",
    inDownloadCode: "GET /open-apis/im/v1/messages/:id/resources/:file_key → localPath",
    inDownloadFile: "src/transports/feishu/feishu-transport.ts",
    inDownloadLine: 1,
    outUpload: "sendChecked → im/v1/images|files",
    outUploadSub: "image_key / file_key 上传",
    outUploadCode: "uploadFeishuImage() / feishuFileTypeOf(name) → multipart 上传换 key",
    outUploadFile: "src/transports/feishu/feishu-api.ts",
    outUploadLine: 197,
    outSend: "POST im/v1/messages (富媒体/卡片)",
    outSendSub: "支持原位编辑卡片与话题回复",
    outSendCode: "POST /open-apis/im/v1/messages { msg_type: 'image'|'file'|'interactive', content }",
    outSendFile: "src/transports/feishu/feishu-api.ts",
    outSendLine: 197,
    chatIn: "群 / 话题 @机器人 提问",
    chatInSub: "支持编辑/撤回 + 群成员真名缓存",
    chatInFile: "src/transports/feishu/feishu-enrichment.ts",
    chatInLine: 1,
    chatOut: "原话题回复 / 卡片原地更新",
    chatOutSub: "支持 live_edit 进度卡更新",
    chatGap: "飞书需在开放平台开通对应消息/资源/群成员读取权限；权限不足时远端真名平滑降级保留 ID。",
  },
  discord: {
    id: "discord",
    label: "Discord",
    lane0: "Discord 频道 / 子区",
    lane1: "L2 Discord 传输",
    inTrigger: "发图片 / 文件 (CDN URL)",
    inTriggerSub: "Gateway MESSAGE_CREATE",
    inTriggerFile: "src/transports/discord/discord-gateway.ts",
    inTriggerLine: 1,
    inDownload: "下载 CDN 附件落盘",
    inDownloadSub: "存 mediaStagingDir + SQLite",
    inDownloadCode: "discord-gateway.ts → downloadAttachment(cdnUrl) → localPath",
    inDownloadFile: "src/transports/discord/discord-gateway.ts",
    inDownloadLine: 1,
    outUpload: "sendChecked → 组装 FormData",
    outUploadSub: "payload_json + files[i] 多附件",
    outUploadCode: "FormData: payload_json + form.append('files[i]', Blob, fileName)",
    outUploadFile: "src/transports/discord/discord-actions.ts",
    outUploadLine: 196,
    outSend: "POST /channels/:id/messages",
    outSendSub: "支持子区、分段与 ActionRow 按钮",
    outSendCode: "POST /api/v10/channels/:id/messages (multipart + components ActionRow)",
    outSendFile: "src/transports/discord/discord-actions.ts",
    outSendLine: 196,
    chatIn: "频道 / 子区 @ 或原生 /Slash",
    chatInSub: "过滤 embed 假编辑 · 支持撤回",
    chatInFile: "src/transports/discord/discord-gateway.ts",
    chatInLine: 1,
    chatOut: "原频道/子区回复 + 自动分段",
    chatOutSub: "支持 live_edit 原地进度更新",
    chatGap: "Discord 需开启 Message Content Intent；单条消息超 2000 字自动分段，按钮交互回调有效窗 15 分钟。",
  },
  telegram: {
    id: "telegram",
    label: "Telegram",
    lane0: "Telegram 群 / 私聊",
    lane1: "L2 Telegram 传输",
    inTrigger: "发图片 / 文件 (file_id)",
    inTriggerSub: "Long Polling 更新帧",
    inTriggerFile: "src/transports/telegram/telegram-polling.ts",
    inTriggerLine: 434,
    inDownload: "getFile 下载落盘",
    inDownloadSub: "落盘 mediaStagingDir + localPath",
    inDownloadCode: "telegram-transport.ts:344 → getFile(file_id) → localPath",
    inDownloadFile: "src/transports/telegram/telegram-transport.ts",
    inDownloadLine: 344,
    outUpload: "sendChecked → sendPhoto / sendDocument",
    outUploadSub: "按类型自动选图片或文档接口",
    outUploadCode: "const method = att.kind === 'image' ? 'sendPhoto' : 'sendDocument'; // multipart",
    outUploadFile: "src/transports/telegram/telegram-actions.ts",
    outUploadLine: 197,
    outSend: "投递媒体 + InlineKeyboard",
    outSendSub: "支持话题 ID 与按钮原地编辑",
    outSendCode: "POST /bot<token>/sendPhoto|sendDocument { chat_id, message_thread_id?, reply_markup? }",
    outSendFile: "src/transports/telegram/telegram-actions.ts",
    outSendLine: 197,
    chatIn: "群聊 @ / 话题 / 原生 /菜单",
    chatInSub: "支持 edited_message 感知",
    chatInFile: "src/transports/telegram/telegram-polling.ts",
    chatInLine: 1,
    chatOut: "原位回复 + live_edit 进度卡",
    chatOutSub: "按钮点击立刻 answerCallbackQuery",
    chatGap: "Telegram Bot API 不提供他人撤回事件与云端群历史拉取（需开启本机留存），callback_data 上限 64 字节。",
  },
  wechat: {
    id: "wechat",
    label: "微信",
    lane0: "微信对话",
    lane1: "L2 微信传输",
    inTrigger: "发图片 / 文件 (iLink)",
    inTriggerSub: "长轮询入站事件",
    inTriggerFile: "src/transports/wechat/wechat-transport.ts",
    inTriggerLine: 401,
    inDownload: "下载并 AES-128-ECB 解密落盘",
    inDownloadSub: "落盘 mediaStagingDir + localPath",
    inDownloadCode: "wechat-transport.ts → download & decrypt(AES-128-ECB) → localPath",
    inDownloadFile: "src/transports/wechat/wechat-transport.ts",
    inDownloadLine: 6,
    outUpload: "sendChecked → getuploadurl 加密上传",
    outUploadSub: "AES-128-ECB 加密后传 CDN",
    outUploadCode: "POST /ilink/bot/getuploadurl (media_type: 1=图 | 3=文件) → AES 加密上传",
    outUploadFile: "src/transports/wechat/wechat-transport.ts",
    outUploadLine: 7,
    outSend: "POST /ilink/bot/sendmessage",
    outSendSub: "携带 context_token (10m 窗)",
    outSendCode: "POST /ilink/bot/sendmessage { context_token, item: ITEM_IMAGE | ITEM_FILE }",
    outSendFile: "src/transports/wechat/wechat-transport.ts",
    outSendLine: 49,
    chatIn: "私聊 / 扫码通道消息",
    chatInSub: "携带 context_token 回复凭据",
    chatInFile: "src/transports/wechat/wechat-transport.ts",
    chatInLine: 1,
    chatOut: "10 分钟窗口内原路回复",
    chatOutSub: "无云端历史，支持本机留存",
    chatGap: "微信依赖扫码通道与 10 分钟 context_token 被动回复窗口，无云端历史、撤回/编辑与原生按钮。",
  },
};

export const SEQUENCE_SCENARIOS = [
  {
    id: "media-flow",
    tab: "文件与图片双向收发",
    icon: "image",
    badge: "全 IM 统一契约 · 切换平台看 L2 翻译",
    platforms: ["qq", "feishu", "discord", "telegram", "wechat"],
    build(pfId) {
      const p = PLATFORM_L2_PROFILES[pfId] || PLATFORM_L2_PROFILES.qq;
      return {
        lanes: [p.lane0, p.lane1, "L1/L4 引擎（不变）", "Harness / Agent（不变）", "CLI（不变）"],
        phaseLabels: [
          { afterIndex: -1, text: `入站：${p.label} 发图 / 文件 → L2 落盘 → 进模型多模态 / CLI 取本机路径`, tone: "in" },
          { afterIndex: 3, text: `出站：Agent 显式选产出文件 → L4 复核 → L2 按 ${p.label} 协议上传投递`, tone: "out" },
        ],
        steps: [
          {
            from: 0, to: 1, label: p.inTrigger, sub: p.inTriggerSub,
            code: `${p.inTriggerFile} → WorldTransportInboundPayload`,
            detail: `用户在 ${p.label} 发送图片或文档，L2 适配层接收平台原始事件并解析附件元数据。`,
            file: p.inTriggerFile, line: p.inTriggerLine,
          },
          {
            from: 1, to: 2, label: p.inDownload, sub: p.inDownloadSub,
            code: p.inDownloadCode,
            detail: "所有平台统一将入站附件下载落盘到宿主 mediaStagingDir，把 localPath 与元信息写入 SQLite messaging_history_messages。",
            file: p.inDownloadFile, line: p.inDownloadLine,
          },
          {
            from: 2, to: 3, label: "图转 base64 · 文件注路径", sub: "图 ≤10MB · 文本 ≤16KB 预览",
            code: "inbound-envelope.ts:48 → imageUrlMessage() / attachedFileLine(localPath)",
            detail: "完全平台无关：图片 ≤10MB 自动转 base64 视觉块喂给模型；文件注入 attachedFileLine 让 Agent 直接读取，文本 ≤16KB 附预览。",
            file: "src/engine/inbound-envelope.ts", line: 48,
          },
          {
            from: 4, to: 2, label: "history --json 取 localPath", sub: "CLI 统一读取已落盘路径",
            code: `penguin world history ${p.id}/<bot>/group/<id> --json  # => attachments[].localPath`,
            detail: "任意平台的 CLI 取件方式完全一致：加 --json 即可直接拿到已落盘的 attachments[].localPath 绝对路径。",
            file: "src/cli/history-cursor-cmds.ts", line: 118,
          },
          {
            from: 3, to: 2, label: "显式调 world_send_message", sub: "自主挑产出文件 · 不盲扫",
            code: 'world_send_message({ attachments: [{ filePath: "/abs/out.png" }], text: "结果" })\n// CLI 等价：penguin world call send <scope> --image ./out.png --file ./doc.pdf',
            detail: "不做静态后缀盲扫，避免误发工作区中间产物；由 Agent 显式调 world_send_message（或 CLI call send --image/--file）精准指定投递文件；跨群外发走审批。",
            file: "src/agent/tool-defs-messaging.ts", line: 140,
          },
          {
            from: 2, to: 1, label: p.outUpload, sub: p.outUploadSub,
            code: p.outUploadCode,
            detail: `先通过 L4 sendChecked 防漂移校验与出站过滤（fail-closed），再由 ${p.label} L2 按平台原生接口上传媒体。`,
            file: p.outUploadFile, line: p.outUploadLine,
          },
          {
            from: 1, to: 0, label: p.outSend, sub: p.outSendSub,
            code: p.outSendCode,
            detail: `完成媒体投递并写回真实平台消息 ID 与文件名，支撑后续群友「引用这张图」精准反查。`,
            file: p.outSendFile, line: p.outSendLine,
          },
        ],
        gaps: [
          p.chatGap,
          "全平台共通待补小项：CLI 文本模式暂未打印 localPath（需加 --json）；远程 --server 暂缺 /api/world/media 下载接口。",
        ],
        contractId: "outbound-result",
        testFile: "test/world-r41-qq-quoted-ids.test.ts",
      };
    },
  },
  {
    id: "im-chat-steer",
    tab: "群聊协作与中途插话",
    icon: "message",
    badge: "FIFO · steerIfBusy · 45s 心跳",
    platforms: ["qq", "feishu", "discord", "telegram", "wechat"],
    build(pfId) {
      const p = PLATFORM_L2_PROFILES[pfId] || PLATFORM_L2_PROFILES.feishu;
      return {
        lanes: [p.lane0, p.lane1, "L4 调度 / 心跳", "Harness / Agent"],
        phaseLabels: [],
        steps: [
          {
            from: 0, to: 1, label: p.chatIn, sub: p.chatInSub,
            code: `WorldTransportInboundPayload { platform: '${p.id}', mentioned: true }`,
            detail: `L2 归一化 ${p.label} 原始消息、引用线索与撤回/编辑通知，交付给 L4 引擎。`,
            file: p.chatInFile, line: p.chatInLine,
          },
          {
            from: 1, to: 2, label: "锁 Origin 信任级入队", sub: "Per-Session FIFO · 落盘历史",
            code: "dispatchToSession() → activeTurn = { scopeKey, tier: 'trusted_controller' }",
            detail: "按真实 senderId 标定信任级（普通成员自动受 HostToolGuard 约束），同会话串行、跨群全并发。",
            file: "src/engine/turn-dispatcher.ts", line: 1,
          },
          {
            from: 2, to: 3, label: "startTask() 启动执行", sub: "多步任务先回一句简短进展",
            code: "runner.startTask(sessionId, envelopeRecords, { queueIfBusy: true })",
            detail: "普通快答直接正文回流；多步研究任务内联一句简短进展自动回流，零额外 LLM 轮次。",
            file: "src/shared/ports.ts", line: 75,
          },
          {
            from: 0, to: 2, label: "15s 后同主人追发补充", sub: "命中活跃轮次 · 软打断注入",
            code: "runner.startTask(sid, input, { queueIfBusy: true, steerIfBusy: true })",
            detail: "同群同主人追问绕过外层队列锁直接 steer 进运行中推理循环并刷新回复锚点（严禁未授权群友 steer 进主人轮次）。",
            file: "src/engine/turn-dispatcher.ts", line: 1,
          },
          {
            from: 2, to: 3, label: "静默 45s 触发内部提醒", sub: "零硬编码模板 · 单轮上限 2 次",
            code: "turn-ack.ts:81 → steer('[World 运行时时钟提醒] 已静默 45s…')",
            detail: "不背着 Agent 发机械固定句，仅注入内部时钟提醒，由 Agent 自己决定用自然口吻同步进度。",
            file: "src/engine/turn-ack.ts", line: 81,
          },
          {
            from: 3, to: 0, label: p.chatOut, sub: p.chatOutSub,
            code: "verifySendChecked() → transport.sendMessage() → { ok: true, receiptId }",
            detail: `通过 sendChecked 复核后沿 ${p.label} 原路径安全投递，返回极简回执节省上下文。`,
            file: "src/engine/delivery-checked.ts", line: 52,
          },
        ],
        gaps: [p.chatGap],
        contractId: "host-runner",
        testFile: "test/world-r41-steer-heartbeat.test.ts",
      };
    },
  },
  {
    id: "im-github-loop",
    tab: "IM × GitHub 研发闭环",
    icon: "gitPr",
    badge: "跨平台联动 · 隔离 Worktree · 私聊审批",
    platforms: [],
    build() {
      return {
        lanes: ["IM 群聊 / 私聊", "GitHub PR #42", "L4 路由 & 审批", "Worktree Worker"],
        phaseLabels: [
          { afterIndex: -1, text: "跨平台协作：群里查 PR 派活 → PR 行评直通隔离工作树 → 手机私聊一键审批合入", tone: "in" },
        ],
        steps: [
          {
            from: 0, to: 2, label: "群里直接查 PR 并派单", sub: "内置 github.* 动作，不绕 gh CLI",
            code: "world_call_action({ action: 'github.pr.files', args: { repo, number: 42 } })",
            detail: "在任意 IM 群聊可直接查公开/授权仓库的 PR、Issue 与变更文件，IM 内自动引导优先使用受控 GitHub App 通道。",
            file: "src/agent/github-scope-routing.ts", line: 1,
          },
          {
            from: 2, to: 3, label: "派生隔离 Git Worktree", sub: "建立精确 PR Binding 覆盖总机",
            code: "world_handover_scope({ action: 'background', scopeKey: 'github/.../pr/42' })",
            detail: "每个 PR 拥有独立会话和独立 Git Worktree，并发修多个 PR 互不覆盖，且零打扰前台群聊。",
            file: "src/agent/tool-defs-automation.ts", line: 273,
          },
          {
            from: 1, to: 3, label: "PR #42 行评直通该 Worker", sub: "App RS256 轮询 / HMAC Webhook",
            code: "github-poller.ts → isPassThrough: true → Worker FIFO Queue",
            detail: "评审人在 GitHub 第 42 行留评论时，精确绑定直接送进原 Worker，在隔离工作树改代码、跑单测并 push 修复。",
            file: "src/transports/github/github-poller.ts", line: 1,
          },
          {
            from: 3, to: 1, label: "以 GitHub App 身份原位回评", sub: "贴回原代码行评审线程",
            code: "world_send_message({ scopeKey: 'github/.../pr/42', text: '已补单测并推送' })",
            detail: "沿 WorldOrigin 记录的行评 ID 贴回原评论线程，不冒充个人账号。",
            file: "src/agent/tool-defs-messaging.ts", line: 190,
          },
          {
            from: 3, to: 0, label: "推合并审批卡到主人私聊", sub: "严禁在公开群批准合并",
            code: "world_request_action({ action: 'github_pr_merge', repo, prNumber: 42 })",
            detail: "高危合并挂起在审批队列，通过飞书/Discord/TG 按钮卡或 QQ 私聊 /confirm 通知主人确认。",
            file: "src/server/routes/approval-routes.ts", line: 179,
          },
          {
            from: 0, to: 1, label: "主人点批准 → 真 Merge API", sub: "秒 ACK · 自动清按钮与工作树",
            code: "POST /api/world/approvals/:id/resolve { decision: 'approved' } → Merge",
            detail: "审批通过后立即调用真实 GitHub Merge API 合入目标分支，并清理按钮与临时工作树。",
            file: "src/server/routes/approval-routes.ts", line: 248,
          },
        ],
        gaps: [
          "提 PR 后自动挂起监听 CI 回调再续跑（跨 Turn 订阅）正在下一阶段演进；当前通过 Poller 响应新评论/行评与编辑。",
        ],
        contractId: "platform-transport",
        testFile: "test/world-github-repo-read-and-cli-guard.test.ts",
      };
    },
  },
  {
    id: "cross-group-ext",
    tab: "跨群增量汇总 & 0-Token 扩展",
    icon: "zap",
    badge: "world_cursor · 零凭据 Worker",
    platforms: [],
    build() {
      return {
        lanes: ["多平台源群（静默留痕）", "L4 扩展 / 游标", "零凭据 Worker", "隔离小会话", "目标汇报群"],
        phaseLabels: [
          { afterIndex: -1, text: "确定性逻辑 0-Token 秒回；跨群汇总按游标增量拉取，隔离总结后按需投递", tone: "in" },
        ],
        steps: [
          {
            from: 0, to: 1, label: "源群设为只留痕不插嘴", sub: "on: off · retainHistory: true",
            code: "binding: { on: 'off', retainHistory: true }  // 跨 QQ/飞书/DC/TG 静默采集",
            detail: "源群平时完全安静不打扰群友，只在本机 SQLite 留存增量消息与真实发言人名称。",
            file: "src/engine/lifecycle.ts", line: 1,
          },
          {
            from: 1, to: 2, label: "读游标 + 仅拉新增增量", sub: "0 新消息直接退出不烧 Token",
            code: "world_cursor(get) → world_read_history(sinceSeq)  // 100% 幂等",
            detail: "通过消费游标只读取上次汇总后的增量消息；无新消息时直接短路退出，绝不重复播报。",
            file: "src/agent/tool-defs-status.ts", line: 87,
          },
          {
            from: 2, to: 3, label: "隔离小会话提炼结构化摘要", sub: "零污染主群上下文 · 支持 JSON",
            code: "await ctx.session.run({ prompt, isolate: true, json: true })",
            detail: "扩展在独立小会话完成百条聊天梳理并落盘 data/digests/latest.json，简单 /签到 类指令则直接 ctx.kv 0-Token 秒回。",
            file: "src/engine/extension-worker-ctx.ts", line: 120,
          },
          {
            from: 2, to: 4, label: "主动投递汇报群并推进游标", sub: "不要求目标群有被动绑定",
            code: "world_send_message(targetScopeKey, digest) → world_cursor(set, latestSeq)",
            detail: "送达成功之后才持久化新游标；网络瞬断时下次自动重试不漏消息。扩展包可从个人 GitHub 仓按需体检导入。",
            file: "src/server/routes/extension-bundle-routes.ts", line: 163,
          },
        ],
        gaps: [
          "核心仓已剥离所有内置示例包，保持纯净扩展运行时；社区/个人扩展默认进 restricted 受限沙箱禁外网。",
        ],
        contractId: "extension-decision",
        testFile: "test/world-extension-packages.test.ts",
      };
    },
  },
];

export function renderSequenceDiagram(atlas, scenarioId, platformId, activeStepIdx, playing) {
  const sc = SEQUENCE_SCENARIOS.find((s) => s.id === scenarioId) || SEQUENCE_SCENARIOS[0];
  const validPf = sc.platforms.includes(platformId) ? platformId : sc.platforms[0] || "qq";
  const built = sc.build(validPf);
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

  const pfSwitcher = sc.platforms.length
    ? `<div class="pf-switch-bar">
        <span class="pf-switch-label">切换平台，观察最左侧 L2 协议变化（右侧引擎与 CLI 保持不变）：</span>
        <div class="pf-switch-pills">
          ${sc.platforms
            .map((pid) => {
              const prof = PLATFORM_L2_PROFILES[pid];
              return `<button type="button" class="pf-mini" data-seq-pf="${esc(pid)}" aria-selected="${pid === validPf}">
                ${platformIconSvg(pid, 15)}<span>${esc(prof.label)}</span>
              </button>`;
            })
            .join("")}
        </div>
      </div>`
    : "";

  const svg = `
    <svg class="seq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sc.tab)} 动作序列图">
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
            <text x="${x}" y="35" text-anchor="middle" fill="var(--fg)" font-size="11.8" font-weight="600">${esc(name)}</text>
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
        <span class="badge info">${esc(sc.badge)}</span>
        <h3>${esc(sc.tab)}</h3>
      </div>
      <div class="seq-head-actions">
        <button type="button" class="pill active" data-open-contract="${esc(built.contractId)}">${glyph("code", 13)} 对应 TS 契约</button>
        <a href="${esc(ghLink(atlas, built.testFile))}" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem">回归测试 ↗</a>
      </div>
    </div>

    ${pfSwitcher}
    <div class="seq-scroll">${svg}</div>

    <div class="seq-inspector">
      <button type="button" class="play-btn" id="seqPlayBtn" title="${playing ? "暂停播放" : "逐步播放动作序列"}" aria-label="${playing ? "暂停" : "播放"}">
        ${glyph(playing ? "pause" : "play", 15)}
      </button>
      <div class="seq-inspector-body">
        <div class="seq-inspector-top">
          <span class="badge info">步骤 0${safeIdx + 1} / 0${built.steps.length}</span>
          <strong>${esc(lanes[cur.from])} → ${esc(lanes[cur.to])}</strong>
          <a href="${esc(ghLink(atlas, cur.file, cur.line))}" target="_blank" rel="noopener noreferrer" style="font-family:var(--mono);font-size:0.74rem;margin-left:auto">${esc(cur.file.replace("src/", ""))}:${cur.line} ↗</a>
        </div>
        <p>${esc(cur.detail)}</p>
        <pre class="code-snippet"><code>${esc(cur.code)}</code></pre>
      </div>
    </div>

    ${
      built.gaps?.length
        ? `<div class="seq-gaps">
            <strong>边界与现状说明：</strong>
            <span>${built.gaps.map((g) => esc(g)).join(" ")}</span>
          </div>`
        : ""
    }
  </div>`;
}

// ---------------------------------------------------------------------------
// 2. Airy Single-Focus Command & Interface Tree (Zero 4-box Nested Scroll Wall)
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

function buildCliTreeHtml(atlas, q) {
  const groups = groupBy(atlas.cliCommands, (c) => c.group || "其他");
  const branchHtml = groups
    .map(([gName, cmds], idx) => {
      const matchedCmds = cmds.filter(
        (c) =>
          !q ||
          c.command.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          (c.children || []).some((ch) => `${ch.cmd} ${ch.flags} ${ch.note}`.toLowerCase().includes(q)),
      );
      if (matchedCmds.length === 0) return "";
      const isOpen = q.length > 0 || idx < 2;
      return `<details class="tree-branch" ${isOpen ? "open" : ""}>
        <summary><span class="tree-folder">${glyph("terminal", 14)} ${esc(gName)}</span><span class="tree-cnt">${matchedCmds.length} 条命令</span></summary>
        <ul class="tree-ul">
          ${matchedCmds
            .map((c) => {
              const kids = c.children || [];
              return `<li>
                <div class="tree-leaf">
                  <button type="button" class="tree-node-btn" data-open-cli="${esc(c.name)}">
                    <code><strong>${esc(c.command)}</strong></code>
                    <span class="tree-note">${esc(c.summary)}</span>
                  </button>
                </div>
                ${
                  kids.length > 0
                    ? `<ul class="tree-ul sub">
                        ${kids
                          .map(
                            (k) => `<li>
                              <a class="tree-subleaf" href="${esc(ghLink(atlas, k.file, k.line))}" target="_blank" rel="noopener noreferrer">
                                <code>${esc(k.cmd)}</code>
                                ${k.flags ? `<code class="tree-flags">${esc(k.flags)}</code>` : ""}
                                <span class="tree-note">${esc(k.note)}</span>
                              </a>
                            </li>`,
                          )
                          .join("")}
                      </ul>`
                    : ""
                }
              </li>`;
            })
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return branchHtml || '<p class="tree-empty">无匹配 CLI 命令</p>';
}

function buildToolsTreeHtml(atlas, q) {
  const groups = groupBy(atlas.agentTools, (t) => `${t.quadrant} · ${t.group}`);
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
        <summary><span class="tree-folder">${glyph("zap", 14)} ${esc(gName)}</span><span class="tree-cnt">${matched.length} 个工具</span></summary>
        <ul class="tree-ul">
          ${matched
            .map(
              (t) => `<li>
                <div class="tree-leaf">
                  <button type="button" class="tree-node-btn" data-open-tool="${esc(t.name)}">
                    <code><strong>${esc(t.name)}</strong></code>
                    ${t.params.length ? `<code class="tree-flags">(${esc(t.params.slice(0, 3).join(", "))}${t.params.length > 3 ? ", …" : ""})</code>` : ""}
                    <span class="tree-note">${esc(t.trust)}</span>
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

  return branchHtml || '<p class="tree-empty">无匹配 Agent 工具</p>';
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
                  <span class="tree-note">${r.auth === "signature" ? "HMAC 验签" : "用户态"}</span>
                </a>
              </li>`,
            )
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return branchHtml || '<p class="tree-empty">无匹配 HTTP 路由</p>';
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
      <summary><span class="tree-folder">${glyph("code", 14)} 核心 TypeScript 契约（点击看完整定义）</span><span class="tree-cnt">${contracts.length} 个</span></summary>
      <ul class="tree-ul">
        ${contracts
          .map(
            (c) => `<li>
              <div class="tree-leaf">
                <button type="button" class="tree-node-btn" data-open-contract="${esc(c.id)}">
                  <span class="badge info">${esc(c.layer)}</span>
                  <code><strong>${esc(c.short)}</strong></code>
                  <span class="tree-note">${esc(c.plain.split("。")[0])}</span>
                </button>
              </div>
            </li>`,
          )
          .join("")}
      </ul>
    </details>
    <details class="tree-branch" open>
      <summary><span class="tree-folder">${glyph("layers", 14)} <code>ifaces.json</code> 宿主注入依赖（0 宿主入侵）</span><span class="tree-cnt">${reqs.length} 个</span></summary>
      <ul class="tree-ul">
        ${reqs
          .map(
            (r) => `<li>
              <div class="tree-leaf">
                <button type="button" class="tree-node-btn" data-open-contract="host-sessions">
                  <code><strong>${esc(r.key)}</strong></code>
                  <span class="tree-note">${esc(r.iface)}</span>
                </button>
              </div>
            </li>`,
          )
          .join("")}
      </ul>
    </details>
  `;
}

export function renderInterfaceTree(atlas, treeMode, query) {
  const q = (query || "").trim().toLowerCase();
  const mode = ["cli", "tools", "http", "ports"].includes(treeMode) ? treeMode : "cli";
  const body =
    mode === "cli"
      ? buildCliTreeHtml(atlas, q)
      : mode === "tools"
        ? buildToolsTreeHtml(atlas, q)
        : mode === "http"
          ? buildHttpTreeHtml(atlas, q)
          : buildPortsTreeHtml(atlas, q);

  return `<div class="tree-shell">
    <div class="tree-toolbar">
      <div class="seg-switch" role="tablist" aria-label="接口树切换">
        <button type="button" role="tab" data-tree-mode="cli" aria-selected="${mode === "cli"}">CLI 命令树 (${atlas.cliCommands.length})</button>
        <button type="button" role="tab" data-tree-mode="tools" aria-selected="${mode === "tools"}">Agent 工具 (${atlas.agentTools.length})</button>
        <button type="button" role="tab" data-tree-mode="http" aria-selected="${mode === "http"}">HTTP 路由 (${atlas.httpRoutes.length})</button>
        <button type="button" role="tab" data-tree-mode="ports" aria-selected="${mode === "ports"}">宿主端口与契约</button>
      </div>
      <input id="treeFilterInput" class="tree-search" type="search" value="${esc(query)}" placeholder="过滤节点（send / image / github）…" />
    </div>
    <div class="tree-list">${body}</div>
  </div>`;
}
