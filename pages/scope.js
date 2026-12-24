import { arrowMarkerDefs, edgePath, nodeCard, stepBadge, zoneBox } from "../diagram-helpers.js";

export const scopePage = {
  id: "scope",
  tabLabel: "Scope 与路由",
  tabIcon: "gitBranch",
  stageTitle: "Scope 寻址树与三种绑定模式（点击切换或逐步演进）",
  viewBox: "0 0 1180 440",
  simulations: [
    { id: "all", label: "全部模式", icon: "gitBranch" },
    {
      id: "mode-ch",
      label: "模式 A：1 群 1 脑（默认）",
      icon: "layers",
      nodes: ["sc-acc", "sc-group", "sc-topic", "sc-b-exact", "sc-s-ch"],
      edges: ["sc-e-a-g", "sc-e-g-t", "sc-e-g-be", "sc-e-be-sc"],
      steps: [
        { node: "sc-group", label: "每个群 / 子帖单独绑定" },
        { node: "sc-b-exact", label: "匹配专属精确 Binding" },
        { node: "sc-s-ch", label: "各自独占独立 Session" },
      ],
      result: "日常协作最省心：不同项目群绝不串味",
    },
    {
      id: "mode-acc",
      label: "模式 B：整号总机（Router）",
      icon: "globe",
      nodes: ["sc-acc", "sc-dm", "sc-group", "sc-b-acc", "sc-s-router"],
      edges: ["sc-e-a-dm", "sc-e-a-g", "sc-e-a-ba", "sc-e-ba-sr"],
      steps: [
        { node: "sc-acc", label: "整个机器人挂 1 个总机" },
        { node: "sc-b-acc", label: "入站记住每条消息的 origin" },
        { node: "sc-s-router", label: "回复精准送回各自源群" },
      ],
      result: "不用逐群手建会话 · 噪音直接静默忽略",
    },
    {
      id: "mode-pt",
      label: "模式 C：PR 精确直通",
      icon: "gitPr",
      nodes: ["sc-acc", "sc-pr", "sc-b-acc", "sc-b-exact", "sc-s-router", "sc-s-worker"],
      edges: ["sc-e-a-pr", "sc-e-pr-be", "sc-e-sr-sw", "sc-e-be-sw"],
      steps: [
        { node: "sc-s-router", label: "总机派发隔离 Worker" },
        { node: "sc-b-exact", label: "给 PR #42 建精确绑定" },
        { node: "sc-s-worker", label: "后续行评直通 Worker（屏蔽总机）" },
      ],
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
      plain: "新拉进群默认先「静默观察不乱插话」，等主人点启用后再按「仅 @ 回复」工作。",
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
      points: [{ title: "行级定位", body: "origin 记录文件与代码行 ID，评论精准贴回对应行。" }],
    },
    "sc-b-acc": {
      icon: "sliders",
      title: "账号级默认 Binding",
      plain: "相当于公司的「前台总机」：凡是没单独安排专人的群，统统先转到前台处理。",
      points: [{ title: "自动让位", body: "一旦某个 PR 建了精确绑定，总机立刻让位，绝不抢单。" }],
    },
    "sc-b-exact": {
      icon: "zap",
      title: "精确 Binding（精确优先覆盖）",
      plain: "相当于「专案直通专线」：优先级永远高于总机，支持用 /relay 把整个 AI 记忆一键搬到另一个群。",
      points: [{ title: "原子接力", body: "/relay 源摘绑 + 目标挂载同一 Session，记忆无缝衔接。" }],
    },
    "sc-s-router": {
      icon: "cpu",
      title: "Router Session（前台总机）",
      plain: "保持轻量不背重包袱，只管分诊、忽略闲聊噪音、把硬活分派给独立 Worker。",
      points: [{ title: "并发保护", body: "同一任务防重复派单，受全局最大并发上限约束。" }],
    },
    "sc-s-ch": {
      icon: "cpu",
      title: "独立频道 Session",
      plain: "一个群独占一个大脑，记得住本群前因后果，也不会把甲群的机密说到乙群去。",
      points: [{ title: "串行保护", body: "同会话严格有序排队，避免多人同问答串台。" }],
    },
    "sc-s-worker": {
      icon: "package",
      title: "隔离 Worktree Worker",
      plain: "专职干重活的工程师分身，在独立 Git Worktree 改完提交，结束后自动打扫干净。",
      points: [{ title: "按需释放", body: "任务完成后自动摘绑并清理临时工作树。" }],
    },
  },
  renderSvg() {
    return `
      ${arrowMarkerDefs()}
      ${zoneBox({ x: 8, y: 8, w: 536, h: 424, label: "WORLD 侧 · 可寻址 SCOPE 树" })}
      ${zoneBox({ x: 580, y: 8, w: 256, h: 424, label: "BINDING 路由层", emphasized: true })}
      ${zoneBox({ x: 872, y: 8, w: 300, h: 424, label: "HARNESS 侧 · SESSIONS" })}

      ${nodeCard({ id: "sc-acc", x: 26, y: 178, w: 204, h: 78, icon: "globe", title: "Account 账号", sub: "&lt;platform&gt;/&lt;botId&gt;" })}

      ${nodeCard({ id: "sc-dm", x: 282, y: 58, w: 242, h: 66, icon: "message", title: "私聊空间", sub: ".../private/&lt;userId&gt;" })}
      ${nodeCard({ id: "sc-group", x: 282, y: 146, w: 242, h: 66, icon: "message", title: "群聊 / 频道", sub: ".../group/&lt;chatId&gt;" })}
      ${nodeCard({ id: "sc-topic", x: 282, y: 236, w: 242, h: 66, icon: "gitBranch", title: "话题 / 子帖（3 层）", sub: ".../topic/&lt;threadId&gt;" })}
      ${nodeCard({ id: "sc-pr", x: 282, y: 332, w: 242, h: 72, icon: "gitPr", title: "GitHub PR / Issue", sub: ".../repo/.../pr/42" })}

      ${nodeCard({ id: "sc-b-acc", x: 600, y: 90, w: 216, h: 78, icon: "sliders", title: "默认 Binding", sub: "整号汇聚到总机" })}
      ${nodeCard({ id: "sc-b-exact", x: 600, y: 274, w: 216, h: 82, icon: "zap", title: "精确 Binding", sub: "精确规则优先覆盖" })}

      ${nodeCard({ id: "sc-s-router", x: 894, y: 90, w: 256, h: 78, icon: "cpu", title: "Router Session", sub: "轻量总机 / 分诊派单" })}
      ${nodeCard({ id: "sc-s-ch", x: 894, y: 204, w: 256, h: 76, icon: "cpu", title: "独立频道 Session", sub: "1 群 1 脑 · 记忆隔离" })}
      ${nodeCard({ id: "sc-s-worker", x: 894, y: 318, w: 256, h: 82, icon: "package", title: "Worktree Worker", sub: "隔离代码树 · 直通 PR" })}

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
      title: "为什么不用新增「新通道概念」，也能实现 Router → Worker 直通？",
      linkNodes: ["sc-b-acc", "sc-b-exact", "sc-s-worker"],
      problem: "如果为 GitHub PR 或长任务再发明一套「子通道 / 专属桥接」概念，配置项会成倍膨胀，用户很难理解消息到底走哪条路。",
      discovery: "实际上绝大多数协作只需两条简单规则：整号默认去哪、某个具体空间单独去哪。",
      solution: "只用「精确优先原则」：同一路径下启用的精确 Binding 严格盖过账号默认 Binding；任务做完摘掉精确 Binding，流量自然回到总机。",
      gain: "概念极少、逻辑透明；不管是单群隔离、整号管家还是多 PR 研发流水线，全靠同一套 Binding 规则搞定。",
      evidence: ["精确绑定优先覆盖", "支持 /relay 原子移交", "结束后自动清理 Worktree"],
    },
    {
      icon: "message",
      title: "整号共用一个 AI 时，为什么回复绝不会发错群？",
      linkNodes: ["sc-dm", "sc-group", "sc-b-acc", "sc-s-router"],
      problem: "甲群和乙群同时给同一个总机发消息，如果总机只知道「回复给用户」，很容易把甲群的答案贴进乙群造成社死。",
      discovery: "传统跨群机器人最大的隐患就是把「会话归属」和「回复目标」混成同一个变量。",
      solution: "入站那一刻就把最小粒度 origin（平台、群号、子帖 ID、原消息 ID）锁进当前单活轮次，配合同会话有序排队，发完一条才接下一条。",
      gain: "既能省心共享一个大脑，又能像挂号信一样保证每封回信严格寄回原发件地址。",
      evidence: ["单活轮次绑定唯一 origin", "支持飞书 / TG / DC 三级子帖回发"],
    },
  ],
};
