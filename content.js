/**
 * World Interactive Architecture Report — Data & Vector Diagrams
 * Modern crisp web aesthetic + uniform icons + Archify-beyond live trace simulator
 * + Middle-school-friendly Problem -> Discovery -> Solution -> Gain & Evidence report.
 */
import { svgIcon } from "./icons.js";

function nodeCard({
  id, x, y, w, h, icon, title, sub = "",
}) {
  const iconBoxY = y + Math.round((h - 32) / 2);
  const textX = x + 56;
  const titleY = sub ? y + Math.round(h / 2) - 4 : y + Math.round(h / 2) + 5;
  const subY = y + Math.round(h / 2) + 16;

  return `
    <g class="arch-node" data-node="${id}">
      <rect class="node-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2"/>
      <rect x="${x + 12}" y="${iconBoxY}" width="32" height="32" rx="7" fill="var(--surface-subtle)" stroke="var(--border)" stroke-width="1"/>
      ${svgIcon(icon, x + 20, iconBoxY + 8, 16, "var(--ink-700)")}
      <text x="${textX}" y="${titleY}" font-size="13.5" font-weight="600" fill="var(--ink-900)">${title}</text>
      ${sub ? `<text x="${textX}" y="${subY}" font-size="11.5" fill="var(--ink-500)">${sub}</text>` : ""}
    </g>
  `;
}

function stepBadge(nodeId, x, y) {
  return `
    <g class="badge-step" data-step-for="${nodeId}" transform="translate(${x}, ${y})">
      <circle cx="0" cy="0" r="10.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2.5"/>
      <text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="#ffffff"></text>
    </g>
  `;
}

function edgePath(id, d, dashed = false) {
  return `
    <g class="arch-edge" data-edge="${id}">
      <path class="edge-base" d="${d}" fill="none" stroke="var(--border-strong)" stroke-width="1.5" ${dashed ? 'stroke-dasharray="5 4"' : ""} marker-end="url(#arrow-muted)"/>
      <path class="edge-anim" d="${d}"/>
    </g>
  `;
}

export const PAGES = [
  // =========================================================================
  // 1. OVERVIEW + LIVE SIMULATOR + COMPARISON
  // =========================================================================
  {
    id: "overview",
    tabLabel: "总览与优势",
    tabIcon: "globe",
    stageTitle: "World 全局架构与实时链路模拟器",
    viewBox: "0 0 1180 460",
    simulations: [
      { id: "all", label: "全部模块", icon: "globe" },
      {
        id: "sim-checkin",
        label: "群友发 /签到",
        icon: "zap",
        nodes: ["ov-im", "ov-scope", "ov-ctrl", "ov-ext", "ov-deliver"],
        edges: ["ov-e-im-sc", "ov-e-sc-ctrl", "ov-e-ctrl-ext", "ov-e-ext-del"],
        steps: ["群里发 /签到（免 @）", "快通道认出扩展指令", "常驻 Worker ~1ms 记分", "0 Token 秒回积分"],
        stepMap: { "ov-im": 1, "ov-ctrl": 2, "ov-ext": 3, "ov-deliver": 4 },
        result: "0 Token · 不叫醒大模型 · 不污染群记忆",
      },
      {
        id: "sim-pr",
        label: "GitHub PR 行评修复",
        icon: "gitPr",
        nodes: ["ov-gh", "ov-scope", "ov-fifo", "ov-worker", "ov-deliver"],
        edges: ["ov-e-gh-sc", "ov-e-sc-fifo", "ov-e-fifo-work", "ov-e-work-del"],
        steps: ["PR #42 收到代码行评", "精确绑定直通原 Worker", "隔离分支改码跑单测", "原路回发到对应代码行"],
        stepMap: { "ov-gh": 1, "ov-fifo": 2, "ov-worker": 3, "ov-deliver": 4 },
        result: "多 PR 并行 · 零打扰主会话",
      },
      {
        id: "sim-digest",
        label: "跨群定时汇总",
        icon: "download",
        nodes: ["ov-im", "ov-scope", "ov-active", "ov-ext", "ov-deliver"],
        edges: ["ov-e-im-sc", "ov-e-sc-act", "ov-e-act-ext", "ov-e-ext-del"],
        steps: ["① 主动拉取源群增量", "隔离 AI 总结并存文件", "② 主动推送至汇报群"],
        stepMap: { "ov-active": 1, "ov-ext": 2, "ov-deliver": 3 },
        result: "无需绑定目标群 · 源群静默零打扰",
      },
      {
        id: "sim-block",
        label: "陌生群友越权删文件",
        icon: "shield",
        nodes: ["ov-im", "ov-scope", "ov-ctrl", "ov-session"],
        edges: ["ov-e-im-sc", "ov-e-sc-ctrl", "ov-e-ctrl-sess"],
        steps: ["入站标记为普通群友", "HostToolGuard 核验身份", "写/命令工具直接硬拦截"],
        stepMap: { "ov-im": 1, "ov-ctrl": 2, "ov-session": 3 },
        result: "防群聊提示词注入 · 0 误执行",
      },
    ],
    nodeDetails: {
      "ov-im": {
        icon: "message",
        title: "五大实时 IM 平台",
        plain: "把飞书、Discord、Telegram、QQ、微信五种完全不同的聊天软件，统一翻译成一种标准格式，不用为每个软件写一套重复代码。",
        points: [
          { title: "原生体验自动适配", body: "飞书 / Discord / TG 显示可点按钮和原地更新卡片；QQ / 微信自动转成清晰的编号文字。" },
          { title: "开机不刷屏", body: "电脑休眠再打开，会按策略消峰处理离线消息，不会突然往群里狂发 50 条过时回复。" },
        ],
      },
      "ov-gh": {
        icon: "gitPr",
        title: "GitHub 研发协作",
        plain: "把 GitHub 的 Issue 和 PR 当成「特殊的聊天群」，AI 可以直接看懂你在哪一行代码提了意见，改完后直接回复到那一行下面。",
        points: [
          { title: "合并前人类拍板", body: "高危的 PR Merge 会发按钮到主人手机/电脑，确认后才真正合并。" },
        ],
      },
      "ov-scope": {
        icon: "gitBranch",
        title: "统一 Scope 路径 + Origin 门牌号",
        plain: "给每个群、子帖、PR 发一个统一的「快递地址」（scopeKey），每条消息进来都贴一张「回寄单」（origin），保证回复永远不会寄错群。",
        points: [
          { title: "典型路径", body: "feishu/bot/group/ops/topic/t1、github/bot/repo/org/app/pr/42。" },
        ],
      },
      "ov-active": {
        icon: "arrows",
        title: "主动收发轨道（免绑定）",
        plain: "就像「按需查档」和「按需发公告」：不用先把群和 AI 绑在一起，也能随时拉取历史记录，或者主动向某个群发一条总结。",
        points: [
          { title: "绝不编造历史", body: "支持云端历史的平台直接拉远端；没有云端接口的平台若未开留存，诚实告知没记录。" },
        ],
      },
      "ov-ctrl": {
        icon: "shield",
        title: "Layer 0 不可自改控制面",
        plain: "系统的「安全刹车片和门禁卡」：急停 /stop、权限审核、密码保险库永远锁死在内核里，AI 自己写代码也绝对碰不到。",
        points: [
          { title: "三档人员信任", body: "电脑主人 > 授权主人 > 普通群友（默认只读，禁止改文件和执行本机命令）。" },
        ],
      },
      "ov-ext": {
        icon: "zap",
        title: "Layer 1 常驻扩展运行时",
        plain: "像给手机装小插件：签到、关键词秒回、群聊总结这些确定性玩法 0 Token 毫秒级响应，需要动脑时再悄悄开个隔离小房间请 AI 归纳。",
        points: [
          { title: "双层安全隔离", body: "自己写的插件跑轻量常驻进程（~0.4ms）；网上导入的社区插件强制关进 Node --permission 隔离笼。" },
        ],
      },
      "ov-fifo": {
        icon: "sliders",
        title: "Per-Session FIFO + 中途插话",
        plain: "同一个群里大家按顺序排队问 AI，避免答非所问；但如果是主人正在交代任务中途想改主意，可以直接 steer 插话，不用干等。",
        points: [
          { title: "跨群完全并行", body: "A 群在写代码，B 群照常聊天，互相完全不阻塞。" },
        ],
      },
      "ov-session": {
        icon: "cpu",
        title: "主 Session Agent Loop",
        plain: "真正负责思考、查资料、调工具的 AI 大脑；干活久了会收到内部时钟提醒，主动用自然语气向群里报一句进度，不再闷声失踪。",
        points: [
          { title: "零机械话术", body: "彻底删掉背着 AI 硬塞的模板句，所有进度汇报都由 AI 结合真实上下文自己说。" },
        ],
      },
      "ov-worker": {
        icon: "package",
        title: "隔离 Worktree Worker",
        plain: "遇到修大 Bug、跨群分析这种耗时活，专门派一个「分身工程师」到独立代码目录去干，前台群聊立刻恢复畅聊。",
        points: [
          { title: "干完自动清理", body: "任务结束自动回收临时工作树，不留垃圾分支。" },
        ],
      },
      "ov-deliver": {
        icon: "send",
        title: "安全复核与原路送达",
        plain: "发出去前的最后一道安检门：过滤思考草稿、拦截脚本故障防泄密、QQ 超过 5 分钟自动降级主动发，确保成果不蒸发、不发错人。",
        points: [
          { title: "三端等价闭环", body: "桌面 WebUI、纯 IM 聊天、纯终端 CLI 都能完成全套操控。" },
        ],
      },
    },
    renderSvg() {
      return `
      <defs>
        <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.6 L8.4 5 L1 8.4 Z" fill="var(--border-strong)"/>
        </marker>
      </defs>

      <!-- Clean Monochrome Spatial Zones -->
      <rect x="8" y="8" width="276" height="444" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="26" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">外部平台与统一门牌</text>

      <rect x="328" y="8" width="474" height="444" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="348" y="34" font-size="11.5" font-weight="650" fill="var(--ink-900)">WORLD 双轨调度与安全内核</text>

      <rect x="846" y="8" width="326" height="444" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="866" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">HARNESS 并发执行与交付</text>

      <!-- Column 1 -->
      ${nodeCard({ id: "ov-im", x: 26, y: 64, w: 240, h: 80, icon: "message", tone: "sky", title: "五大实时 IM", sub: "飞书 / Discord / TG / QQ / 微信" })}
      ${nodeCard({ id: "ov-gh", x: 26, y: 180, w: 240, h: 74, icon: "gitPr", tone: "slate", title: "GitHub 研发协作", sub: "Issue / PR / 行内评审" })}
      ${nodeCard({ id: "ov-scope", x: 26, y: 318, w: 240, h: 96, icon: "gitBranch", tone: "indigo", title: "Scope 树 + Origin", sub: "统一路径 · 原路回发锚点" })}

      <!-- Column 2 -->
      ${nodeCard({ id: "ov-active", x: 354, y: 64, w: 422, h: 80, icon: "arrows", tone: "sky", title: "主动收发轨道（①拉取 / ②推送）", sub: "无需绑定，按需读写任意空间" })}
      ${nodeCard({ id: "ov-ctrl", x: 354, y: 186, w: 422, h: 92, icon: "shield", tone: "rose", title: "Layer 0 不可自改控制面", sub: "急停 / 保留字 / 三档信任 / 0o600 保险库" })}
      ${nodeCard({ id: "ov-ext", x: 354, y: 320, w: 422, h: 94, icon: "zap", tone: "amber", title: "Layer 1 常驻扩展运行时", sub: "0 Token 秒回 · 轻量 / --permission 双隔离" })}

      <!-- Column 3 -->
      ${nodeCard({ id: "ov-fifo", x: 870, y: 64, w: 278, h: 76, icon: "sliders", tone: "indigo", title: "FIFO 串行 + steerIfBusy", sub: "同群有序 · 跨群并行 · 中途插话" })}
      ${nodeCard({ id: "ov-session", x: 870, y: 168, w: 278, h: 74, icon: "cpu", tone: "indigo", title: "主 Session Agent Loop", sub: "沙箱控权 · Agent-Aware 心跳" })}
      ${nodeCard({ id: "ov-worker", x: 870, y: 268, w: 278, h: 74, icon: "package", tone: "emerald", title: "隔离 Worktree Worker", sub: "PR 直通 · 耗时任务后台卸载" })}
      ${nodeCard({ id: "ov-deliver", x: 870, y: 364, w: 278, h: 68, icon: "send", tone: "emerald", title: "sendChecked 安全送达", sub: "fail-closed · TTL 降级 · 三端对齐" })}

      <!-- Edges -->
      ${edgePath("ov-e-im-sc", "M 26 104 L 14 104 L 14 366 L 26 366")}
      ${edgePath("ov-e-gh-sc", "M 184 254 L 184 318")}
      ${edgePath("ov-e-sc-act", "M 266 346 L 302 346 L 302 104 L 354 104", true)}
      ${edgePath("ov-e-sc-ctrl", "M 266 366 L 310 366 L 310 232 L 354 232")}
      ${edgePath("ov-e-sc-fifo", "M 266 392 L 310 392 L 310 436 L 824 436 L 824 102 L 870 102")}
      ${edgePath("ov-e-act-ext", "M 565 144 L 565 166 L 792 166 L 792 346 L 776 346", true)}
      ${edgePath("ov-e-ctrl-ext", "M 565 278 L 565 320")}
      ${edgePath("ov-e-ctrl-sess", "M 776 232 L 816 232 L 816 205 L 870 205", true)}
      ${edgePath("ov-e-ext-del", "M 776 398 L 870 398")}
      ${edgePath("ov-e-fifo-work", "M 1009 140 L 1009 168 M 1009 242 L 1009 268")}
      ${edgePath("ov-e-work-del", "M 1009 342 L 1009 364")}

      ${stepBadge("ov-im", 256, 64)}
      ${stepBadge("ov-gh", 256, 180)}
      ${stepBadge("ov-active", 766, 64)}
      ${stepBadge("ov-ctrl", 766, 186)}
      ${stepBadge("ov-ext", 766, 320)}
      ${stepBadge("ov-fifo", 1138, 64)}
      ${stepBadge("ov-session", 1138, 168)}
      ${stepBadge("ov-worker", 1138, 268)}
      ${stepBadge("ov-deliver", 1138, 364)}
      `;
    },
    problems: [
      {
        icon: "zap",
        tone: "amber",
        title: "为什么不能把所有群消息都直接丢给大模型？",
        linkNodes: ["ov-ext", "ov-ctrl"],
        problem: "群里每天有很多确定性小需求（如 /签到、迎新、查积分、关键词提醒）。如果全走大模型，既慢又烧钱，还会把主对话上下文塞满垃圾记录。",
        discovery: "早期只有无状态过滤脚本，只能决定「给不给 AI 看」，做不了 0 Token 直接回复，也扛不住 10 个插件同时每条消息冷启动子进程。",
        solution: "在内核和 AI 之间补了一层「常驻扩展运行时」：简单指令直接 0 Token 秒回，复杂分析再按需开一个隔离小会话（ctx.session.run）去归纳。",
        gain: "高频玩法亚毫秒响应、零 Token 消耗、主群记忆干干净净；需要 AI 深度能力时又能无缝衔接。",
        evidence: ["10 扩展单进程 ~0.4ms 分发", "0 外部 npm 依赖", "3 连败自动熔断回滚"],
      },
      {
        icon: "shield",
        tone: "rose",
        title: "怎么防止群友忽悠 AI「改坏自己」或偷读本机文件？",
        linkNodes: ["ov-ctrl", "ov-ext", "ov-session"],
        problem: "AI 既能连聊天群又能读写代码，一旦群里有人发恶意提示词，或者装了一个陌生社区插件，就可能把长连接改断，甚至偷读本地数据库和 Token。",
        discovery: "以前普通子进程只剥了环境变量，依然能在同一系统用户下读硬盘任意文件或直接发起外网请求。",
        solution: "划出两道铁闸：① Layer 0 控制面（连接/鉴权/急停/审批）永远不可自改；② 陌生社区包导入前静态体检，运行在 Node --permission + 网络封口的独立隔离笼，默认 0 群白名单。",
        gain: "就算插件彻底崩溃或带恶意代码，也碰不到凭据、读不到 web.db、拖不垮机器人连接。",
        evidence: ["ERR_ACCESS_DENIED 真进程实测阻断", "0o600 独立凭据保险库", "3 档人员信任守卫"],
      },
      {
        icon: "gitBranch",
        tone: "indigo",
        title: "多群、多子帖、多 PR 并行时，为什么不会串回复？",
        linkNodes: ["ov-scope", "ov-fifo", "ov-worker"],
        problem: "当一个机器人同时在 5 个群和 3 个 GitHub PR 里干活，如果只记「这是哪个群」，子帖回复会乱飘到主群，多人连发还会让 AI 答错对象。",
        discovery: "实测多人同时在群里 @ 机器人或后台任务超过 5 分钟时，容易出现回复乱序、长时间闷声无反馈，甚至 QQ 超过 5 分钟被动回复直接报错丢失。",
        solution: "每条入站消息绑定最小粒度 origin，同会话严格 FIFO 排队（主人追发支持 steerIfBusy 软打断），耗时研发直接派隔离 Worktree Worker，QQ 超时自动降级主动发。",
        gain: "跨群并发互不阻塞、代码行评精准落回原行、长耗时任务有自然进度播报且随时可 /stop。",
        evidence: ["41 文件 / 408 单测全绿", "QQ 5 分钟超时主动降级", "原生 steerIfBusy 0 宿主改动"],
      },
      {
        icon: "layers",
        tone: "emerald",
        title: "接入 6 个差异巨大的平台，为什么代码不会越写越乱？",
        linkNodes: ["ov-im", "ov-gh", "ov-deliver"],
        problem: "飞书有交互卡片、Discord 有原生斜杠命令、Telegram 回调限 64 字节、QQ 没云端历史接口——如果把这些判断散落在业务代码里，很快就会变成一团乱麻。",
        discovery: "此前在 L4 引擎和示例扩展里就曾残留过少量按平台名做的特判分支与平台名硬编码集合。",
        solution: "严格守住 9 层单向无环结构：协议翻译全关进 L2，能力清单全归 L3，L4 引擎和所有用户插件保持 100% 平台无关；不支持按钮的平台自动降级编号文字。",
        gain: "写一次扩展就能跨飞书 / Discord / TG / QQ / GitHub 运行；未来接第 7 个平台不用动一行引擎代码。",
        evidence: ["0 循环依赖 / 0 跨层违规", "0 第三方运行时依赖", "宿主仓 HOST_CLEAN=true"],
      },
    ],
    comparison: {
      title: "一眼对比：传统 IM Bot vs 纯对话 Agent vs World",
      headers: ["对比维度", "传统 IM Bot（规则/插件框架）", "纯对话 Agent（直接接群聊）", "Penguin × World"],
      rows: [
        ["日常高频指令（/签到、迎新）", "很快、0 Token", "慢、烧 Token、污染上下文", "常驻扩展 0 Token 毫秒秒回"],
        ["复杂推理与写代码修 PR", "几乎做不到，靠硬编码拼凑", "能做，但易把整个群卡死", "独立 Worktree Worker + 隔离 Session"],
        ["多群 / 多人并发安全", "通常无上下文隔离", "多人同问容易串话、被注入", "Per-Session FIFO + 3 档信任守卫"],
        ["陌生插件安全隔离", "直接跑在主进程，风险高", "无独立扩展生态", "静态体检 + --permission 硬隔离 + 0 群软着陆"],
        ["桌面普通用户上手门槛", "常需配 Python / npm 环境", "通常只有黑框命令行", "内置 Node 零安装 + Web/IM/CLI 三端等价"],
      ],
    },
  },

  // =========================================================================
  // 2. SCOPE & ROUTING TOPOLOGY
  // =========================================================================
  {
    id: "scope",
    tabLabel: "Scope 与路由",
    tabIcon: "gitBranch",
    stageTitle: "Scope 寻址树与三种绑定模式（点击切换看实时路由）",
    viewBox: "0 0 1180 440",
    simulations: [
      { id: "all", label: "全部模式", icon: "gitBranch" },
      {
        id: "mode-ch",
        label: "模式 A：1 群 1 脑（默认）",
        icon: "layers",
        nodes: ["sc-acc", "sc-group", "sc-topic", "sc-b-exact", "sc-s-ch"],
        edges: ["sc-e-a-g", "sc-e-g-t", "sc-e-g-be", "sc-e-be-sc"],
        steps: ["每个群/子帖单独绑定", "各自独占独立 Session", "记忆完全隔离、跨群并发"],
        stepMap: { "sc-group": 1, "sc-b-exact": 2, "sc-s-ch": 3 },
        result: "日常协作最省心：不同项目群绝不串味",
      },
      {
        id: "mode-acc",
        label: "模式 B：整号总机（Router）",
        icon: "globe",
        nodes: ["sc-acc", "sc-dm", "sc-group", "sc-b-acc", "sc-s-router"],
        edges: ["sc-e-a-dm", "sc-e-a-g", "sc-e-a-ba", "sc-e-ba-sr"],
        steps: ["整个机器人挂 1 个总机", "入站记住每条消息的 origin", "回复精准送回各自源群"],
        stepMap: { "sc-acc": 1, "sc-b-acc": 2, "sc-s-router": 3 },
        result: "不用逐群手建会话 · 噪音直接 NO_REPLY",
      },
      {
        id: "mode-pt",
        label: "模式 C：PR 精确直通",
        icon: "gitPr",
        nodes: ["sc-acc", "sc-pr", "sc-b-acc", "sc-b-exact", "sc-s-router", "sc-s-worker"],
        edges: ["sc-e-a-pr", "sc-e-pr-be", "sc-e-sr-sw", "sc-e-be-sw"],
        steps: ["总机派发隔离 Worker", "给 PR #42 建精确绑定", "后续行评直通 Worker（屏蔽总机）"],
        stepMap: { "sc-s-router": 1, "sc-b-exact": 2, "sc-s-worker": 3 },
        result: "合并后摘绑自动回落总机 · 零新概念",
      },
    ],
    nodeDetails: {
      "sc-acc": {
        icon: "globe",
        title: "Account（机器人账号根）",
        plain: "一个接进来的机器人账号就是一棵树的根，记录默认唤醒方式、进度反馈样式和谁是可信主人。",
        points: [{ title: "路径格式", body: "<platform>/<botId>，例如 feishu/cli_a8。" }],
      },
      "sc-dm": {
        icon: "message",
        title: "私聊空间（.../private/<id>）",
        plain: "主人和 AI 的私人办公室，所有高危远程审批（如合并 PR、改代码）只认电脑端或主人私聊，绝不认公群。",
        points: [{ title: "防越权", body: "群里发 /confirm 一律拒收。" }],
      },
      "sc-group": {
        icon: "message",
        title: "群聊 / 频道（.../group/<id>）",
        plain: "新拉进群默认先「静默观察不乱插话」（discover_only），等主人点启用后再按「仅 @ 回复」工作。",
        points: [{ title: "灵活留存", body: "可设为只记录不说话，供定时汇总主动拉取。" }],
      },
      "sc-topic": {
        icon: "gitBranch",
        title: "话题 / 子帖（.../topic/<id>）",
        plain: "飞书话题、Telegram 论坛、Discord 子帖都有独立门牌号，聊完的回复会自动落回子帖里，不会把主群刷屏。",
        points: [{ title: "3 层路径", body: "feishu/bot/group/c1/topic/t9。" }],
      },
      "sc-pr": {
        icon: "gitPr",
        title: "GitHub PR / Issue",
        plain: "精确到每一个 PR 编号的子空间，天然适合分配一个独立分身去改代码、跑测试、回复行内评审。",
        points: [{ title: "行级定位", body: "origin 记录文件与代码行 ID。" }],
      },
      "sc-b-acc": {
        icon: "sliders",
        title: "账号级默认 Binding（per_account）",
        plain: "相当于公司的「前台总机」：凡是没单独安排专人的群，统统先转到前台处理。",
        points: [{ title: "自动让位", body: "一旦某个 PR 建了精确绑定，总机立刻让位，绝不抢单。" }],
      },
      "sc-b-exact": {
        icon: "zap",
        title: "精确 Binding（exact > default）",
        plain: "相当于「专案直通专线」：优先级永远高于总机，支持用 /relay 把整个 AI 记忆一键搬到另一个群。",
        points: [{ title: "原子接力", body: "/relay 源摘绑 + 目标挂载同一 Session，记忆无缝衔接。" }],
      },
      "sc-s-router": {
        icon: "cpu",
        title: "Router Session（前台总机）",
        plain: "保持轻量不背重包袱，只管分诊、忽略闲聊噪音、把硬活分派给独立 Worker。",
        points: [{ title: "并发保护", body: "同 Scope 防重复派单，受最大并发上限约束。" }],
      },
      "sc-s-ch": {
        icon: "cpu",
        title: "独立频道 Session",
        plain: "一个群独占一个大脑，记得住本群前因后果，也不会把甲群的机密说到乙群去。",
        points: [{ title: "串行保护", body: "同会话严格单活 FIFO 队列。" }],
      },
      "sc-s-worker": {
        icon: "package",
        title: "隔离 Worktree Worker",
        plain: "专职干重活的工程师分身，在独立 Git Worktree 改完提交，结束后自动打扫干净。",
        points: [{ title: "按需释放", body: "release 后自动摘绑并清理工作树。" }],
      },
    },
    renderSvg() {
      return `
      <defs>
        <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.6 L8.4 5 L1 8.4 Z" fill="var(--border-strong)"/>
        </marker>
      </defs>

      <rect x="8" y="8" width="536" height="424" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="26" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">WORLD 侧 · 可寻址 SCOPE 树</text>

      <rect x="580" y="8" width="256" height="424" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="598" y="34" font-size="11.5" font-weight="650" fill="var(--ink-900)">BINDING 路由层</text>

      <rect x="872" y="8" width="300" height="424" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="890" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">HARNESS 侧 · SESSIONS</text>

      ${nodeCard({ id: "sc-acc", x: 26, y: 178, w: 204, h: 78, icon: "globe", tone: "indigo", title: "Account 账号", sub: "&lt;platform&gt;/&lt;botId&gt;" })}

      ${nodeCard({ id: "sc-dm", x: 282, y: 58, w: 242, h: 66, icon: "message", tone: "sky", title: "私聊空间", sub: ".../private/&lt;userId&gt;" })}
      ${nodeCard({ id: "sc-group", x: 282, y: 146, w: 242, h: 66, icon: "message", tone: "emerald", title: "群聊 / 频道", sub: ".../group/&lt;chatId&gt;" })}
      ${nodeCard({ id: "sc-topic", x: 282, y: 236, w: 242, h: 66, icon: "gitBranch", tone: "emerald", title: "话题 / 子帖（3 层）", sub: ".../topic/&lt;threadId&gt;" })}
      ${nodeCard({ id: "sc-pr", x: 282, y: 332, w: 242, h: 72, icon: "gitPr", tone: "amber", title: "GitHub PR / Issue", sub: ".../repo/.../pr/42" })}

      ${nodeCard({ id: "sc-b-acc", x: 600, y: 90, w: 216, h: 78, icon: "sliders", tone: "amber", title: "默认 Binding", sub: "per_account 整号汇聚" })}
      ${nodeCard({ id: "sc-b-exact", x: 600, y: 274, w: 216, h: 82, icon: "zap", tone: "rose", title: "精确 Binding", sub: "exact > default 优先" })}

      ${nodeCard({ id: "sc-s-router", x: 894, y: 90, w: 256, h: 78, icon: "cpu", tone: "indigo", title: "Router Session", sub: "轻量总机 / 分诊派单" })}
      ${nodeCard({ id: "sc-s-ch", x: 894, y: 204, w: 256, h: 76, icon: "cpu", tone: "indigo", title: "独立频道 Session", sub: "1 群 1 脑 · 记忆隔离" })}
      ${nodeCard({ id: "sc-s-worker", x: 894, y: 318, w: 256, h: 82, icon: "package", tone: "emerald", title: "Worktree Worker", sub: "隔离代码树 · 直通 PR" })}

      ${edgePath("sc-e-a-dm", "M 230 202 L 256 202 L 256 91 L 282 91")}
      ${edgePath("sc-e-a-g", "M 230 217 L 256 217 L 256 179 L 282 179")}
      ${edgePath("sc-e-a-pr", "M 230 232 L 256 232 L 256 368 L 282 368")}
      ${edgePath("sc-e-g-t", "M 403 212 L 403 236")}

      ${edgePath("sc-e-a-ba", "M 128 178 L 128 42 L 708 42 L 708 90", true)}
      ${edgePath("sc-e-g-be", "M 524 179 L 560 179 L 560 302 L 600 302")}
      ${edgePath("sc-e-pr-be", "M 524 368 L 560 368 L 560 330 L 600 330")}

      ${edgePath("sc-e-ba-sr", "M 816 129 L 894 129")}
      ${edgePath("sc-e-be-sc", "M 816 300 L 854 300 L 854 242 L 894 242")}
      ${edgePath("sc-e-be-sw", "M 816 332 L 854 332 L 854 359 L 894 359")}
      ${edgePath("sc-e-sr-sw", "M 1150 129 L 1166 129 L 1166 359 L 1150 359", true)}

      ${stepBadge("sc-acc", 220, 178)}
      ${stepBadge("sc-group", 514, 146)}
      ${stepBadge("sc-pr", 514, 332)}
      ${stepBadge("sc-b-acc", 806, 90)}
      ${stepBadge("sc-b-exact", 806, 274)}
      ${stepBadge("sc-s-router", 1140, 90)}
      ${stepBadge("sc-s-ch", 1140, 204)}
      ${stepBadge("sc-s-worker", 1140, 318)}
      `;
    },
    problems: [
      {
        icon: "gitBranch",
        tone: "indigo",
        title: "为什么不用新增「新通道概念」，也能实现 Router → Worker 直通？",
        linkNodes: ["sc-b-acc", "sc-b-exact", "sc-s-worker"],
        problem: "如果为 GitHub PR 或长任务再发明一套「子通道 / 专属桥接」概念，配置项会成倍膨胀，用户很难理解消息到底走哪条路。",
        discovery: "实际上绝大多数协作只需两条简单规则：整号默认去哪、某个具体空间单独去哪。",
        solution: "只用「精确优先原则」：同一路径下启用的精确 Binding 严格盖过账号默认 Binding；任务做完摘掉精确 Binding，流量自然回到总机。",
        gain: "概念极少、逻辑透明；不管是单群隔离、整号管家还是多 PR 研发流水线，全靠同一套 Binding 规则搞定。",
        evidence: ["prioritizeExactPassThroughBindings", "支持 /relay 原子移交", "自动清理 Worktree"],
      },
      {
        icon: "message",
        tone: "emerald",
        title: "整号共用一个 AI（per_account）时，为什么回复绝不会发错群？",
        linkNodes: ["sc-dm", "sc-group", "sc-b-acc", "sc-s-router"],
        problem: "甲群和乙群同时给同一个总机发消息，如果总机只知道「回复给用户」，很容易把甲群的答案贴进乙群造成社死。",
        discovery: "传统跨群机器人最大的隐患就是把「会话归属」和「回复目标」混成同一个变量。",
        solution: "入站那一刻就把最小粒度 origin（平台、群号、子帖 ID、原消息 ID）锁进当前单活轮次，配合同会话 FIFO 串行，发完一条才接下一条。",
        gain: "既能省心共享一个大脑，又能像挂号信一样保证每封回信严格寄回原发件地址。",
        evidence: ["单活 Watcher + 单一 triggerOrigin", "支持飞书/TG/DC 三级子帖回发"],
      },
    ],
  },

  // =========================================================================
  // 3. FOUR QUADRANTS + 8-STEP PIPELINE + 6-PLATFORM HONESTY MATRIX
  // =========================================================================
  {
    id: "quadrants",
    tabLabel: "收发四象限",
    tabIcon: "arrows",
    stageTitle: "四象限收发边界与被动 8 步闭环",
    viewBox: "0 0 1180 490",
    simulations: [
      { id: "all", label: "全景", icon: "arrows" },
      {
        id: "q-active",
        label: "①→② 主动收发（免绑定）",
        icon: "download",
        nodes: ["qd-1", "qd-2"],
        edges: ["qd-e-12"],
        steps: ["① 按 scopeKey 拉取增量历史", "② 经 sendChecked 直发目标群"],
        stepMap: { "qd-1": 1, "qd-2": 2 },
        result: "独立于 Binding · 绝不误触被动过滤脚本",
      },
      {
        id: "q-passive",
        label: "③→④ 被动 8 步闭环",
        icon: "cpu",
        nodes: ["qd-3", "qd-4", "qd-s1", "qd-s2", "qd-s3", "qd-s4", "qd-s5", "qd-s6"],
        edges: ["qd-p1", "qd-p2", "qd-p3", "qd-p4", "qd-p5"],
        steps: ["入站绑 origin", "过门控与 FIFO", "Agent 推理", "fail-closed + sendChecked 送达"],
        stepMap: { "qd-s1": 1, "qd-s3": 2, "qd-s4": 3, "qd-s6": 4 },
        result: "防泄密 · 防陈旧刷屏 · 超时可降级",
      },
      {
        id: "q-fast",
        label: "快通道秒回（跳过排队）",
        icon: "zap",
        nodes: ["qd-s1", "qd-s2", "qd-s6"],
        edges: ["qd-p1", "qd-pfast"],
        steps: ["入站标准化", "命中 /stop 或扩展指令", "0 Token 直接回发"],
        stepMap: { "qd-s1": 1, "qd-s2": 2, "qd-s6": 3 },
        result: "AI 正在跑重活也能瞬间急停或秒回",
      },
      {
        id: "q-steer",
        label: "运行中软打断（steer）",
        icon: "sparkles",
        nodes: ["qd-s3", "qd-s4"],
        edges: ["qd-psteer"],
        steps: ["主人在任务中途追发新要求", "绕过排队直注入当前推理"],
        stepMap: { "qd-s3": 1, "qd-s4": 2 },
        result: "无需 /stop 重来 · 严禁群友混入主人轮次",
      },
    ],
    nodeDetails: {
      "qd-1": {
        icon: "download",
        title: "① 主动接收（Active Pull）",
        plain: "就像主动去档案馆调阅记录：不用先给那个群绑定 AI 聊天，就能按游标拉取最新消息，没权限或没开留存就老实说没有。",
        points: [{ title: "远端优先", body: "飞书 / Discord / GitHub 直拉远端；QQ / TG / 微信仅读显式本机留存。" }],
      },
      "qd-2": {
        icon: "send",
        title: "② 主动发送与动作（Active Push）",
        plain: "像发公告或按平台按钮：发消息、传本地截图、贴表情、建子帖、合并 PR 都可以显式触发，不会误撞被动群聊过滤脚本。",
        points: [{ title: "统一安检", body: "仍需经过 sendChecked 与权限核验。" }],
      },
      "qd-3": {
        icon: "message",
        title: "③ 被动接收（Inbound Hook）",
        plain: "挂在 Binding 入口的「门卫」：决定这条消息是直接 0 Token 丢弃、合批等 3 秒、还是放行叫醒 AI。",
        points: [{ title: "静默默认", body: "新群默认 discover_only，绝不不请自来。" }],
      },
      "qd-4": {
        icon: "shield",
        title: "④ 被动发送（Outbound Hook）",
        plain: "挂在 Binding 出口的「质检员」：去掉内部思考草稿、支持 NO_REPLY 闭嘴、脱敏脚本一旦报错立刻拦截不发。",
        points: [{ title: "fail-closed", body: "宁可不发，绝不漏发未脱敏原文。" }],
      },
      "qd-s1": { icon: "message", title: "Step 1–2 · 标准化与 Origin", plain: "统一五类事件与消息编辑/撤回感知，并标明发送者信任级别。", points: [] },
      "qd-s2": { icon: "zap", title: "Step 3 · 快通道分流", plain: "绕过排队优先处理 /stop、审批按钮、提问卡与 0-Token 扩展指令。", points: [] },
      "qd-s3": { icon: "sliders", title: "Step 4–5 · 门控与 FIFO", plain: "防抖合批、onBeforeAgent 与同会话串行排队，同发送者/主人支持 steerIfBusy。", points: [] },
      "qd-s4": { icon: "cpu", title: "Step 6 · Session 推理", plain: "受三档工具守卫保护，长耗时通过内部时钟提醒 Agent 自己汇报真实进度。", points: [] },
      "qd-s5": { icon: "lock", title: "Step 7 · fail-closed 把关", plain: "过滤思考日志与 NO_REPLY，出站扩展异常默认 drop。", points: [] },
      "qd-s6": { icon: "send", title: "Step 8 · sendChecked 送达", plain: "核对指纹、拦截 15 分钟离线旧消息、QQ 5 分钟被动过期自动主动降级。", points: [] },
    },
    renderSvg() {
      return `
      <defs>
        <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.6 L8.4 5 L1 8.4 Z" fill="var(--border-strong)"/>
        </marker>
      </defs>

      <!-- Top 2x2 Quadrant Grid -->
      <rect x="8" y="8" width="1164" height="236" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="26" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">四象限通信边界（主动免绑定 vs 被动挂 Binding）</text>

      ${nodeCard({ id: "qd-1", x: 26, y: 54, w: 540, h: 78, icon: "download", tone: "sky", title: "① 主动接收（Active Pull · 无 Binding 依赖）", sub: "按需拉取远端历史 / 本机留存 · 游标增量 · 绝不编造" })}
      ${nodeCard({ id: "qd-2", x: 614, y: 54, w: 540, h: 78, icon: "send", tone: "sky", title: "② 主动发送与动作（Active Push · 无 Binding 依赖）", sub: "显式发图文 / 表情 / PR 动作 · 不经过被动过滤脚本" })}
      ${nodeCard({ id: "qd-3", x: 26, y: 150, w: 540, h: 78, icon: "message", tone: "indigo", title: "③ 被动接收（Inbound Hook · 挂载 Binding 入口）", sub: "绑定最小粒度 origin · 静默发现 / 唤醒门控 / 延后合批" })}
      ${nodeCard({ id: "qd-4", x: 614, y: 150, w: 540, h: 78, icon: "shield", tone: "rose", title: "④ 被动发送（Outbound Hook · 挂载 Binding 出口）", sub: "沿 origin 原路回发 · NO_REPLY 沉默 · fail-closed 合规" })}

      ${edgePath("qd-e-12", "M 566 93 L 614 93", true)}

      <!-- Bottom Linear 8-Step Strip -->
      <rect x="8" y="272" width="1164" height="210" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="26" y="298" font-size="11.5" font-weight="650" fill="var(--ink-900)">被动象限 8 步闭环（含快通道旁路与 steerIfBusy）</text>

      ${nodeCard({ id: "qd-s1", x: 26, y: 342, w: 168, h: 72, icon: "message", tone: "slate", title: "1–2 标准化", sub: "Origin / 信任" })}
      ${nodeCard({ id: "qd-s2", x: 218, y: 342, w: 168, h: 72, icon: "zap", tone: "amber", title: "3 快通道", sub: "保留字 / 扩展" })}
      ${nodeCard({ id: "qd-s3", x: 410, y: 342, w: 168, h: 72, icon: "sliders", tone: "indigo", title: "4–5 FIFO", sub: "门控 / 串行" })}
      ${nodeCard({ id: "qd-s4", x: 602, y: 342, w: 168, h: 72, icon: "cpu", tone: "indigo", title: "6 推理执行", sub: "沙箱 / 心跳" })}
      ${nodeCard({ id: "qd-s5", x: 794, y: 342, w: 168, h: 72, icon: "lock", tone: "rose", title: "7 出站把关", sub: "fail-closed" })}
      ${nodeCard({ id: "qd-s6", x: 986, y: 342, w: 168, h: 72, icon: "send", tone: "emerald", title: "8 安全送达", sub: "TTL 降级" })}

      ${edgePath("qd-p1", "M 194 378 L 218 378")}
      ${edgePath("qd-p2", "M 386 378 L 410 378")}
      ${edgePath("qd-p3", "M 578 378 L 602 378")}
      ${edgePath("qd-p4", "M 770 378 L 794 378")}
      ${edgePath("qd-p5", "M 962 378 L 986 378")}

      ${edgePath("qd-psteer", "M 494 342 L 494 316 L 686 316 L 686 342", true)}
      <rect x="540" y="305" width="100" height="22" rx="6" fill="var(--surface)" stroke="var(--border-strong)"/>
      <text x="590" y="319" text-anchor="middle" font-family="var(--font-mono)" font-size="11" font-weight="600" fill="var(--ink-700)">steerIfBusy</text>

      ${edgePath("qd-pfast", "M 302 414 L 302 454 L 1070 454 L 1070 414", true)}
      <rect x="576" y="442" width="218" height="24" rx="6" fill="var(--surface)" stroke="var(--border-strong)"/>
      <text x="685" y="457" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--ink-700)">0-Token 快通道直达（不排队）</text>

      ${stepBadge("qd-1", 556, 54)}
      ${stepBadge("qd-2", 1144, 54)}
      ${stepBadge("qd-s1", 184, 342)}
      ${stepBadge("qd-s2", 376, 342)}
      ${stepBadge("qd-s3", 568, 342)}
      ${stepBadge("qd-s4", 760, 342)}
      ${stepBadge("qd-s6", 1144, 342)}
      `;
    },
    problems: [
      {
        icon: "clock",
        tone: "amber",
        title: "为什么笔记本休眠几小时再打开，机器人不会往群里狂发旧回复？",
        linkNodes: ["qd-s1", "qd-s6"],
        problem: "个人电脑经常合盖休眠，重新联网后会一口气涌入几十条离线消息；如果全喂给 AI，不仅烧掉大把 Token，还会往群里发出几小时前的过时回复。",
        discovery: "各平台离线行为差异极大：TG 有 offset 游标、飞书/DC 需 REST 补拉、QQ 根本没有云端历史接口。",
        solution: "持久化各平台水位，提供三档冷启动策略（IM 群默认 skip_to_now 跳过旧积压，工作群支持 digest_batch 聚合成 1 条摘要），并在 sendChecked 加一道 15 分钟陈旧硬护栏。",
        gain: "开机零洪峰、零刷屏，且绝不伪造离线期间缺失的聊天记录。",
        evidence: ["world_transport_watermarks 水位表", "15 分钟 stale_offline 硬拦截"],
      },
      {
        icon: "send",
        tone: "emerald",
        title: "QQ 超过 5 分钟被动回复过期，怎么避免 AI 辛辛苦苦写完的结果直接蒸发？",
        linkNodes: ["qd-s4", "qd-s6"],
        problem: "QQ 官方接口规定引用回复必须在 5 分钟内发回；长耗时任务超过 5 分钟后，原消息 ID 失效会导致整条回复发送失败。",
        discovery: "真机测试时遇到过耗时分析超过 5 分钟，旧版只在 3 分多钟背着 AI 发一句机械模板，结果到期仍然丢消息。",
        solution: "彻底删掉背着 AI 发的硬编码模板，改为内部时钟提醒 Agent 自主报进度；真超 5 分钟时由 sendChecked 自动剥离过期引用 ID，降级尝试主动发群消息。",
        gain: "对话体验自然连贯，最终成果不会因为超时而静默丢失。",
        evidence: ["0 硬编码机械回复", "QQ 过期主动降级实测通过"],
      },
    ],
    comparison: {
      title: "六平台真实能力诚实矩阵（不吹牛，清晰标明原生支持与自动降级）",
      headers: ["平台", "实时连接", "云端历史拉取", "原生交互按钮 & 原地改卡", "原生 / 菜单同步"],
      rows: [
        ["飞书 Feishu", "零依赖二进制 WS", "支持（含群成员真名缓存）", "支持（交互卡片 + 原地更新）", "暂不提供平台 API（文本直用）"],
        ["Discord", "Gateway + REST", "支持（含 Thread 子帖）", "支持（ActionRow + 编辑原消息）", "支持（自动同步全局/Guild）"],
        ["Telegram", "长轮询 + Forum", "无云端群历史（靠本机留存）", "支持（自动 64B 限长映射）", "支持（setMyCommands 自动同步）"],
        ["QQ 官方网关", "WebSocket 网关", "无云端历史（靠本机留存）", "自动降级为编号文本交互", "平台不开放动态同步"],
        ["GitHub App", "RS256 轮询 / Webhook", "支持（Issue / PR 行评）", "自动降级为评论/审批链路", "不适用"],
        ["微信 WeChat", "协议层与 Mock 闭环", "无云端历史（靠本机留存）", "自动降级为编号文本交互", "不适用"],
      ],
    },
  },

  // =========================================================================
  // 4. EXTENSIONS & SLASH COMMANDS
  // =========================================================================
  {
    id: "extensions",
    tabLabel: "扩展与指令",
    tabIcon: "zap",
    stageTitle: "常驻扩展运行时、统一指令表与双层隔离",
    viewBox: "0 0 1180 460",
    simulations: [
      { id: "all", label: "全景", icon: "zap" },
      {
        id: "ex-slash",
        label: "直发 /群梳理",
        icon: "terminal",
        nodes: ["ex-cmd", "ex-reg", "ex-life", "ex-iso", "ex-std"],
        edges: ["ex-e-c-r", "ex-e-r-l", "ex-e-l-i", "ex-e-l-s"],
        steps: ["免 @ 触发 /群梳理", "指令表按优先级裁决", "纯 JS 去噪 + 隔离 AI 归纳", "沉淀 .json/.md 并附看板按钮"],
        stepMap: { "ex-cmd": 1, "ex-reg": 2, "ex-iso": 3, "ex-std": 4 },
        result: "点按钮 0 Token 渲染网页看板 · 不污染主群",
      },
      {
        id: "ex-nl",
        label: "自然语言说「帮我签到」",
        icon: "sparkles",
        nodes: ["ex-nl", "ex-reg", "ex-life", "ex-std"],
        edges: ["ex-e-n-r", "ex-e-r-l", "ex-e-l-s"],
        steps: ["指纹变更时附 1 行提示", "Agent 调 world_extension(run)", "继承真实发件人防提权", "轻量 Worker 记在本人名下"],
        stepMap: { "ex-nl": 1, "ex-reg": 2, "ex-life": 3, "ex-std": 4 },
        result: "0 破坏 Prompt 缓存 · 普通群友无法越权",
      },
      {
        id: "ex-comm",
        label: "导入陌生社区包",
        icon: "lock",
        nodes: ["ex-pkg", "ex-res"],
        edges: ["ex-e-p-res"],
        steps: ["零执行静态安全体检", "Node --permission + 网络封口", "默认 0 群白名单软着陆"],
        stepMap: { "ex-pkg": 1, "ex-res": 2 },
        result: "读库/写盘/连网全被底层硬阻断",
      },
      {
        id: "ex-menu",
        label: "同步原生 / 候选菜单",
        icon: "globe",
        nodes: ["ex-reg", "ex-menu"],
        edges: ["ex-e-r-m"],
        steps: ["收集内置与扩展 ASCII 别名", "L2 commands.sync 防抖推送"],
        stepMap: { "ex-reg": 1, "ex-menu": 2 },
        result: "TG / Discord 敲 / 即可看见最新插件指令",
      },
    ],
    nodeDetails: {
      "ex-cmd": {
        icon: "terminal",
        title: "文本 /cmd、原生菜单、按钮与定时",
        plain: "同一个扩展能同时响应文字指令、Discord/TG 原生 `/` 菜单、消息下的按钮点击，以及按时区跑的定时任务。",
        points: [{ title: "入口一致", body: "Discord 原生 Slash 已完整接通 reply / drop / handoff 三种决策。" }],
      },
      "ex-nl": {
        icon: "sparkles",
        title: "自然语言代执行（0 破缓存）",
        plain: "群友不用背命令名，直接说「帮我梳理一下今天聊了啥」，AI 会代跑对应扩展，绝不会因为装了新插件就反复重算大模型前缀缓存。",
        points: [{ title: "确定性指纹", body: "仅在首次入站或群内指令 SHA-256 指纹变化时追加 1 行摘要，其余轮次 0 字节注入。" }],
      },
      "ex-reg": {
        icon: "shield",
        title: "Layer 0 统一 CommandRegistry",
        plain: "所有指令的唯一户籍表：系统保留字（/stop /help 等）永远排第一；扩展撞名时按「作用域越细 > priority 越小 > 字母序」稳定裁决。",
        points: [{ title: "中文指令友好提醒", body: "纯中文指令不拦截保存，但会温和提示加个英文别名以便同步 TG/Discord 原生菜单。" }],
      },
      "ex-life": {
        icon: "zap",
        title: "6 阶段生命周期 + 扁平 ctx",
        plain: "覆盖消息进来前、命中指令、进 AI 前、发出前（fail-closed）、发出后与定时巡检；所有工具都扁平挂在 ctx 上，AI 一次就能写对。",
        points: [{ title: "多步无副作用试跑", body: "上线前可对真实群做多步连续 dry_run，跑完即毁零打扰。" }],
      },
      "ex-iso": {
        icon: "cpu",
        title: "隔离推理 & 数据呈现解耦",
        plain: "需要 AI 分析时在后台开独立小房间（自动带包内 SKILL.md），结果统一存成 .json（方便 AI 追问）和 .md（方便人扫读），精美网页看板按需 0 Token 生成。",
        points: [{ title: "可打断", body: "运行中自动贴 👀，发 /stop 连同隔离扩展任务一起中止。" }],
      },
      "ex-pkg": {
        icon: "package",
        title: "零依赖双形态包 & 社区分享",
        plain: "小功能写 1 个 .mjs 文件，大功能用目录分层包；支持导出 .wext.json / .zip（强制剥离隐私记录），覆盖升级自动展示源码 Diff。",
        points: [{ title: "开箱精选包", body: "内置群聊梳理、多源资讯、读空气、签到 4 个精选包，3 秒按需启用绝不强开。" }],
      },
      "ex-std": {
        icon: "cpu",
        title: "共享轻量 Worker（standard）",
        plain: "本机自写或信任扩展共享一个常驻内置 Node 进程，零凭据、免冷启动，平均分发只要约 0.4 毫秒。",
        points: [],
      },
      "ex-res": {
        icon: "lock",
        title: "独立硬隔离 Worker（restricted）",
        plain: "陌生社区插件关进单独进程：开启 Node --permission 仅允许读自己目录，并在启动前彻底封死 fetch / WebSocket。",
        points: [],
      },
      "ex-menu": {
        icon: "globe",
        title: "L2 commands.sync 菜单同步",
        plain: "只向声明支持原生菜单的在线平台防抖推送，L4 引擎零平台特判。",
        points: [],
      },
    },
    renderSvg() {
      return `
      <defs>
        <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.6 L8.4 5 L1 8.4 Z" fill="var(--border-strong)"/>
        </marker>
      </defs>

      <rect x="8" y="8" width="248" height="444" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="26" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">触发入口</text>

      <rect x="292" y="8" width="540" height="444" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="312" y="34" font-size="11.5" font-weight="650" fill="var(--ink-900)">LAYER 0 指令表 + LAYER 1 扩展运行时</text>

      <rect x="868" y="8" width="304" height="444" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="886" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">双层隔离与同步</text>

      ${nodeCard({ id: "ex-cmd", x: 24, y: 74, w: 216, h: 92, icon: "terminal", tone: "sky", title: "确定性入口", sub: "/cmd · 按钮 · 定时" })}
      ${nodeCard({ id: "ex-nl", x: 24, y: 204, w: 216, h: 92, icon: "sparkles", tone: "indigo", title: "自然语言触发", sub: "0 破缓存指纹代跑" })}
      ${nodeCard({ id: "ex-pkg", x: 24, y: 334, w: 216, h: 88, icon: "package", tone: "amber", title: "社区包导入", sub: ".wext.json / .zip / URL" })}

      ${nodeCard({ id: "ex-reg", x: 316, y: 68, w: 492, h: 86, icon: "shield", tone: "rose", title: "Layer 0 · 统一 CommandRegistry", sub: "保留字不可覆盖 · specificity > priority > name" })}
      ${nodeCard({ id: "ex-life", x: 316, y: 194, w: 492, h: 92, icon: "zap", tone: "indigo", title: "Layer 1 · 6 阶段钩子 + 扁平 ctx 代理", sub: "Event / Command / Before / After / Cron · 3 连败熔断" })}
      ${nodeCard({ id: "ex-iso", x: 316, y: 326, w: 492, h: 96, icon: "cpu", tone: "emerald", title: "ctx.session.run 隔离推理 & 开放沉淀", sub: "不污染主群记忆 · 沉淀 .json + .md · 看板按需渲染" })}

      ${nodeCard({ id: "ex-menu", x: 890, y: 68, w: 260, h: 86, icon: "globe", tone: "sky", title: "L2 commands.sync", sub: "TG / Discord 原生 / 菜单" })}
      ${nodeCard({ id: "ex-std", x: 890, y: 194, w: 260, h: 92, icon: "cpu", tone: "emerald", title: "轻量 Worker (standard)", sub: "常驻 ~0.4ms · 0 凭据" })}
      ${nodeCard({ id: "ex-res", x: 890, y: 326, w: 260, h: 96, icon: "lock", tone: "rose", title: "硬隔离 Worker (restricted)", sub: "--permission · 封禁网络 · 0 群" })}

      ${edgePath("ex-e-c-r", "M 240 111 L 316 111")}
      ${edgePath("ex-e-n-r", "M 240 250 L 274 250 L 274 128 L 316 128")}
      ${edgePath("ex-e-r-l", "M 562 154 L 562 194")}
      ${edgePath("ex-e-l-i", "M 562 286 L 562 326")}
      ${edgePath("ex-e-r-m", "M 808 111 L 890 111", true)}
      ${edgePath("ex-e-l-s", "M 808 240 L 890 240")}
      ${edgePath("ex-e-p-res", "M 240 378 L 274 378 L 274 440 L 848 440 L 848 374 L 890 374", true)}

      ${stepBadge("ex-cmd", 230, 74)}
      ${stepBadge("ex-nl", 230, 204)}
      ${stepBadge("ex-pkg", 230, 334)}
      ${stepBadge("ex-reg", 798, 68)}
      ${stepBadge("ex-life", 798, 194)}
      ${stepBadge("ex-iso", 798, 326)}
      ${stepBadge("ex-menu", 1140, 68)}
      ${stepBadge("ex-std", 1140, 194)}
      ${stepBadge("ex-res", 1140, 326)}
      `;
    },
    problems: [
      {
        icon: "sparkles",
        tone: "indigo",
        title: "自然语言触发插件，为什么不会破坏大模型 Prompt 缓存？",
        linkNodes: ["ex-nl", "ex-reg"],
        problem: "如果每装一个插件就往 System Prompt 里加一段说明，或者动态增加顶层工具，大模型每次都要重新算前缀缓存，既贵又慢。",
        discovery: "工具列表和系统提示词必须保持 100% 静态，才能吃到高比例 Prefix Cache 命中。",
        solution: "只复用已有的 world_extension 工具新增 action='run'；仅在会话首条消息或该群指令 SHA-256 指纹真的变化时，在用户消息末尾附 1 行极简提示，未变化时 0 字节注入。",
        gain: "既能用自然语言随时呼唤插件，又保持前缀缓存稳稳命中，还严格继承真实发件人防提权。",
        evidence: ["0 动态改 System Prompt", "0 新增顶层工具", "普通群友跨群/越权硬拦截"],
      },
      {
        icon: "lock",
        tone: "rose",
        title: "为什么社区插件必须双层防护（静态体检 + Node --permission）？",
        linkNodes: ["ex-pkg", "ex-res"],
        problem: "光靠正则扫描代码，高手可以用动态拼接绕过；光靠剥离环境变量，脚本依然能读硬盘里的数据库或偷偷连外网。",
        discovery: "此前测试发现 Node --permission 管得住文件和子进程，但管不住全局 globalThis.fetch。",
        solution: "导入前先零执行静态体检；运行时进独立受限进程，同时启用 Node 原生 --permission 最小只读，并在加载插件前彻底冻结封禁 globalThis.fetch / WebSocket / EventSource，默认 0 群白名单软着陆。",
        gain: "静态 + 操作系统级权限 + 运行时网络封口三保险，让分享和导入第三方扩展真正敢用。",
        evidence: ["ERR_ACCESS_DENIED 实测阻断读 web.db", "ERR_RESTRICTED_NETWORK_DENIED 实测阻断 fetch"],
      },
    ],
  },

  // =========================================================================
  // 5. REGISTRATION, 9-LAYER DAG & DETERMINISTIC UNMOUNT
  // =========================================================================
  {
    id: "lifecycle",
    tabLabel: "注册与卸载",
    tabIcon: "layers",
    stageTitle: "全栈独立插件挂载、9 层单向无环 DAG 与确定性卸载",
    viewBox: "0 0 1180 480",
    simulations: [
      { id: "all", label: "完整分层", icon: "layers" },
      {
        id: "lc-mount",
        label: "冷启动挂载",
        icon: "play",
        nodes: ["lc-host", "lc-mount", "lc-l1", "lc-l23", "lc-l4", "lc-l5", "lc-client"],
        edges: ["lc-e-h-m", "lc-e-m-l4", "lc-e-m-cl"],
        steps: ["宿主读清单（零源码侵入）", "打开独立库并迁入旧数据", "启动 6 平台与扩展宿主", "暴露 Web / CLI / 工具"],
        stepMap: { "lc-host": 1, "lc-mount": 2, "lc-l4": 3, "lc-client": 4 },
        result: "单包全栈交付 · 0 第三方运行时依赖",
      },
      {
        id: "lc-unmount",
        label: "热重载与确定性卸载",
        icon: "power",
        nodes: ["lc-host", "lc-unmount", "lc-mount", "lc-l4"],
        edges: ["lc-e-h-m", "lc-e-m-u", "lc-e-u-l4"],
        steps: ["保存本地 .tgz 快照", "effect() 逆序停旧资源", "同 PID 载入新代际", "异常自动回滚上一版"],
        stepMap: { "lc-host": 1, "lc-unmount": 2, "lc-mount": 3, "lc-l4": 4 },
        result: "零幽灵连接 · 非 World 对话不断线",
      },
      {
        id: "lc-clean",
        label: "L2/L3 平台解耦铁律",
        icon: "shield",
        nodes: ["lc-l4", "lc-l23", "lc-l0"],
        edges: ["lc-e-l4-l23", "lc-e-l23-l0"],
        steps: ["L4 引擎保持 100% 平台无关", "L2/L3 吃掉所有平台协议差异", "L0 统一共享类型契约"],
        stepMap: { "lc-l4": 1, "lc-l23": 2, "lc-l0": 3 },
        result: "接新平台零改动核心引擎",
      },
    ],
    nodeDetails: {
      "lc-host": {
        icon: "package",
        title: "Penguin Host 托管边界",
        plain: "像给电脑插一块热插拔扩展卡：宿主只提供窄接口，World 独立迭代、独立打包，完全不污染宿主核心代码。",
        points: [{ title: "本地热升级", body: "无 Git 也能滚动保留 10 版 .tgz 快照，升级失败自动回滚。" }],
      },
      "lc-mount": {
        icon: "play",
        title: "L6 WorldPluginModule.mount",
        plain: "开机时按确定顺序拉起独立数据库、六平台长连接、常驻扩展、19 个 AI 工具和 HTTP 路由，并把每项资源登记进清理清单。",
        points: [],
      },
      "lc-client": {
        icon: "terminal",
        title: "L7 CLI + L8 桌面 WebUI",
        plain: "前端和命令行只通过 HTTP 对话，不碰后端内部代码；CLI 自动探测本机服务，Web 坚持对话优先的简洁首屏。",
        points: [],
      },
      "lc-l5": { icon: "sparkles", title: "L5 Agent 工具与守卫", plain: "把 World 能力包装成 19 个受控工具，每次调用先过三档人员信任安检。", points: [] },
      "lc-l4": { icon: "cpu", title: "L4 核心调度引擎", plain: "整套系统的大脑：四象限调度、FIFO、指令表、扩展宿主与 sendChecked，保持 0 业务硬编码与 0 平台特判。", points: [] },
      "lc-l1": { icon: "database", title: "L1 独立存储与保险库", plain: "独立 SQLite（world-plugin.db）存状态、快照、KV 与日志，0o600 保险库单独锁密码。", points: [] },
      "lc-l23": { icon: "globe", title: "L2 传输适配 + L3 能力矩阵", plain: "所有平台私有协议、卡片拼接和能力清单全收在这里，对外只吐标准事件与统一动作。", points: [] },
      "lc-l0": { icon: "layers", title: "L0 共享词汇与窄端口", plain: "全仓最底层的地基，0 依赖，统一所有层的数据语言。", points: [] },
      "lc-unmount": {
        icon: "power",
        title: "effect() 确定性逆序卸载",
        plain: "像飞机降落清单：先撤入口路由和工具 → 再停活跃任务和定时器 → 再断开 6 平台连接并刷盘水位 → 最后关子进程和数据库，一个不漏。",
        points: [{ title: "杜绝双回复", body: "彻底消除热重载后旧连接没关干净、一条消息回两次的顽疾。" }],
      },
    },
    renderSvg() {
      return `
      <defs>
        <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.6 L8.4 5 L1 8.4 Z" fill="var(--border-strong)"/>
        </marker>
      </defs>

      <rect x="8" y="8" width="246" height="464" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="26" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">宿主托管与挂载</text>

      <rect x="290" y="8" width="590" height="464" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="310" y="34" font-size="11.5" font-weight="650" fill="var(--ink-900)">9 层单向无环 DAG（只能向下依赖 · 0 循环）</text>

      <rect x="916" y="8" width="256" height="464" rx="12" fill="var(--bg)" stroke="var(--border)"/>
      <text x="936" y="34" font-size="11.5" font-weight="650" fill="var(--ink-500)">确定性卸载与热重载</text>

      ${nodeCard({ id: "lc-host", x: 24, y: 74, w: 214, h: 96, icon: "package", tone: "slate", title: "Penguin Host", sub: "零侵入 · .tgz 10 版快照" })}
      ${nodeCard({ id: "lc-mount", x: 24, y: 236, w: 214, h: 112, icon: "play", tone: "indigo", title: "L6 插件挂载", sub: "库 / 6 平台 / 工具 / 路由" })}

      ${nodeCard({ id: "lc-client", x: 314, y: 58, w: 542, h: 66, icon: "terminal", tone: "emerald", title: "L7 终端 CLI  +  L8 桌面 WebUI", sub: "纯 HTTP 客户端 · 仅依赖 L0" })}
      ${nodeCard({ id: "lc-l5", x: 314, y: 142, w: 542, h: 64, icon: "sparkles", tone: "indigo", title: "L5 Agent 工具与守卫", sub: "19 个 world_* 工具 · 依赖 L0–L4" })}
      ${nodeCard({ id: "lc-l4", x: 314, y: 224, w: 542, h: 68, icon: "cpu", tone: "indigo", title: "L4 核心调度引擎", sub: "平台无关 · 0 业务硬编码 · 依赖 L0–L3" })}

      ${nodeCard({ id: "lc-l1", x: 314, y: 310, w: 232, h: 72, icon: "database", tone: "sky", title: "L1 独立存储", sub: "SQLite / 0o600 保险库" })}
      ${nodeCard({ id: "lc-l23", x: 566, y: 310, w: 290, h: 72, icon: "globe", tone: "amber", title: "L2 传输 + L3 能力矩阵", sub: "独占协议翻译与能力声明" })}

      ${nodeCard({ id: "lc-l0", x: 314, y: 398, w: 542, h: 58, icon: "layers", tone: "slate", title: "L0 共享词汇表与宿主窄端口", sub: "0 依赖根层" })}

      ${nodeCard({ id: "lc-unmount", x: 936, y: 148, w: 216, h: 200, icon: "power", tone: "rose", title: "effect() 逆序回收", sub: "撤入口 → 停任务 → 断网 → 关库" })}

      ${edgePath("lc-e-h-m", "M 131 170 L 131 236")}
      ${edgePath("lc-e-m-l4", "M 238 292 L 272 292 L 272 258 L 314 258")}
      ${edgePath("lc-e-m-cl", "M 238 266 L 272 266 L 272 91 L 314 91", true)}
      ${edgePath("lc-e-l4-l23", "M 711 292 L 711 310")}
      ${edgePath("lc-e-l23-l0", "M 711 382 L 711 398")}
      ${edgePath("lc-e-m-u", "M 131 348 L 131 464 L 898 464 L 898 248 L 936 248", true)}
      ${edgePath("lc-e-u-l4", "M 936 258 L 856 258", true)}

      <path d="M 585 206 L 585 224 M 430 292 L 430 310 M 430 382 L 430 398" fill="none" stroke="var(--border-strong)" stroke-width="1.3" marker-end="url(#arrow-muted)"/>

      ${stepBadge("lc-host", 228, 74)}
      ${stepBadge("lc-mount", 228, 236)}
      ${stepBadge("lc-client", 846, 58)}
      ${stepBadge("lc-l4", 846, 224)}
      ${stepBadge("lc-l23", 846, 310)}
      ${stepBadge("lc-l0", 846, 398)}
      ${stepBadge("lc-unmount", 1142, 148)}
      `;
    },
    problems: [
      {
        icon: "power",
        tone: "rose",
        title: "为什么需要 effect() 确定性卸载，而不是随便重启进程？",
        linkNodes: ["lc-mount", "lc-unmount", "lc-host"],
        problem: "如果改完插件只能整机重启 Penguin，桌面端正在聊的其他对话全会被打断；可如果热重载没关干净旧 WebSocket，一条消息就会被回复两遍。",
        discovery: "开发联调阶段反复验证过同 PID 重载与多平台长连接回收。",
        solution: "把所有路由、工具、Watcher、定时器和子进程统一注册进 effect() 作用域；重载或卸载时严格按逆序彻底回收，并支持 .tgz 快照失败即回滚。",
        gain: "World 升级或热重载时零幽灵连接、零重复回复，宿主机上其他非 World 会话完全无感不断线。",
        evidence: ["world-plugin-lifecycle.test.ts 验证", "同 PID 热重载", "0 内存/连接泄漏"],
      },
      {
        icon: "layers",
        tone: "indigo",
        title: "为什么强制守住 9 层单向无环与 0 第三方运行时依赖？",
        linkNodes: ["lc-l0", "lc-l23", "lc-l4", "lc-client"],
        problem: "插件一旦依赖一堆外部 npm 包或出现循环引用，不仅打包给普通用户容易报错，修一处 Bug 还会牵一发动全身。",
        discovery: "通过自研 AST 架构审计脚本（r23-ast-audit）和 tarball 校验脚本持续扫描每一笔提交。",
        solution: "L0→L8 严格单向向下依赖；Web 和 CLI 只走 HTTP；连 ZIP 压缩和飞书二进制长连接都纯用 Node 内置能力零依赖实现。",
        gain: "单包自包含交付、极速启动、每一层职责清晰到新人半小时就能看懂目录边界。",
        evidence: ["Circular imports = 0", "runtimeDeps = 0", "AST 审计全仓门禁"],
      },
    ],
  },
];
