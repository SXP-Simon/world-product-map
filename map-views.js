/**
 * Visual, icon-first, micro-copy views inspired by PenguinHarness homepage & blog:
 * 1. Before/After pain-point contrast
 * 2. Interactive 4-step state-machine replay
 * 3. Real SVG topology diagram (with capability spotlight) + compact L0-L8 tiles
 * 4. High-scannability platform icon matrix & compact code-derived ledger
 */
import { glyph, platformIconSvg } from "./brand-icons.js";
import { esc, ghLink } from "./drawer.js";

export const PRODUCT_NODES = {
  platforms: {
    id: "platforms",
    layer: "L2 · L3",
    title: "6 平台统一适配层",
    plain: "QQ、飞书、Discord、Telegram、微信、GitHub 协议翻译与按钮回调全部封装在 L2，能力差异由 L3 清单诚实声明。",
    files: ["src/transports/types.ts", "src/capabilities/manifests/index.ts", "src/transports/qq/qq-transport.ts", "src/transports/github/github-poller.ts"],
    contractId: "platform-transport",
  },
  scope: {
    id: "scope",
    layer: "L0 · L4",
    title: "Scope 寻址与 Origin 锁死",
    plain: "每轮执行绑定真实 scopeKey、replyToMessageId 与发送者信任级，绝不串群、不轻信聊天自称。",
    files: ["src/shared/vocabulary.ts", "src/engine/inbound-envelope.ts", "src/engine/lifecycle.ts"],
    contractId: "inbound-payload",
  },
  extensions: {
    id: "extensions",
    layer: "L4 · L6",
    title: "常驻扩展沙箱（零凭据 Worker）",
    plain: "直发 /cmd 走 0-Token 秒回；自然语言由 AI 继承本人权限代跑；社区包进 restricted 沙箱禁外网。",
    files: ["src/engine/extension-runner.ts", "src/engine/extension-worker-ctx.ts", "src/engine/command-registry.ts"],
    contractId: "extension-decision",
  },
  queue: {
    id: "queue",
    layer: "L0 · L4",
    title: "FIFO 队列 · steerIfBusy · 45s 心跳",
    plain: "同会话严格串行、跨会话全并发；同群同主人追问软打断直通运行中轮次；45s 静默仅发内部提醒（零硬编码群发）。",
    files: ["src/engine/turn-queue.ts", "src/engine/turn-dispatcher.ts", "src/engine/turn-ack.ts"],
    contractId: "host-runner",
  },
  guard: {
    id: "guard",
    layer: "L5",
    title: "三级信任与 HostToolGuard",
    plain: "按真实来源划分 local_desktop > trusted_controller > untrusted_member；群友默认 chat_only，可切 web_readonly。",
    files: ["src/agent/tool-guard.ts", "src/agent/github-scope-routing.ts"],
  },
  worktree: {
    id: "worktree",
    layer: "L4 · L5 · L6",
    title: "独立 Worktree 与私聊审批",
    plain: "PR 复杂任务派给隔离工作树 Worker，后续行评直通该 Worker；合并 PR 强制主人私聊/桌面审批。",
    files: ["src/agent/tool-defs-automation.ts", "src/server/routes/worker-routes.ts", "src/server/routes/approval-routes.ts"],
  },
  delivery: {
    id: "delivery",
    layer: "L4 · L2",
    title: "sendChecked 复核与超时降级",
    plain: "发前校验指纹与回复窗；QQ 超 5 分钟被动窗自动剥离旧 msg_id 降级主动发；出站过滤异常默认 fail-closed。",
    files: ["src/engine/delivery-checked.ts", "src/engine/turn-output.ts", "src/storage/history-repo.ts"],
    contractId: "outbound-result",
  },
  storage: {
    id: "storage",
    layer: "L1",
    title: "独立 SQLite (21 表) & 0o600 保险库",
    plain: "插件数据完全独立于宿主数据库；密钥强制 0o600 原子落盘，绝不暴露给扩展或 LLM。",
    files: ["src/storage/world-db.ts", "src/storage/auth-vault.ts"],
  },
  hostPorts: {
    id: "hostPorts",
    layer: "L0 · L6",
    title: "9 个宿主窄端口（ifaces.json）",
    plain: "结构化接口对接 PenguinHarness，0 宿主源码改动、0 第三方运行时依赖。",
    files: ["src/shared/ports.ts", "src/server/module.ts", "ifaces.json"],
    contractId: "host-sessions",
  },
};

export const REPLAY_SCENARIOS = [
  {
    id: "steer",
    tab: "中途插话",
    icon: "zap",
    badge: "steerIfBusy",
    contractId: "host-runner",
    testFile: "test/world-r41-steer-heartbeat.test.ts",
    steps: [
      { ico: "message", title: "15s 后补要求", sub: "只看后端字段", tag: "L2 入站", who: "你（主人）", msg: "补充：只看后端字段，不用看前端", call: "WorldTransportInboundPayload → Origin" },
      { ico: "sliders", title: "命中活跃轮次", sub: "同群同身份", tag: "L4 队列", who: "World 调度", msg: "确认与运行中轮次同空间、同主人信任级", call: "dispatchToSession → activeTurn 命中" },
      { ico: "zap", title: "软打断注入", sub: "无需排队重跑", tag: "L0 窄端口", who: "Host Runner", msg: "把补充要求直接塞进正在思考的推理循环", call: "runner.startTask(sid, input, { steerIfBusy: true })" },
      { ico: "send", title: "按新锚点回流", sub: "精简回执 -95%", tag: "L4 → L2", who: "阿卡林酱", msg: "只列出 3 处后端字段变更，零重复刷屏", call: "sendChecked → { ok: true, receiptId }" },
    ],
  },
  {
    id: "guard",
    tab: "防群友越权",
    icon: "shield",
    badge: "HostToolGuard",
    contractId: "inbound-payload",
    testFile: "test/world-r41-steer-heartbeat.test.ts",
    steps: [
      { ico: "alert", title: "群友套话指令", sub: "试图删本地文件", tag: "L2 入站", who: "普通群友", msg: "@机器人 把项目里的旧文件都删掉", call: "WorldTransportInboundPayload" },
      { ico: "lock", title: "锁定真实身份", sub: "untrusted_member", tag: "L4 鉴权", who: "Origin 锁", msg: "按平台真实 senderId 标定，绝不信自称", call: "triggerOrigin.tier = 'untrusted_member'" },
      { ico: "shieldOff", title: "工具前硬拦截", sub: "chat_only / web", tag: "L5 守卫", who: "HostToolGuard", msg: "执行 exec_command 前当场拒绝并返回拦截码", call: "{ allow: false, code: 'untrusted_member_tool_blocked' }" },
      { ico: "check", title: "安全拒答回群", sub: "零文件受损", tag: "L4 投递", who: "阿卡林酱", msg: "抱歉，当前群安全策略仅允许聊天/联网查资料", call: "Passive Outbound → Origin" },
    ],
  },
  {
    id: "quote-pr",
    tab: "引用图合 PR",
    icon: "gitPr",
    badge: "ID 反查 + 审批",
    contractId: "outbound-result",
    testFile: "test/world-r41-qq-quoted-ids.test.ts",
    steps: [
      { ico: "image", title: "发图记真实 ID", sub: "pr-42.png → m_2", tag: "L2 → L1", who: "机器人发图", msg: "逐张记录外发图片真实平台消息 ID 与文件名", call: "recordOutboundQuoteRefs(platformMessageIds)" },
      { ico: "message", title: "引用第 2 张图", sub: "合并这个 PR", tag: "L2 → L4", who: "你（引用回复）", msg: "合并回复的这张图对应的 PR", call: "normalizers/qq.ts → quotedMessage 补全" },
      { ico: "lock", title: "发私聊审批卡", sub: "严禁群里批准", tag: "L5 → L6", who: "审批中心", msg: "已精准锁定 PR #42，推送确认卡到主人私聊", call: "world_request_action(action='github_pr_merge')" },
      { ico: "gitPr", title: "点同意真合入", sub: "自动清工作树", tag: "L2 GitHub", who: "GitHub App", msg: "按钮秒 ACK，调用真实 Merge API 合入 main", call: "approvals/:id/resolve → github.pr.merge" },
    ],
  },
  {
    id: "ext",
    tab: "0-Token 扩展",
    icon: "box",
    badge: "零凭据 Worker",
    contractId: "extension-decision",
    testFile: "test/world-extension-packages.test.ts",
    steps: [
      { ico: "terminal", title: "群友发 /签到", sub: "命中扩展指令", tag: "L4 路由", who: "群友 A", msg: "/签到", call: "CommandRegistry.resolveCommand('/签到')" },
      { ico: "lock", title: "进隔离 Worker", sub: "零 Token/密钥", tag: "L4 沙箱", who: "Extension Host", msg: "独立子进程无任何密钥，陌生包禁外网", call: "onCommand(event, call, ctx)" },
      { ico: "db", title: "本群 KV 记账", sub: "0 次大模型调用", tag: "L1 KV", who: "Worker ctx", msg: "原子自增该群积分，按 (ext, scope) 隔离", call: "await ctx.kv.incr('points:' + senderId, 1)" },
      { ico: "zap", title: "毫秒级秒回", sub: "不污染主上下文", tag: "L4 决策", who: "阿卡林酱", msg: "签到成功！累计 128 分（0 Token）", call: "return ctx.reply('签到成功…')" },
    ],
  },
];

export function renderBeforeAfter() {
  const baseline = [
    { ico: "layers", tag: "多平台适配", title: "按平台分头维护", sub: "IM 与 GitHub 各自写协议、按钮与菜单" },
    { ico: "lock", tag: "权限模型", title: "聊天与本机工具耦合", sub: "多人公开群难以细粒度管控本机执行权限" },
    { ico: "clock", tag: "长任务协作", title: "以单轮问答为主", sub: "长任务难中途插话，多 PR 并发易冲突" },
    { ico: "box", tag: "扩展与迁移", title: "逻辑与宿主强绑定", sub: "脚本、历史与审批耦合，跨框架复用难" },
  ];
  const world = [
    { node: "platforms", ico: "layers", title: "一套方式管 6 个平台", sub: "统一收发消息与文件，平台差异自动翻译", badge: "统一适配" },
    { node: "guard", ico: "shield", title: "群内分层权限 + 私聊审批", sub: "主人与普通群友权限分离，高危操作需你拍板", badge: "权限分层" },
    { node: "queue", ico: "zap", title: "中途可插话 · PR 独立目录并发", sub: "干活途中可补要求，多 PR 各自在独立目录推进", badge: "可插话并发" },
    { node: "extensions", ico: "box", title: "轻量扩展沙箱 + 零侵入对接", sub: "固定规则秒回不费模型，不改宿主源码即可复用", badge: "解耦扩展" },
  ];

  return `<div class="ba-grid">
    <div class="ba-panel">
      <span class="ba-label neutral">${glyph("sliders", 13)} 常规单点 Bot 接入</span>
      <div class="fail-grid">
        ${baseline
          .map(
            (b) => `<div class="baseline-card">
              <div class="fail-bar"><span>${esc(b.tag)}</span></div>
              <div class="fail-main">
                <span class="base-ico">${glyph(b.ico, 15)}</span>
                <div><strong>${esc(b.title)}</strong><span>${esc(b.sub)}</span></div>
              </div>
            </div>`,
          )
          .join("")}
      </div>
    </div>

    <div class="ba-arrow">${glyph("arrowRight", 24)}</div>

    <div class="ba-panel after">
      <span class="ba-label good">${glyph("shield", 13)} Penguin World 协作层</span>
      <div class="guard-list">
        ${world
          .map(
            (g) => `<button type="button" class="guard-row" data-open-node="${esc(g.node)}">
              <div class="guard-left">
                <span class="guard-ico">${glyph(g.ico, 16)}</span>
                <div><strong>${esc(g.title)}</strong><span>${esc(g.sub)}</span></div>
              </div>
              <span class="badge info">${esc(g.badge)}</span>
            </button>`,
          )
          .join("")}
      </div>
    </div>
  </div>`;
}

export function renderReplayStage(atlas, scenarioId, stepIdx, playing) {
  const sc = REPLAY_SCENARIOS.find((s) => s.id === scenarioId) || REPLAY_SCENARIOS[0];
  const activeStep = sc.steps[stepIdx] || sc.steps[0];

  return `<div class="replay-shell">
    <div class="replay-top">
      <div class="replay-title">
        <span class="badge info">${esc(sc.badge)}</span>
        <h3>${esc(sc.tab)}</h3>
      </div>
      <div style="display:flex;gap:10px;align-items:center">
        <button type="button" class="pill active" data-open-contract="${esc(sc.contractId)}">${glyph("code", 13)} 看底层接口</button>
        <a href="${esc(ghLink(atlas, sc.testFile))}" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem">回归测试 ↗</a>
      </div>
    </div>

    <div class="replay-loop">
      ${sc.steps
        .map(
          (st, idx) => `<button type="button" class="step-box ${idx === stepIdx ? "active" : idx < stepIdx ? "done" : ""}" data-replay-step="${idx}">
            <span class="step-num">0${idx + 1}</span>
            <span class="step-ico">${glyph(st.ico, 18)}</span>
            <strong>${esc(st.title)}</strong>
            <span>${esc(st.sub)}</span>
            <span class="step-tag">${esc(st.tag)}</span>
          </button>`,
        )
        .join("")}
    </div>

    <div class="replay-controls">
      <button type="button" class="play-btn" id="replayPlayBtn" title="${playing ? "暂停" : "自动播放"}" aria-label="${playing ? "暂停" : "自动播放"}">
        ${glyph(playing ? "pause" : "play", 15)}
      </button>
      <div class="replay-detail">
        <div class="replay-bubble">
          <span class="replay-who">${esc(activeStep.who)}</span>
          <span>${esc(activeStep.msg)}</span>
        </div>
        <div class="replay-call">${esc(activeStep.call)}</div>
      </div>
    </div>
  </div>`;
}

/** Clean interactive SVG topology inspired by Penguin Blog Super-agent Fig 1 (max 2-6 words per box). */
export function renderSvgTopology(atlas, activeCapId) {
  const cap = atlas.capabilityFilters.find((c) => c.id === activeCapId) || atlas.capabilityFilters[0];
  const nodeLayers = {
    platforms: ["L2", "L3"],
    scope: ["L0", "L4"],
    extensions: ["L4", "L6"],
    queue: ["L0", "L4"],
    guard: ["L5"],
    worktree: ["L4", "L5", "L6"],
    delivery: ["L4", "L2"],
    storage: ["L1"],
    hostPorts: ["L0", "L6"],
  };
  const isLit = (id) => cap.id === "all" || nodeLayers[id].some((l) => cap.layers.includes(l));
  const cls = (id) => `svg-node ${isLit(id) ? "" : "svg-dim"}`;
  const fill = (id, primary = false) =>
    isLit(id) && cap.id !== "all"
      ? "var(--accent-soft)"
      : primary
        ? "var(--accent-soft)"
        : "var(--bg-card)";
  const stroke = (id, primary = false) =>
    isLit(id) && cap.id !== "all"
      ? "var(--accent)"
      : primary
        ? "var(--accent-border)"
        : "var(--border-strong)";

  return `
    <div class="pill-row">
      ${atlas.capabilityFilters
        .map(
          (c) => `<button type="button" class="pill" data-cap-filter="${esc(c.id)}" aria-selected="${c.id === cap.id}">${esc(c.label)}</button>`,
        )
        .join("")}
    </div>

    <svg class="topo-svg" viewBox="0 0 920 330" role="img" aria-label="World 核心架构拓扑图">
      <defs>
        <marker id="w-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 Z" fill="var(--fg-subtle)" />
        </marker>
        <marker id="w-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 Z" fill="var(--accent)" />
        </marker>
      </defs>

      <!-- Stage headers -->
      <text x="95" y="22" text-anchor="middle" fill="var(--fg-muted)" font-size="12" font-weight="600">① 外部接入</text>
      <text x="390" y="22" text-anchor="middle" fill="var(--fg-muted)" font-size="12" font-weight="600">② World 调度与沙箱核心</text>
      <text x="775" y="22" text-anchor="middle" fill="var(--fg-muted)" font-size="12" font-weight="600">③ Agent 执行与落盘</text>

      <!-- Center Engine dashed enclosure -->
      <rect x="218" y="36" width="352" height="222" rx="14" fill="none" stroke="var(--border)" stroke-dasharray="5 5" />

      <!-- Arrows -->
      <line x1="176" y1="92" x2="234" y2="92" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#w-arr-b)" />
      <line x1="176" y1="204" x2="234" y2="204" stroke="var(--fg-subtle)" stroke-width="1.4" marker-end="url(#w-arr)" />
      <line x1="382" y1="92" x2="412" y2="92" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#w-arr-b)" />
      <line x1="308" y1="132" x2="308" y2="164" stroke="var(--fg-subtle)" stroke-width="1.4" marker-end="url(#w-arr)" />
      <line x1="482" y1="132" x2="482" y2="164" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#w-arr-b)" />
      <line x1="554" y1="92" x2="622" y2="92" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#w-arr-b)" />
      <line x1="554" y1="204" x2="622" y2="204" stroke="var(--fg-subtle)" stroke-width="1.4" marker-end="url(#w-arr)" />
      <line x1="704" y1="242" x2="704" y2="274" stroke="var(--fg-subtle)" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#w-arr)" />

      <!-- Node 1: 6 Platforms -->
      <g class="${cls("platforms")}" data-open-node="platforms">
        <rect x="18" y="54" width="158" height="76" rx="11" fill="${fill("platforms")}" stroke="${stroke("platforms")}" stroke-width="1.4" />
        <text x="97" y="84" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">6 平台传输层</text>
        <text x="97" y="106" text-anchor="middle" fill="var(--fg-muted)" font-size="11">L2 翻译 · L3 清单</text>
      </g>

      <!-- Node 2: Scope/Origin -->
      <g class="${cls("scope")}" data-open-node="scope">
        <rect x="18" y="166" width="158" height="76" rx="11" fill="${fill("scope")}" stroke="${stroke("scope")}" stroke-width="1.4" />
        <text x="97" y="196" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">Scope &amp; Origin</text>
        <text x="97" y="218" text-anchor="middle" fill="var(--fg-muted)" font-size="11">寻址 · 引用 · 撤回</text>
      </g>

      <!-- Node 3: Extensions -->
      <g class="${cls("extensions")}" data-open-node="extensions">
        <rect x="236" y="54" width="146" height="76" rx="11" fill="${fill("extensions")}" stroke="${stroke("extensions")}" stroke-width="1.4" />
        <text x="309" y="84" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">扩展沙箱</text>
        <text x="309" y="106" text-anchor="middle" fill="var(--fg-muted)" font-size="11">0-Token / 零凭据</text>
      </g>

      <!-- Node 4: FIFO + Steer -->
      <g class="${cls("queue")}" data-open-node="queue">
        <rect x="414" y="54" width="140" height="76" rx="11" fill="${fill("queue", true)}" stroke="${stroke("queue", true)}" stroke-width="1.6" />
        <text x="484" y="84" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">FIFO &amp; Steer</text>
        <text x="484" y="106" text-anchor="middle" fill="var(--fg-muted)" font-size="11">软打断 · 45s 心跳</text>
      </g>

      <!-- Node 5: Delivery -->
      <g class="${cls("delivery")}" data-open-node="delivery">
        <rect x="236" y="166" width="146" height="76" rx="11" fill="${fill("delivery")}" stroke="${stroke("delivery")}" stroke-width="1.4" />
        <text x="309" y="196" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">sendChecked</text>
        <text x="309" y="218" text-anchor="middle" fill="var(--fg-muted)" font-size="11">防漂移 · 5m 降级</text>
      </g>

      <!-- Node 6: HostToolGuard -->
      <g class="${cls("guard")}" data-open-node="guard">
        <rect x="414" y="166" width="140" height="76" rx="11" fill="${fill("guard", true)}" stroke="${stroke("guard", true)}" stroke-width="1.6" />
        <text x="484" y="196" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">权限守卫</text>
        <text x="484" y="218" text-anchor="middle" fill="var(--fg-muted)" font-size="11">三级信任 · 19 工具</text>
      </g>

      <!-- Node 7: Worktree + Approvals -->
      <g class="${cls("worktree")}" data-open-node="worktree">
        <rect x="624" y="54" width="276" height="76" rx="11" fill="${fill("worktree")}" stroke="${stroke("worktree")}" stroke-width="1.4" />
        <text x="762" y="84" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">Agent 会话 · 独立 Worktree</text>
        <text x="762" y="106" text-anchor="middle" fill="var(--fg-muted)" font-size="11">PR 直通并发 · 高危私聊审批</text>
      </g>

      <!-- Node 8: SQLite + Vault -->
      <g class="${cls("storage")}" data-open-node="storage">
        <rect x="624" y="166" width="276" height="76" rx="11" fill="${fill("storage")}" stroke="${stroke("storage")}" stroke-width="1.4" />
        <text x="762" y="196" text-anchor="middle" fill="var(--fg)" font-size="13.5" font-weight="700">独立 SQLite &amp; 0o600 保险库</text>
        <text x="762" y="218" text-anchor="middle" fill="var(--fg-muted)" font-size="11">${atlas.stats.sqliteTables} 张表 · 零侵入宿主库</text>
      </g>

      <!-- Bottom: Host Narrow Ports -->
      <g class="${cls("hostPorts")}" data-open-node="hostPorts">
        <rect x="18" y="274" width="882" height="44" rx="10" fill="${fill("hostPorts")}" stroke="${stroke("hostPorts")}" stroke-width="1.3" />
        <text x="459" y="301" text-anchor="middle" fill="var(--fg)" font-size="12.5" font-weight="600">
          宿主窄端口（ifaces.json · ${atlas.hostPluginContract.requires.length} 个声明式依赖 · 0 宿主改动 · 0 运行时依赖）
        </text>
      </g>
    </svg>

    <div class="topo-foot">
      <span><strong>${esc(cap.label)}</strong> · 点击图中任意节点看接口与源码</span>
      <div class="file-chips">
        ${cap.keyFiles
          .map(
            (f) => `<a class="file-chip" href="${esc(ghLink(atlas, f))}" target="_blank" rel="noopener noreferrer">${esc(f.replace("src/", ""))} ↗</a>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

export function renderLayersCompact(atlas) {
  const maxLoc = Math.max(...atlas.layers.map((l) => l.loc), 1);
  const byId = new Map(atlas.layers.map((l) => [l.id, l]));
  const tiers = [
    { label: "三端入口", sub: "L8 · L7 · L6", ids: ["L8", "L7", "L6"] },
    { label: "工具与守卫", sub: "L5", ids: ["L5"] },
    { label: "核心调度引擎", sub: "L4", ids: ["L4"] },
    { label: "能力 · 传输 · 存储", sub: "L3 · L2 · L1", ids: ["L3", "L2", "L1"] },
    { label: "共享契约", sub: "L0", ids: ["L0"] },
  ];
  const shortTag = {
    L8: "终端命令行",
    L7: "远程控制面板",
    L6: "HTTP 服务与插件接入",
    L5: "AI 工具与权限拦截",
    L4: "调度、中途插话与群扩展",
    L3: "平台能力清单与排障",
    L2: "6 个平台的协议翻译",
    L1: "本地消息历史与密钥保存",
    L0: "共享类型与宿主端口",
  };
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;font-size:0.8rem;color:var(--fg-muted);flex-wrap:wrap;gap:8px">
      <span>上层调用下层，无循环依赖（点任意一层查看关键文件与导出接口）</span>
      <span>${atlas.stats.srcFiles} 个源码文件 · ${atlas.stats.srcLoc.toLocaleString()} 行</span>
    </div>
    <div class="tier-stack">
      ${tiers
        .map(
          (t) => `<div class="tier-row">
            <div class="tier-meta"><strong>${esc(t.label)}</strong><span>${esc(t.sub)}</span></div>
            <div class="tier-tiles">
              ${t.ids
                .map((id) => {
                  const l = byId.get(id);
                  const pct = Math.max(6, Math.round((l.loc / maxLoc) * 100));
                  return `<button type="button" class="layer-tile" data-open-layer="${esc(id)}">
                    <div class="layer-tile-top">
                      <strong>${esc(l.id)} · ${esc(l.short)}</strong>
                      <small>${l.loc.toLocaleString()} 行</small>
                    </div>
                    <div class="layer-tile-sub">${esc(shortTag[id] || "")}</div>
                    <div class="layer-bar"><i style="width:${pct}%"></i></div>
                    <div class="layer-tile-top">
                      <small>${l.fileCount} 文件</small>
                      <small>${l.dependsOn.length ? `→ ${l.dependsOn.join(" ")}` : "最底层"}</small>
                    </div>
                  </button>`;
                })
                .join("")}
            </div>
          </div>`,
        )
        .join("")}
    </div>
  `;
}

export function renderReposCompact(atlas) {
  return `<div class="repo-grid">
    ${atlas.ecosystemRepos
      .map(
        (r, i) => `<article class="repo-card ${i === 1 ? "primary" : ""}">
          <span class="badge ${i === 1 ? "info" : ""}">${esc(r.role)}</span>
          <h3>${esc(r.name)}</h3>
          <p>${esc(r.summary)}</p>
          <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" style="margin-top:auto;font-size:0.79rem">打开仓库 ↗</a>
        </article>`,
      )
      .join("")}
  </div>`;
}

export function renderExplorerTab(atlas, tab, query) {
  const q = (query || "").trim().toLowerCase();

  if (tab === "platforms") {
    const mark = (v) =>
      v ? `<span class="dot-ok" title="支持">${glyph("check", 16)}</span>` : `<span class="dot-no" title="不支持">${glyph("minus", 14)}</span>`;
    const fmtWin = (w) => (w.includes("5") ? "5 分钟" : w.includes("10") ? "10 分钟" : "不限");
    return `<div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>平台</th><th>回复时效</th><th>拉取历史</th><th>感知撤回</th><th>感知编辑</th><th>交互按钮</th><th>话题/线程</th><th>主动发消息</th><th>清单</th></tr></thead>
        <tbody>
          ${atlas.platforms
            .map(
              (p) => `<tr>
                <td><span class="pf-cell">${platformIconSvg(p.id, 18)}<span>${esc(p.label)}</span></span></td>
                <td><span class="badge ${p.passiveWindow.includes("分钟") ? "warn" : "ok"}">${esc(fmtWin(p.passiveWindow))}</span></td>
                <td>${mark(p.remoteHistory)}</td>
                <td>${mark(p.messageRecall)}</td>
                <td>${mark(p.messageEdit)}</td>
                <td>${mark(p.nativeButtons)}</td>
                <td>${mark(p.threads)}</td>
                <td>${mark(p.proactiveSend)}</td>
                <td><a href="${esc(ghLink(atlas, p.file))}" target="_blank" rel="noopener noreferrer">查看 ↗</a></td>
              </tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
  }

  if (tab === "contracts") {
    return `<div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>契约接口</th><th>层级</th><th>一句话定位</th><th>源码定义</th></tr></thead>
        <tbody>
          ${atlas.contracts
            .map(
              (c) => `<tr class="clickable" data-open-contract="${esc(c.id)}">
                <td><code><strong>${esc(c.short)}</strong></code></td>
                <td><span class="badge info">${esc(c.layer)}</span></td>
                <td>${esc(c.plain.split("。")[0])}</td>
                <td><code>${esc(c.file.replace("src/", ""))}#L${c.startLine}</code> →</td>
              </tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
  }

  if (tab === "tools") {
    const items = atlas.agentTools.filter(
      (t) => !q || t.name.toLowerCase().includes(q) || t.group.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
    );
    return `
      <div class="filter-inline">
        <input id="expFilterInput" type="search" value="${esc(query)}" placeholder="筛选 ${atlas.agentTools.length} 个 world_* 工具…" />
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr><th>工具</th><th>象限</th><th>权限门禁</th><th>关键入参</th></tr></thead>
          <tbody>
            ${items
              .map(
                (t) => `<tr class="clickable" data-open-tool="${esc(t.name)}">
                  <td><code><strong>${esc(t.name)}</strong></code></td>
                  <td><span class="badge info">${esc(t.quadrant)}</span></td>
                  <td><span class="badge">${esc(t.trust)}</span></td>
                  <td><code>${esc(t.params.slice(0, 4).join(", ") || "—")}</code></td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  if (tab === "api") {
    const cmds = atlas.cliCommands.filter((c) => !q || c.command.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q));
    const routes = atlas.httpRoutes.filter((r) => !q || r.path.toLowerCase().includes(q) || r.group.toLowerCase().includes(q));
    return `
      <div class="filter-inline">
        <input id="expFilterInput" type="search" value="${esc(query)}" placeholder="筛选 ${atlas.cliCommands.length} 条 CLI 或 ${atlas.httpRoutes.length} 条 HTTP 路由…" />
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr><th>入口</th><th>路径 / 命令</th><th>说明 / 分组</th><th>源码</th></tr></thead>
          <tbody>
            ${cmds
              .slice(0, q ? 40 : 10)
              .map(
                (c) => `<tr>
                  <td><span class="badge">CLI</span></td>
                  <td><code><strong>${esc(c.command)}</strong></code></td>
                  <td>${esc(c.summary)}</td>
                  <td><a href="${esc(ghLink(atlas, c.file, c.line))}" target="_blank" rel="noopener noreferrer">L${c.line} ↗</a></td>
                </tr>`,
              )
              .join("")}
            ${routes
              .slice(0, q ? 120 : 18)
              .map(
                (r) => `<tr>
                  <td><span class="method-pill method-${esc(r.method)}">${esc(r.method)}</span></td>
                  <td><code>${esc(r.path)}</code></td>
                  <td>${esc(r.group)}</td>
                  <td><a href="${esc(ghLink(atlas, r.file, r.line))}" target="_blank" rel="noopener noreferrer">L${r.line} ↗</a></td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
      ${!q ? `<p style="margin:10px 0 0;font-size:0.78rem;color:var(--fg-muted)">默认展示前 28 条高频入口，输入关键词或按 <code>Ctrl+K</code> 检索全部 ${atlas.cliCommands.length} 条 CLI 与 ${atlas.httpRoutes.length} 条 HTTP 路由。</p>` : ""}
    `;
  }

  if (tab === "storage") {
    return `<div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>名称</th><th>类型 / 字段</th><th>用途</th><th>源码</th></tr></thead>
        <tbody>
          ${atlas.diskFiles
            .map(
              (f) => `<tr>
                <td><code><strong>${esc(f.path)}</strong></code></td>
                <td><span class="badge info">${esc(f.kind)}</span></td>
                <td>${esc(f.note.split("，")[0])}</td>
                <td>—</td>
              </tr>`,
            )
            .join("")}
          ${atlas.sqliteTables
            .map(
              (t) => `<tr>
                <td><code>${esc(t.name)}</code></td>
                <td><span class="badge">${t.columns} 列</span></td>
                <td>${esc(t.purpose)}</td>
                <td><a href="${esc(ghLink(atlas, t.file, t.line))}" target="_blank" rel="noopener noreferrer">L${t.line} ↗</a></td>
              </tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
  }

  // defaults
  const plainDefaultTitle = {
    "untrusted-chat-only": "普通群友默认只能聊天，不能操作你电脑上的文件",
    "vault-0600": "机器人密钥单独加密保存，AI 与扩展永远拿不到",
    "pr-merge-approval": "合并 PR、跨群发数据、发本地文件必须由主人私聊确认",
    "discover-only": "机器人进新群默认保持安静，不会主动插嘴",
    "sync-desktop-false": "你在电脑端和 AI 的对话默认不会发到外部群",
    "offline-skip": "重启后默认跳过离线期间的旧消息，避免连环刷屏",
    "outbound-fail-closed": "敏感词/脱敏脚本报错时宁可拦下，也不把原文发出去",
    "heartbeat-45s": "任务耗时较长时轻轻提醒 AI 自己报进度，不发固定话术",
    "qq-proactive-fallback": "QQ 超过 5 分钟回复窗后自动改用主动发送，防止丢回复",
  };
  return `<div class="data-table-wrap">
    <table class="data-table">
      <thead><tr><th>保护方向</th><th>默认行为（点击查看原因与改法）</th><th>源码位置</th></tr></thead>
      <tbody>
        ${atlas.safetyDefaults
          .map(
            (d) => `<tr class="clickable" data-open-default="${esc(d.id)}">
              <td><span class="badge ${d.tone === "danger" ? "danger" : d.tone === "attention" ? "warn" : "info"}">${esc(d.risk)}</span></td>
              <td><strong>${esc(plainDefaultTitle[d.id] || d.title)}</strong></td>
              <td><a href="${esc(ghLink(atlas, d.file, d.line))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${esc(d.file.split("/").pop())}:${d.line} ↗</a></td>
            </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  </div>`;
}
