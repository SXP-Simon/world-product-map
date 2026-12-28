// Concrete low-level interface contracts anchored to @penguinharness/world source files.
export const contracts = [
  {
    id: "host-ports",
    layer: "L0",
    icon: "layers",
    title: "宿主窄端口",
    subtitle: "WorldHostRunner / Sessions / Channels",
    analogy: "相当于「国标插线板」：World 不写死 Penguin 内部代码，只约好这几个插口——换用任何 Agent 框架，只要接上这些方法就能跑起整套 6 平台协作。",
    moment: "你在群里刚问完一个问题，15 秒后又补了一句「只看后端」——引擎直接调 runner.startTask(sid, input, { steerIfBusy: true }) 把新话递进正在思考的轮次，不用傻等上一轮结束。",
    summary: "插件通过纯 TypeScript 结构化接口对接宿主，零宿主源码导入。宿主侧只需结构兼容（structural typing），无需继承任何插件基类。",
    signature: `interface WorldHostRunner {
  statusOf(sessionId: string): string;
  startTask(
    sessionId: string,
    input: WorldHostInputRecord[],
    opts: { queueIfBusy: boolean; steerIfBusy?: boolean; recall?: unknown }
  ): Promise<{ sessionId: string; queued: boolean; steered?: boolean }>;
  keepLoaded(sessionId: string, on: boolean): void;
  abortTask?(sessionId: string): Promise<boolean> | boolean;
  clearQueue?(sessionId: string): Promise<number> | number;
}`,
    payload: `// 场景：同群同主人运行中追发补充，或长任务 45s 内部心跳提醒
await runner.startTask("session-qq-group-8821", [
  { type: "user_text", text: "补充：只看后端字段变化" }
], { queueIfBusy: true, steerIfBusy: true });
// → { sessionId: "session-qq-group-8821", queued: false, steered: true }`,
    why: "不直接 import 宿主内部类，既保证 0 第三方运行时依赖，也保证宿主升级或更换 Harness 时 World 核心引擎一行不用改。",
    members: [
      { sig: "WorldHostPaths", io: "{ dataRoot, mediaStagingDir? }", note: "告诉插件把 world-plugin.db、凭据文件和下载媒体放在本机哪个目录。" },
      { sig: "WorldHostRunner.startTask", io: "(sid, input, { queueIfBusy, steerIfBusy? })", note: "把群消息交给 AI 执行；开 steerIfBusy 时允许中途软打断，/stop 则调 abortTask + clearQueue。" },
      { sig: "WorldHostSessions", io: "findById / listByProject / createSession / updateTitle", note: "按需新建会话（首次进群 autoSession、群内 /new 轮转、派生独立 PR Worker）。" },
      { sig: "WorldHostChannels.get(key)", io: "subscribe(listener) => unsubscribe", note: "监听 AI 输出流，区分「思考日志（拦截不发）」和「公开正文（送回原群）」。" },
      { sig: "WorldHostProjects / Agents / ProjectConfig", io: "list / findById / get", note: "自动找默认项目、Agent 与模型回退配置，免去每个群重复手填。" },
    ],
    boundary: "L0 不含任何文件读写或网络 IO；所有具体持久化与网络调用分别由 L1 与 L2 实现。",
    files: ["shared/ports.ts#L11-L134", "server/module.ts#L218-L288"],
    next: ["l0", "查看 L0 依赖关系"],
  },
  {
    id: "transport",
    layer: "L2",
    icon: "arrows",
    title: "平台传输与统一动作",
    subtitle: "WorldPlatformTransport · L2 协议翻译",
    analogy: "相当于「六国同声传译」：QQ、飞书、Discord、Telegram、微信、GitHub 各说各的私有协议，L2 在门口全部翻成同一种标准事件和统一动作。",
    moment: "你在手机点了一下审批卡的「批准」按钮——不管这卡发在飞书、Discord 还是 Telegram，上层引擎只调两句统一的 interaction.ack 和 message.edit，由 L2 各自翻译成飞书卡片、Discord ActionRow 或 Telegram 内联键盘。",
    summary: "六个平台适配器共同实现 WorldPlatformTransport。私有帧解析、回调应答、卡片组件与菜单同步全部收口在 L2，L4 引擎与扩展保持 100% 平台无关。",
    signature: `interface WorldPlatformTransport {
  readonly platform: WorldPlatform;
  readonly botId: string;
  start(): Promise<void>; stop(): Promise<void>;
  probe(): Promise<WorldTransportProbeResult>;
  sendMessage(req: WorldTransportOutboundRequest): Promise<WorldTransportOutboundResult>;
  fetchHistory?(req: HistoryFetchReq): Promise<WorldTransportHistoryResult>;
  callAction?(req: PlatformActionReq): Promise<WorldTransportActionResult>;
  fetchOfflineCatchUp?(input: CatchUpInput): Promise<WorldTransportInboundPayload[]>;
}`,
    payload: `// 场景：发图文消息后返回逐条真实平台 ID，供后续「回复那张图」精准反查
const res = await transport.sendMessage({
  scopeKey: "qq/1906706705/group/8821", chatKind: "group", chatId: "8821",
  mode: "reply", replyToMessageId: "msg_101", text: "这是 3 张 PR 截图",
  attachments: [{ kind: "image", filePath: "/tmp/pr-42.png" }]
});
// → { ok: true, remoteMessageId: "m_201", platformMessageIds: [{ messageId: "m_202", fileName: "pr-42.png" }] }`,
    why: "把所有平台私有 JSON、字节限长（如 Telegram 64B）与超时不确定态（uncertain）隔离在 L2，新增第 7 个平台时 L4 引擎和用户扩展一行都不用改。",
    members: [
      { sig: "WorldTransportInboundPayload", io: "{ platform, botId, frame, scopeKey?, quotedMessage?, isOfflineCatchUp? }", note: "入站统一交付给引擎，标明是否为开机离线补拉、是否携带引用消息线索。" },
      { sig: "WorldTransportOutboundResult", io: "{ ok, remoteMessageId?, msgIdx?, platformMessageIds?, uncertain? }", note: "记录外发图/文真实消息 ID 供后续引用反查；超时未决标 uncertain 防重复刷屏。" },
      { sig: "action: interaction.ack", io: "飞书 / Discord / Telegram 统一按钮应答", note: "点按钮立刻发 ACK 避免客户端一直转圈报错。" },
      { sig: "action: message.edit", io: "{ messageId, text, markdown?, buttons?, clearButtons? }", note: "原地修改已发出的卡片/进度条，审批完成后自动清掉按钮防重复点击。" },
      { sig: "action: commands.sync", io: "{ commands: [{ name, description }] }", note: "上线或改扩展后自动把合法斜杠命令同步到 TG setMyCommands / Discord 候选菜单。" },
    ],
    boundary: "L2 不决定消息交给哪个会话也不做权限审批；平台支持哪些能力统一由 L3 PlatformManifest 声明。",
    files: ["transports/types.ts#L66-L270", "transports/interaction-normalizer.ts", "capabilities/capability-matrix-helpers.ts#L63-L135"],
    next: ["l2", "查看 L2 平台传输层"],
  },
  {
    id: "extension-ctx",
    layer: "L4",
    icon: "zap",
    title: "扩展钩子与扁平 ctx",
    subtitle: "WorldEvent · Decision · Worker ctx",
    analogy: "相当于「带安全玻璃的自动化小工坊」：不需要每次都惊动主群大模型，扩展在零凭据子进程里用极简 ctx 读写本群数据、跑定时任务，真需要 AI 思考时再开一间独立小黑屋算完带回结果。",
    moment: "群友发 /签到 或说「帮我梳理今天群聊」——扩展在独立 Worker 里收到 onCommand(event, call, ctx)，用 ctx.kv 记积分、用 ctx.history 拉消息、按需调 ctx.session.run({ isolate: true }) 总结，零污染主群记忆。",
    summary: "常驻扩展运行在零凭据独立 Node Worker 中，通过统一 WorldEvent 入参、6 种 WorldExtensionDecision 返回值与扁平 ctx 代理调用主进程能力。",
    signature: `type WorldExtensionDecision =
  | { action: "next" }
  | { action: "modify"; textOverride: string; markdown?: boolean }
  | {
      action: "reply"; text: string; updateOrigin?: boolean;
      files?: ReplyFile[]; buttons?: ReplyButton[];
    }
  | { action: "handoff"; prompt: string }
  | { action: "drop"; reason?: string }
  | { action: "defer"; delayMs: number };`,
    payload: `// 场景：一个 10 行就能跑起来的群聊扩展（0-Token 记账 + 按需隔离 AI）
export async function onCommand(event, call, ctx) {
  const count = await ctx.kv.incr("checkin:" + event.senderId, 1);
  if (call.args[0] === "总结") {
    const msgs = await ctx.history({ limit: 40 });
    const ai = await ctx.session.run({ prompt: "总结重点：" + JSON.stringify(msgs), isolate: true });
    return ctx.reply(ai.text);
  }
  return ctx.reply("签到成功，第 " + count + " 次！");
}`,
    why: "Worker 进程永远拿不到平台 Token/Secret；陌生社区包默认进 restricted 独立子进程（Node --permission 锁死文件读写 + 全局封禁 fetch/WebSocket），装错或报错连续 3 次自动熔断回滚。",
    members: [
      { sig: "WorldEvent", io: "kind: message | notice | reaction | interaction | schedule", note: "覆盖聊天、入退群、撤回/编辑（message_recall / message_edit）、表情、按钮与定时。" },
      { sig: "ctx.reply / ctx.send / ctx.ask", io: "支持 markdown、attachments、buttons、updateOrigin", note: "reply 直接秒回并短路主 LLM；send 走主动发送；ask 发 2–4 选项交互提问卡。" },
      { sig: "ctx.kv.{get,set,incr,del,list}", io: "按 (extName, scopeKey) 隔离持久化", note: "热重载不丢数据；dryRun 多步试跑时自动切到临时内存层，跑完即毁零污染。" },
      { sig: "ctx.files.{read,write,list,url} & ctx.template", io: "限域 data/ · 只读 templates/*", note: "结构化 .json/.md 数据与 HTML 视图模板解耦，强制配额淘汰，零 node:fs 依赖。" },
      { sig: "ctx.session.run({ prompt, skill?, isolate?, json? })", io: "独立后台推理，不污染主群上下文", note: "json: true 自动去围栏解析并纠错；运行中发 /stop 会连同隔离任务一起中止。" },
      { sig: "ctx.action / ctx.fetch", io: "standard 模式可用 · restricted 模式硬拒", note: "受限模式彻底封死外网与平台写动作，先试跑确认安全后再决定是否放开。" },
    ],
    boundary: "系统保留指令（/stop /new /reset /status /sessions /relay /help /confirm /approve /reject）永远优先于扩展；同作用域冲突按 priority 升序、扩展名升序稳定裁决。",
    files: ["shared/vocabulary-extensions.ts#L16-L345", "engine/extension-worker-ctx.ts#L120-L470", "engine/command-registry.ts#L359"],
    next: ["onCommand", "查看 6 个扩展钩子"],
  },
  {
    id: "agent-tools",
    layer: "L5",
    icon: "shield",
    title: "Agent 工具与权限守卫",
    subtitle: "19 个 world_* 工具 · 4 档成员策略",
    analogy: "相当于「AI 的遥控器按钮 + 门口安检闸机」：19 个工具决定 AI 能替你查历史、发图文、建任务、跑插件；门禁守卫则在 AI 每次伸手按按钮前，先核对「这一轮到底是谁在说话」。",
    moment: "群友说「帮我查一下今天 GitHub 热榜」——如果该群账号开了 web_readonly，守卫只放行只读联网检索；如果同一人接着说「顺便读下我的 .env 文件」，守卫立刻硬拦截并返回拒绝原因。",
    summary: "L5 通过 registerHostToolsProvider 暴露 19 个受控工具，并通过 registerHostToolGuard 在每次工具调用前按本轮真实 triggerOrigin 裁决放行或拦截。",
    signature: `type WorldSenderTrustTier =
  "local_desktop" | "trusted_controller" | "untrusted_member";
type WorldMemberToolPolicy =
  "chat_only" | "web_readonly" | "workspace_readonly" | "inherit";

createWorldAgentTools(deps, ctx): BuiltinTool[]      // 19 tools
createWorldHostToolGuard(controller): HostToolGuard  // before every call`,
    payload: `// 1) world_send_message 成功返回极简回执（避免 3KB 冗余对象塞爆上下文）：
{ "ok": true, "receiptId": "rcpt_412", "deliveredAt": "2026-12-28T12:00:00Z" }

// 2) 普通群友企图触发本机写操作，HostToolGuard 直接在执行前拦截：
{ "allow": false, "code": "untrusted_member_tool_blocked", "reason": "当前为 web_readonly 档位，禁止读取本机文件或执行任意命令" }`,
    why: "不靠写死在提示词里的「请不要删文件」（容易被群友 Prompt 注入绕过），而是在引擎执行每个工具前做确定性代码拦截，同时保持宿主 core 对 World 零依赖。",
    members: [
      { sig: "只读查询（7 个）", io: "world_list_scopes · world_inspect_capabilities · world_read_history · world_explain_routing · world_guide · world_cursor(get/list) · world_worker_status", note: "对所有成员安全开放只读查询；未开留存的平台严格返回 retained: false 绝不编造。" },
      { sig: "主动收发与控场（5 个）", io: "world_send_message · world_call_action · world_ask_user · world_relay_session · world_stop_turn", note: "发图、跨群发消息与控场仅本机/主人可用；常规短回复直接正文输出更省请求。" },
      { sig: "治理、接入与调度（6 个）", io: "world_request_action · world_manage_binding · world_onboard · world_claim_owner · world_handover_scope · world_filter", note: "跨群共享、外发文件、合并 PR 与改扩展统一进待处理审批队列；密钥永不进对话。" },
      { sig: "统一扩展引擎（1 个）", io: "world_extension(action: capabilities | packs | run | save | dry_run | ...)", note: "普通群友仅放行只读、试跑与本群 action='run' 自然语言代跑（继承本人身份防提权）。" },
      { sig: "4 档成员工具守卫", io: "chat_only → web_readonly → workspace_readonly → inherit", note: "默认 chat_only 禁全部宿主工具；web_readonly 仅允许安全公开网页搜索/抓取（带 SSRF 防护），仍禁本机文件与任意 Shell。" },
    ],
    boundary: "所有内置、MCP 与 World 工具统一过此守卫；首位主人必须在电脑本机确认，绝不允许陌生私聊自助认主。",
    files: ["agent/index.ts#L59-L92", "agent/tool-guard.ts#L252-L330", "agent/web-cli-guard.ts"],
    next: ["access", "运行权限隔离模拟"],
  },
  {
    id: "server-api",
    layer: "L6",
    icon: "package",
    title: "插件挂载与 HTTP 路由",
    subtitle: "WorldPluginModule · /api/world/*",
    analogy: "相当于「唯一总控前台」：不管是桌面侧边栏点按钮、终端敲 penguin world 命令，还是 GitHub 推过来的 Webhook，全部走这里统一鉴权、落库和清理，热卸载时按反序把资源收得干干净净。",
    moment: "你在终端敲一句 penguin world status（不用填端口，CLI 自动探测本机服务），或者在桌面点「待处理中心 → 批准」，底层发的都是 /api/world/* 标准 HTTP 请求。",
    summary: "L6 是唯一与宿主服务生命周期对接的装配层。L7 CLI 与 L8 Web 均不直连数据库，统一通过 /api/world/* HTTP 接口读写状态与触发操作。",
    signature: `class WorldPluginModule {
  async setup({ effect }: ClassCtx): Promise<void> {
    // 1. openWorldDb -> WorldStateRepo + MessagingHistoryRepo
    // 2. new WorldLiveController(...) -> await controller.start()
    // 3. registerHostToolsProvider + registerHostToolGuard
    // 4. effect(() => unregister -> stopAsync -> worldDb.close)
    // 5. mount /api/world (auth: "user") & /api/world/webhooks (HMAC)
  }
}`,
    payload: `// 场景：终端或桌面触发自然语言/指令代执行
POST /api/world/extensions/run
{ "commandText": "/群梳理 24", "scopeKey": "qq/1906706705/group/8821", "deliver": false }
// → { "ok": true, "extName": "group-digest", "action": "reply", "text": "...", "durationMs": 420 }`,
    why: "桌面端、CLI 与扩展共享同一份 L6 状态与校验逻辑，避免多端各自开 SQLite 导致锁库或绕过审批；effect 逆序清理保证热更新插件不留僵尸连接与残留工具。",
    members: [
      { sig: "总览与账号域", io: "GET /overview · POST/DELETE /accounts · PATCH /accounts/:name/{security,granularity,offline-catchup} · /controllers", note: "管理六平台账号、可信管理员、成员安全档位与开机离线恢复策略。" },
      { sig: "空间、绑定与历史域", io: "POST/PATCH/DELETE /bindings · GET/DELETE /scopes/:scopeKey/messages · /cursors · /watermarks · /filters/*", note: "维护精确/账号级绑定、本地留存开关、消费游标与过滤规则。" },
      { sig: "扩展与包管理域", io: "GET /extensions/capabilities · /packs · POST /extensions/run · /files-source · /import/{inspect,confirm} · /export", note: "承接桌面工作台与 CLI 的体检导入、整包版本对比、多步试跑与一键回滚。" },
      { sig: "运行态与多 Worker 域", io: "GET /runtime/status · POST /runtime/{send,action,explain,handover,stop,relay,ask} · GET /runtime/workers", note: "驱动主动收发、8 步归因诊断、Worktree Worker 派单、会话接力与提问卡。" },
      { sig: "审批与 Webhook 域", io: "GET/POST /approvals · POST /approvals/:id/resolve · POST /api/world/webhooks/github/:accountName", note: "高危操作统一经待处理中心流转；GitHub Webhook 独立挂载并做 HMAC-SHA256 验签。" },
    ],
    boundary: "L7 CLI（src/cli/http-client.ts）与 L8 Web（src/web/api.ts）源码仅引用 L0 类型契约，运行时全部走 L6 HTTP 鉴权与服务端校验。",
    files: ["server/module.ts#L218-L288", "server/routes/index.ts#L26-L62", "cli/http-client.ts", "web/api.ts"],
    next: ["lc-mount", "查看启动与卸载流程"],
  },
];
