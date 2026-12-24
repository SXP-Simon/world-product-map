import { arrowMarkerDefs, edgePath, nodeCard, stepBadge, zoneBox } from "../diagram-helpers.js";

export const quadrantsPage = {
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
      steps: [
        { node: "qd-1", label: "① 按 scopeKey 拉取增量历史" },
        { node: "qd-2", label: "② 经安全复核直发目标群" },
      ],
      result: "独立于 Binding · 绝不误触被动过滤脚本",
    },
    {
      id: "q-passive",
      label: "③→④ 被动 8 步闭环",
      icon: "cpu",
      nodes: ["qd-3", "qd-4", "qd-s1", "qd-s2", "qd-s3", "qd-s4", "qd-s5", "qd-s6"],
      edges: ["qd-p1", "qd-p2", "qd-p3", "qd-p4", "qd-p5"],
      steps: [
        { node: "qd-s1", label: "入站绑 origin 并前置留痕" },
        { node: "qd-s3", label: "过门控与有序排队" },
        { node: "qd-s4", label: "Agent 推理与自然心跳" },
        { node: "qd-s6", label: "fail-closed 复核送达" },
      ],
      result: "防泄密 · 防陈旧刷屏 · 超时可降级",
    },
    {
      id: "q-fast",
      label: "快通道秒回（跳过排队）",
      icon: "zap",
      nodes: ["qd-s1", "qd-s2", "qd-s6"],
      edges: ["qd-p1", "qd-pfast"],
      steps: [
        { node: "qd-s1", label: "入站标准化与历史留痕" },
        { node: "qd-s2", label: "命中 /stop 或扩展指令" },
        { node: "qd-s6", label: "0 Token 直接回发" },
      ],
      result: "AI 正在跑重活也能瞬间急停或秒回",
    },
    {
      id: "q-steer",
      label: "运行中软打断（中途插话）",
      icon: "sparkles",
      nodes: ["qd-s3", "qd-s4"],
      edges: ["qd-psteer"],
      steps: [
        { node: "qd-s3", label: "主人在任务中途追发新要求" },
        { node: "qd-s4", label: "绕过排队直接注入当前推理" },
      ],
      result: "无需 /stop 重来 · 严禁群友混入主人轮次",
    },
  ],
  nodeDetails: {
    "qd-1": {
      icon: "download",
      title: "① 主动接收（Active Pull）",
      plain: "就像主动去档案馆调阅记录：不用先给那个群绑定 AI 聊天，就能按游标拉取最新消息，没权限或没开留存就老实说没有。",
      points: [{ title: "远端优先", body: "飞书 / Discord / GitHub 直拉远端并补齐真名；QQ / TG / 微信仅读显式本机留存。" }],
    },
    "qd-2": {
      icon: "send",
      title: "② 主动发送与动作（Active Push）",
      plain: "像发公告或按平台按钮：发消息、传本地截图、贴表情、建子帖、合并 PR 都可以显式触发，不会误撞被动群聊过滤脚本。",
      points: [{ title: "统一安检", body: "仍需经过账号指纹复核与人员信任核验。" }],
    },
    "qd-3": {
      icon: "message",
      title: "③ 被动接收（Inbound Hook）",
      plain: "挂在 Binding 入口的「门卫」：决定这条消息是直接 0 Token 丢弃、合批等 3 秒、还是放行叫醒 AI。",
      points: [
        { title: "静默默认", body: "新群默认仅发现不插话，绝不不请自来。" },
        { title: "普通发言先留痕", body: "普通群消息在进扩展前即落入本机历史，扩展拦截也不会导致聊天记录丢失。" },
      ],
    },
    "qd-4": {
      icon: "shield",
      title: "④ 被动发送（Outbound Hook）",
      plain: "挂在 Binding 出口的「质检员」：去掉内部思考草稿、支持静默不发、脱敏脚本一旦报错立刻拦截不发。",
      points: [{ title: "fail-closed", body: "宁可不发，绝不漏发未脱敏原文。" }],
    },
    "qd-s1": {
      icon: "message",
      title: "Step 1–2 · 标准化、Origin 与前置留痕",
      plain: "统一五类事件与消息编辑 / 撤回感知，标明发送者信任级别，并把已绑定群的普通发言先写入本机历史。",
      points: [{ title: "斜杠指令不污染历史", body: "/stop、/help 等控制与命令调用不混入群聊上下文。" }],
    },
    "qd-s2": {
      icon: "zap",
      title: "Step 3 · 快通道分流与异步旁听",
      plain: "绕过排队优先处理 /stop、审批按钮、提问卡与 0-Token 扩展指令；旁听扩展直接派到后台异步运行，0 毫秒放行主流程。",
      points: [],
    },
    "qd-s3": {
      icon: "sliders",
      title: "Step 4–5 · 门控与有序排队",
      plain: "防抖合批、入站前钩子与同会话串行排队；同一发送者或授权主人追发时支持运行中软打断。",
      points: [],
    },
    "qd-s4": {
      icon: "cpu",
      title: "Step 6 · Session 推理与自然心跳",
      plain: "受三档工具守卫保护，长耗时通过内部时钟提醒 Agent 自己汇报真实进度，绝不背着 AI 发机械模板句。",
      points: [],
    },
    "qd-s5": {
      icon: "lock",
      title: "Step 7 · fail-closed 出站把关",
      plain: "过滤思考日志与静默回复标记，出站扩展或过滤脚本异常默认拦截不发，防止敏感信息外泄。",
      points: [],
    },
    "qd-s6": {
      icon: "send",
      title: "Step 8 · 安全复核送达",
      plain: "核对账号指纹、拦截 15 分钟离线旧消息、QQ 5 分钟被动过期自动主动降级，并记录外发图 / 文消息 ID 供后续引用反查。",
      points: [],
    },
  },
  renderSvg() {
    return `
      ${arrowMarkerDefs()}
      ${zoneBox({ x: 8, y: 8, w: 1164, h: 236, label: "四象限通信边界（主动免绑定 vs 被动挂 Binding）" })}

      ${nodeCard({ id: "qd-1", x: 26, y: 54, w: 540, h: 78, icon: "download", title: "① 主动接收（Active Pull · 无 Binding 依赖）", sub: "按需拉取远端历史 / 本机留存 · 游标增量 · 绝不编造" })}
      ${nodeCard({ id: "qd-2", x: 614, y: 54, w: 540, h: 78, icon: "send", title: "② 主动发送与动作（Active Push · 无 Binding 依赖）", sub: "显式发图文 / 表情 / PR 动作 · 不经过被动过滤脚本" })}
      ${nodeCard({ id: "qd-3", x: 26, y: 150, w: 540, h: 78, icon: "message", title: "③ 被动接收（Inbound Hook · 挂载 Binding 入口）", sub: "绑定最小粒度 origin · 普通消息前置留痕 · 唤醒与合批" })}
      ${nodeCard({ id: "qd-4", x: 614, y: 150, w: 540, h: 78, icon: "shield", title: "④ 被动发送（Outbound Hook · 挂载 Binding 出口）", sub: "沿 origin 原路回发 · 静默出口 · fail-closed 合规" })}

      ${edgePath("qd-e-12", "M 566 93 L 614 93", true)}

      ${zoneBox({ x: 8, y: 272, w: 1164, h: 210, label: "被动象限 8 步闭环（含快通道旁路与中途软打断）", emphasized: true })}

      ${nodeCard({ id: "qd-s1", x: 26, y: 342, w: 168, h: 72, icon: "message", title: "1–2 标准化", sub: "Origin / 前置留痕" })}
      ${nodeCard({ id: "qd-s2", x: 218, y: 342, w: 168, h: 72, icon: "zap", title: "3 快通道", sub: "保留字 / 异步旁听" })}
      ${nodeCard({ id: "qd-s3", x: 410, y: 342, w: 168, h: 72, icon: "sliders", title: "4–5 排队", sub: "门控 / 同群串行" })}
      ${nodeCard({ id: "qd-s4", x: 602, y: 342, w: 168, h: 72, icon: "cpu", title: "6 推理执行", sub: "沙箱 / 自然心跳" })}
      ${nodeCard({ id: "qd-s5", x: 794, y: 342, w: 168, h: 72, icon: "lock", title: "7 出站把关", sub: "fail-closed" })}
      ${nodeCard({ id: "qd-s6", x: 986, y: 342, w: 168, h: 72, icon: "send", title: "8 安全送达", sub: "超时降级 / 索引" })}

      ${edgePath("qd-p1", "M 194 378 L 218 378")}
      ${edgePath("qd-p2", "M 386 378 L 410 378")}
      ${edgePath("qd-p3", "M 578 378 L 602 378")}
      ${edgePath("qd-p4", "M 770 378 L 794 378")}
      ${edgePath("qd-p5", "M 962 378 L 986 378")}

      ${edgePath("qd-psteer", "M 494 342 L 494 316 L 686 316 L 686 342", true)}
      <rect x="536" y="305" width="108" height="22" rx="6" fill="var(--surface)" stroke="var(--border-strong)"/>
      <text x="590" y="319" text-anchor="middle" font-size="11" font-weight="600" fill="var(--ink-700)">中途软打断</text>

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
      title: "为什么笔记本休眠几小时再打开，机器人不会往群里狂发旧回复？",
      linkNodes: ["qd-s1", "qd-s6"],
      problem: "个人电脑经常合盖休眠，重新联网后会一口气涌入几十条离线消息；如果全喂给 AI，不仅烧掉大把 Token，还会往群里发出几小时前的过时回复。",
      discovery: "各平台离线行为差异极大：TG 有游标、飞书 / DC 需接口补拉、QQ 根本没有云端历史接口。",
      solution: "持久化各平台离线水位，提供三档冷启动策略（IM 群默认跳过旧积压，工作群支持聚合成 1 条摘要），并在发送复核加一道 15 分钟陈旧硬护栏。",
      gain: "开机零洪峰、零刷屏，且绝不伪造离线期间缺失的聊天记录。",
      evidence: ["持久化平台水位游标", "15 分钟陈旧离线硬拦截"],
    },
    {
      icon: "send",
      title: "QQ 超过 5 分钟被动回复过期，怎么避免 AI 写完的结果直接蒸发？",
      linkNodes: ["qd-s4", "qd-s6"],
      problem: "QQ 官方接口规定引用回复必须在 5 分钟内发回；长耗时任务超过 5 分钟后，原消息 ID 失效会导致整条回复发送失败。",
      discovery: "真机测试遇到耗时分析超过 5 分钟时，旧版只在 3 分多钟背着 AI 发一句机械模板，结果到期仍然丢消息。",
      solution: "彻底删掉背着 AI 发的硬编码模板，改为内部时钟提醒 Agent 自主报进度；真超 5 分钟时自动剥离过期引用 ID，降级尝试主动发群消息。",
      gain: "对话体验自然连贯，最终成果不会因为超时而静默丢失。",
      evidence: ["0 硬编码机械回复", "QQ 过期主动降级实测通过"],
    },
  ],
  comparison: {
    title: "六平台真实能力诚实矩阵（原生支持与自动降级一览）",
    headers: ["平台", "实时连接", "云端历史拉取", "原生交互按钮 & 原地改卡", "原生 / 菜单同步"],
    rows: [
      ["飞书 Feishu", "零依赖二进制长连接", "支持（含群成员真名缓存）", "支持（交互卡片 + 原地更新）", "暂不提供平台 API（文本直用）"],
      ["Discord", "Gateway + REST", "支持（含 Thread 子帖）", "支持（原生按钮 + 编辑原消息）", "支持（自动同步全局 / 频道）"],
      ["Telegram", "长轮询 + Forum 话题", "无云端群历史（靠本机留存）", "支持（自动 64 字节短令牌映射）", "支持（setMyCommands 自动同步）"],
      ["QQ 官方网关", "WebSocket 网关", "无云端历史（靠本机留存）", "自动降级为编号文本交互", "平台不开放动态同步"],
      ["GitHub App", "轮询 + Webhook", "支持（Issue / PR 行评）", "自动降级为评论 / 审批链路", "不适用"],
      ["微信 WeChat", "协议层与 Mock 闭环", "无云端历史（靠本机留存）", "自动降级为编号文本交互", "不适用"],
    ],
  },
};
