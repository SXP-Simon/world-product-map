// Layer numbers follow world-product-modeling.md `6. References include
// type-only imports and re-exports between the nine src/ directories.
export const layers = [
  {
    dir: "shared", title: "共享契约", icon: "layers", allowed: [], imports: [],
    summary: "定义空间、绑定、事件和宿主窄端口，让引擎、存储与客户端共用同一套类型契约且零宿主依赖。",
    contracts: [
      { sig: "WorldHostRunner.startTask(sid, input, { queueIfBusy, steerIfBusy? })", note: "宿主任务执行与运行中软打断端口" },
      { sig: "WorldEvent / WorldBindingRecord / WorldOutboxReceipt", note: "五类统一事件、绑定规则与投递回执契约" },
      { sig: "WorldExtensionDecision (next | modify | reply | handoff | drop | defer)", note: "常驻扩展六种标准决策联合类型" },
    ],
    example: "WorldEvent 用 kind 区分消息、通知、表情、交互和定时事件，scopeKey 指向具体空间；宿主只需结构满足 WorldHost* 端口。",
    boundary: "这里只定义类型契约与纯解析工具，不含 IO。打开数据库、访问平台和执行会话各有实现层。",
    files: ["shared/ports.ts#L11-L134", "shared/vocabulary-extensions.ts#L16-L56"],
    next: ["contracts/host-ports", "查看完整宿主窄端口"],
  },
  {
    dir: "storage", title: "状态存储", icon: "database", allowed: [0], imports: [0],
    summary: "在独立的 world-plugin.db 中持久化账号、绑定、历史、水位、扩展快照和隔离 KV，并与旧 web.db 解耦。",
    contracts: [
      { sig: "openWorldDb(dataRoot) → { db, dbPath, migration, close() }", note: "建表、只读迁移旧库与确定性关闭句柄" },
      { sig: "WorldStateRepo / MessagingHistoryRepo", note: "账号/绑定/审批/水位/扩展快照与留存消息仓库" },
      { sig: "WorldAuthVault (world-credentials.json)", note: "独立限制权限文件保存密钥，永不落入 SQLite" },
    ],
    example: "重启时读取 world_transport_watermarks 水位，供 L4 判断如何恢复离线消息；筛选与回放策略由 L4 决定。",
    boundary: "凭据与 Webhook 密钥单独写入限制权限的 JSON 文件。源码中的文件权限设置并不代表内容经过加密。",
    files: ["storage/world-db.ts#L593", "storage/revisions-watermarks-store.ts", "storage/auth-vault.ts#L176-L201"],
  },
  {
    dir: "transports", title: "平台传输", icon: "arrows", allowed: [0], imports: [0],
    summary: "维护六平台长连接与轮询，标准化入站事件与按钮回调，并将跨平台动作翻译为各平台私有 API。",
    contracts: [
      { sig: "WorldPlatformTransport.{start, stop, probe, sendMessage, fetchHistory, callAction}", note: "六个平台统一实现的传输契约" },
      { sig: "callAction: interaction.ack / message.edit / commands.sync", note: "L2 内部屏蔽飞书/Discord/Telegram 协议差异" },
      { sig: "WorldTransportOutboundResult { remoteMessageId?, platformMessageIds?, uncertain? }", note: "返回逐条真实消息 ID 与超时未决标记" },
    ],
    example: "微信适配器轮询 iLink 并携带 context_token；飞书/Discord/Telegram 的按钮 ACK 与卡片编辑均在 L2 内部翻译。",
    boundary: "具体协议与私有 JSON 结构只允许出现在 L2。平台支持哪些能力由 L3 声明，会话路由由 L4 决定。",
    files: ["transports/types.ts#L221-L270", "transports/supervisor.ts#L175-L197", "transports/interaction-normalizer.ts"],
    next: ["contracts/transport", "查看平台传输契约"],
  },
  {
    dir: "capabilities", title: "能力与诊断", icon: "sliders", allowed: [0], imports: [0],
    summary: "将平台静态声明、账号权限、聊天类型与绑定状态组合成实时能力矩阵，并支撑 8 步链路归因诊断。",
    contracts: [
      { sig: "buildScopeCapabilityMatrix(input) → WorldScopeCapabilityItem[]", note: "逐项输出可用 / 未开通 / 平台不支持状态与修复提示" },
      { sig: "platformSupportsInteractiveButtons / CommandMenuSync / MessageEdit / Recall", note: "L4 与扩展统一查询能力，零硬编码平台名" },
      { sig: "getPlatformPassiveReplyWindowMs(platform) & evaluateExplain(ctx)", note: "声明被动回复窗口时长（如 QQ 5 分钟）与路由模拟归因" },
    ],
    example: "群聊尚未绑定时，接收能力返回 locked 并给出绑定提示；不支持按钮的平台自动由投递层降级为编号文本。",
    boundary: "L3 只负责声明与诊断，不发起网络调用；L2 与 L3 彼此独立，仅共同引用 L0 共享层。",
    files: ["capabilities/capability-matrix.ts#L48-L88", "capabilities/capability-matrix-helpers.ts#L63-L135", "capabilities/explain.ts"],
  },
  {
    dir: "engine", title: "核心调度", icon: "cpu", allowed: [0,1,2,3], imports: [0,1,2,3],
    summary: "协调四象限收发、Origin 路由、Per-Session FIFO 队列、统一指令注册表、常驻扩展运行时与发前复核。",
    contracts: [
      { sig: "WorldLiveController.{start, stopAsync, sendProactiveMessage, runExtensionCommandByIntent}", note: "引擎总控入口：接入传输层、扩展宿主与主动操作" },
      { sig: "CommandRegistry.resolveCommand(text, scopeKey)", note: "系统保留字优先，同作用域按 priority 与扩展名稳定裁决" },
      { sig: "verifySendChecked(req) & dispatchToSession({ steerIfBusy })", note: "发前核对账号指纹/时效窗口，支持同身份运行中软打断" },
    ],
    example: "同一 sessionId 按 FIFO 串行并保留每轮 origin；满足条件时通过 steerIfBusy 将追问或 45s 进度提醒注入运行中轮次。",
    boundary: "规范要求平台差异下沉到 L2 与 L3。当前引擎仅在个别回复时限兜底逻辑中引用平台常量，其余全部平台无关。",
    files: ["engine/lifecycle.ts#L705-L768", "engine/delivery-checked.ts#L211-L215", "engine/command-registry.ts#L359"],
    next: ["step-3", "查看消息如何分流"],
  },
  {
    dir: "agent", title: "工具与守卫", icon: "shield", allowed: [0,1,2,3,4], imports: [0,1,3,4],
    summary: "向 Agent 暴露 19 个受控 world_* 工具，并在所有内置、MCP 与 World 工具执行前按真实发送者裁决权限。",
    contracts: [
      { sig: "createWorldAgentTools(deps, ctx) → BuiltinTool[19]", note: "覆盖只读查询、主动收发、接入治理、Worker 调度与 world_extension" },
      { sig: "createWorldHostToolGuard(controller) → HostToolGuard", note: "按 local_desktop / trusted_controller / untrusted_member 拦截越权" },
      { sig: "MemberToolPolicy: chat_only | web_readonly | workspace_readonly | inherit", note: "普通群友默认 chat_only；web_readonly 仅放行安全公开网页检索" },
    ],
    example: "普通群友默认 chat_only 禁止本机文件与命令；切到 web_readonly 后可联网查资料，仍严禁读工作区或任意 Shell。",
    boundary: "规范允许直接引用 L2，当前扫描未发现该引用。工具统一通过 L4 控制器调用平台能力。",
    files: ["agent/index.ts#L59-L92", "agent/tool-guard.ts#L252-L330", "agent/web-cli-guard.ts"],
    next: ["contracts/agent-tools", "查看 19 个工具清单"],
  },
  {
    dir: "server", title: "服务与挂载", icon: "package", allowed: [0,1,2,3,4,5], imports: [0,1,2,3,4,5],
    summary: "装配数据库、控制器与宿主端口，注册工具和守卫，对外挂载 /api/world REST API 与 Webhook 路由。",
    contracts: [
      { sig: "WorldPluginModule.setup({ effect })", note: "按序打开库、启动控制器、注册工具/守卫，并在 effect 注册逆序卸载" },
      { sig: "worldRoutes(deps) → /api/world/*", note: "受鉴权管理接口：账号、绑定、历史、扩展、审批与 Worker 状态" },
      { sig: "worldWebhookRoutes(deps) → /api/world/webhooks/github/:accountName", note: "独立挂载的 HMAC-SHA256 验签 Webhook 入口" },
    ],
    example: "WorldPluginModule.setup 依次装配存储、控制器与工具守卫；卸载时按「注销工具守卫 → 停止控制器 → 关闭数据库」确定性释放。",
    boundary: "L7 CLI 和 L8 Web 在运行时均通过 HTTP 访问服务，无需导入 server 内部模块。",
    files: ["server/module.ts#L218-L288", "server/routes/index.ts#L26-L62"],
    next: ["contracts/server-api", "查看挂载与路由清单"],
  },
  {
    dir: "cli", title: "终端命令", icon: "terminal", allowed: [0], imports: [0],
    summary: "将 penguin world 子命令转换成 /api/world/* HTTP 请求，自动探测本机运行中的 Penguin Server。",
    contracts: [
      { sig: "penguin world auth / status / binding / filter / approvals", note: "账号接入、认主核对、绑定配置与待处理审批" },
      { sig: "penguin world ext {ls, run, capabilities, packs, install, test, export, import}", note: "终端完整管理扩展、多步试跑与自然语言代执行" },
      { sig: "penguin world handover / workers / stop / relay", note: "派发隔离 Worktree Worker、查看状态与中止/接力会话" },
    ],
    example: "执行 penguin world auth owners 或 penguin world ext run '/群梳理 48' 时，终端直接请求本机服务并支持 --json 输出。",
    boundary: "终端与桌面端是并列客户端，严格经由 HTTP 与 L6 通信，不直接读写插件 SQLite 数据库。",
    files: ["cli/http-client.ts", "cli/auth-cmds.ts"],
  },
  {
    dir: "web", title: "桌面交互", icon: "monitor", allowed: [0], imports: [0],
    summary: "在 Penguin 桌面端提供单列下钻式简洁侧栏、内嵌安全录入卡、统一待处理中心与按需展开的高级扩展工作台。",
    contracts: [
      { sig: "apiFetch('/api/world/overview' | ...)", note: "统一前端 HTTP 客户端，共享 L0 响应类型契约" },
      { sig: "MainDockPanel（简洁视图 + 按需高级视图）", note: "窄侧栏默认单列点开详情，宽屏自动双列并排" },
      { sig: "PendingInbox / WorldOnboardCard / ExtensionWorkbench", note: "收口高危审批与提问卡、5 分钟密钥录入与多文件 Diff 回滚" },
    ],
    example: "侧栏快捷意图直接预填到底部原生对话框；需要编辑扩展代码或逐文件查看版本 Diff 时再切高级视图。",
    boundary: "界面仅引用 L0 共享类型并通过 HTTP 请求 L6，所有写操作均受服务端鉴权与权限校验约束。",
    files: ["web/api.ts", "web/main-dock-panel.tsx"],
  },
];

export const stages = [
  {
    title: "接收与标准化", tag: "L2 → L4", icon: "download",
    summary: "传输层把入站载荷交给引擎。引擎优先识别快捷回调与撤回/编辑等非消息事件，再把普通消息整理成统一帧。",
    contracts: [
      { sig: "WorldTransportInboundPayload → NormalizedFrame", note: "保留 eventId、发送者、正文、附件与 quotedMessage 线索" },
      { sig: "normalizePlatformInteraction(platform, frame)", note: "L2 统一提取三平台按钮回调帧为标准 interaction 事件" },
    ],
    example: "QQ / Discord / 飞书 / Telegram 的编辑与撤回同步更新本地历史，并仅在命中活跃或排队轮次时联动当前任务。",
    boundary: "非用户消息或空帧会被忽略；按钮回调可能在普通消息解析之前就由快通道完成应答与处理。",
    files: ["engine/lifecycle.ts#L705-L722", "transports/interaction-normalizer.ts"],
  },
  {
    title: "定位空间与身份", tag: "L4 · L1", icon: "gitBranch",
    summary: "按 scopeKey 查找绑定并去重，标注发送者三档信任级别，反查引用消息原文与附件名并记录来源 Origin。",
    contracts: [
      { sig: "WorldOrigin { scopeKey, chatId, threadId?, replyToMessageId?, senderTrustTier }", note: "锁定本轮最小粒度回复目标与真实发送者身份" },
      { sig: "MessagingHistoryRepo.lookupQuoteRef(id | msgIdx)", note: "反查本机历史与外发图/文真实平台 ID，补全引用上下文" },
    ],
    example: "已绑定群的普通消息按配置在进入扩展前先写入历史；斜杠指令跳过这次前置留存以免污染群上下文。",
    boundary: "重复 eventId 直接幂等返回；引用索引未命中时诚实保留 ID 绝不编造内容。",
    files: ["engine/lifecycle.ts#L723-L751", "engine/delivery-checked.ts#L836"],
  },
  {
    title: "指令与事件分流", tag: "L4", icon: "zap",
    summary: "先检查等待中的交互，再经 CommandRegistry 匹配命令。系统保留字进入控制面，扩展命令按权限执行 onCommand。",
    contracts: [
      { sig: "保留字：/stop /new /reset /status /sessions /relay /help /confirm /approve /reject", note: "Layer 0 控制面绝对优先，扩展不可覆盖" },
      { sig: "CommandRegistry.resolveCommand(text, scopeKey)", note: "精确作用域 > 账号作用域 > 全局，同级按 priority 升序裁决" },
    ],
    example: "群成员发送自定义指令时，已启用的扩展可直接 0-Token 秒回；observe: true 旁听扩展派往后台异步执行不堵主流程。",
    boundary: "扩展命令已返回处理结果时不再执行通用 onEvent；Discord 原生 Slash 同样走此路由并支持 handoff 转交主会话。",
    files: ["engine/extension-manager.ts#L617-L635", "engine/command-registry.ts#L359"],
    next: ["onCommand", "查看指令钩子"],
  },
  {
    title: "唤醒与入站过滤", tag: "L4", icon: "sliders",
    summary: "匹配启用的精确/账号绑定与唤醒模式（off / mention / all），再执行扩展 onBeforeAgent 与兼容入站脚本。",
    contracts: [
      { sig: "WorldBindingRecord { on, observe, back, retainHistory, inboundFilter? }", note: "精确 Binding 严格优先覆盖账号默认 Binding" },
      { sig: "Inbound Decision: drop | defer(delayMs) | modify | dispatch | handoff", note: "支持防抖合批与 Per-Session 增量扩展指令指纹提示" },
    ],
    example: "仅在会话首次入站或本群扩展指令清单指纹变化时，向消息信封追加 1 行极简提示，保持 Prompt 前缀缓存命中。",
    boundary: "drop 在此 0-Token 结束；入站过滤脚本报错默认 drop 防止引发消息风暴。",
    files: ["engine/lifecycle.ts#L781-L870", "engine/turn-dispatcher.ts#L146-L254"],
  },
  {
    next: ["queue", "并发调度演示"],
    title: "按会话排队", tag: "L4", icon: "clock",
    summary: "按 sessionId 维护严格 FIFO 队列，确保同一会话同一时刻只有一个活跃轮次与一组回复 Origin。",
    contracts: [
      { sig: "WorldHostRunner.startTask(sid, input, { queueIfBusy: true, steerIfBusy: true })", note: "同空间同身份运行中追问直接软打断注入，不死等排队" },
      { sig: "TurnAck Heartbeat (45s 静默 / 临期 75s 短窗口提醒)", note: "零硬编码群发模板，仅向运行中 Agent 注入内部时钟提醒" },
    ],
    example: "多个群共用一个会话时共享队列、不同会话完全并发；同主人追问可刷新 replyToMessageId 锚点。",
    boundary: "严格禁止 untrusted_member 的消息 steer 进 trusted_controller 运行中的轮次。",
    files: ["engine/turn-queue.ts#L339", "engine/turn-dispatcher.ts#L444-L478"],
  },
  {
    next: ["access", "权限隔离演示"],
    title: "推理与工具检查", tag: "宿主 · L5", icon: "cpu",
    summary: "宿主执行 Agent Loop，L5 HostToolGuard 在每次工具调用前核对当前轮 triggerOrigin 与成员安全策略。",
    contracts: [
      { sig: "HostToolGuard(input) → { allow: true } | { allow: false, code, reason }", note: "覆盖所有内置工具、MCP 与 19 个 world_* 工具" },
      { sig: "world_extension(action='run') / world_request_action", note: "自然语言代跑继承真实发送者权限；高危操作落入审批队列" },
    ],
    example: "群友用自然语言请求本群 anyone 扩展能力时，AI 调 world_extension(action='run') 代执行且状态记在发消息本人名下。",
    boundary: "被拒绝的工具不会执行；首位主人必须在电脑本机确认，公共群聊不能代为审批。",
    files: ["agent/tool-guard.ts#L252-L330", "agent/tool-defs-governance.ts"],
  },
  {
    title: "出站过滤", tag: "L4", icon: "lock",
    summary: "剔除内部思考与工具日志，识别 NO_REPLY 静默出口与同轮重复文本，并通过 onBeforeSend 与出站过滤脚本。",
    contracts: [
      { sig: "NO_REPLY & Same-Turn Dedupe", note: "已通过 world_send_message 完整发出的回复不再重复回流" },
      { sig: "onBeforeSend(payload, ctx) → next | modify | drop", note: "出站钩子或过滤脚本异常严格 fail-closed 默认拦截" },
    ],
    example: "脱敏扩展可在发送前用 modify 替换敏感片段，或返回 drop 取消本次外发并清理进度占位。",
    boundary: "扩展出站钩子出错会阻止发送；独立过滤脚本默认拦截，仅在显式配置 onError: 'send' 时放行。",
    files: ["engine/turn-output.ts#L252-L306", "engine/extension-storage.ts#L740"],
    next: ["onBeforeSend", "查看出站钩子"],
  },
  {
    next: ["recovery", "离线恢复演示"],
    title: "复核与投递", tag: "L4 → L2", icon: "send",
    summary: "sendChecked 复核账号指纹、目标路径与时效窗口后经 L2 分片送达，记录外发消息 ID 并异步触发 onAfterSend。",
    contracts: [
      { sig: "verifySendChecked: 指纹校验 · 目标校验 · 离线 15m 护栏 · 被动回复 TTL", note: "QQ 超过 5 分钟被动窗口后自动剥离旧 msg_id 降级尝试主动发" },
      { sig: "WorldOutboxReceipt { id, scopeKey, remoteMessageId?, deliveredAt }", note: "投递成功回执交付 onAfterSend，外发图/文 ID 写入引用索引" },
    ],
    example: "离线补拉的陈旧群消息默认超过 15 分钟阻止过时被动回复；网络超时未决标 uncertain 不盲目重发。",
    boundary: "被阻止的投递不会变成成功回执；离线消息时效检查与平台被动回复窗口是两道独立护栏。",
    files: ["engine/delivery-checked.ts#L436-L503", "engine/turn-output.ts#L505-L509"],
  },
];

export const hooks = [
  {
    title: "onCommand", tag: "匹配指令", icon: "terminal",
    summary: "CommandRegistry 解析主命令与别名、校验 scopePolicy 与命令权限（anyone / trusted_owner / private_only）后调用。",
    contracts: [
      { sig: "export async function onCommand(event, call, ctx) → WorldExtensionDecision", note: "call 提供 { name, rawVerb, rawArgs, args[] }" },
      { sig: "ctx.reply(text, { markdown?, files?, buttons?, updateOrigin? })", note: "支持 0-Token 直接回复或附带文件与交互按钮" },
    ],
    example: "直发 /指令 走 0-Token 快通道，自然语言请求由 AI 调 world_extension(action='run') 复用同一入口并继承发起人身份。",
    boundary: "系统保留字永远不可被扩展覆盖；纯中文指令允许保存，但会提示补充 ASCII 别名以便同步 TG/Discord 原生菜单。",
    files: ["engine/extension-manager.ts#L617-L635", "engine/extension-runner.ts"],
    next: ["contracts/extension-ctx", "查看完整 ctx API"],
  },
  {
    title: "onEvent", tag: "通用事件", icon: "message",
    summary: "接收未被保留字或命令消费的五类 WorldEvent（普通消息、入退群、撤回/编辑、表情回应、wext: 按钮交互）。",
    contracts: [
      { sig: "export async function onEvent(event, ctx) → WorldExtensionDecision", note: "按钮回调自动匹配 wext:<extName>:<buttonId> 并即时 ACK" },
      { sig: "manifest: { priority?: number, observe?: boolean }", note: "按 priority 升序执行；observe: true 放后台异步旁听不堵主流程" },
    ],
    example: "适合收集群内链接、点击交互按钮原地改卡（updateOrigin: true）或观察群聊节奏。",
    boundary: "observe 扩展不能用返回值阻断主流程；按钮回调负载超过 Telegram 64 字节上限时由运行时透明短令牌映射。",
    files: ["engine/extension-manager.ts#L617-L639", "engine/extension-storage.ts#L790"],
  },
  {
    title: "onBeforeAgent", tag: "进入会话前", icon: "sliders",
    summary: "消息通过绑定与唤醒条件后、进入主会话队列前执行，用于补充上下文、改写输入、延迟合批或短路拦截。",
    contracts: [
      { sig: "export async function onBeforeAgent(event, ctx) → next | modify | reply | drop | defer", note: "modify 用 textOverride 改写传给模型的文本" },
      { sig: "ctx.session.run({ prompt, skill?, isolate?, json? })", note: "拉起独立后台推理，不污染主群对话记忆" },
    ],
    example: "可在进入主模型前做轻量预处理，或对特定高频问答直接 reply 省去主会话开销。",
    boundary: "在此返回 reply / drop 的消息不会排入主会话队列；隔离推理与 handoff 移交主会话是两种独立能力。",
    files: ["engine/extension-pipeline.ts#L457", "engine/lifecycle.ts#L844-L870"],
  },
  {
    title: "onBeforeSend", tag: "发送前", icon: "shield",
    summary: "在公开回复经 sendChecked 发往平台前把关，用于脱敏改写、格式统一或阻止不合规内容外发。",
    contracts: [
      { sig: "export async function onBeforeSend(payload, ctx) → next | modify | drop", note: "payload 含待发文本、markdown 标记与目标 scopeKey" },
      { sig: "Fail-Closed 错误策略", note: "钩子抛错或超时默认直接 drop，严防原文绕过脱敏外泄" },
    ],
    example: "检测到疑似密钥或内部路径时，用 modify 脱敏替换或直接返回 drop 拦截本次外发。",
    boundary: "只作用于被动出站回复，不影响主人显式发起的主动发送；连续异常达 3 次自动熔断回滚。",
    files: ["engine/extension-manager.ts#L641-L650", "engine/extension-storage.ts#L740"],
  },
  {
    title: "onAfterSend", tag: "投递后", icon: "check",
    summary: "消息成功送达外部平台后，引擎将真实 WorldOutboxReceipt 异步交给扩展做统计、审计或后续联动。",
    contracts: [
      { sig: "export async function onAfterSend(receipt, ctx) → void", note: "receipt 含 id、scopeKey、remoteMessageId、deliveredAt" },
      { sig: "ctx.kv / ctx.files 持久化", note: "异步落盘审计记录或推进自定义状态游标" },
    ],
    example: "记录每日成功发送次数、归档外发报告链接或触发低优先级后处理。",
    boundary: "发生在真实投递之后，无法撤回本次已发消息；如需拦截或改写请使用 onBeforeSend。",
    files: ["engine/controller-ports.ts#L429-L433", "engine/turn-output.ts#L505-L509"],
  },
  {
    title: "onSchedule", tag: "独立定时入口", icon: "clock",
    summary: "调度器按 manifest.schedules 声明的 intervalMs 或带时区 cron 触发，不依赖入站消息即可主动巡检或汇总。",
    contracts: [
      { sig: "manifest.schedules: [{ id, intervalMs? | cron?, timezone?, catchUpWindowMs? }]", note: "支持离线补跑窗口防重复触发" },
      { sig: "export async function onSchedule(event, ctx) → void", note: "通过 ctx.history 拉取增量、ctx.send 主动播报" },
    ],
    example: "每天定时读取指定群的增量记录，生成结构化 .json 与 .md 摘要并推送到目标汇报群。",
    boundary: "热重载不保留进程内存态，所有游标与计数必须保存在 ctx.kv 或 ctx.files 隔离目录中。",
    files: ["engine/extension-scheduler.ts", "engine/extension-manager.ts#L194-L208"],
  },
];
