import { arrowMarkerDefs, edgePath, nodeCard, stepBadge, zoneBox } from "../diagram-helpers.js";

export const extensionsPage = {
  id: "extensions",
  tabLabel: "扩展与指令",
  tabIcon: "zap",
  stageTitle: "常驻扩展运行时、统一指令表、多文件版本演进与双层隔离",
  viewBox: "0 0 1180 460",
  simulations: [
    { id: "all", label: "全景", icon: "zap" },
    {
      id: "ex-slash",
      label: "直发 /群梳理",
      icon: "terminal",
      nodes: ["ex-cmd", "ex-reg", "ex-life", "ex-iso", "ex-std"],
      edges: ["ex-e-c-r", "ex-e-r-l", "ex-e-l-i", "ex-e-l-s"],
      steps: [
        { node: "ex-cmd", label: "免 @ 触发 /群梳理" },
        { node: "ex-reg", label: "指令表按优先级裁决" },
        { node: "ex-iso", label: "纯 JS 去噪 + 隔离 AI 归纳" },
        { node: "ex-std", label: "沉淀 .json / .md 并附看板按钮" },
      ],
      result: "点按钮 0 Token 渲染网页看板 · 不污染主群",
    },
    {
      id: "ex-nl",
      label: "自然语言说「帮我签到」",
      icon: "sparkles",
      nodes: ["ex-nl", "ex-reg", "ex-life", "ex-std"],
      edges: ["ex-e-n-r", "ex-e-r-l", "ex-e-l-s"],
      steps: [
        { node: "ex-nl", label: "指纹变更时附 1 行指令提示" },
        { node: "ex-reg", label: "继承真实发件人防提权" },
        { node: "ex-life", label: "统一入口代跑 onCommand" },
        { node: "ex-std", label: "轻量进程记在本人名下" },
      ],
      result: "0 破坏 Prompt 缓存 · 普通群友无法越权",
    },
    {
      id: "ex-comm",
      label: "导入陌生社区包",
      icon: "lock",
      nodes: ["ex-pkg", "ex-res"],
      edges: ["ex-e-p-res"],
      steps: [
        { node: "ex-pkg", label: "零执行静态安全体检 + 升级对比" },
        { node: "ex-res", label: "权限与网络双封锁 · 0 群软着陆" },
      ],
      result: "读库 / 写盘 / 偷连外网全被底层硬阻断",
    },
    {
      id: "ex-menu",
      label: "同步原生 / 候选菜单",
      icon: "globe",
      nodes: ["ex-reg", "ex-menu"],
      edges: ["ex-e-r-m"],
      steps: [
        { node: "ex-reg", label: "收集内置与扩展英文别名" },
        { node: "ex-menu", label: "防抖推送至 TG / Discord 菜单" },
      ],
      result: "敲 / 即可看见最新插件指令 · 零人工配置",
    },
  ],
  nodeDetails: {
    "ex-cmd": {
      icon: "terminal",
      title: "文本 /cmd、原生菜单、按钮与定时",
      plain: "同一个扩展能同时响应文字指令、Discord / TG 原生 / 菜单、消息下的按钮点击，以及按时区跑的定时任务。",
      points: [{ title: "入口一致", body: "Discord 原生 Slash 完整接通直接回复、丢弃与转交主 AI 三种决策。" }],
    },
    "ex-nl": {
      icon: "sparkles",
      title: "自然语言代执行（0 破缓存）",
      plain: "群友不用背命令名，直接说「帮我梳理一下今天聊了啥」，AI 会代跑对应扩展，绝不会因为装了新插件就反复重算大模型前缀缓存。",
      points: [{ title: "确定性指纹", body: "仅在首次入站或群内指令清单变化时追加 1 行摘要，其余轮次 0 字节注入。" }],
    },
    "ex-reg": {
      icon: "shield",
      title: "Layer 0 统一指令表",
      plain: "所有指令的唯一户籍表：系统保留字（/stop /help 等）永远排第一；扩展撞名时按「作用域越细 > 优先级越高 > 名称顺序」稳定裁决。",
      points: [{ title: "中文指令友好提醒", body: "纯中文指令不拦截保存，但会温和提示加个英文别名以便同步 TG / Discord 原生菜单。" }],
    },
    "ex-life": {
      icon: "zap",
      title: "6 阶段钩子、异步旁听与扁平 ctx",
      plain: "覆盖消息进来前、命中指令、进 AI 前、发出前（fail-closed）、发出后与定时巡检；所有能力扁平挂在 ctx 上，AI 一次就能写对。",
      points: [
        { title: "异步旁听不堵车", body: "声明旁听模式（observe）的扩展自动放后台异步跑，绝不拖慢主 AI 回复。" },
        { title: "多步无副作用试跑", body: "上线前可对真实群做多步连续模拟试跑，跑完即毁零打扰。" },
      ],
    },
    "ex-iso": {
      icon: "cpu",
      title: "隔离推理 & 数据呈现解耦",
      plain: "需要 AI 分析时在后台开独立小房间（自动带包内 SKILL.md），结果统一存成 .json（方便 AI 追问）和 .md（方便人扫读），精美网页看板按需 0 Token 生成。",
      points: [{ title: "随时可打断", body: "运行中自动贴 👀，发 /stop 连同隔离扩展任务一起中止。" }],
    },
    "ex-pkg": {
      icon: "package",
      title: "双形态包、整包多文件快照与社区分享",
      plain: "小功能写 1 个单文件，大功能用目录分层包；改模板或库文件同样自动记整包快照、语义版本号与内部变更日志，支持宽屏逐文件对比和一键整包回滚。",
      points: [
        { title: "回滚绝不丢数据", body: "整包回滚只还原源码与模板，完整保留 data/ 运行产物与 KV 数据。" },
        { title: "零隐私导出", body: "导出 .wext.json / .zip 时强制剥离运行数据、KV 与本机凭据，覆盖升级自带源码对比。" },
      ],
    },
    "ex-std": {
      icon: "cpu",
      title: "共享轻量 Worker（standard）",
      plain: "本机自写或信任扩展共享一个常驻内置 Node 进程，零凭据、免冷启动，平均分发只要亚毫秒级。",
      points: [],
    },
    "ex-res": {
      icon: "lock",
      title: "独立硬隔离 Worker（restricted）",
      plain: "陌生社区插件关进单独进程：开启系统级最小只读权限，并在启动前彻底封死外网请求接口，默认 0 群静默软着陆。",
      points: [],
    },
    "ex-menu": {
      icon: "globe",
      title: "原生 / 菜单自动同步",
      plain: "只向声明支持原生菜单的在线平台防抖推送，核心引擎零平台特判。",
      points: [],
    },
  },
  renderSvg() {
    return `
      ${arrowMarkerDefs()}
      ${zoneBox({ x: 8, y: 8, w: 248, h: 444, label: "触发入口" })}
      ${zoneBox({ x: 292, y: 8, w: 540, h: 444, label: "LAYER 0 指令表 + LAYER 1 扩展运行时", emphasized: true })}
      ${zoneBox({ x: 868, y: 8, w: 304, h: 444, label: "双层隔离与菜单同步" })}

      ${nodeCard({ id: "ex-cmd", x: 24, y: 74, w: 216, h: 92, icon: "terminal", title: "确定性入口", sub: "/cmd · 按钮 · 定时" })}
      ${nodeCard({ id: "ex-nl", x: 24, y: 204, w: 216, h: 92, icon: "sparkles", title: "自然语言触发", sub: "0 破缓存指纹代跑" })}
      ${nodeCard({ id: "ex-pkg", x: 24, y: 334, w: 216, h: 88, icon: "package", title: "多文件包与分享", sub: "整包快照 · 社区包导入" })}

      ${nodeCard({ id: "ex-reg", x: 316, y: 68, w: 492, h: 86, icon: "shield", title: "Layer 0 · 统一指令注册表", sub: "保留字不可覆盖 · 按作用域与优先级稳定裁决" })}
      ${nodeCard({ id: "ex-life", x: 316, y: 194, w: 492, h: 92, icon: "zap", title: "Layer 1 · 6 阶段钩子 + 扁平 ctx", sub: "异步旁听不阻塞 · 3 连败自动熔断回滚" })}
      ${nodeCard({ id: "ex-iso", x: 316, y: 326, w: 492, h: 96, icon: "cpu", title: "隔离推理 & 数据呈现解耦", sub: "不污染主群记忆 · 沉淀 .json + .md · 看板按需渲染" })}

      ${nodeCard({ id: "ex-menu", x: 890, y: 68, w: 260, h: 86, icon: "globe", title: "原生 / 菜单自动同步", sub: "TG / Discord 动态候选菜单" })}
      ${nodeCard({ id: "ex-std", x: 890, y: 194, w: 260, h: 92, icon: "cpu", title: "轻量常驻 Worker", sub: "亚毫秒分发 · 进程 0 凭据" })}
      ${nodeCard({ id: "ex-res", x: 890, y: 326, w: 260, h: 96, icon: "lock", title: "独立硬隔离 Worker", sub: "最小只读权限 · 封禁网络 · 0 群" })}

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
      title: "自然语言触发插件，为什么不会破坏大模型 Prompt 缓存？",
      linkNodes: ["ex-nl", "ex-reg"],
      problem: "如果每装一个插件就往系统提示词里加一段说明，或者动态增删顶层工具，大模型每次都要重新算前缀缓存，既贵又慢。",
      discovery: "工具清单和系统提示词必须保持 100% 静态，才能吃到高比例前缀缓存命中。",
      solution: "复用已有扩展工具的代执行动作；仅在会话首条消息或该群指令指纹真的变化时，在用户消息末尾附 1 行极简提示，未变化时 0 字节注入。",
      gain: "既能用自然语言随时呼唤插件，又保持前缀缓存稳稳命中，还严格继承真实发件人防提权。",
      evidence: ["0 动态改系统提示词", "0 新增顶层工具", "普通群友越权硬拦截"],
    },
    {
      icon: "history",
      title: "AI 反复帮我改插件模板，怎么做到每次改动都看得清、回得去？",
      linkNodes: ["ex-pkg", "ex-life"],
      problem: "目录型扩展除了入口脚本，还包含 HTML 模板、工具库与提示词；如果只给入口文件留快照，改了四轮页面样式在版本对比里却什么也看不见。",
      discovery: "真实群聊连续多轮打磨群梳理网页模板时，快照一直卡在旧版本且缺少中文变更日志，看不出每版改了什么。",
      solution: "改为整包多文件快照与哈希，每次保存自动记录语义版本号、中文变更日志和改动文件列表，提供宽屏逐文件 Diff 与一键整包回滚（保留 data/ 产物）。",
      gain: "人和 AI 都能一眼看清每次迭代改了哪些文件、为什么改，改坏了 1 秒无损退回。",
      evidence: ["全包多文件快照与 Diff", "语义版本 + 内部 Changelog", "回滚保留运行数据"],
    },
    {
      icon: "zap",
      title: "为什么旁听类插件（记链接、读氛围）不会卡住主 AI 回话？",
      linkNodes: ["ex-life", "ex-std"],
      problem: "以前所有监听消息的插件都在主流程里串行排队等跑完，一旦某个旁听插件去抓网页或跑小模型花了 15 秒，用户 @ 机器人就得白白干等 15 秒。",
      discovery: "真机群聊实测中，抓链接与读空气插件在主链路上同步执行，明显拖慢甚至拦截了用户明确 @ 机器人的提问。",
      solution: "引擎将旁听模式（observe）扩展改为后台异步执行，零毫秒放行主流程；同时内置精选包遇到明确 @ 提问时直接零延迟让路给主 AI。",
      gain: "旁听扩展安心在后台记档、做分析，前台 @ 机器人秒级响应不卡顿。",
      evidence: ["observe 后台异步非阻塞", "错误隔离不拖垮主链路", "停机自动排空在途任务"],
    },
    {
      icon: "lock",
      title: "为什么社区插件必须三道防护（静态体检 + 权限隔离 + 网络封口）？",
      linkNodes: ["ex-pkg", "ex-res"],
      problem: "光靠正则扫描代码，高手可以用动态拼接绕过；光靠剥离环境变量，脚本依然能读硬盘里的数据库或偷偷连外网。",
      discovery: "系统级权限旗标管得住文件和子进程，但管不住进程内原生网络调用。",
      solution: "导入前先零执行静态体检；运行时进独立受限进程，同时启用最小只读权限并彻底封禁进程内 fetch / WebSocket，默认 0 群白名单软着陆。",
      gain: "静态扫描 + 操作系统权限 + 运行时网络封口三保险，让分享和导入第三方扩展真正敢用。",
      evidence: ["系统级拦截读本地库", "运行时硬拦截偷连外网", "默认 0 群安全软着陆"],
    },
  ],
};
