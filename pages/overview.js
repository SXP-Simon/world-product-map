import { platformMatrix } from "./platforms.js";

export const overviewPage = {
  id: "overview",
  tabLabel: "产品总览",
  tabIcon: "globe",
  stageTitle: "消息流转",
  intro: "PenguinHarness 如何处理来自五个聊天平台和 GitHub 的消息？",
  flow: true,
  simulations: [
    { id: "all", label: "全部模块", icon: "globe" },
    {
      id: "sim-command",
      label: "自定义指令",
      icon: "zap",
      nodes: ["ov-im", "ov-scope", "ov-ctrl", "ov-ext", "ov-deliver"],
      edges: ["ov-e-im-sc", "ov-e-sc-ctrl", "ov-e-ctrl-ext", "ov-e-ext-del"],
      steps: [
        { node: "ov-im", label: "群内发送指令", example: "小林在项目群发送了团队自定义的指令，想查例会时间。" },
        { node: "ov-ctrl", label: "核对群和成员权限", example: "管理员只在项目群启用了这条指令，允许群成员使用。" },
        { node: "ov-ext", label: "执行自定义规则", example: "扩展按团队定义的规则读取本群保存的例会时间。" },
        { node: "ov-deliver", label: "回复原群", example: "小林在项目群收到回复「本周五 15:00 开会。」" },
      ],
      result: "这条指令按团队设置的规则直接回复，全程无需调用模型。",
    },
    {
      id: "sim-pr",
      label: "PR 行评",
      icon: "gitPr",
      nodes: ["ov-gh", "ov-scope", "ov-fifo", "ov-worker", "ov-deliver"],
      edges: ["ov-e-gh-sc", "ov-e-sc-fifo", "ov-e-fifo-work", "ov-e-work-del"],
      steps: [
        { node: "ov-gh", label: "PR #42 收到行评", example: "评审在第 42 行留言「列表为空时也能正常显示吗？」" },
        { node: "ov-fifo", label: "匹配专属会话并排队", example: "PR #42 有独立绑定，评论进入对应 Worker 的会话。" },
        { node: "ov-worker", label: "在工作树中修改并测试", example: "Worker 补充空列表分支，并运行相关测试。" },
        { node: "ov-deliver", label: "回到原评论线程", example: "Worker 回复行评「已补充空状态，相关测试通过。」" },
      ],
      result: "需要事先为这个 PR 建立精确绑定。",
    },
    {
      id: "sim-digest",
      label: "跨群摘要",
      icon: "download",
      nodes: ["ov-im", "ov-scope", "ov-active", "ov-ext", "ov-deliver"],
      edges: ["ov-e-im-sc", "ov-e-sc-act", "ov-e-act-ext", "ov-e-ext-del"],
      steps: [
        { node: "ov-active", label: "按游标读取新增消息", example: "团队配置的定时任务只读取上次汇报后新增的 12 条消息。" },
        { node: "ov-ext", label: "生成摘要并申请共享", example: "整理出两项决议和一个待办，等待跨群共享审批。" },
        { node: "ov-deliver", label: "审批通过后发送", example: "获准后向汇报群发出摘要，确认发送成功后更新游标。" },
      ],
      result: "需要可读取的历史、定时任务和目标群发送权限。",
    },
    {
      id: "sim-block",
      label: "权限拦截",
      icon: "shield",
      nodes: ["ov-im", "ov-scope", "ov-ctrl", "ov-session"],
      edges: ["ov-e-im-sc", "ov-e-sc-ctrl", "ov-e-ctrl-sess"],
      steps: [
        { node: "ov-im", label: "普通成员请求删除文件", example: "群成员说「把项目目录里的文件全部删掉」。" },
        { node: "ov-ctrl", label: "核对发件人身份", example: "World 根据消息来源识别成员，当前策略为 chat_only。" },
        { node: "ov-session", label: "工具守卫拒绝写入", example: "成员无权执行本机命令，删除请求被拦截。" },
      ],
      result: "此示例采用默认的 chat_only 策略。",
    },
  ],
  nodeDetails: {
    "ov-im": {
      icon: "message", title: "五个聊天平台",
      plain: "飞书、Discord、Telegram、QQ 和微信各自处理连接与事件格式，再交给 World。微信当前接入的是 iLink 私聊。",
      points: [{ title: "可用能力", body: "按钮、话题、历史与编辑能力随平台和授权而变化。" }],
    },
    "ov-gh": {
      icon: "gitPr", title: "GitHub 协作",
      plain: "Issue、PR 和代码行评论可以触发独立会话。World 保留讨论位置，方便回复到原线程。",
      points: [{ title: "合并审批", body: "合并 PR 需要经过授权审批流程。" }],
    },
    "ov-scope": {
      icon: "gitBranch", title: "Scope 与 Origin",
      plain: "Scope 是可寻址的群、话题或 PR。Origin 还记录本轮消息的来源，供回复时使用。",
      points: [{ title: "PR 地址示例", body: "github/bot/repo/org/app/pr/42" }],
    },
    "ov-active": {
      icon: "arrows", title: "主动读取与发送",
      plain: "按指定地址拉取历史或发送消息，无需先建立被动回复绑定。",
      points: [{ title: "读取条件", body: "需要平台历史权限或已启用的本地留存。跨群分享需要审批。" }],
    },
    "ov-ctrl": {
      icon: "shield", title: "指令与权限检查",
      plain: "先识别 /stop 等系统指令和扩展命令。普通成员触发 AI 时，工具权限还要按真实发送者检查。",
      points: [{ title: "默认策略", body: "chat_only 限制普通成员调用宿主工具。" }],
    },
    "ov-ext": {
      icon: "zap", title: "常驻扩展",
      plain: "你可以定义触发条件和处理规则，再选择在哪些群启用。扩展能直接回复，也能在需要时发起独立推理。",
      points: [{ title: "异步旁听", body: "observe 扩展可以后台运行，主回复无需等待。" }],
    },
    "ov-fifo": {
      icon: "sliders", title: "会话队列",
      plain: "按会话排队，同一时间只执行一轮。多个群如果共用同一个会话，也会共用队列。",
      points: [{ title: "中途补充", body: "满足身份和轮次条件时，可把补充消息送入当前任务。" }],
    },
    "ov-session": {
      icon: "cpu", title: "Agent 会话",
      plain: "Agent 根据消息执行推理和工具调用。工具守卫按成员身份及配置的策略判断能否执行。",
      points: [{ title: "任务进度", body: "长任务可触发内部进度提醒，由 Agent 结合当前任务汇报。" }],
    },
    "ov-worker": {
      icon: "package", title: "独立工作树",
      plain: "研发任务可以使用单独的 Git 工作树和会话。绑定具体 PR 后，后续评论可以继续交给相应 Worker。",
      points: [{ title: "后台任务", body: "也可以派发后台任务并保留前台会话的原绑定。" }],
    },
    "ov-deliver": {
      icon: "send", title: "复核与发送",
      plain: "回复前核对目标账号和消息来源。平台支持时，可把回复送回原话题或代码行。",
      points: [{ title: "异常处理", body: "被动出站过滤脚本出错时默认停止发送。QQ 被动回复超时后可尝试主动发送。" }],
    },
  },
  // Column order is also the reading order of the portrait diagram.
  zones: [
    { label: "消息来源", nodes: [
      { id:"ov-im", icon:"message", title:"聊天平台", sub:"飞书、微信等五个平台", link:"quadrants", more:"收发四象限" },
      { id:"ov-gh", icon:"github", title:"GitHub", sub:"Issue、PR 与行评", link:"scope", more:"PR 路由" },
    ] },
    { label: "寻址", nodes: [
      { id:"ov-scope", icon:"gitBranch", title:"空间寻址", sub:"Scope / Origin", link:"scope", more:"空间路由" },
    ] },
    { label: "消息分流", nodes: [
      { id:"ov-active", icon:"arrows", title:"主动收发", sub:"读取历史与发送消息", link:"quadrants", more:"主动收发" },
      { id:"ov-ctrl", icon:"shield", title:"指令与权限", sub:"身份、指令与审批", link:"lifecycle/access", more:"模拟权限隔离" },
      { id:"ov-fifo", icon:"sliders", title:"会话队列", sub:"排队、追问与中止", link:"lifecycle/queue", more:"模拟并发调度" },
    ] },
    { label: "执行", nodes: [
      { id:"ov-ext", icon:"zap", title:"常驻扩展", sub:"自定义规则与定时任务", link:"extensions", more:"扩展与指令" },
      { id:"ov-session", icon:"cpu", title:"Agent 会话", sub:"推理与工具调用", link:"lifecycle/l5", more:"工具与守卫" },
      { id:"ov-worker", icon:"package", title:"独立工作树", sub:"后台代码任务", link:"lifecycle/l4", more:"核心调度" },
    ] },
    { label: "送达", nodes: [
      { id:"ov-deliver", icon:"send", title:"复核与发送", sub:"回复原群或原帖", link:"lifecycle/step-8", more:"投递流程" },
    ] },
  ],
  edges: [
    ["ov-e-im-sc","ov-im","ov-scope"],
    ["ov-e-gh-sc","ov-gh","ov-scope"],
    ["ov-e-sc-act","ov-scope","ov-active"],
    ["ov-e-sc-ctrl","ov-scope","ov-ctrl"],
    ["ov-e-sc-fifo","ov-scope","ov-fifo"],
    ["ov-e-act-ext","ov-active","ov-ext"],
    ["ov-e-ctrl-ext","ov-ctrl","ov-ext"],
    ["ov-e-ctrl-sess","ov-ctrl","ov-session"],
    ["ov-e-fifo-sess","ov-fifo","ov-session"],
    ["ov-e-fifo-work","ov-fifo","ov-worker"],
    ["ov-e-ext-del","ov-ext","ov-deliver"],
    ["ov-e-sess-del","ov-session","ov-deliver"],
    ["ov-e-work-del","ov-worker","ov-deliver"],
  ],
  problems: [
    { icon: "zap", title: "自定义指令每次都会调用模型吗？", linkNodes: ["ov-im", "ov-ctrl", "ov-ext"],
      text: "群成员直接发送指令时，扩展可以按规则回复。用自然语言提出请求时，模型先理解意图，再按发起人的权限代为执行。", source: "src/engine/extension-manager.ts" },
    { icon: "gitPr", title: "同一个仓库的两个 PR 怎么分开处理？", linkNodes: ["ov-gh", "ov-scope", "ov-fifo", "ov-worker"],
      text: "把 PR #42 精确绑定到单独的 Worker 会话。后续评论会优先匹配它，其他 PR 仍可由账号默认会话接收。", source: "src/engine/session-routing.ts" },
    { icon: "download", title: "怎么把多个群的讨论整理成日报？", linkNodes: ["ov-active", "ov-scope", "ov-deliver"],
      text: "你可以配置定时任务，用游标读取新增消息，在允许共享的范围内汇总。跨群共享需要审批，发送成功后再推进游标。", source: "skills/world-collaboration/SKILL.md" },
    { icon: "shield", title: "群友可以让 Agent 改本机文件吗？", linkNodes: ["ov-ctrl", "ov-session"],
      text: "普通成员默认使用 chat_only 策略。管理员还可配置工作区只读或继承宿主权限，实际可用工具取决于当前策略。", source: "src/agent/tool-guard.ts" },
  ],
  comparison: platformMatrix,
};
