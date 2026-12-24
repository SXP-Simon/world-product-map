import { arrowMarkerDefs, edgePath, nodeCard, stepBadge, zoneBox } from "../diagram-helpers.js";

export const lifecyclePage = {
  id: "lifecycle",
  tabLabel: "架构与卸载",
  tabIcon: "layers",
  stageTitle: "全栈独立插件挂载、9 层单向无环结构与确定性卸载",
  viewBox: "0 0 1180 480",
  simulations: [
    { id: "all", label: "完整分层", icon: "layers" },
    {
      id: "lc-mount",
      label: "冷启动挂载",
      icon: "play",
      nodes: ["lc-host", "lc-mount", "lc-l1", "lc-l23", "lc-l4", "lc-l5", "lc-client"],
      edges: ["lc-e-h-m", "lc-e-m-l4", "lc-e-m-cl"],
      steps: [
        { node: "lc-host", label: "宿主读清单（零源码侵入）" },
        { node: "lc-mount", label: "打开独立库并迁入旧数据" },
        { node: "lc-l4", label: "启动 6 平台与常驻扩展" },
        { node: "lc-client", label: "暴露 Web / CLI / 工具" },
      ],
      result: "单包全栈交付 · 0 第三方运行时依赖",
    },
    {
      id: "lc-unmount",
      label: "热重载与确定性卸载",
      icon: "power",
      nodes: ["lc-host", "lc-unmount", "lc-mount", "lc-l4"],
      edges: ["lc-e-h-m", "lc-e-m-u", "lc-e-u-l4"],
      steps: [
        { node: "lc-host", label: "保存本地安装包快照" },
        { node: "lc-unmount", label: "按逆序彻底回收旧资源" },
        { node: "lc-mount", label: "同进程载入新代际模块" },
        { node: "lc-l4", label: "加载失败自动回滚上一版" },
      ],
      result: "零幽灵连接 · 非 World 对话不断线",
    },
    {
      id: "lc-clean",
      label: "L2 / L3 平台解耦铁律",
      icon: "shield",
      nodes: ["lc-l4", "lc-l23", "lc-l0"],
      edges: ["lc-e-l4-l23", "lc-e-l23-l0"],
      steps: [
        { node: "lc-l4", label: "核心引擎保持 100% 平台无关" },
        { node: "lc-l23", label: "传输层与能力层吃掉协议差异" },
        { node: "lc-l0", label: "共享词汇表统一数据语言" },
      ],
      result: "接入新平台零改动核心引擎",
    },
  ],
  nodeDetails: {
    "lc-host": {
      icon: "package",
      title: "Penguin Host 托管边界",
      plain: "像给电脑插一块热插拔扩展卡：宿主只提供窄接口，World 独立迭代、独立打包，完全不污染宿主核心代码。",
      points: [{ title: "本地热升级", body: "无 Git 也能滚动保留历史快照，升级失败自动回滚。" }],
    },
    "lc-mount": {
      icon: "play",
      title: "L6 插件挂载入口",
      plain: "开机时按确定顺序拉起独立数据库、六平台长连接、常驻扩展、全部 AI 工具和 HTTP 路由，并把每项资源登记进清理清单。",
      points: [],
    },
    "lc-client": {
      icon: "terminal",
      title: "L7 CLI + L8 桌面 WebUI",
      plain: "前端和命令行只通过 HTTP 对话，不碰后端内部代码；CLI 自动探测本机服务，Web 坚持对话优先的简洁首屏。",
      points: [],
    },
    "lc-l5": {
      icon: "sparkles",
      title: "L5 Agent 工具与信任守卫",
      plain: "把 World 能力包装成一组受控工具，每次调用先过三档人员信任安检，严防群友越权操作本机。",
      points: [],
    },
    "lc-l4": {
      icon: "cpu",
      title: "L4 核心调度引擎",
      plain: "整套系统的大脑：四象限调度、有序排队、指令表、扩展宿主与安全复核，保持 0 业务硬编码与 0 平台特判。",
      points: [],
    },
    "lc-l1": {
      icon: "database",
      title: "L1 独立存储与加密保险库",
      plain: "独立插件数据库存状态、多文件快照、隔离 KV 与持久化日志，独立受限权限保险库单独锁密钥。",
      points: [],
    },
    "lc-l23": {
      icon: "globe",
      title: "L2 传输适配 + L3 能力矩阵",
      plain: "所有平台私有协议、卡片拼接和能力清单全收在这里，对外只吐标准事件与统一动作。",
      points: [],
    },
    "lc-l0": {
      icon: "layers",
      title: "L0 共享词汇与宿主窄端口",
      plain: "全仓最底层的地基，零外部依赖，统一所有层的数据语言。",
      points: [],
    },
    "lc-unmount": {
      icon: "power",
      title: "确定性逆序清理",
      plain: "像飞机降落清单：先撤入口路由和工具 → 再停活跃任务、排空后台旁听与定时器 → 再断开 6 平台连接并刷盘水位 → 最后关子进程和数据库，一个不漏。",
      points: [{ title: "杜绝双回复", body: "彻底消除热重载后旧连接没关干净、一条消息回两次的顽疾。" }],
    },
  },
  renderSvg() {
    return `
      ${arrowMarkerDefs()}
      ${zoneBox({ x: 8, y: 8, w: 246, h: 464, label: "宿主托管与挂载" })}
      ${zoneBox({ x: 290, y: 8, w: 590, h: 464, label: "9 层单向无环结构（只能向下依赖 · 0 循环）", emphasized: true })}
      ${zoneBox({ x: 916, y: 8, w: 256, h: 464, label: "确定性卸载与热重载" })}

      ${nodeCard({ id: "lc-host", x: 24, y: 74, w: 214, h: 96, icon: "package", title: "Penguin Host", sub: "零侵入 · 本地快照回滚" })}
      ${nodeCard({ id: "lc-mount", x: 24, y: 236, w: 214, h: 112, icon: "play", title: "L6 插件挂载", sub: "库 / 6 平台 / 工具 / 路由" })}

      ${nodeCard({ id: "lc-client", x: 314, y: 58, w: 542, h: 66, icon: "terminal", title: "L7 终端 CLI  +  L8 桌面 WebUI", sub: "纯 HTTP 客户端 · 仅依赖 L0" })}
      ${nodeCard({ id: "lc-l5", x: 314, y: 142, w: 542, h: 64, icon: "sparkles", title: "L5 Agent 工具与守卫", sub: "三档信任拦截 · 依赖 L0–L4" })}
      ${nodeCard({ id: "lc-l4", x: 314, y: 224, w: 542, h: 68, icon: "cpu", title: "L4 核心调度引擎", sub: "平台无关 · 0 业务硬编码 · 依赖 L0–L3" })}

      ${nodeCard({ id: "lc-l1", x: 314, y: 310, w: 232, h: 72, icon: "database", title: "L1 独立存储", sub: "独立库 / 加密凭据库" })}
      ${nodeCard({ id: "lc-l23", x: 566, y: 310, w: 290, h: 72, icon: "globe", title: "L2 传输 + L3 能力矩阵", sub: "独占协议翻译与能力声明" })}

      ${nodeCard({ id: "lc-l0", x: 314, y: 398, w: 542, h: 58, icon: "layers", title: "L0 共享词汇表与宿主窄端口", sub: "0 依赖根层" })}

      ${nodeCard({ id: "lc-unmount", x: 936, y: 148, w: 216, h: 200, icon: "power", title: "确定性逆序清理", sub: "撤入口 → 停任务 → 断网 → 关库" })}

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
      title: "为什么需要确定性逆序卸载，而不是随便重启进程？",
      linkNodes: ["lc-mount", "lc-unmount", "lc-host"],
      problem: "如果改完插件只能整机重启 Penguin，桌面端正在聊的其他对话全会被打断；可如果热重载没关干净旧长连接，一条消息就会被回复两遍。",
      discovery: "在多平台长连接和常驻子进程并存的场景下，任何一处资源漏释放都会留下幽灵监听。",
      solution: "把所有路由、工具、监听器和子进程统一登记到清理作用域；重载或卸载时严格按逆序彻底回收，并支持快照失败即自动回滚。",
      gain: "World 升级或热重载时零幽灵连接、零重复回复，宿主机上其他非 World 会话完全无感不断线。",
      evidence: ["同进程代际热重载", "失败自动回滚快照", "零内存与连接泄漏"],
    },
    {
      icon: "layers",
      title: "为什么强制守住 9 层单向无环与 0 第三方运行时依赖？",
      linkNodes: ["lc-l0", "lc-l23", "lc-l4", "lc-client"],
      problem: "插件一旦依赖一堆外部 npm 包或出现循环引用，不仅打包给普通用户容易报错，修一处 Bug 还会牵一发动全身。",
      discovery: "通过持续运行的自动化架构审计与真实发布包验证，把边界约束从口头约定变成硬门禁。",
      solution: "L0→L8 严格单向向下依赖；Web 和 CLI 只走 HTTP；连 ZIP 压缩和飞书二进制长连接都纯用内置运行时能力零依赖实现。",
      gain: "单包自包含交付、极速启动、每一层职责清晰到新人半小时就能看懂目录边界。",
      evidence: ["0 循环依赖", "0 第三方运行时依赖", "全仓架构门禁持续守护"],
    },
  ],
};
