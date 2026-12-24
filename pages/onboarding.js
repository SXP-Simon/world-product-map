import { arrowMarkerDefs, edgePath, nodeCard, stepBadge, zoneBox } from "../diagram-helpers.js";

export const onboardingPage = {
  id: "onboarding",
  tabLabel: "三端与上手",
  tabIcon: "monitor",
  stageTitle: "从 Day 0 上手到三端等价闭环（桌面端 · 纯 IM · 纯终端 CLI）",
  viewBox: "0 0 1180 450",
  simulations: [
    { id: "all", label: "全景路径", icon: "monitor" },
    {
      id: "ob-day0",
      label: "Day 0 接入与认主",
      icon: "sparkles",
      nodes: ["ob-web", "ob-onboard", "ob-owner", "ob-group"],
      edges: ["ob-e-w-o", "ob-e-o-ow", "ob-e-ow-g"],
      steps: [
        { node: "ob-web", label: "跟 AI 说「我想接个机器人」" },
        { node: "ob-onboard", label: "5 分钟本机录入卡直写凭据库" },
        { node: "ob-owner", label: "首条私聊自动捕获并一键认主" },
        { node: "ob-group", label: "进新群默认静默发现不乱发言" },
      ],
      result: "密钥零进 Prompt · 零冷启动社死",
    },
    {
      id: "ob-ext",
      label: "3 秒启用精选插件",
      icon: "zap",
      nodes: ["ob-web", "ob-im", "ob-pack", "ob-group"],
      edges: ["ob-e-w-p", "ob-e-p-g"],
      steps: [
        { node: "ob-web", label: "侧边栏点选预设或直接对 AI 说" },
        { node: "ob-pack", label: "1 步能力自省 → 3 秒按需装包" },
        { node: "ob-group", label: "按群开关立即热生效" },
      ],
      result: "不默认强开 · 可随时改源码与回滚",
    },
    {
      id: "ob-approve",
      label: "手机远程拍板高危操作",
      icon: "smartphone",
      nodes: ["ob-im", "ob-inbox", "ob-owner"],
      edges: ["ob-e-im-in", "ob-e-in-ow"],
      steps: [
        { node: "ob-im", label: "群聊或 GitHub 触发高危动作" },
        { node: "ob-inbox", label: "统一汇入待处理中心与主人私聊" },
        { node: "ob-owner", label: "主人点原生按钮确认后才放行" },
      ],
      result: "桌面端与手机私聊实时同步 · 群友绝无法越权",
    },
    {
      id: "ob-cli",
      label: "纯终端 CLI 原子操控",
      icon: "terminal",
      nodes: ["ob-cli", "ob-onboard", "ob-pack"],
      edges: ["ob-e-c-o", "ob-e-c-p"],
      steps: [
        { node: "ob-cli", label: "免配地址自动探测本机服务" },
        { node: "ob-onboard", label: "终端录入凭据与绑定群聊" },
        { node: "ob-pack", label: "命令行安装 / 试跑 / 导出分享包" },
      ],
      result: "无界面服务器与脚本自动化同样 100% 闭环",
    },
  ],
  nodeDetails: {
    "ob-web": {
      icon: "monitor",
      title: "Penguin 桌面端（简洁视图优先）",
      plain: "打开远程控制侧边栏默认只看到干净的「机器人与群聊列表」，点一下才进入详情，常规侧边栏绝不强行切成拥挤左右两列；点右上角全屏展开才自动切宽屏双栏。",
      points: [
        { title: "零重复输入框", body: "侧边栏快捷意图直接预填到底部原生对话框，不额外堆冗余输入组件。" },
        { title: "按需高级视图", body: "需要改扩展源码、看宽屏多文件 Diff 或查 8 步链路时再切高级视图。" },
      ],
    },
    "ob-im": {
      icon: "smartphone",
      title: "纯 IM 对话（无私有 UI）",
      plain: "人不在电脑旁也能通过飞书、Discord、Telegram 或 QQ 直接指挥：自然语言调工具、敲 /stop 急停、敲 /relay 换群接力、点按钮做决策。",
      points: [{ title: "智能降级", body: "支持按钮的平台直接点按钮；不支持按钮的平台自动降级编号文字。" }],
    },
    "ob-cli": {
      icon: "terminal",
      title: "纯终端 CLI（原子兜底）",
      plain: "在终端输入 penguin world 自动探测本机运行中的服务，免写 --server 地址，覆盖接入、绑定、过滤、扩展、审批与 Worker 管理全部能力。",
      points: [{ title: "脚本友好", body: "支持结构化 JSON 输出，方便配合定时任务或自动化流水线。" }],
    },
    "ob-onboard": {
      icon: "lock",
      title: "安全接入（密钥零进对话）",
      plain: "无论是扫码登录还是填 Bot Token，凭据只通过本机临时表单或终端 stdin 直接写入权限受限的本地保险库，永远不进入聊天记录和大模型上下文。",
      points: [],
    },
    "ob-owner": {
      icon: "shield",
      title: "一键认主与可信管理员",
      plain: "机器人上线后收到你的第一条私聊会自动提示「一键认主」，之后只有你和授权管理员能远程指挥本机操作或审批高危动作。",
      points: [{ title: "可选自动过批", body: "熟悉之后可按需开启「可信管理员自动过审批」，高频迭代更丝滑。" }],
    },
    "ob-group": {
      icon: "message",
      title: "进群默认静默发现",
      plain: "把机器人拉进一个 200 人的工作群，默认先静默记录待确认，绝不刚进群就刷屏抢话；由你决定设为「仅 @ 回复」「仅记录不说话」或开启特定扩展。",
      points: [],
    },
    "ob-pack": {
      icon: "package",
      title: "按需精选包 & AI 自主编包",
      plain: "随包附带群聊梳理、多源资讯、读空气、签到 4 套零依赖精选包，3 秒按需装入；遇到个性需求直接跟 AI 描述，AI 先自省当前能力再现场写包并自动试跑。",
      points: [],
    },
    "ob-inbox": {
      icon: "check",
      title: "统一「待处理中心」",
      plain: "所有需要人类拍板的事项——跨群共享、外发本地文件、合并 GitHub PR、外部群聊请求修改扩展代码——全部收口到同一处，展示完整差异和影响范围。",
      points: [],
    },
  },
  renderSvg() {
    return `
      ${arrowMarkerDefs()}
      ${zoneBox({ x: 8, y: 8, w: 286, h: 434, label: "三端等价入口（按习惯任选）" })}
      ${zoneBox({ x: 330, y: 8, w: 486, h: 434, label: "Day 0 → 日常协作冷启动主路径", emphasized: true })}
      ${zoneBox({ x: 852, y: 8, w: 320, h: 434, label: "按需成长与人类拍板" })}

      ${nodeCard({ id: "ob-web", x: 26, y: 66, w: 250, h: 92, icon: "monitor", title: "桌面 Web 侧边栏", sub: "单列下钻 · 超半屏自动双列" })}
      ${nodeCard({ id: "ob-im", x: 26, y: 186, w: 250, h: 92, icon: "smartphone", title: "纯 IM 随身指挥", sub: "自然语言 + 原生按钮 + /指令" })}
      ${nodeCard({ id: "ob-cli", x: 26, y: 306, w: 250, h: 92, icon: "terminal", title: "纯终端 CLI", sub: "免配地址 · 自动探测本机服务" })}

      ${nodeCard({ id: "ob-onboard", x: 356, y: 66, w: 434, h: 92, icon: "lock", title: "1. 零泄密接入机器人", sub: "本机录入卡 / 扫码 / 终端直写加密保险库" })}
      ${nodeCard({ id: "ob-owner", x: 356, y: 186, w: 434, h: 92, icon: "shield", title: "2. 私聊一键认主", sub: "确立三档信任边界 · 群友默认安全只读" })}
      ${nodeCard({ id: "ob-group", x: 356, y: 306, w: 434, h: 92, icon: "message", title: "3. 进群默认静默发现", sub: "零冷启动社死 · 按需开启 @回复 / 仅观察" })}

      ${nodeCard({ id: "ob-pack", x: 874, y: 98, w: 276, h: 108, icon: "package", title: "3 秒精选包 / AI 编包", sub: "按群开关 · 多文件对比回滚" })}
      ${nodeCard({ id: "ob-inbox", x: 874, y: 258, w: 276, h: 108, icon: "check", title: "统一待处理中心", sub: "高危审批 / 提问卡双端同步" })}

      ${edgePath("ob-e-w-o", "M 276 112 L 356 112")}
      ${edgePath("ob-e-o-ow", "M 573 158 L 573 186")}
      ${edgePath("ob-e-ow-g", "M 573 278 L 573 306")}
      ${edgePath("ob-e-w-p", "M 151 66 L 151 38 L 1012 38 L 1012 98", true)}
      ${edgePath("ob-e-p-g", "M 874 176 L 832 176 L 832 352 L 790 352", true)}
      ${edgePath("ob-e-im-in", "M 276 232 L 310 232 L 310 422 L 1012 422 L 1012 366", true)}
      ${edgePath("ob-e-in-ow", "M 874 312 L 832 312 L 832 232 L 790 232")}
      ${edgePath("ob-e-c-o", "M 276 352 L 304 352 L 304 134 L 356 134", true)}
      ${edgePath("ob-e-c-p", "M 276 376 L 318 376 L 318 430 L 844 430 L 844 152 L 874 152", true)}

      ${stepBadge("ob-web", 266, 66)}
      ${stepBadge("ob-im", 266, 186)}
      ${stepBadge("ob-cli", 266, 306)}
      ${stepBadge("ob-onboard", 780, 66)}
      ${stepBadge("ob-owner", 780, 186)}
      ${stepBadge("ob-group", 780, 306)}
      ${stepBadge("ob-pack", 1140, 98)}
      ${stepBadge("ob-inbox", 1140, 258)}
    `;
  },
  problems: [
    {
      icon: "monitor",
      title: "为什么侧边栏默认坚持单列下钻，而不是一上来就做左右分栏？",
      linkNodes: ["ob-web", "ob-group"],
      problem: "桌面端右侧面板通常只有几百像素宽；如果很早就强行切分左右两列，群名称会被截断成几个字，右侧操作按钮也挤作一团。",
      discovery: "在日常真实侧边栏宽度下对比实测，发现单列「列表 → 点开看详情 → 返回列表」的阅读呼吸感远胜拥挤双栏。",
      solution: "所有常规侧边栏宽度一律保持单列下钻；只有当面板本身被用户点击最大化或拉宽超过半屏（820–960px 以上）时，才自动切换为宽敞双列视图。",
      gain: "窄侧边栏清爽易读、全屏管理效率不减，一套代码兼顾两种屏幕尺度。",
      evidence: ["单列下钻零截断", "超半屏自动展开双列", "预填原生底部对话框"],
    },
    {
      icon: "smartphone",
      title: "为什么桌面端、纯 IM 和纯终端 CLI 必须做到能力等价？",
      linkNodes: ["ob-web", "ob-im", "ob-cli"],
      problem: "如果某些关键设置只能点网页按钮，人在外面用手机或连 SSH 服务器时就被卡死；反过来如果只有命令行，普通桌面用户又根本不敢上手。",
      discovery: "所有核心能力都收口在统一 HTTP 接口与 Agent 工具层，前端与命令行本质上是同一套能力的两个壳。",
      solution: "以三端能力对齐为设计铁律：桌面提供对话优先的图形增强，纯 IM 通过自然语言与跨平台按钮/文本完成降级，CLI 自动探测本机服务作为原子兜底。",
      gain: "在办公室用桌面、出门用手机、自动化用命令行，体验连贯不割裂。",
      evidence: ["三端统一后端契约", "无按钮平台自动编号降级", "CLI 零配置自动探测"],
    },
  ],
  comparison: {
    title: "三端等价能力与交互降级对照表",
    headers: ["使用环节", "Penguin 桌面端（增强壳）", "纯 IM 对话（无私有 UI）", "纯终端 CLI（免配地址）"],
    rows: [
      ["机器人接入", "聊天流内嵌 5 分钟安全录入卡 / 二维码", "禁发明文密钥 · 发 5 分钟本机短链或二维码", "penguin world auth set / login"],
      ["审批与提问卡", "顶栏统一「待处理中心」抽屉", "飞书 / DC / TG 原生按钮 · QQ / GitHub 编号文本", "penguin world approvals / ask"],
      ["日常控群与调度", "简洁视图单列下钻 + 预填底部输入框", "自然语言调工具 + /stop /status /relay /help", "penguin world status / binding / stop"],
      ["扩展与版本演进", "一键精选包 · 宽屏多文件 Diff · 多步试跑", "自然语言调用扩展 + 让 AI 现场写包升级", "penguin world ext packs / install / run / export"],
    ],
  },
};
