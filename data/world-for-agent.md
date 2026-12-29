# @penguinharness/world — World Map for Coding Agents

> Auto-extracted from `Prism-Shadow/penguin-harness-im-connector@399e4bb` (2026-12-29).
> **Metrics**: 300 source files · 113,632 non-test LOC · 9 unidirectional layers (0 cycles) · 6 platforms · 19 Agent tools · 99 HTTP routes · 20 CLI commands · 21 SQLite tables · 59 test files · 0 runtime deps.

## 1. Strict L0–L8 Architecture (Top Calls Bottom, Zero Cycles)

- **L0 (`src/shared/`)** — 7 files, 2,066 LOC · depends on: none — 纯类型与常量契约：Scope/Origin 寻址、扩展钩子类型、宿主窄端口（WorldHostRunner / Sessions / Channels），0 IO。
- **L1 (`src/storage/`)** — 11 files, 4,832 LOC · depends on: L0 — 管理 world-plugin.db（21 张表）与 0o600 凭据保险库，独立于宿主数据库。
- **L2 (`src/transports/`)** — 34 files, 17,545 LOC · depends on: L0 — QQ / 飞书 / Discord / Telegram / 微信 / GitHub 适配实现 WorldPlatformTransport，吞掉一切平台差异。
- **L3 (`src/capabilities/`)** — 16 files, 4,586 LOC · depends on: L0 — PlatformManifest 声明各平台被动窗口、远端历史、编辑/撤回、按钮与向导文案，驱动引擎零硬编码。
- **L4 (`src/engine/`)** — 78 files, 35,037 LOC · depends on: L0, L1, L2, L3 — 入站归一化、Per-Session FIFO 队列、steerIfBusy 软打断、45s Agent-Aware 心跳、扩展 Worker 沙箱与 sendChecked 投递。
- **L5 (`src/agent/`)** — 16 files, 7,714 LOC · depends on: L0, L1, L3, L4 — 通过宿主工具接口注册 world_* 工具，HostToolGuard 按真实触发身份逐次拦截越权操作。
- **L6 (`src/server/`)** — 18 files, 6,989 LOC · depends on: L0, L1, L2, L3, L4, L5 — WorldPluginModule 接入宿主 9 个端口，暴露 /api/world/* 与免鉴权 /api/world/webhooks/*（验签）路由。
- **L7 (`src/web/`)** — 101 files, 26,817 LOC · depends on: L0 — 零拷贝接入 Penguin 侧边栏：机器人树、审批中心、扩展工作台、向导与排障视图。
- **L8 (`src/cli/`)** — 19 files, 8,046 LOC · depends on: L0 — 面向终端与脚本/定时任务的完整 CLI（auth / binding / history / cursor / filter / ext / call / approvals）。

## 2. Host Integration Contract (`ifaces.json`)

- `paths`: `@prismshadow/penguin-library-http#Paths`
- `log`: `@prismshadow/penguin-library-http#Log`
- `channels`: `@prismshadow/penguin-library-http#Channels`
- `runner`: `@prismshadow/penguin-library-platform#Sessions`
- `sessionsRepo`: `@prismshadow/penguin-library-session#SessionIndex`
- `sessionService`: `@prismshadow/penguin-library-platform#SessionServiceIface`
- `projects`: `@prismshadow/penguin-library-project#Projects`
- `agents`: `@prismshadow/penguin-library-project#AgentIndex`
- `projectConfig`: `@penguinharness/world#WorldProjectDefaultModel`

## 3. Core Low-Level TypeScript Contracts

- **WorldHostRunner** (L0, `src/shared/ports.ts#L75-L86`): World 不直接依赖 Penguin 内部类，只通过这个窄端口把群消息送入 Agent 推理循环；开 steerIfBusy 就能在运行中实时插话并刷新回复锚点。
- **WorldHostSessions** (L0, `src/shared/ports.ts#L61-L66`): 负责按需建会话（首聊建群、/new 安全轮转、派生 PR 独立 Worker），并订阅宿主输出通道以拦截思考日志、只把公开回复送回原群。
- **WorldPlatformTransport** (L2, `src/transports/types.ts#L238-L284`): QQ、飞书、Discord、Telegram、微信、GitHub 全部实现同一接口。协议鉴权、卡片按钮、斜杠菜单同步和离线补拉被彻底锁在 L2。
- **WorldTransportInboundPayload** (L2, `src/transports/types.ts#L67-L91`): 任何平台收到的消息、引用、撤回/编辑通知或离线补拉帧，都会先翻译成这份统一入站载荷，再交给 L4 引擎路由与落盘。
- **WorldTransportOutboundResult** (L2, `src/transports/types.ts#L133-L145`): 记录外发文本与每张图片的真实平台消息 ID 供后续引用反查；遇到网络超时未决时标记 uncertain，避免重试刷屏。
- **WorldEvent** (L4, `src/shared/vocabulary-extensions.ts#L32-L55`): 把聊天消息、入退群、五平台撤回/编辑（message_recall / message_edit）、表情回应、按钮交互和定时触发全部收敛到统一事件模型。
- **WorldExtensionDecision** (L4, `src/shared/vocabulary-extensions.ts#L321-L325`): 常驻扩展在零凭据独立 Worker 里运行，返回 6 种明确决策之一：放行、改写、0-Token 秒回、转交主 AI、静默拦截或延迟合并。

## 4. Agent Tools (19)

- `world_ask_user` [Q2 主动推送] (`src/agent/tool-defs-messaging.ts#L484`): Send a 2–4 option interactive choice card to a World chat scope (native buttons on Telegram/Discord/Feishu, numbered text fallback on QQ/WeChat/GitHub, with idempotent dedupe). Untrusted members may only ask within their
- `world_call_action` [Q2 主动推送] (`src/agent/tool-defs-messaging.ts#L340`): Invoke a manifest-declared platform action (e.g. `github.repo.overview`, `github.pr.list`, `github.issue.list`, `github.issue.info`, `github.pr.files`, `github.pr.checks`, `github.pr.review`, `github.issue.create`, `gith
- `world_claim_owner` [接入] (`src/agent/tool-defs-onboard.ts#L407`): List pending first-message owner claims (`list`) or claim the first owner for a bot (`claim`, optionally auto-binding private chat). Strictly restricted to `local_desktop` — never callable from external IM senders.
- `world_cursor` [Q1 主动拉取] (`src/agent/tool-defs-status.ts#L87`): Get, list, set, or remove persisted per-(consumer, scopeKey) sequence cursors (`cursorSeq`) for incremental message polling paired with `world_read_history(sinceSeq)` (decoupled from bindings). `get`/`list` are read-only
- `world_explain_routing` [Q1 主动拉取] (`src/agent/tool-defs-read.ts#L691`): Run a zero-side-effect routing and capability explain simulation for a preset or custom scope/platform/text/mention event.
- `world_extension` [扩展沙箱] (`src/agent/tool-defs-extensions.ts#L771`): Manage zero-dependency ESM World extensions (Level 1 single-file and Level 2 layered packages: manifest.json, index.mjs, lib/*, SKILL.md, templates/*).
- `world_filter` [自动化] (`src/agent/tool-defs-automation.ts#L568`): List, create/update (`set`), remove (`rm`), dry-run (`test`), inspect local revisions (`revisions`), roll back (`rollback`), or atomically sync `*.mjs` scripts (`sync`) for persisted inbound/outbound hook filters (suppor
- `world_guide` [Q1 主动拉取] (`src/agent/tool-defs-status.ts#L25`): Read-only World workflow guide covering bot onboarding (`onboarding`), multi-group collaboration (`multi_group`), inbound/outbound hook scripts (`group_timing`), Router-Worker concurrency (`router_worker`), 4-quadrant CL
- `world_handover_scope` [自动化] (`src/agent/tool-defs-automation.ts#L273`): Hand over an exact scope to a Worker session (`handover`), release an exact pass-through binding (`release`), or offload a heavy multi-minute task to an isolated background Worker without rebinding or blocking the foregr
- `world_inspect_capabilities` [Q1 主动拉取] (`src/agent/tool-defs-read.ts#L254`): Inspect the live capability matrix (`allowed` / `locked` / `unsupported`, reasons, `unlockHint`, reply window `ttlMs`), isolation state, and platform hint for a scope (auto-resolving the current session's bound scope if 
- `world_list_scopes` [Q1 主动拉取] (`src/agent/tool-defs-read.ts#L146`): List configured World IM bots, bound chat scopes (highlighting scopes bound to the current session), newly discovered unbound scopes, and each scope's isolation status (independent/shared/unbound). Never returns raw secr
- `world_manage_binding` [Q3/Q4 治理] (`src/agent/tool-defs-governance.ts#L392`): Manage single-scope World binding settings (`upsert`, `update`, `pause`, `resume`, `remove`, including `on`, `observe`, `back`, `emit`, `split`, `markdown`, `retainHistory`, `inboundFilter`, `outboundFilter`, and `offlin
- `world_onboard` [接入] (`src/agent/tool-defs-onboard.ts#L225`): First-call Day 0 onboarding tool: whenever the user wants to connect a QQ/WeChat/Telegram/Discord/Feishu/GitHub bot, inspect bot connection status, or chat with Penguin from their phone, call `world_onboard` (`status`, `
- `world_read_history` [Q1 主动拉取] (`src/agent/tool-defs-read.ts#L544`): Active Pull (decoupled from Session Binding and unaffected by passive inbound filters): read authorized local or remote message history for any target scope (progressive disclosure: default limit 8, compact bodies with l
- `world_relay_session` [Q2 主动推送] (`src/agent/tool-defs-messaging.ts#L605`): Relay/migrate a bound Session seamlessly from one scope (e.g. owner DM) to another scope (e.g. a team group), unbinding the source and notifying both sides. Pass `force: true` to override an existing target binding. Stri
- `world_request_action` [Q3/Q4 治理] (`src/agent/tool-defs-governance.ts#L132`): Submit a sensitive World action (`group_reopen`, `cross_group_share`, `file_send`, or `github_pr_merge`) into Penguin's local approval state machine (`viewVersion: 1`). Never bypasses approval; returns the approval ID an
- `world_send_message` [Q2 主动推送] (`src/agent/tool-defs-messaging.ts#L190`): Active Push (decoupled from bindings): send text, native local image/file/voice `attachments: [{ filePath }]` (never embed local file paths in Markdown), or GitHub Issue/PR comments (`scopeKey=\
- `world_stop_turn` [Q2 主动推送] (`src/agent/tool-defs-messaging.ts#L700`): Abort the active AI turn for a scope (clearing queued follow-ups while preserving session context, equivalent to `/stop`). Allowed anywhere for `local_desktop` and `trusted_controller`; `untrusted_member` is blocked from
- `world_worker_status` [Q1 主动拉取] (`src/agent/tool-defs-status.ts#L205`): Read-only status lookup of dispatched Router-Worker runs (`running` / `completed` / `failed` / `awaiting_human`, `worktreePath`, `branch`, `summary`, `prUrl`).

## 5. CLI Commands (20)

- `penguin world status`: 查看服务、已连接机器人与在线状态 (`src/cli/world-entry.ts#L312`)
- `penguin world ls`: 列出所有已绑定或已发现的外部空间 (`src/cli/world-entry.ts#L314`)
- `penguin world history`: 拉取指定空间的远端或本机历史（支持 --after-seq） (`src/cli/world-entry.ts#L316`)
- `penguin world binding`: 管理空间到会话的绑定、触发规则与离线补拉策略 (`src/cli/world-entry.ts#L320`)
- `penguin world cursor`: 读写增量消费游标，用于幂等定时汇总 (`src/cli/world-entry.ts#L325`)
- `penguin world auth`: 安全录入凭据、测试连接与认领首位主人 (`src/cli/world-entry.ts#L327`)
- `penguin world filter`: 管理双向过滤脚本、沙箱试跑、版本回滚与目录同步 (`src/cli/world-entry.ts#L330`)
- `penguin world ext`: 管理常驻扩展（启停、试跑、日志、导入/导出） (`src/cli/world-entry.ts#L334`)
- `penguin world guide`: 输出接入与多群协作配方指南 (`src/cli/world-entry.ts#L337`)
- `penguin world handover`: 将复杂任务派发至独立 Git Worktree 后台 Worker (`src/cli/world-entry.ts#L339`)
- `penguin world workers`: 查看或管理后台 Worker 运行状态 (`src/cli/world-entry.ts#L342`)
- `penguin world stop`: 中止指定空间或会话正在运行的 AI 轮次 (`src/cli/world-entry.ts#L344`)
- `penguin world relay`: 跨会话传递消息或上下文 (`src/cli/world-entry.ts#L346`)
- `penguin world ask`: 向指定空间发起 2–4 选项交互式提问 (`src/cli/world-entry.ts#L348`)
- `penguin world sessions`: 查看与空间关联的会话列表 (`src/cli/world-entry.ts#L351`)
- `penguin world explain`: 查看消息路由命中原因与近期活动链路 (`src/cli/world-entry.ts#L353`)
- `penguin world call`: 直接调用平台统一动作（send / reply / github.* 等） (`src/cli/world-entry.ts#L355`)
- `penguin world controllers`: 管理账号级授权控制人名单 (`src/cli/world-entry.ts#L358`)
- `penguin world security`: 查看或调整普通群成员安全沙箱策略 (`src/cli/world-entry.ts#L360`)
- `penguin world approvals`: 查看、批准或拒绝待审批高危操作 (`src/cli/world-entry.ts#L363`)

## 6. Key Safety Defaults (Never Weaken)

- **[放开权限] 普通群成员默认禁止全部本机工具（chat_only）** (`chat_only`, `src/agent/tool-guard.ts#L205`): 未授权群友即使 @ 机器人并尝试提示词注入，也无法读文件、执行命令或调用高危写工具；可按账号放宽至 web_readonly（仅联网检索）。
- **[放开权限] 平台密钥与私钥强制 0o600 独立落盘，零暴露给扩展** (`mode: 0o600`, `src/storage/auth-vault.ts#L2`): 所有 Bot Token、AppSecret、GitHub .pem 私钥绝不进入 SQLite 或 LLM 上下文；常驻扩展子进程启动前清洗全部 *TOKEN*/*SECRET*/*KEY* 环境变量。
- **[放开权限] 合并 PR、跨群传数据、发本地文件强制主人私聊/桌面审批** (`github_pr_merge → 审批队列`, `src/server/routes/approval-routes.ts#L5`): 杜绝在公共群聊中由他人替你点同意或由 AI 自行合并代码；审批卡仅接受本机桌面或授权主人私聊确认。
- **[避免打扰] 机器人进新群默认静默发现（discover_only），绝不乱插嘴** (`discover_only`, `src/cli/http-client.ts#L186`): 把机器人拉进陌生群聊时不会主动发欢迎语或抢答，必须由主人显式绑定对话并选择 on=mention/all 后才开始回复。
- **[避免打扰] 电脑端本地对话默认绝不播报进外部群（syncDesktopOutput=false）** (`syncDesktopOutput: false`, `src/engine/approval-cards.ts#L183`): 你在电脑端和 AI 调试或吐槽的内容不会意外同步发进 QQ/飞书群；只有显式开启桌面播报才会推送。
- **[避免打扰] 服务断线重启后默认跳过离线积压（skip_to_now）** (`skip_to_now`, `src/engine/account-settings.ts#L233`): 防止电脑关机一晚上重新开机后，机器人对着几十条过期群消息疯狂连环补回刷屏；需要补看时可切 digest_batch。
- **[避免泄露] 出站过滤与脱敏脚本异常时默认拦断（fail-closed）** (`onError: "drop"`, `skills/world-collaboration/SKILL.md#L35`): 一旦出站脱敏脚本超时或报错，宁可不发也不把未经检查的原始文本发到外部公开群。
- **[控制成本] 长任务静默 45 秒触发内部时钟提醒（每轮最多 2 次）** (`45_000 ms · max 2`, `src/engine/turn-ack.ts#L32`): 避免过于激进的提醒打断生成导致 180k 上下文空转或复读，同时确保长任务不会让群友干等；彻底零硬编码模板话术。
- **[防丢消息] QQ 超 5 分钟被动回复窗口自动剥离旧 msg_id 降级主动发（离线 15 分钟陈旧保护）** (`DEFAULT_MAX_PASSIVE_OFFLINE_REPLY_AGE_MS = 15m`, `src/engine/delivery-checked.ts#L52`): 防止 AI 辛辛苦苦跑了 6 分钟写完完整回复却因被动窗口过期静默蒸发；仅当主动额度也被平台拒绝时才明确标 expired。

## 7. On-Disk Storage

- `<dataRoot>/world-plugin.db` (SQLite): 独立插件数据库（WAL 模式），承载全部 21 张表，零侵入宿主数据库。
- `<dataRoot>/world-credentials.json` (0o600 保险库): 原子写入 0o600 权限保存各平台 Token/Secret/PEM，绝不暴露给扩展 Worker 或 LLM。
- `<dataRoot>/world-webhook-secrets.json` (0o600 验签密钥): GitHub / 飞书 Webhook HMAC 验签密钥独立存储。
- `<dataRoot>/world-extensions/<ext>/` (扩展目录): 常驻扩展源码、templates/* 只读模板与受限配额 data/* 数据目录。
- `<dataRoot>/world-filters/*.mjs` (过滤脚本): 零代码预设物化后的可编辑双向过滤脚本。
