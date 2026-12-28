// Concrete low-level interface contracts anchored to @penguinharness/world source files.
export const contracts = [
  {
    id: "host-ports",
    layer: "L0",
    icon: "layers",
    title: "宿主窄端口",
    subtitle: "WorldHostRunner / Sessions / Channels",
    summary: "插件通过纯 TypeScript 结构化接口对接宿主，零宿主源码导入。换用其他 Harness 时，只需提供满足这些签名的适配器即可挂载整套 World 引擎。",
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
    members: [
      { sig: "WorldHostPaths", io: "{ dataRoot, mediaStagingDir? }", note: "提供 world-plugin.db、凭据保险库与媒体暂存根目录。" },
      { sig: "WorldHostRunner.startTask", io: "(sid, input, { queueIfBusy, steerIfBusy? })", note: "派发推理任务；开启 steerIfBusy 时可将同身份追问或进度提醒实时注入运行中轮次。" },
      { sig: "WorldHostSessions", io: "findById / listByProject / createSession / updateTitle", note: "查询或按需新建会话（用于 autoSession、/new 轮转与隔离 Worker）。" },
      { sig: "WorldHostChannels.get(key)", io: "subscribe(listener) => unsubscribe", note: "订阅会话流式事件，用于捕获公开助手回复、工具进度与结束态。" },
      { sig: "WorldHostProjects / Agents / ProjectConfig", io: "list / findById / get", note: "自动解析默认项目、Agent 与模型回退配置。" },
    ],
    boundary: "L0 不含任何 IO 或宿主框架依赖；宿主侧只需结构兼容（structural typing），不要求继承插件基类。",
    files: ["shared/ports.ts#L11-L134", "server/module.ts#L218-L288"],
    next: ["l0", "查看 L0 依赖关系"],
  },
  {
    id: "transport",
    layer: "L2",
    icon: "arrows",
    title: "平台传输与统一动作",
    subtitle: "WorldPlatformTransport · L2 协议翻译",
    summary: "六个平台适配器共同实现 WorldPlatformTransport。私有帧解析、回调应答、卡片组件与菜单同步全部收口在 L2，L4 引擎只面对统一事件与跨平台动作名。",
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
    members: [
      { sig: "WorldTransportInboundPayload", io: "{ platform, botId, frame, scopeKey?, quotedMessage?, attachments?, isOfflineCatchUp? }", note: "各平台入站统一交付给 WorldLiveController，携带离线补拉标记与引用线索。" },
      { sig: "WorldTransportOutboundResult", io: "{ ok, remoteMessageId?, msgIdx?, platformMessageIds?, uncertain? }", note: "返回逐条真实平台消息 ID 供引用反查；网络超时未决时标 uncertain 防止盲目重发。" },
      { sig: "action: interaction.ack", io: "飞书 / Discord / Telegram 统一按钮应答", note: "L2 内部自动翻译为各平台私有回调 ACK，避免客户端按钮转圈超时。" },
      { sig: "action: message.edit", io: "{ messageId, text, markdown?, buttons?, clearButtons? }", note: "L2 内部翻译为飞书交互卡片、Discord ActionRow 或 Telegram inline_keyboard 原地改卡。" },
      { sig: "action: commands.sync", io: "{ commands: [{ name, description }] }", note: "对 L3 声明支持菜单同步的在线账号（TG / Discord）防抖同步原生斜杠候选列表。" },
    ],
    boundary: "L2 严禁决定会话路由或权限策略；L4 与扩展严禁拼装 Discord Component / 飞书卡片 JSON 或硬编码平台名分支。",
    files: ["transports/types.ts#L66-L270", "transports/interaction-normalizer.ts", "capabilities/capability-matrix-helpers.ts#L63-L135"],
    next: ["l2", "查看 L2 平台传输层"],
  },
  {
    id: "extension-ctx",
    layer: "L4",
    icon: "zap",
    title: "扩展钩子与扁平 ctx",
    subtitle: "WorldEvent · Decision · Worker ctx",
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
    members: [
      { sig: "WorldEvent", io: "kind: message | notice | reaction | interaction | schedule", note: "覆盖普通消息、入退群、撤回/编辑（message_recall / message_edit）、表情、按钮与定时。" },
      { sig: "ctx.reply / ctx.send / ctx.ask", io: "支持 markdown、attachments、buttons、updateOrigin", note: "reply 原路回复并短路主 LLM；send 走主动发送与 sendChecked；ask 发起交互提问卡。" },
      { sig: "ctx.kv.{get,set,incr,del,list}", io: "按 (extName, scopeKey) 隔离持久化", note: "incr 返回原子递增后的纯数值；dryRun 试跑期间写入内存临时层，结束即毁。" },
      { sig: "ctx.files.{read,write,list,url} & ctx.template", io: "限域 data/ · 只读 templates/*", note: "数据（.json/.md）与视图模板解耦，强制配额淘汰，零 node:fs 依赖。" },
      { sig: "ctx.session.run({ prompt, skill?, isolate?, json? })", io: "独立后台推理，不污染主群上下文", note: "json: true 自动去围栏解析并纠错；可被群内 /stop 连同主任务一并中止。" },
      { sig: "ctx.history / ctx.scopes / ctx.downloadAttachment", io: "只读上下文与惰性附件下载", note: "复用主动拉取并自动清洗系统噪音；附件按需下载并限域限额。" },
      { sig: "ctx.action / ctx.fetch", io: "standard 模式可用 · restricted 模式硬拒", note: "陌生社区包默认运行在 restricted 独立子进程（Node --permission + 网络封口）。" },
    ],
    boundary: "系统保留指令（/stop /new /reset /status /sessions /relay /help /confirm /approve /reject）永远优先于扩展；同作用域冲突按 priority 升序、扩展名升序裁决。",
    files: ["shared/vocabulary-extensions.ts#L16-L345", "engine/extension-worker-ctx.ts#L120-L470", "engine/command-registry.ts#L359"],
    next: ["onCommand", "查看 6 个扩展钩子"],
  },
  {
    id: "agent-tools",
    layer: "L5",
    icon: "shield",
    title: "Agent 工具与权限守卫",
    subtitle: "19 个 world_* 工具 · 4 档成员策略",
    summary: "L5 通过 registerHostToolsProvider 暴露 19 个受控工具，并通过 registerHostToolGuard 在每次工具执行前按本轮真实 triggerOrigin 裁决放行或拦截。",
    signature: `type WorldSenderTrustTier =
  "local_desktop" | "trusted_controller" | "untrusted_member";
type WorldMemberToolPolicy =
  "chat_only" | "web_readonly" | "workspace_readonly" | "inherit";

createWorldAgentTools(deps, ctx): BuiltinTool[]      // 19 tools
createWorldHostToolGuard(controller): HostToolGuard  // before every call`,
    members: [
      { sig: "只读查询（7 个）", io: "world_list_scopes · world_inspect_capabilities · world_read_history · world_explain_routing · world_guide · world_cursor(get/list) · world_worker_status", note: "对所有成员安全开放只读查询；未开启留存的平台严格返回 retained: false 绝不编造。" },
      { sig: "主动收发与控场（5 个）", io: "world_send_message · world_call_action · world_ask_user · world_relay_session · world_stop_turn", note: "发消息与高危平台动作仅对本机与授权主人开放；成功回参裁剪为精简回执节省上下文。" },
      { sig: "治理、接入与调度（6 个）", io: "world_request_action · world_manage_binding · world_onboard · world_claim_owner · world_handover_scope · world_filter", note: "敏感写入统一进入待处理审批队列（含 viewVersion 乐观锁）；凭据永不进 Prompt。" },
      { sig: "统一扩展引擎（1 个）", io: "world_extension(action: capabilities | packs | run | save | dry_run | ...)", note: "普通群友仅放行只读、试跑与本群 action='run' 自然语言代执行（严格继承真实发送者身份防提权）。" },
      { sig: "4 档成员工具守卫", io: "chat_only → web_readonly → workspace_readonly → inherit", note: "默认 chat_only 禁全部宿主工具；web_readonly 仅放行只读联网检索/抓公开网页（含 SSRF 校验），仍禁读本机文件与任意 Shell。" },
    ],
    boundary: "核心守卫注册在宿主通用钩子位，保持宿主 core 对 World 零依赖；untrusted_member 的消息永远不会 steer 进主人运行中的轮次。",
    files: ["agent/index.ts#L59-L92", "agent/tool-guard.ts#L252-L330", "agent/web-cli-guard.ts"],
    next: ["access", "运行权限隔离模拟"],
  },
  {
    id: "server-api",
    layer: "L6",
    icon: "package",
    title: "插件挂载与 HTTP 路由",
    subtitle: "WorldPluginModule · /api/world/*",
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
    members: [
      { sig: "总览与账号域", io: "GET /overview · POST/DELETE /accounts · PATCH /accounts/:name/{security,granularity,offline-catchup} · /accounts/:name/controllers", note: "管理六平台账号、信任管理员列表、成员安全档位与离线恢复策略。" },
      { sig: "空间、绑定与历史域", io: "POST/PATCH/DELETE /bindings · GET/DELETE /scopes/:scopeKey/messages · /cursors · /watermarks · /filters/*", note: "维护精确/账号级绑定、本地留存开关、消费游标与兼容过滤规则。" },
      { sig: "扩展与包管理域", io: "GET /extensions/capabilities · /extensions/packs · POST /extensions/run · /files-source · /import/{inspect,confirm} · /export", note: "承接桌面工作台、CLI 与外部包的体检导入、整包版本对比、多步试跑与回滚。" },
      { sig: "运行态与多 Worker 域", io: "GET /runtime/status · POST /runtime/{send,action,explain,handover,stop,relay,ask} · GET /runtime/workers", note: "驱动主动收发、8 步归因诊断、Worktree Worker 派单、会话接力与提问卡。" },
      { sig: "审批与 Webhook 域", io: "GET/POST /approvals · POST /approvals/:id/resolve · POST /api/world/webhooks/github/:accountName", note: "高危操作统一经待处理中心流转；GitHub Webhook 独立挂载并做 HMAC-SHA256 验签。" },
    ],
    boundary: "L7 CLI（src/cli/http-client.ts）与 L8 Web（src/web/api.ts）源码仅引用 L0 类型契约，运行时全部走 L6 HTTP 鉴权与服务端校验。",
    files: ["server/module.ts#L218-L288", "server/routes/index.ts#L26-L62", "cli/http-client.ts", "web/api.ts"],
    next: ["lc-mount", "查看启动与卸载流程"],
  },
];
