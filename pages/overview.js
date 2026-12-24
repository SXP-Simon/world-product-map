import { arrowMarkerDefs, edgePath, nodeCard, stepBadge, zoneBox } from "../diagram-helpers.js";

export const overviewPage = {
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
      steps: [
        { node: "ov-im", label: "群里发 /签到（免 @）" },
        { node: "ov-ctrl", label: "快通道认出扩展指令" },
        { node: "ov-ext", label: "常驻扩展毫秒级记分" },
        { node: "ov-deliver", label: "0 Token 秒回积分" },
      ],
      result: "0 Token · 不叫醒大模型 · 不污染群记忆",
    },
    {
      id: "sim-pr",
      label: "GitHub PR 行评修复",
      icon: "gitPr",
      nodes: ["ov-gh", "ov-scope", "ov-fifo", "ov-worker", "ov-deliver"],
      edges: ["ov-e-gh-sc", "ov-e-sc-fifo", "ov-e-fifo-work", "ov-e-work-del"],
      steps: [
        { node: "ov-gh", label: "PR #42 收到代码行评" },
        { node: "ov-fifo", label: "精确绑定直通原 Worker" },
        { node: "ov-worker", label: "隔离分支改码跑单测" },
        { node: "ov-deliver", label: "原路回发到对应代码行" },
      ],
      result: "多 PR 并行 · 零打扰主会话",
    },
    {
      id: "sim-digest",
      label: "跨群定时汇总",
      icon: "download",
      nodes: ["ov-im", "ov-scope", "ov-active", "ov-ext", "ov-deliver"],
      edges: ["ov-e-im-sc", "ov-e-sc-act", "ov-e-act-ext", "ov-e-ext-del"],
      steps: [
        { node: "ov-active", label: "① 主动拉取源群增量" },
        { node: "ov-ext", label: "隔离 AI 总结并存文件" },
        { node: "ov-deliver", label: "② 主动推送至汇报群" },
      ],
      result: "无需绑定目标群 · 源群静默零打扰",
    },
    {
      id: "sim-block",
      label: "陌生群友越权删文件",
      icon: "shield",
      nodes: ["ov-im", "ov-scope", "ov-ctrl", "ov-session"],
      edges: ["ov-e-im-sc", "ov-e-sc-ctrl", "ov-e-ctrl-sess"],
      steps: [
        { node: "ov-im", label: "入站标记为普通群友" },
        { node: "ov-ctrl", label: "工具守卫核验真实身份" },
        { node: "ov-session", label: "写文件 / 命令工具直接硬拦截" },
      ],
      result: "防群聊提示词注入 · 零误执行",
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
        { title: "合并前人类拍板", body: "高危的 PR Merge 会发按钮到主人手机或电脑，确认后才真正合并。" },
      ],
    },
    "ov-scope": {
      icon: "gitBranch",
      title: "统一 Scope 路径 + Origin 门牌号",
      plain: "给每个群、子帖、PR 发一个统一的「快递地址」，每条消息进来都贴一张「回寄单」，保证回复永远不会寄错群。",
      points: [
        { title: "典型路径", body: "feishu/bot/group/ops/topic/t1、github/bot/repo/org/app/pr/42。" },
        { title: "消息前置留痕", body: "已绑定群的普通发言先写入本机历史再过扩展，避免被插件处理后丢失上下文。" },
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
      plain: "系统的「安全刹车片和门禁卡」：急停 /stop、权限审核、本机加密凭据库永远锁死在内核里，AI 自己写代码也绝对碰不到。",
      points: [
        { title: "三档人员信任", body: "电脑主人 > 授权主人 > 普通群友（默认只读，禁止改文件和执行本机命令）。" },
      ],
    },
    "ov-ext": {
      icon: "zap",
      title: "Layer 1 常驻扩展运行时",
      plain: "像给手机装小插件：签到、关键词秒回、群聊总结这些确定性玩法 0 Token 毫秒级响应，需要动脑时再悄悄开个隔离小房间请 AI 归纳。",
      points: [
        { title: "双层安全隔离", body: "自己写的插件跑轻量常驻进程；网上导入的社区插件强制关进权限与网络双封锁隔离笼。" },
        { title: "异步旁听不堵车", body: "旁听型扩展在后台异步执行，绝不卡住你 @ 机器人时的主回复。" },
      ],
    },
    "ov-fifo": {
      icon: "sliders",
      title: "同群有序排队 + 中途插话",
      plain: "同一个群里大家按顺序排队问 AI，避免答非所问；但如果是主人正在交代任务中途想改主意，可以直接中途插话，不用干等。",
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
      ${arrowMarkerDefs()}
      ${zoneBox({ x: 8, y: 8, w: 282, h: 444, label: "外部平台与统一门牌" })}
      ${zoneBox({ x: 332, y: 8, w: 470, h: 444, label: "WORLD 双轨调度与安全内核", emphasized: true })}
      ${zoneBox({ x: 846, y: 8, w: 326, h: 444, label: "HARNESS 并发执行与交付" })}

      ${nodeCard({ id: "ov-im", x: 36, y: 64, w: 236, h: 80, icon: "message", title: "五大实时 IM", sub: "飞书 / Discord / TG / QQ / 微信" })}
      ${nodeCard({ id: "ov-gh", x: 36, y: 180, w: 236, h: 74, icon: "gitPr", title: "GitHub 研发协作", sub: "Issue / PR / 行内评审" })}
      ${nodeCard({ id: "ov-scope", x: 36, y: 318, w: 236, h: 96, icon: "gitBranch", title: "Scope 树 + Origin", sub: "统一路径 · 原路回发锚点" })}

      ${nodeCard({ id: "ov-active", x: 356, y: 64, w: 422, h: 80, icon: "arrows", title: "主动收发轨道（①拉取 / ②推送）", sub: "无需绑定，按需读写任意空间" })}
      ${nodeCard({ id: "ov-ctrl", x: 356, y: 186, w: 422, h: 92, icon: "shield", title: "Layer 0 不可自改控制面", sub: "急停 / 保留字 / 三档信任 / 加密凭据库" })}
      ${nodeCard({ id: "ov-ext", x: 356, y: 320, w: 422, h: 94, icon: "zap", title: "Layer 1 常驻扩展运行时", sub: "0 Token 秒回 · 异步旁听 · 双层硬隔离" })}

      ${nodeCard({ id: "ov-fifo", x: 870, y: 64, w: 278, h: 76, icon: "sliders", title: "同群排队 + 中途插话", sub: "同群有序 · 跨群并行 · 主人软打断" })}
      ${nodeCard({ id: "ov-session", x: 870, y: 168, w: 278, h: 74, icon: "cpu", title: "主 Session Agent Loop", sub: "沙箱控权 · Agent-Aware 心跳" })}
      ${nodeCard({ id: "ov-worker", x: 870, y: 268, w: 278, h: 74, icon: "package", title: "隔离 Worktree Worker", sub: "PR 直通 · 耗时任务后台卸载" })}
      ${nodeCard({ id: "ov-deliver", x: 870, y: 364, w: 278, h: 68, icon: "send", title: "安全复核与送达", sub: "fail-closed · 超时降级 · 三端对齐" })}

      ${edgePath("ov-e-im-sc", "M 36 104 L 22 104 L 22 366 L 36 366")}
      ${edgePath("ov-e-gh-sc", "M 154 254 L 154 318")}
      ${edgePath("ov-e-sc-act", "M 272 346 L 306 346 L 306 104 L 356 104", true)}
      ${edgePath("ov-e-sc-ctrl", "M 272 366 L 314 366 L 314 232 L 356 232")}
      ${edgePath("ov-e-sc-fifo", "M 272 392 L 314 392 L 314 436 L 824 436 L 824 102 L 870 102")}
      ${edgePath("ov-e-act-ext", "M 567 144 L 567 166 L 792 166 L 792 346 L 778 346", true)}
      ${edgePath("ov-e-ctrl-ext", "M 567 278 L 567 320")}
      ${edgePath("ov-e-ctrl-sess", "M 778 232 L 816 232 L 816 205 L 870 205", true)}
      ${edgePath("ov-e-ext-del", "M 778 398 L 870 398")}
      ${edgePath("ov-e-fifo-work", "M 1009 140 L 1009 168 M 1009 242 L 1009 268")}
      ${edgePath("ov-e-work-del", "M 1009 342 L 1009 364")}

      ${stepBadge("ov-im", 262, 64)}
      ${stepBadge("ov-gh", 262, 180)}
      ${stepBadge("ov-active", 768, 64)}
      ${stepBadge("ov-ctrl", 768, 186)}
      ${stepBadge("ov-ext", 768, 320)}
      ${stepBadge("ov-fifo", 1138, 64)}
      ${stepBadge("ov-session", 1138, 168)}
      ${stepBadge("ov-worker", 1138, 268)}
      ${stepBadge("ov-deliver", 1138, 364)}
    `;
  },
  problems: [
    {
      icon: "zap",
      title: "为什么不能把所有群消息都直接丢给大模型？",
      linkNodes: ["ov-ext", "ov-ctrl"],
      problem: "群里每天有很多确定性小需求（如 /签到、迎新、查积分、关键词提醒）。如果全走大模型，既慢又烧钱，还会把主对话上下文塞满无关记录。",
      discovery: "早期只有无状态过滤脚本，只能决定「给不给 AI 看」，做不了 0 Token 直接回复，也扛不住多个插件每条消息冷启动子进程。",
      solution: "在内核和 AI 之间补了一层「常驻扩展运行时」：简单指令直接 0 Token 秒回，旁听扩展放后台异步跑，复杂分析再按需开隔离小会话归纳。",
      gain: "高频玩法亚毫秒响应、零 Token 消耗、主群记忆干干净净；需要 AI 深度能力时又能无缝衔接。",
      evidence: ["单常驻进程亚毫秒分发", "0 外部运行时依赖", "3 连败自动熔断回滚"],
    },
    {
      icon: "shield",
      title: "怎么防止群友忽悠 AI「改坏自己」或偷读本机文件？",
      linkNodes: ["ov-ctrl", "ov-ext", "ov-session"],
      problem: "AI 既能连聊天群又能读写代码，一旦群里有人发恶意提示词，或者装了一个陌生社区插件，就可能把长连接改断，甚至偷读本地数据库和 Token。",
      discovery: "普通子进程哪怕剥离了环境变量，依然能在同一系统用户下读硬盘任意文件或直接发起外网请求。",
      solution: "划出两道铁闸：① Layer 0 控制面（连接 / 鉴权 / 急停 / 审批）永远不可自改；② 陌生社区包导入前静态体检，运行在权限隔离 + 网络封口的独立子进程，默认 0 群白名单。",
      gain: "就算插件彻底崩溃或带恶意代码，也碰不到凭据、读不到本地库、拖不垮机器人连接。",
      evidence: ["系统级文件与进程权限阻断", "独立权限受限凭据库", "三档人员信任守卫"],
    },
    {
      icon: "gitBranch",
      title: "多群、多子帖、多 PR 并行时，为什么不会串回复？",
      linkNodes: ["ov-scope", "ov-fifo", "ov-worker"],
      problem: "当一个机器人同时在 5 个群和 3 个 GitHub PR 里干活，如果只记「这是哪个群」，子帖回复会乱飘到主群，多人连发还会让 AI 答错对象。",
      discovery: "真机联调多人同时 @ 机器人或跑长耗时任务时，容易出现回复乱序、长时间闷声无反馈，甚至 QQ 超过 5 分钟被动回复直接报错丢失。",
      solution: "每条入站消息绑定最小粒度 origin，同会话严格有序排队（主人追发支持中途软打断），耗时研发派隔离 Worktree Worker，QQ 超时自动降级主动发。",
      gain: "跨群并发互不阻塞、代码行评精准落回原行、长耗时任务有自然进度播报且随时可 /stop。",
      evidence: ["全链路自动化回归验证", "QQ 5 分钟超时主动降级", "零宿主源码侵入"],
    },
    {
      icon: "layers",
      title: "接入 6 个差异巨大的平台，为什么代码不会越写越乱？",
      linkNodes: ["ov-im", "ov-gh", "ov-deliver"],
      problem: "飞书有交互卡片、Discord 有原生斜杠命令、Telegram 回调限 64 字节、QQ 没云端历史接口——如果把这些判断散落在业务代码里，很快就会变成一团乱麻。",
      discovery: "迭代过程中曾在引擎和示例插件里出现过少量按平台名做的特判分支，导致每接新能力都要到处改。",
      solution: "严格守住 9 层单向无环结构：协议翻译全关进传输层，能力清单全归能力层，核心引擎和所有用户插件保持 100% 平台无关；不支持按钮的平台自动降级编号文字。",
      gain: "写一次扩展就能跨飞书 / Discord / TG / QQ / GitHub 运行；未来接第 7 个平台不用动一行核心引擎代码。",
      evidence: ["0 循环依赖 / 0 跨层越界", "0 业务硬编码", "L2 / L3 平台差异彻底下沉"],
    },
  ],
  comparison: {
    title: "一眼对比：传统 IM Bot vs 纯对话 Agent vs World",
    headers: ["对比维度", "传统 IM Bot（规则 / 插件框架）", "纯对话 Agent（直接接群聊）", "Penguin × World"],
    rows: [
      ["日常高频指令（/签到、迎新）", "很快、0 Token", "慢、烧 Token、污染上下文", "常驻扩展 0 Token 毫秒秒回"],
      ["复杂推理与写代码修 PR", "几乎做不到，靠硬编码拼凑", "能做，但易把整个群卡死", "独立 Worktree Worker + 隔离 Session"],
      ["多群 / 多人并发安全", "通常无上下文隔离", "多人同问容易串话、被注入", "同群有序排队 + 三档信任守卫"],
      ["陌生插件安全隔离", "直接跑在主进程，风险高", "无独立扩展生态", "静态体检 + 权限与网络硬隔离 + 0 群软着陆"],
      ["桌面普通用户上手门槛", "常需配 Python / npm 环境", "通常只有黑框命令行", "内置运行时零安装 + Web / IM / CLI 三端等价"],
    ],
  },
};
