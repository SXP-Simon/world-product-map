/**
 * Interactive Command & Interface Tree + Multi-Swimlane SVG Sequence Diagrams.
 * Designed so teammates can inspect the full CLI/API/Tool tree at a glance,
 * then trace concrete action sequences (starting with QQ file/image & group chat flows).
 */
import { glyph } from "./brand-icons.js";
import { esc, ghLink } from "./drawer.js";

// ---------------------------------------------------------------------------
// 1. Multi-Swimlane Action Sequence Scenarios
// ---------------------------------------------------------------------------
export const SEQUENCE_SCENARIOS = [
  {
    id: "qq-media",
    tab: "QQ 文件与图片双向收发",
    icon: "image",
    badge: "入站落盘 + 出站显式投递",
    summary: "入站：QQ 发图/文件自动落盘，模型直接看图/读文件，CLI 加 --json 取 localPath；出站：Agent 显式调 world_send_message 决定发哪些文件（绝不盲扫工作区），经 QQ /files → msg_type:7 投递并写回真实消息 ID。",
    lanes: ["QQ 群 / 私聊", "L2 QQ 传输", "L1/L4 引擎", "Harness / Agent", "CLI"],
    phaseSplitAfter: 3,
    phaseLabels: [
      { afterIndex: -1, text: "入站链路：QQ 发图 / 文件 → 落盘 → 进 Harness 与 CLI 取件", tone: "in" },
      { afterIndex: 3, text: "出站链路：Harness 产出文件 → 显式决定投递 → QQ 上传与发送", tone: "out" },
    ],
    steps: [
      {
        from: 0,
        to: 1,
        label: "发图片 / 文件 (URL)",
        sub: "Gateway 入站帧",
        code: "qq-gateway.ts → downloadInboundAttachments()",
        detail: "用户在 QQ 群 @ 机器人或私聊发来图片/文档，QQ Gateway 事件携带 attachments[].url 与 filename。",
        file: "src/transports/qq/qq-gateway.ts",
        line: 381,
      },
      {
        from: 1,
        to: 2,
        label: "下载落盘 mediaStagingDir",
        sub: "60s 下载 + 存 localPath",
        code: "qq-transport.ts:508 → messaging_history_messages.attachments[].localPath",
        detail: "下载到本地宿主分配的 mediaStagingDir 目录，生成含 localPath / kind / fileName / mimeType / sizeBytes 的记录并写入本机历史表。",
        file: "src/transports/qq/qq-transport.ts",
        line: 508,
      },
      {
        from: 2,
        to: 3,
        label: "图转 base64 · 文件注路径",
        sub: "图 ≤10MB · 文本 ≤16KB 预览",
        code: "inbound-envelope.ts:48 → imageUrlMessage() / attachedFileLine(localPath)",
        detail: "图片 ≤10MB 自动转 data:<mime>;base64 喂给视觉模型；普通文件注入 attachedFileLine 让 Agent 用 read_file 读取，可读文本 ≤16KB 直接带预览。",
        file: "src/engine/inbound-envelope.ts",
        line: 48,
      },
      {
        from: 4,
        to: 2,
        label: "history <scope> --json 取 localPath",
        sub: "CLI 直接读已落盘本机路径",
        code: "penguin world history qq/<bot>/group/<id> --json  # => messages[].attachments[].localPath",
        detail: "CLI 或自动化脚本通过 history --json 直接拿到每条消息的 attachments[].localPath 绝对路径，无需重复向 QQ 拉取。",
        file: "src/cli/history-cursor-cmds.ts",
        line: 118,
      },
      {
        from: 3,
        to: 2,
        label: "显式调 world_send_message",
        sub: "自主挑产出文件 · 不盲扫",
        code: 'world_send_message({ attachments: [{ filePath: "/abs/report.png" }], text: "结果如下" })\n// CLI 等价：penguin world call send <scope> --image ./report.png --file ./out.pdf',
        detail: "工作区中间文件很多，不做静态后缀盲扫；由 Agent 显式调 world_send_message（或 CLI call send --image/--file）精确指定要投递的文件；跨群发本机文件走 file_send 审批。",
        file: "src/agent/tool-defs-messaging.ts",
        line: 140,
      },
      {
        from: 2,
        to: 1,
        label: "sendChecked → POST /files",
        sub: "base64 上传换 file_info",
        code: "POST /v2/groups/:id/files { file_type: 1|3|4, file_name, file_data: base64, srv_send_msg: false }",
        detail: "先过 sendChecked 防漂移与出站过滤，再由 L2 将本机文件以 base64 上传到 QQ 富媒体接口换回临时 file_info（file_type: 1=图 / 3=语音 / 4=文件）。",
        file: "src/transports/qq/qq-transport.ts",
        line: 566,
      },
      {
        from: 1,
        to: 0,
        label: "POST /messages (msg_type:7)",
        sub: "5m 原路 · 超窗主动 · 记 ID",
        code: "POST /v2/groups/:id/messages { msg_type: 7, media: { file_info }, msg_id?, msg_seq? }",
        detail: "用 file_info 发送富媒体消息；5 分钟内带 msg_id 原路回复，超窗自动剥离旧 msg_id 降级主动发送，并记录真实 messageId + fileName 供后续「引用这张图」反查。",
        file: "src/transports/qq/qq-transport.ts",
        line: 597,
      },
    ],
    gaps: [
      "CLI 非 --json 文本模式目前仅打印 [附件: name]，取路径需加 --json（后续可在 formatters.ts 补打 localPath）",
      "CLI 若通过 --server 连远端机器（不共享磁盘），暂缺 GET /api/world/media/:id 下载接口",
      "QQ 官方 API 的 file_type: 4（通用文件）受群权限/后缀白名单约束，图片 file_type: 1 最稳，失败会返回明确错误码",
    ],
    contractId: "outbound-result",
    testFile: "test/world-r41-qq-quoted-ids.test.ts",
  },
  {
    id: "qq-chat-steer",
    tab: "QQ 群消息收发与中途插话",
    icon: "message",
    badge: "FIFO · steerIfBusy · 5m 降级",
    summary: "展示 QQ 群聊从 @ 唤醒、同主人 15 秒后中途追问软打断、45 秒静默内部提醒，到超 5 分钟被动回复窗口自动降级主动发送的完整动作序列。",
    lanes: ["QQ 群", "L2 QQ 传输", "L4 FIFO / 心跳", "Harness / Agent"],
    phaseLabels: [],
    steps: [
      {
        from: 0,
        to: 1,
        label: "主人在 QQ 群 @机器人 提问",
        sub: "Gateway 收到 GROUP_AT_MESSAGE_CREATE",
        code: "WorldTransportInboundPayload { platform: 'qq', mentioned: true, replyToMessageId: 'm_101' }",
        detail: "L2 解析 QQ 原始帧、清洗 <@OPENID> 与 <faceType> 表情标签，并结合引用线索封装标准入站载荷。",
        file: "src/engine/normalizers/qq.ts",
        line: 1,
      },
      {
        from: 1,
        to: 2,
        label: "锁定 Origin 信任级并入队启动轮次",
        sub: "Per-Session FIFO 串行 · 记入历史",
        code: "dispatchToSession() → activeTurn = { scopeKey, tier: 'trusted_controller', replyTo: 'm_101' }",
        detail: "先将入站消息落盘本机历史，再按真实 senderId 标定信任级，开启本会话活跃轮次并挂上 45s 静默监测。",
        file: "src/engine/turn-dispatcher.ts",
        line: 1,
      },
      {
        from: 2,
        to: 3,
        label: "startTask() 唤醒 Agent 开始执行",
        sub: "内联简短进展自动回流群聊",
        code: "runner.startTask(sessionId, envelopeRecords, { queueIfBusy: true })",
        detail: "复杂多步任务在第一轮工具前顺带输出一句短进展，由 World 自动以防刷屏节流发回群聊。",
        file: "src/shared/ports.ts",
        line: 75,
      },
      {
        from: 0,
        to: 2,
        label: "15s 后同主人追发「只看后端字段」",
        sub: "命中运行中轮次 · 绕过外层 FIFO 锁",
        code: "same scopeKey && same trusted_controller → runner.startTask(..., { steerIfBusy: true })",
        detail: "识别为同空间同主人追问，直接软打断注入正在思考的轮次并刷新回复锚点为 m_102（普通群友严禁 steer 进主人轮次）。",
        file: "src/engine/turn-dispatcher.ts",
        line: 1,
      },
      {
        from: 2,
        to: 3,
        label: "若连续静默 45s：注入内部时钟提醒",
        sub: "零硬编码模板群发 · 单轮最多 2 次",
        code: "turn-ack.ts:81 → steer('[World 运行时时钟提醒] 已静默 45s…')",
        detail: "绝不背着 Agent 往群里发固定机械话术；仅向运行中模型注入轻量提醒，由 Agent 自己用自然口吻汇报真实进度。",
        file: "src/engine/turn-ack.ts",
        line: 81,
      },
      {
        from: 3,
        to: 1,
        label: "产出最终回复 → sendChecked 复核投递",
        sub: "5m 内原路回复 · 超窗自动剥离旧 msg_id 降级主动发",
        code: "delivery-checked.ts → passive_reply_window_expired ? retryProactive() : reply(m_102)",
        detail: "若任务耗时超过 QQ 5 分钟被动窗，自动剥离过期 msg_id 降级尝试主动发送，彻底避免写完回复静默蒸发。",
        file: "src/engine/delivery-checked.ts",
        line: 52,
      },
      {
        from: 1,
        to: 0,
        label: "消息送达 QQ 群 + 返回精简回执",
        sub: "写回真实 messageId · 回执体积 -95%",
        code: "{ ok: true, receiptId: 'rcpt_89', remoteMessageId: 'm_205' }",
        detail: "送达成功写回本机历史与引用索引；若由工具发送，仅向模型返回极简回执避免上下文膨胀。",
        file: "src/transports/qq/qq-transport.ts",
        line: 640,
      },
    ],
    gaps: [
      "主动降级受 QQ 开放平台群主动消息配额限制，额度耗尽时会明确标 expired 并留存原因",
    ],
    contractId: "host-runner",
    testFile: "test/world-r41-steer-heartbeat.test.ts",
  },
  {
    id: "ext-dual",
    tab: "群内扩展双入口（0-Token / 隔离 AI）",
    icon: "zap",
    badge: "零凭据 Worker · 双入口",
    summary: "展示 /签到 走 0-Token 快通道毫秒级秒回，以及群友说大白话时由 AI 调 world_extension(action='run') 继承本人权限代跑并在隔离小会话总结的完整链路。",
    lanes: ["群成员", "L4 指令路由", "零凭据 Worker", "L1 KV / Files", "隔离小会话"],
    phaseLabels: [],
    steps: [
      {
        from: 0,
        to: 1,
        label: "群友直发 /签到",
        sub: "命中扩展斜杠指令（系统保留字永远优先）",
        code: "CommandRegistry.resolveCommand('/签到', scopeKey)  // specificity + priority 升序",
        detail: "先排除 /stop /new /reset 等系统保留命令，再按作用域特异度 + priority 确定性匹配扩展。",
        file: "src/engine/command-registry.ts",
        line: 359,
      },
      {
        from: 1,
        to: 2,
        label: "调用独立子进程 onCommand(event, call, ctx)",
        sub: "无任何 Token/Secret · 陌生包禁外网",
        code: "extension-runner.ts → Worker IPC (env stripped of *TOKEN*/*SECRET*/*KEY*)",
        detail: "Worker 永远拿不到平台密钥；从外部仓库导入的包默认跑在 restricted 沙箱，连续 3 次异常自动熔断回滚。",
        file: "src/engine/extension-runner.ts",
        line: 1,
      },
      {
        from: 2,
        to: 3,
        label: "ctx.kv.incr() 原子加分并返回 ctx.reply()",
        sub: "0 次大模型调用 · 按 (ext, scope) 隔离",
        code: "const n = await ctx.kv.incr('checkin:' + event.senderId, 1); return ctx.reply('第 ' + n + ' 次');",
        detail: "确定性逻辑毫秒完成并短路主会话队列，不烧 Token、不占聊天上下文。",
        file: "src/engine/extension-worker-ctx.ts",
        line: 120,
      },
      {
        from: 0,
        to: 1,
        label: "群友说「整理今天群聊」→ AI 代跑扩展",
        sub: "world_extension(action='run') 继承触发者权限",
        code: "world_extension({ action: 'run', commandText: '/群梳理 24', deliver: true })",
        detail: "群友记不住斜杠命令也没关系，主 AI 按本人真实身份权限代为触发扩展（普通成员绝不能借 AI 跑主人命令）。",
        file: "src/agent/tool-defs-extensions.ts",
        line: 771,
      },
      {
        from: 2,
        to: 4,
        label: "ctx.session.run({ isolate: true, json: true })",
        sub: "隔离小会话总结，绝不污染主群上下文",
        code: "const res = await ctx.session.run({ prompt, isolate: true, json: true });",
        detail: "在独立小会话里完成百条群聊提炼并落盘 data/digests/latest.json，结果干净投递回群。",
        file: "src/engine/extension-worker-ctx.ts",
        line: 120,
      },
    ],
    gaps: [
      "World 核心仓已清空全部预装示例包，扩展（如 group-digest）通过 GitHub 仓按需体检导入",
    ],
    contractId: "extension-decision",
    testFile: "test/world-extension-packages.test.ts",
  },
  {
    id: "pr-worktree",
    tab: "PR 行评 → 独立工作树 → 私聊审批合并",
    icon: "gitPr",
    badge: "GitHub App · 隔离并发",
    summary: "展示 PR 评审评论如何通过精确绑定直通隔离 Git Worktree Worker 自动修改测试，并把高危合并动作发往主人私聊按钮卡一键合入的完整序列。",
    lanes: ["GitHub PR #42", "L2 Poller", "L4 精确绑定", "Worktree Worker", "主人私聊"],
    phaseLabels: [],
    steps: [
      {
        from: 0,
        to: 1,
        label: "评审在 PR #42 第 42 行留行评",
        sub: "GitHub App RS256 轮询 / HMAC Webhook",
        code: "github-poller.ts → scopeKey: 'github/<bot>/repo/<owner>/<repo>/pr/42'",
        detail: "提取 PR 编号、代码行评 ID 与评论位置，封装为标准入站载荷。",
        file: "src/transports/github/github-poller.ts",
        line: 1,
      },
      {
        from: 1,
        to: 2,
        label: "精确 Binding 覆盖总机（Pass-Through）",
        sub: "零打扰前台群聊与账号 Router",
        code: "world_handover_scope 已建精确绑定 → isPassThrough: true",
        detail: "精确 PR 绑定优先级严格高于账号默认总机，评论直接路由给该 PR 专属会话。",
        file: "src/agent/tool-defs-automation.ts",
        line: 273,
      },
      {
        from: 2,
        to: 3,
        label: "在隔离 Git Worktree 改代码跑单测并 push",
        sub: "多个 PR 并发修改互不覆盖",
        code: "Worker Session → edit / test / git push → github.pr.review 原位回评",
        detail: "修改完成后沿 WorldOrigin 自动贴回原行评线程，并用 GitHub App 身份发评（避免误用本机个人 gh CLI）。",
        file: "src/agent/github-scope-routing.ts",
        line: 1,
      },
      {
        from: 3,
        to: 4,
        label: "发起合并审批卡至主人私聊 / 桌面",
        sub: "严禁公共群批准高危合并",
        code: "world_request_action({ action: 'github_pr_merge', repo, prNumber: 42 })",
        detail: "高危操作挂起在 world_approvals 队列，发原生按钮卡到主人私聊或桌面审批面板。",
        file: "src/server/routes/approval-routes.ts",
        line: 179,
      },
      {
        from: 4,
        to: 0,
        label: "主人点「批准」→ 秒 ACK → 真 Merge API",
        sub: "合入 main 并自动清按钮与临时工作树",
        code: "POST /api/world/approvals/:id/resolve { decision: 'approved' } → GitHub Merge API",
        detail: "点击按钮先发 interaction.ack 防转圈，真实合并成功后清掉卡片按钮并回收 Worktree。",
        file: "src/server/routes/approval-routes.ts",
        line: 248,
      },
    ],
    gaps: [
      "提 PR 后自动挂起监听 CI 回调续跑（跨 Turn 订阅）已列入下一阶段演进，目前通过 Poller 响应新评论/行评",
    ],
    contractId: "platform-transport",
    testFile: "test/world-github-repo-read-and-cli-guard.test.ts",
  },
];

export function renderSequenceDiagram(atlas, scenarioId, activeStepIdx, playing) {
  const sc = SEQUENCE_SCENARIOS.find((s) => s.id === scenarioId) || SEQUENCE_SCENARIOS[0];
  const lanes = sc.lanes;
  const nLanes = lanes.length;
  const W = 1020;
  const leftStart = 114;
  const rightEnd = W - 78;
  const laneStep = (rightEnd - leftStart) / (nLanes - 1);
  const laneX = (i) => Math.round(leftStart + i * laneStep);

  // Build vertical layout with optional phase divider banners
  const rows = [];
  let y = 82;
  const phaseByAfter = new Map((sc.phaseLabels || []).map((p) => [p.afterIndex, p]));
  if (phaseByAfter.has(-1)) {
    rows.push({ kind: "phase", y, ...phaseByAfter.get(-1) });
    y += 34;
  }
  sc.steps.forEach((st, idx) => {
    rows.push({ kind: "step", idx, y, step: st });
    y += 60;
    if (phaseByAfter.has(idx)) {
      rows.push({ kind: "phase", y: y - 10, ...phaseByAfter.get(idx) });
      y += 30;
    }
  });
  const H = y + 22;
  const cur = sc.steps[activeStepIdx] || sc.steps[0];

  const svg = `
    <svg class="seq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sc.tab)} 动作序列图">
      <defs>
        <marker id="seq-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,1 L9,5 L0,9 Z" fill="var(--fg-muted)" />
        </marker>
        <marker id="seq-arr-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,1 L9,5 L0,9 Z" fill="var(--accent)" />
        </marker>
      </defs>

      <!-- Swimlane Headers & Vertical Lifelines -->
      ${lanes
        .map((name, i) => {
          const x = laneX(i);
          const isActorActive = cur.from === i || cur.to === i;
          return `<g>
            <line x1="${x}" y1="50" x2="${x}" y2="${H - 12}" stroke="${isActorActive ? "var(--accent-border)" : "var(--border)"}" stroke-width="${isActorActive ? 1.5 : 1}" stroke-dasharray="4 4" />
            <rect x="${x - 64}" y="12" width="128" height="36" rx="9" fill="${isActorActive ? "var(--accent-soft)" : "var(--bg-card)"}" stroke="${isActorActive ? "var(--accent)" : "var(--border-strong)"}" stroke-width="${isActorActive ? 1.5 : 1.1}" />
            <text x="${x}" y="35" text-anchor="middle" fill="var(--fg)" font-size="12" font-weight="600">${esc(name)}</text>
          </g>`;
        })
        .join("")}

      <!-- Phase Banners & Action Arrows -->
      ${rows
        .map((row) => {
          if (row.kind === "phase") {
            const bg = row.tone === "in" ? "var(--accent-soft)" : "var(--green-soft)";
            const fg = row.tone === "in" ? "var(--accent)" : "var(--green)";
            return `<g>
              <rect x="14" y="${row.y - 16}" width="${W - 28}" height="24" rx="6" fill="${bg}" />
              <text x="28" y="${row.y}" fill="${fg}" font-size="11.5" font-weight="600">${esc(row.text)}</text>
            </g>`;
          }
          const { idx, step } = row;
          const x1 = laneX(step.from);
          const x2 = laneX(step.to);
          const dir = x2 > x1 ? 1 : -1;
          const startX = x1 + dir * 6;
          const endX = x2 - dir * 8;
          const midX = Math.round((x1 + x2) / 2);
          const isActive = idx === activeStepIdx;
          const strokeColor = isActive ? "var(--accent)" : "var(--fg-muted)";
          const labelFill = isActive ? "var(--fg)" : "var(--fg-muted)";
          return `<g class="seq-step ${isActive ? "active" : ""}" data-seq-step="${idx}">
            <rect x="14" y="${row.y - 24}" width="${W - 28}" height="50" rx="8" fill="${isActive ? "var(--accent-soft)" : "transparent"}" opacity="${isActive ? 0.45 : 0}" />
            <!-- Dedicated left-gutter step badge (zero overlap with arrow labels) -->
            <rect x="20" y="${row.y - 7}" width="26" height="20" rx="6" fill="${isActive ? "var(--accent)" : "var(--bg-card)"}" stroke="${isActive ? "var(--accent)" : "var(--border-strong)"}" />
            <text x="33" y="${row.y + 7}" text-anchor="middle" fill="${isActive ? "#ffffff" : "var(--fg-muted)"}" font-size="10.5" font-family="var(--mono)" font-weight="700">0${idx + 1}</text>
            <circle cx="${x1}" cy="${row.y + 4}" r="4" fill="${strokeColor}" />
            <line x1="${startX}" y1="${row.y + 4}" x2="${endX}" y2="${row.y + 4}" stroke="${strokeColor}" stroke-width="${isActive ? 2.2 : 1.4}" marker-end="${isActive ? "url(#seq-arr-active)" : "url(#seq-arr)"}" />
            <text x="${midX}" y="${row.y - 6}" text-anchor="middle" fill="${labelFill}" font-size="12" font-weight="${isActive ? 700 : 500}" paint-order="stroke" stroke="var(--bg)" stroke-width="5" stroke-linejoin="round">${esc(step.label)}</text>
            <text x="${midX}" y="${row.y + 20}" text-anchor="middle" fill="var(--fg-subtle)" font-size="10.5" paint-order="stroke" stroke="var(--bg)" stroke-width="4" stroke-linejoin="round">${esc(step.sub)}</text>
          </g>`;
        })
        .join("")}
    </svg>
  `;

  return `<div class="seq-shell">
    <div class="seq-head">
      <div class="seq-head-left">
        <span class="badge info">${esc(sc.badge)}</span>
        <h3>${esc(sc.tab)}</h3>
      </div>
      <div class="seq-head-actions">
        <button type="button" class="pill active" data-open-contract="${esc(sc.contractId)}">${glyph("code", 13)} 对应 TS 契约</button>
        <a href="${esc(ghLink(atlas, sc.testFile))}" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem">回归测试 ↗</a>
      </div>
    </div>

    <div class="seq-scroll">${svg}</div>

    <div class="seq-inspector">
      <button type="button" class="play-btn" id="seqPlayBtn" title="${playing ? "暂停播放" : "逐步播放动作序列"}" aria-label="${playing ? "暂停" : "播放"}">
        ${glyph(playing ? "pause" : "play", 15)}
      </button>
      <div class="seq-inspector-body">
        <div class="seq-inspector-top">
          <span class="badge info">步骤 0${activeStepIdx + 1} / 0${sc.steps.length}</span>
          <strong>${esc(lanes[cur.from])} → ${esc(lanes[cur.to])}</strong>
          <a href="${esc(ghLink(atlas, cur.file, cur.line))}" target="_blank" rel="noopener noreferrer" style="font-family:var(--mono);font-size:0.74rem;margin-left:auto">${esc(cur.file.replace("src/", ""))}:${cur.line} ↗</a>
        </div>
        <p>${esc(cur.detail)}</p>
        <pre class="code-snippet"><code>${esc(cur.code)}</code></pre>
      </div>
    </div>

    ${
      sc.gaps?.length
        ? `<div class="seq-gaps">
            <strong>当前客观边界与待补小项：</strong>
            <ul>${sc.gaps.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
          </div>`
        : ""
    }
  </div>`;
}

// ---------------------------------------------------------------------------
// 2. Interactive Command & Interface Tree (CLI + Tools + HTTP + Host Ports)
// ---------------------------------------------------------------------------
function groupBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const k = keyFn(item);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(item);
  }
  return [...map.entries()];
}

function buildCliTreeHtml(atlas, q) {
  const groups = groupBy(atlas.cliCommands, (c) => c.group || "其他");
  const branchHtml = groups
    .map(([gName, cmds]) => {
      const matchedCmds = cmds.filter(
        (c) =>
          !q ||
          c.command.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          (c.children || []).some((ch) => `${ch.cmd} ${ch.flags} ${ch.note}`.toLowerCase().includes(q)),
      );
      if (matchedCmds.length === 0) return "";
      return `<details class="tree-branch" open>
        <summary><span class="tree-folder">${glyph("terminal", 13)} ${esc(gName)}</span><span class="tree-cnt">${matchedCmds.length}</span></summary>
        <ul class="tree-ul">
          ${matchedCmds
            .map((c) => {
              const kids = c.children || [];
              if (kids.length > 0) {
                return `<li>
                  <div class="tree-leaf">
                    <button type="button" class="tree-node-btn" data-open-cli="${esc(c.name)}">
                      <code><strong>${esc(c.command)}</strong></code>
                      <span class="tree-note">${esc(c.summary)}</span>
                    </button>
                  </div>
                  <ul class="tree-ul sub">
                    ${kids
                      .map(
                        (k) => `<li>
                          <a class="tree-subleaf" href="${esc(ghLink(atlas, k.file, k.line))}" target="_blank" rel="noopener noreferrer">
                            <code>${esc(k.cmd)}</code>
                            ${k.flags ? `<code class="tree-flags">${esc(k.flags)}</code>` : ""}
                            <span class="tree-note">${esc(k.note)}</span>
                          </a>
                        </li>`,
                      )
                      .join("")}
                  </ul>
                </li>`;
              }
              return `<li>
                <div class="tree-leaf">
                  <button type="button" class="tree-node-btn" data-open-cli="${esc(c.name)}">
                    <code><strong>${esc(c.command)}</strong></code>
                    <span class="tree-note">${esc(c.summary)}</span>
                  </button>
                </div>
              </li>`;
            })
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return `<div class="tree-panel">
    <div class="tree-panel-head">
      <div class="tree-root-title">${glyph("terminal", 15)} <code>penguin world</code> CLI 命令树</div>
      <span class="badge info">${atlas.cliCommands.length} 主命令</span>
    </div>
    <div class="tree-body">${branchHtml || '<p class="tree-empty">无匹配 CLI 命令</p>'}</div>
  </div>`;
}

function buildToolsTreeHtml(atlas, q) {
  const groups = groupBy(atlas.agentTools, (t) => `${t.quadrant} · ${t.group}`);
  const branchHtml = groups
    .map(([gName, tools]) => {
      const matched = tools.filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.params.some((p) => p.toLowerCase().includes(q)),
      );
      if (matched.length === 0) return "";
      return `<details class="tree-branch" open>
        <summary><span class="tree-folder">${glyph("zap", 13)} ${esc(gName)}</span><span class="tree-cnt">${matched.length}</span></summary>
        <ul class="tree-ul">
          ${matched
            .map(
              (t) => `<li>
                <div class="tree-leaf">
                  <button type="button" class="tree-node-btn" data-open-tool="${esc(t.name)}">
                    <code><strong>${esc(t.name)}</strong></code>
                    ${t.params.length ? `<code class="tree-flags">(${esc(t.params.slice(0, 3).join(", "))}${t.params.length > 3 ? ", …" : ""})</code>` : ""}
                    <span class="tree-note">${esc(t.trust)}</span>
                  </button>
                </div>
              </li>`,
            )
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return `<div class="tree-panel">
    <div class="tree-panel-head">
      <div class="tree-root-title">${glyph("zap", 15)} <code>world_*</code> Agent 工具树</div>
      <span class="badge info">${atlas.agentTools.length} 个工具</span>
    </div>
    <div class="tree-body">${branchHtml || '<p class="tree-empty">无匹配工具</p>'}</div>
  </div>`;
}

function buildHttpTreeHtml(atlas, q) {
  const groups = groupBy(atlas.httpRoutes, (r) => {
    const seg = r.path.replace(/^\/api\/world\/?/, "").split("/")[0] || "root";
    return `/api/world/${seg}`;
  }).sort((a, b) => a[0].localeCompare(b[0]));

  const branchHtml = groups
    .map(([prefix, routes]) => {
      const matched = routes.filter(
        (r) => !q || r.path.toLowerCase().includes(q) || r.group.toLowerCase().includes(q) || r.method.toLowerCase().includes(q),
      );
      if (matched.length === 0) return "";
      const openByDefault = q.length > 0 || ["/api/world/runtime", "/api/world/scopes", "/api/world/approvals", "/api/world/webhooks"].includes(prefix);
      return `<details class="tree-branch" ${openByDefault ? "open" : ""}>
        <summary><span class="tree-folder"><code>${esc(prefix)}</code> <small>${esc(matched[0].group)}</small></span><span class="tree-cnt">${matched.length}</span></summary>
        <ul class="tree-ul">
          ${matched
            .map(
              (r) => `<li>
                <a class="tree-subleaf" href="${esc(ghLink(atlas, r.file, r.line))}" target="_blank" rel="noopener noreferrer">
                  <span class="method-pill method-${esc(r.method)}">${esc(r.method)}</span>
                  <code>${esc(r.path.replace(/^\/api\/world/, "") || "/")}</code>
                  <span class="tree-note">${r.auth === "signature" ? "HMAC 验签" : "用户态"}</span>
                </a>
              </li>`,
            )
            .join("")}
        </ul>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  return `<div class="tree-panel">
    <div class="tree-panel-head">
      <div class="tree-root-title">${glyph("code", 15)} <code>/api/world/*</code> HTTP 接口树</div>
      <span class="badge info">${atlas.httpRoutes.length} 条路由</span>
    </div>
    <div class="tree-body">${branchHtml || '<p class="tree-empty">无匹配 HTTP 路由</p>'}</div>
  </div>`;
}

function buildPortsTreeHtml(atlas, q) {
  const reqs = atlas.hostPluginContract.requires.filter(
    (r) => !q || r.key.toLowerCase().includes(q) || r.iface.toLowerCase().includes(q),
  );
  const contracts = atlas.contracts.filter(
    (c) => !q || c.short.toLowerCase().includes(q) || c.plain.toLowerCase().includes(q),
  );
  return `<div class="tree-panel">
    <div class="tree-panel-head">
      <div class="tree-root-title">${glyph("layers", 15)} 宿主窄端口 &amp; 核心 TS 契约树</div>
      <span class="badge info">${atlas.hostPluginContract.requires.length} 端口 · ${atlas.contracts.length} 契约</span>
    </div>
    <div class="tree-body">
      <details class="tree-branch" open>
        <summary><span class="tree-folder">核心 TypeScript 契约（点击看完整签名）</span><span class="tree-cnt">${contracts.length}</span></summary>
        <ul class="tree-ul">
          ${contracts
            .map(
              (c) => `<li>
                <div class="tree-leaf">
                  <button type="button" class="tree-node-btn" data-open-contract="${esc(c.id)}">
                    <span class="badge info">${esc(c.layer)}</span>
                    <code><strong>${esc(c.short)}</strong></code>
                    <span class="tree-note">${esc(c.file.replace("src/", ""))}#L${c.startLine}</span>
                  </button>
                </div>
              </li>`,
            )
            .join("")}
        </ul>
      </details>
      <details class="tree-branch" open>
        <summary><span class="tree-folder"><code>ifaces.json</code> 宿主注入依赖</span><span class="tree-cnt">${reqs.length}</span></summary>
        <ul class="tree-ul">
          ${reqs
            .map(
              (r) => `<li>
                <div class="tree-leaf">
                  <button type="button" class="tree-node-btn" data-open-contract="host-sessions">
                    <code><strong>${esc(r.key)}</strong></code>
                    <span class="tree-note">${esc(r.iface.split("#")[1] || r.iface)}</span>
                  </button>
                </div>
              </li>`,
            )
            .join("")}
        </ul>
      </details>
    </div>
  </div>`;
}

export function renderInterfaceTree(atlas, treeMode, query) {
  const q = (query || "").trim().toLowerCase();
  let grid = "";
  if (treeMode === "cli") grid = `<div class="tree-grid single">${buildCliTreeHtml(atlas, q)}</div>`;
  else if (treeMode === "tools") grid = `<div class="tree-grid single">${buildToolsTreeHtml(atlas, q)}</div>`;
  else if (treeMode === "http") grid = `<div class="tree-grid single">${buildHttpTreeHtml(atlas, q)}</div>`;
  else if (treeMode === "ports") grid = `<div class="tree-grid single">${buildPortsTreeHtml(atlas, q)}</div>`;
  else {
    grid = `<div class="tree-grid">
      ${buildCliTreeHtml(atlas, q)}
      ${buildToolsTreeHtml(atlas, q)}
      ${buildHttpTreeHtml(atlas, q)}
      ${buildPortsTreeHtml(atlas, q)}
    </div>`;
  }

  return `
    <div class="tree-toolbar">
      <div class="pill-row compact">
        <button type="button" class="pill" data-tree-mode="all" aria-selected="${treeMode === "all"}">全部 4 棵树</button>
        <button type="button" class="pill" data-tree-mode="cli" aria-selected="${treeMode === "cli"}">CLI 命令树 (${atlas.cliCommands.length})</button>
        <button type="button" class="pill" data-tree-mode="tools" aria-selected="${treeMode === "tools"}">Agent 工具树 (${atlas.agentTools.length})</button>
        <button type="button" class="pill" data-tree-mode="http" aria-selected="${treeMode === "http"}">HTTP 路由树 (${atlas.httpRoutes.length})</button>
        <button type="button" class="pill" data-tree-mode="ports" aria-selected="${treeMode === "ports"}">宿主端口 &amp; 契约</button>
      </div>
      <input id="treeFilterInput" class="tree-search" type="search" value="${esc(query)}" placeholder="过滤树节点（如 send / image / file / history / approvals）…" />
    </div>
    ${grid}
  `;
}
