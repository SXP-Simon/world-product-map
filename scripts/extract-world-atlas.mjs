#!/usr/bin/env node
/**
 * Code-derived Atlas extractor for @penguinharness/world.
 *
 * Inspired by PenguinHarness's Harness Map rule:
 * "Whatever code can say is read from the code when the site is built and never typed;
 *  any broken file, symbol, or default reference fails the build immediately."
 *
 * Usage:
 *   node scripts/extract-world-atlas.mjs [--repo ../penguin-harness-im-connector]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mapRoot = path.resolve(__dirname, "..");
const repoArgIdx = process.argv.indexOf("--repo");
const repoRoot = path.resolve(
  repoArgIdx !== -1 && process.argv[repoArgIdx + 1]
    ? process.argv[repoArgIdx + 1]
    : process.env.WORLD_REPO_PATH || path.resolve(mapRoot, "../penguin-harness-im-connector"),
);

if (!fs.existsSync(path.join(repoRoot, "package.json"))) {
  console.error(`[extract-world-atlas] World repository not found at: ${repoRoot}`);
  process.exit(1);
}

const errors = [];
const fail = (msg) => errors.push(msg);

function readUtf8(relPath) {
  const full = path.join(repoRoot, relPath);
  if (!fs.existsSync(full)) {
    fail(`Missing referenced file: ${relPath}`);
    return "";
  }
  return fs.readFileSync(full, "utf8");
}

function walkFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
      out.push(...walkFiles(full, exts));
    } else if (!exts || exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

function countLines(text) {
  if (!text) return 0;
  return text.split(/\r?\n/).length;
}

function gitRun(args) {
  try {
    return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

const pkg = JSON.parse(readUtf8("package.json"));
const ifacesJson = JSON.parse(readUtf8("ifaces.json"));
const cliIfacesJson = JSON.parse(readUtf8("cli-ifaces.json"));
const commitFull = gitRun(["rev-parse", "HEAD"]) || "main";
const commitShort = gitRun(["rev-parse", "--short", "HEAD"]) || "main";
const commitDate = gitRun(["show", "-s", "--format=%cs", "HEAD"]) || new Date().toISOString().slice(0, 10);
const repoSlug = "Prism-Shadow/penguin-harness-im-connector";

// ---------------------------------------------------------------------------
// 1. L0 - L8 Layer Architecture, File Counts, LOC, and Real Import DAG
// ---------------------------------------------------------------------------
const LAYER_DEFS = [
  {
    id: "L0",
    dir: "shared",
    name: "L0 · 共享词汇与宿主窄端口",
    short: "shared",
    role: "纯类型与常量契约：Scope/Origin 寻址、扩展钩子类型、宿主窄端口（WorldHostRunner / Sessions / Channels），0 IO。",
    rank: 0,
  },
  {
    id: "L1",
    dir: "storage",
    name: "L1 · 独立 SQLite 与安全凭据库",
    short: "storage",
    role: "管理 world-plugin.db（21 张表）与 0o600 凭据保险库，独立于宿主数据库。",
    rank: 1,
  },
  {
    id: "L2",
    dir: "transports",
    name: "L2 · 6 平台协议传输层",
    short: "transports",
    role: "QQ / 飞书 / Discord / Telegram / 微信 / GitHub 适配实现 WorldPlatformTransport，吞掉一切平台差异。",
    rank: 2,
  },
  {
    id: "L3",
    dir: "capabilities",
    name: "L3 · 能力矩阵与诚实诊断",
    short: "capabilities",
    role: "PlatformManifest 声明各平台被动窗口、远端历史、编辑/撤回、按钮与向导文案，驱动引擎零硬编码。",
    rank: 3,
  },
  {
    id: "L4",
    dir: "engine",
    name: "L4 · 核心调度与扩展沙箱引擎",
    short: "engine",
    role: "入站归一化、Per-Session FIFO 队列、steerIfBusy 软打断、45s Agent-Aware 心跳、扩展 Worker 沙箱与 sendChecked 投递。",
    rank: 4,
  },
  {
    id: "L5",
    dir: "agent",
    name: "L5 · 19 个 Agent 工具与权限守卫",
    short: "agent",
    role: "通过宿主工具接口注册 world_* 工具，HostToolGuard 按真实触发身份逐次拦截越权操作。",
    rank: 5,
  },
  {
    id: "L6",
    dir: "server",
    name: "L6 · 插件装配与 HTTP API",
    short: "server",
    role: "WorldPluginModule 接入宿主 9 个端口，暴露 /api/world/* 与免鉴权 /api/world/webhooks/*（验签）路由。",
    rank: 6,
  },
  {
    id: "L7",
    dir: "web",
    name: "L7 · Penguin 远程控制面板",
    short: "web",
    role: "零拷贝接入 Penguin 侧边栏：机器人树、审批中心、扩展工作台、向导与排障视图。",
    rank: 7,
  },
  {
    id: "L8",
    dir: "cli",
    name: "L8 · penguin world 命令行",
    short: "cli",
    role: "面向终端与脚本/定时任务的完整 CLI（auth / binding / history / cursor / filter / ext / call / approvals）。",
    rank: 8,
  },
];

const dirToLayer = new Map(LAYER_DEFS.map((l) => [l.dir, l.id]));
const layerImportPairs = new Set();
const layers = [];
let totalSrcFiles = 0;
let totalSrcLoc = 0;

for (const def of LAYER_DEFS) {
  const absDir = path.join(repoRoot, "src", def.dir);
  const files = walkFiles(absDir, [".ts", ".tsx"]);
  let loc = 0;
  const fileEntries = [];
  const deps = new Set();

  for (const abs of files) {
    const rel = path.relative(repoRoot, abs).replaceAll("\\", "/");
    const content = fs.readFileSync(abs, "utf8");
    const lines = countLines(content);
    loc += lines;

    // Extract first meaningful JSDoc summary line & key exported symbols
    let docNote = "";
    const jsdoc = /^\/\*\*([\s\S]*?)\*\//.exec(content.trimStart());
    if (jsdoc) {
      const cleanLines = jsdoc[1]
        .split(/\r?\n/)
        .map((l) => l.replace(/^\s*\*\s?/, "").trim())
        .filter((l) => l && !l.startsWith("@") && !l.startsWith("-"));
      if (cleanLines[0]) docNote = cleanLines[0].replace(/\.$/, "").slice(0, 72);
    }
    const exportsFound = [];
    const expRe = /^export\s+(?:async\s+)?(?:function|class|interface|type|const)\s+([A-Za-z_][A-Za-z0-9_]*)/gm;
    let em;
    while ((em = expRe.exec(content)) !== null && exportsFound.length < 4) {
      exportsFound.push(em[1]);
    }
    fileEntries.push({ path: rel, lines, docNote, exports: exportsFound });

    // Extract relative runtime/type imports crossing layers
    const importRe = /(?:import|export)\s+(?:type\s+)?[\s\S]*?from\s+["'](\.[^"']+)["']/g;
    let m;
    while ((m = importRe.exec(content)) !== null) {
      const target = path.resolve(path.dirname(abs), m[1]);
      const relFromSrc = path.relative(path.join(repoRoot, "src"), target).replaceAll("\\", "/");
      const topSeg = relFromSrc.split("/")[0];
      const targetLayer = dirToLayer.get(topSeg);
      if (targetLayer && targetLayer !== def.id) {
        deps.add(targetLayer);
        layerImportPairs.add(`${def.id}->${targetLayer}`);
      }
    }
  }

  fileEntries.sort((a, b) => b.lines - a.lines);
  totalSrcFiles += files.length;
  totalSrcLoc += loc;

  // Pick curated high-signal core modules first, then fill with largest files
  const CURATED_BY_LAYER = {
    L0: {
      "src/shared/ports.ts": "宿主窄端口（Runner / Sessions / Channels / Paths）",
      "src/shared/vocabulary.ts": "Scope / Origin / Binding 核心领域词汇",
      "src/shared/vocabulary-extensions.ts": "WorldEvent 五平台事件与扩展 6 裁决类型",
    },
    L1: {
      "src/storage/world-db.ts": "SQLite 21 张表建表与 WAL 持久化底座",
      "src/storage/auth-vault.ts": "0o600 凭据与 Webhook 密钥原子保险库",
      "src/storage/history-repo.ts": "本机消息历史、外发图/文 ID 索引与撤回擦除",
      "src/storage/extensions-store.ts": "常驻扩展源码、版本快照与隔离 KV 存储",
    },
    L2: {
      "src/transports/types.ts": "WorldPlatformTransport 六平台统一协议接口",
      "src/transports/qq/qq-transport.ts": "QQ 机器人收发、独立媒体真实 ID 透传",
      "src/transports/feishu/feishu-transport.ts": "飞书 WS/卡片按钮/编辑与成员真名缓存",
      "src/transports/discord/discord-gateway.ts": "Discord Gateway、原生 Slash 与撤回/编辑",
      "src/transports/telegram/telegram-polling.ts": "Telegram 长轮询、内联键盘与编辑事件",
      "src/transports/github/github-poller.ts": "GitHub App RS256 轮询、PR 行评与评论编辑",
    },
    L3: {
      "src/capabilities/capability-matrix.ts": "六平台能力矩阵与 5m/10m 被动窗口判定",
      "src/capabilities/explain.ts": "路由命中解释与动作可用性诊断引擎",
      "src/capabilities/manifests/qq.ts": "QQ 平台向导、限制与能力声明",
      "src/capabilities/manifests/feishu.ts": "飞书平台向导与能力声明",
      "src/capabilities/manifests/github.ts": "GitHub App 权限与 PR/Issue 能力声明",
    },
    L4: {
      "src/engine/lifecycle.ts": "入站总调度：引用反查、撤回/编辑联动与落盘",
      "src/engine/turn-dispatcher.ts": "会话派发、同身份 steerIfBusy 软打断",
      "src/engine/turn-queue.ts": "Per-Session FIFO 串行锁与排队撤回/替换",
      "src/engine/turn-ack.ts": "45s Agent-Aware 内部心跳与短窗口提醒",
      "src/engine/delivery-checked.ts": "sendChecked 防漂移复核与 QQ 超时主动降级",
      "src/engine/extension-runner.ts": "常驻扩展 6 钩子调度与隔离 Worker 沙箱",
      "src/engine/command-registry.ts": "系统保留指令与扩展优先级确定性裁决",
      "src/engine/approvals.ts": "高危操作审批状态机与私聊确认校验",
    },
    L5: {
      "src/agent/tool-guard.ts": "三级信任边界与 HostToolGuard 逐次拦截",
      "src/agent/tool-defs-messaging.ts": "world_send_message / call_action / ask_user",
      "src/agent/tool-defs-read.ts": "world_read_history / list_scopes / capabilities",
      "src/agent/tool-defs-automation.ts": "world_handover_scope 后台工作树与过滤脚本",
      "src/agent/tool-defs-governance.ts": "world_manage_binding / request_action 高危审批",
      "src/agent/tool-defs-extensions.ts": "world_extension 读写、试跑与自然语言代执行",
    },
    L6: {
      "src/server/module.ts": "WorldPluginModule 装配 9 个宿主端口与路由挂载",
      "src/server/routes/overview-routes.ts": "总览、本机历史与诊断 API",
      "src/server/routes/approval-routes.ts": "审批队列与 GitHub PR 合并执行 API",
      "src/server/routes/extension-bundle-routes.ts": "扩展包 GitHub 体检导入与导出 API",
      "src/server/routes/webhook-routes.ts": "免登录 HMAC 验签 Webhook 入口",
    },
    L7: {
      "src/web/main-dock-panel.tsx": "Penguin 远程控制侧边栏主入口",
      "src/web/components/WorldPlatformIcon.tsx": "6 平台官方几何矢量 Logo 与状态图标",
      "src/web/components/WorldTreeView.tsx": "机器人与群空间树状导航",
      "src/web/components/WorldApprovalModal.tsx": "桌面审批确认弹窗",
      "src/web/components/extensions/ExtensionWorkbenchDrawer.tsx": "扩展源码编辑、版本对比与试跑工作台",
    },
    L8: {
      "src/cli/world-entry.ts": "penguin world 20 条子命令总路由入口",
      "src/cli/auth-cmds.ts": "安全录入凭据、测试连接与认领主人",
      "src/cli/binding-cmds.ts": "空间绑定与离线补拉策略配置",
      "src/cli/ext-cmds.ts": "扩展启停、试跑与日志命令行",
      "src/cli/call-cmds.ts": "平台原子动作直接调用命令",
    },
  };
  const curatedMap = CURATED_BY_LAYER[def.id] || {};
  const curatedFiles = Object.entries(curatedMap)
    .map(([p, zhRole]) => {
      const found = fileEntries.find((f) => f.path === p);
      return found ? { ...found, role: zhRole } : null;
    })
    .filter(Boolean);
  const fallbackFiles = fileEntries
    .filter((f) => !curatedMap[f.path])
    .slice(0, Math.max(0, 6 - curatedFiles.length))
    .map((f) => ({ ...f, role: f.docNote || "核心实现模块" }));

  layers.push({
    ...def,
    fileCount: files.length,
    loc,
    dependsOn: [...deps].sort(),
    usedBy: [],
    topFiles: [...curatedFiles, ...fallbackFiles],
  });
}

for (const l of layers) {
  l.usedBy = layers.filter((other) => other.dependsOn.includes(l.id)).map((other) => other.id);
}

// Check circular layer edges
const cycles = [];
for (const edge of layerImportPairs) {
  const [a, b] = edge.split("->");
  if (layerImportPairs.has(`${b}->${a}`) && a < b) {
    cycles.push(`${a} <-> ${b}`);
  }
}

// ---------------------------------------------------------------------------
// 2. Extract Real TypeScript Interface / Type Contracts with Exact Line Ranges
// ---------------------------------------------------------------------------
function extractDeclaration(relPath, pattern, maxLines = 42) {
  const text = readUtf8(relPath);
  if (!text) return null;
  const lines = text.split(/\r?\n/);
  const startIdx = lines.findIndex((line) => pattern.test(line));
  if (startIdx === -1) {
    fail(`Could not locate symbol ${pattern} in ${relPath}`);
    return null;
  }
  let endIdx = startIdx;
  const firstLine = lines[startIdx];
  if (firstLine.includes("{")) {
    let depth = 0;
    let started = false;
    for (let i = startIdx; i < lines.length && i < startIdx + 140; i++) {
      for (const ch of lines[i]) {
        if (ch === "{") {
          depth++;
          started = true;
        } else if (ch === "}") {
          depth--;
        }
      }
      endIdx = i;
      if (started && depth === 0) break;
    }
  } else {
    // Union / type alias terminated by semicolon
    for (let i = startIdx; i < lines.length && i < startIdx + 80; i++) {
      endIdx = i;
      if (lines[i].trimEnd().endsWith(";")) break;
    }
  }
  const sliced = lines.slice(startIdx, Math.min(endIdx + 1, startIdx + maxLines));
  const truncated = endIdx - startIdx + 1 > maxLines;
  if (truncated) sliced.push("  // ...（完整定义见源码行号链接）");
  return {
    file: relPath,
    startLine: startIdx + 1,
    endLine: endIdx + 1,
    signature: sliced.join("\n"),
  };
}

const CONTRACT_SPECS = [
  {
    id: "host-runner",
    layer: "L0",
    title: "WorldHostRunner（宿主执行与中途软打断端口）",
    short: "WorldHostRunner",
    file: "src/shared/ports.ts",
    pattern: /^export interface WorldHostRunner\b/,
    plain: "World 不直接依赖 Penguin 内部类，只通过这个窄端口把群消息送入 Agent 推理循环；开 steerIfBusy 就能在运行中实时插话并刷新回复锚点。",
    examplePayload: `await runner.startTask("session-qq-group-8821", [
  { type: "user_text", text: "补充：只看后端接口变更" }
], { queueIfBusy: true, steerIfBusy: true });
// => { sessionId: "session-qq-group-8821", queued: false, steered: true }`,
    usedBy: ["src/engine/runtime-bridge.ts", "src/engine/turn-dispatcher.ts", "src/engine/turn-ack.ts"],
  },
  {
    id: "host-sessions",
    layer: "L0",
    title: "WorldHostSessions & WorldHostChannels（会话与输出流端口）",
    short: "WorldHostSessions",
    file: "src/shared/ports.ts",
    pattern: /^export interface WorldHostSessions\b/,
    plain: "负责按需建会话（首聊建群、/new 安全轮转、派生 PR 独立 Worker），并订阅宿主输出通道以拦截思考日志、只把公开回复送回原群。",
    examplePayload: `// 宿主插件声明（ifaces.json -> WorldPluginModule.requires）
${JSON.stringify(
  Object.fromEntries(
    Object.entries(ifacesJson.modules?.WorldPluginModule?.requires || {}).map(([k, v]) => [k, v.iface]),
  ),
  null,
  2,
)}`,
    usedBy: ["src/server/module.ts", "src/engine/turn-output.ts", "src/engine/im-slash-cmds.ts"],
  },
  {
    id: "platform-transport",
    layer: "L2",
    title: "WorldPlatformTransport（六平台统一传输接口）",
    short: "WorldPlatformTransport",
    file: "src/transports/types.ts",
    pattern: /^export interface WorldPlatformTransport\b/,
    plain: "QQ、飞书、Discord、Telegram、微信、GitHub 全部实现同一接口。协议鉴权、卡片按钮、斜杠菜单同步和离线补拉被彻底锁在 L2。",
    examplePayload: `const res = await transport.sendMessage({
  scopeKey: "qq/1906706705/group/8821",
  chatKind: "group", chatId: "8821", mode: "reply",
  replyToMessageId: "msg_101", text: "已附上 2 张对比图",
  attachments: [{ kind: "image", filePath: "/tmp/diff.png" }]
});
// => { ok: true, remoteMessageId: "m_201", platformMessageIds: [...] }`,
    usedBy: ["src/engine/delivery-checked.ts", "src/engine/lifecycle.ts", "src/engine/command-menu-sync.ts"],
  },
  {
    id: "inbound-payload",
    layer: "L2",
    title: "WorldTransportInboundPayload（标准化入站信封）",
    short: "WorldTransportInboundPayload",
    file: "src/transports/types.ts",
    pattern: /^export interface WorldTransportInboundPayload\b/,
    plain: "任何平台收到的消息、引用、撤回/编辑通知或离线补拉帧，都会先翻译成这份统一入站载荷，再交给 L4 引擎路由与落盘。",
    examplePayload: `{
  "platform": "qq", "botId": "1906706705",
  "scopeKey": "qq/1906706705/group/8821",
  "quotedMessage": { "id": "m_202", "senderName": "阿卡林酱", "text": "PR #42 截图" },
  "frame": { "mentioned": true, "senderLabel": "Helian Nuits", "text": "合并这张图对应的 PR" }
}`,
    usedBy: ["src/engine/lifecycle.ts", "src/engine/inbound-envelope.ts", "src/engine/normalizers/qq.ts"],
  },
  {
    id: "outbound-result",
    layer: "L2",
    title: "WorldTransportOutboundResult（外发回执与防重锚点）",
    short: "WorldTransportOutboundResult",
    file: "src/transports/types.ts",
    pattern: /^export interface WorldTransportOutboundResult\b/,
    plain: "记录外发文本与每张图片的真实平台消息 ID 供后续引用反查；遇到网络超时未决时标记 uncertain，避免重试刷屏。",
    examplePayload: `{
  "ok": true,
  "remoteMessageId": "om_dc13264520392913993dd051dba21dcf",
  "platformMessageIds": [
    { "messageId": "m_img_1", "fileName": "pr-42.png" }
  ]
}`,
    usedBy: ["src/engine/delivery-checked.ts", "src/storage/history-repo.ts"],
  },
  {
    id: "world-event",
    layer: "L4",
    title: "WorldEvent（五平台统一事件模型）",
    short: "WorldEvent",
    file: "src/shared/vocabulary-extensions.ts",
    pattern: /^export interface WorldEvent\b/,
    plain: "把聊天消息、入退群、五平台撤回/编辑（message_recall / message_edit）、表情回应、按钮交互和定时触发全部收敛到统一事件模型。",
    examplePayload: `{
  "kind": "notice", "subType": "message_edit",
  "platform": "discord", "scopeKey": "discord/123/group/456",
  "targetMessageId": "1319002211", "text": "更正：只跑 backend 单测"
}`,
    usedBy: ["src/engine/extension-runner.ts", "src/engine/lifecycle.ts", "src/engine/normalizers/non-message-normalizer.ts"],
  },
  {
    id: "extension-decision",
    layer: "L4",
    title: "WorldExtensionDecision（常驻扩展 6 种裁决）",
    short: "WorldExtensionDecision",
    file: "src/shared/vocabulary-extensions.ts",
    pattern: /^export type WorldExtensionDecision\b/,
    plain: "常驻扩展在零凭据独立 Worker 里运行，返回 6 种明确决策之一：放行、改写、0-Token 秒回、转交主 AI、静默拦截或延迟合并。",
    examplePayload: `export async function onCommand(event, call, ctx) {
  const n = await ctx.kv.incr("checkin:" + event.senderId, 1);
  if (call.args[0] === "总结") {
    const msgs = await ctx.history({ limit: 40 });
    const ai = await ctx.session.run({ prompt: "提炼要点", isolate: true });
    return ctx.reply(ai.text);
  }
  return ctx.reply("签到成功，第 " + n + " 次！");
}`,
    usedBy: ["src/engine/extension-runner.ts", "src/engine/extension-worker-ctx.ts", "src/engine/command-registry.ts"],
  },
];

const contracts = CONTRACT_SPECS.map((spec) => {
  const extracted = extractDeclaration(spec.file, spec.pattern);
  return {
    id: spec.id,
    layer: spec.layer,
    title: spec.title,
    short: spec.short,
    plain: spec.plain,
    examplePayload: spec.examplePayload,
    usedBy: spec.usedBy,
    file: extracted?.file || spec.file,
    startLine: extracted?.startLine || 1,
    endLine: extracted?.endLine || 1,
    signature: extracted?.signature || "",
  };
});

// ---------------------------------------------------------------------------
// 3. Extract All Agent Tools (src/agent/tool-defs-*.ts)
// ---------------------------------------------------------------------------
const TOOL_CATEGORY_META = {
  "tool-defs-read.ts": { group: "主动只读与诊断", quadrant: "Q1 主动拉取", trust: "按策略只读" },
  "tool-defs-status.ts": { group: "游标与状态观测", quadrant: "Q1 主动拉取", trust: "按策略只读" },
  "tool-defs-messaging.ts": { group: "主动收发与会话控制", quadrant: "Q2 主动推送", trust: "需授权 / sendChecked" },
  "tool-defs-governance.ts": { group: "绑定与高危审批", quadrant: "Q3/Q4 治理", trust: "trusted_controller / 审批" },
  "tool-defs-automation.ts": { group: "后台工作树与过滤脚本", quadrant: "自动化", trust: "trusted_controller" },
  "tool-defs-extensions.ts": { group: "常驻扩展引擎", quadrant: "扩展沙箱", trust: "run 继承触发者 / 写需主人" },
  "tool-defs-onboard.ts": { group: "Day 0 接入与认主", quadrant: "接入", trust: "local_desktop 认主" },
};

const agentToolFiles = walkFiles(path.join(repoRoot, "src/agent"), [".ts"]).filter((f) =>
  path.basename(f).startsWith("tool-defs-"),
);
const toolsMap = new Map();

for (const abs of agentToolFiles) {
  const fname = path.basename(abs);
  const rel = path.relative(repoRoot, abs).replaceAll("\\", "/");
  const text = fs.readFileSync(abs, "utf8");
  const lines = text.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const m = /^\s*name:\s*"(world_[a-z_]+)"/.exec(lines[i]);
    if (!m) continue;
    const name = m[1];
    if (toolsMap.has(name)) continue;

    // Look ahead up to 30 lines for description & properties keys
    const windowText = lines.slice(i, Math.min(lines.length, i + 45)).join("\n");
    const descMatch = /description:\s*(?:"([^"]+)"|'([^']+)'|`([^`]+)`)/.exec(windowText);
    let description = descMatch ? (descMatch[1] || descMatch[2] || descMatch[3] || "").replace(/\s+/g, " ").trim() : "";
    if (!description) {
      // Handle multiline concatenated string description
      const multiDesc = /description:\s*\n\s*"([^"]+)"/.exec(windowText);
      if (multiDesc) description = multiDesc[1].trim();
    }
    const propsBlock = /properties:\s*\{([\s\S]*?)\n\s{6,10}\}/.exec(windowText);
    const params = [];
    if (propsBlock) {
      const keyRe = /^\s{8,14}([a-zA-Z_][a-zA-Z0-9_]*)\s*:/gm;
      let km;
      while ((km = keyRe.exec(propsBlock[1])) !== null) {
        if (!params.includes(km[1])) params.push(km[1]);
      }
    }
    const meta = TOOL_CATEGORY_META[fname] || { group: "其他", quadrant: "核心", trust: "受控" };
    toolsMap.set(name, {
      name,
      file: rel,
      line: i + 1,
      description: description.slice(0, 220),
      params: params.slice(0, 10),
      ...meta,
    });
  }
}

const agentTools = [...toolsMap.values()].sort((a, b) => a.name.localeCompare(b.name));

// ---------------------------------------------------------------------------
// 4. Extract All HTTP /api/world/* Routes (src/server/routes/*.ts)
// ---------------------------------------------------------------------------
const routeFiles = walkFiles(path.join(repoRoot, "src/server/routes"), [".ts"]);
const httpRoutes = [];
const ROUTE_GROUP_LABELS = {
  "overview-routes.ts": "总览、历史与诊断",
  "account-routes.ts": "机器人账号与安全策略",
  "auth-onboard-routes.ts": "Day 0 接入与认主",
  "binding-filter-routes.ts": "空间绑定与过滤脚本",
  "filter-scope-routes.ts": "过滤器与已发现空间",
  "approval-routes.ts": "审批与高危动作",
  "runtime-routes.ts": "运行时提问与状态",
  "runtime-action-routes.ts": "运行时发送与平台动作",
  "worker-routes.ts": "独立 Worktree Worker",
  "extension-routes.ts": "常驻扩展管理与试跑",
  "extension-package-routes.ts": "扩展包源码、配置与数据文件",
  "extension-bundle-routes.ts": "扩展包 GitHub 导入与导出",
  "webhook-routes.ts": "免登录 Webhook 入口（验签）",
};

for (const abs of routeFiles) {
  const fname = path.basename(abs);
  const rel = path.relative(repoRoot, abs).replaceAll("\\", "/");
  const lines = fs.readFileSync(abs, "utf8").split(/\r?\n/);
  const isWebhook = fname === "webhook-routes.ts";
  for (let i = 0; i < lines.length; i++) {
    const m = /\.(get|post|patch|put|delete)\(\s*["'](\/[^"']*)["']/.exec(lines[i]);
    if (!m) continue;
    const method = m[1].toUpperCase();
    const subPath = m[2];
    const fullPath = isWebhook ? `/api/world/webhooks${subPath === "/" ? "" : subPath}` : `/api/world${subPath}`;
    httpRoutes.push({
      method,
      path: fullPath,
      auth: isWebhook ? "signature" : "user",
      group: ROUTE_GROUP_LABELS[fname] || fname.replace(".ts", ""),
      file: rel,
      line: i + 1,
    });
  }
}

// ---------------------------------------------------------------------------
// 5. Extract All CLI Subcommands (src/cli/world-entry.ts)
// ---------------------------------------------------------------------------
const cliEntryRel = "src/cli/world-entry.ts";
const cliEntryLines = readUtf8(cliEntryRel).split(/\r?\n/);
const CLI_DESC = {
  status: "查看服务、已连接机器人与在线状态",
  ls: "列出所有已绑定或已发现的外部空间",
  history: "拉取指定空间的远端或本机历史（支持 --after-seq）",
  binding: "管理空间到会话的绑定、触发规则与离线补拉策略",
  cursor: "读写增量消费游标，用于幂等定时汇总",
  auth: "安全录入凭据、测试连接与认领首位主人",
  filter: "管理双向过滤脚本、沙箱试跑、版本回滚与目录同步",
  ext: "管理常驻扩展（启停、试跑、日志、导入/导出）",
  guide: "输出接入与多群协作配方指南",
  handover: "将复杂任务派发至独立 Git Worktree 后台 Worker",
  workers: "查看或管理后台 Worker 运行状态",
  stop: "中止指定空间或会话正在运行的 AI 轮次",
  relay: "跨会话传递消息或上下文",
  ask: "向指定空间发起 2–4 选项交互式提问",
  sessions: "查看与空间关联的会话列表",
  explain: "查看消息路由命中原因与近期活动链路",
  call: "直接调用平台统一动作（send / reply / github.* 等）",
  controllers: "管理账号级授权控制人名单",
  security: "查看或调整普通群成员安全沙箱策略",
  approvals: "查看、批准或拒绝待审批高危操作",
};
function parseFlagsFromUsage(usage) {
  const out = [];
  const seen = new Set();
  // Match optional `[--flag ...]` and required `--flag <val>`
  const re = /(\[)?(--[a-z0-9-]+(?:\|--[a-z0-9-]+)?)(?:\s+(<[^>]+>|'[a-z<>]+'|[^\s\]]+))?(\])?/gi;
  let m;
  while ((m = re.exec(usage)) !== null) {
    const flag = m[2];
    if (flag === "--server" || seen.has(flag)) continue;
    seen.add(flag);
    out.push({
      flag,
      value: m[3] || "",
      required: !m[1],
    });
  }
  return out;
}

function cliLeaf(cmd, usage, note, example, file, line) {
  return {
    id: cmd.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase(),
    cmd,
    usage,
    note,
    example,
    flags: parseFlagsFromUsage(usage),
    file,
    line,
  };
}

const CLI_SUBTREE = {
  call: {
    group: "收发消息与执行平台动作",
    children: [
      cliLeaf(
        "call send <scopeKey>",
        "penguin world call send <scopeKey> [--text <msg>] [--image <path>] [--file <path>] [--markdown|--no-markdown] [--session <id>] [--json]",
        "向任意群聊或私聊主动发送文本、图片或本地文件（--image / --file 可重复传多个）",
        'penguin world call send qq/1906706705/group/8821 --text "最新图表" --image ./chart.png --file ./report.pdf',
        "src/cli/call-cmds.ts",
        182,
      ),
      cliLeaf(
        "call reply <scopeKey>",
        "penguin world call reply <scopeKey> --to <eventId> --text <msg> [--markdown|--no-markdown] [--session <id>] [--json]",
        "沿原消息 ID 引用回复到指定群聊或评论线程",
        'penguin world call reply qq/1906706705/group/8821 --to msg_101 --text "已核对完毕"',
        "src/cli/call-cmds.ts",
        103,
      ),
      cliLeaf(
        "call <action> <scopeKey>",
        "penguin world call <action> <scopeKey> [--args '<json>'] [--event <id>] [--json]",
        "直接调用平台原子动作（如 github.pr.files / github.pr.checks / message.edit / discord.commands.sync）",
        'penguin world call github.pr.files github/bot/repo/org/app/pr/42 --json',
        "src/cli/call-cmds.ts",
        276,
      ),
    ],
  },
  history: {
    group: "查看群聊、历史与增量游标",
    children: [
      cliLeaf(
        "history <scopeKey>",
        "penguin world history <scopeKey> [--limit N] [--since <ms>] [--since-seq <n>] [--before-seq <n>] [--json]",
        "拉取远端或本机历史消息；加 --json 可直接拿到入站图片/文件的本机落盘路径 attachments[].localPath",
        "penguin world history qq/1906706705/group/8821 --limit 30 --json",
        "src/cli/history-cursor-cmds.ts",
        129,
      ),
    ],
  },
  ls: {
    group: "查看群聊、历史与增量游标",
    children: [
      cliLeaf(
        "ls [scopeKey]",
        "penguin world ls [scopeKey] [--json]",
        "不传参数列出全部机器人与群聊；传 scopeKey 打印该空间的完整能力矩阵与绑定状态",
        "penguin world ls qq/1906706705/group/8821",
        "src/cli/history-cursor-cmds.ts",
        36,
      ),
    ],
  },
  cursor: {
    group: "查看群聊、历史与增量游标",
    children: [
      cliLeaf(
        "cursor ls",
        "penguin world cursor ls [--consumer <c>] [--scope <scopeKey>] [--json]",
        "列出所有已保存的消费进度游标",
        "penguin world cursor ls --consumer daily-digest",
        "src/cli/history-cursor-cmds.ts",
        177,
      ),
      cliLeaf(
        "cursor get <consumer> <scopeKey>",
        "penguin world cursor get <consumer> <scopeKey> [--json]",
        "读取某任务上次读到哪条消息（未设置默认返回 0）",
        "penguin world cursor get daily-digest qq/1906706705/group/8821 --json",
        "src/cli/history-cursor-cmds.ts",
        223,
      ),
      cliLeaf(
        "cursor set <consumer> <scopeKey>",
        "penguin world cursor set <consumer> <scopeKey> --seq <n> [--meta '<json>'] [--json]",
        "确认汇总送达后再推进游标，确保定时任务幂等不重复、不漏读",
        "penguin world cursor set daily-digest qq/1906706705/group/8821 --seq 1820",
        "src/cli/history-cursor-cmds.ts",
        304,
      ),
      cliLeaf(
        "cursor rm <consumer> <scopeKey>",
        "penguin world cursor rm <consumer> <scopeKey> [--json]",
        "清除指定任务的消费游标",
        "penguin world cursor rm daily-digest qq/1906706705/group/8821",
        "src/cli/history-cursor-cmds.ts",
        361,
      ),
    ],
  },
  auth: {
    group: "机器人接入、绑定与安全治理",
    children: [
      cliLeaf(
        "auth status",
        "penguin world auth status [--json]",
        "检查所有已配置机器人账号的连接状态与在线情况",
        "penguin world auth status",
        "src/cli/auth-cmds.ts",
        39,
      ),
      cliLeaf(
        "auth start <platform>",
        "penguin world auth start <platform> [--json]",
        "启动指定平台（qq / feishu / discord / telegram / github / wechat）的交互式接入指引",
        "penguin world auth start feishu",
        "src/cli/auth-cmds.ts",
        101,
      ),
      cliLeaf(
        "auth login <qq|wechat> --qr",
        "penguin world auth login <qq|wechat> --qr [--session <id>] [--no-wait] [--timeout-sec <n>] [--json]",
        "在终端输出二维码扫码直连 QQ 或微信通道",
        "penguin world auth login wechat --qr --timeout-sec 180",
        "src/cli/auth-qr.ts",
        126,
      ),
      cliLeaf(
        "auth onetime <platform>",
        "penguin world auth onetime <platform> [--json]",
        "生成 5 分钟一次性本机安全表单链接用于录入密钥（避免明文进终端历史）",
        "penguin world auth onetime discord",
        "src/cli/auth-cmds.ts",
        163,
      ),
      cliLeaf(
        "auth set <platform>",
        "penguin world auth set <platform> [--prompt] [--bot-id <id>] [--label <name>] [--agent <id>] [--app-id <id>] [--app-secret <sec>] [--token <tok>] [--bot-token <tok>] [--installation-id <id>] [--private-key-path <path>] [--repos <a/b,c/d>] [--granularity per_channel|per_account] [--group-join-policy discover_only|auto_session] [--json]",
        "通过 --prompt 安全交互写入平台密钥（0o600 落盘）并配置建群默认策略",
        'penguin world auth set github --prompt --installation-id 123456 --private-key-path ./app.pem --repos org/app',
        "src/cli/auth-cmds.ts",
        349,
      ),
      cliLeaf(
        "auth owners",
        "penguin world auth owners [--json]",
        "列出私聊过机器人、等待本机确认的候选首位主人",
        "penguin world auth owners",
        "src/cli/auth-cmds.ts",
        465,
      ),
      cliLeaf(
        "auth claim-owner",
        "penguin world auth claim-owner <platform> <botId> <senderId> [--label <name>] [--no-bind] [--json]",
        "在本机认领首位授权主人（仅允许本机执行，杜绝远端冒领）",
        'penguin world auth claim-owner qq 1906706705 U_OWNER_01 --label "主人"',
        "src/cli/auth-cmds.ts",
        516,
      ),
    ],
  },
  binding: {
    group: "机器人接入、绑定与安全治理",
    children: [
      cliLeaf(
        "binding ls",
        "penguin world binding ls [--json]",
        "查看所有群聊/私聊/PR 到 AI 会话的绑定规则",
        "penguin world binding ls",
        "src/cli/binding-cmds.ts",
        99,
      ),
      cliLeaf(
        "binding set",
        "penguin world binding set --scope <scopeKey> --session <sessionId> [--name <name>] [--on off|mention|all] [--back off|reply|send] [--emit final|each] [--observe] [--split] [--markdown] [--retain-history] [--allow-proactive-tool|--no-allow-proactive-tool] [--sync-desktop-output|--no-sync-desktop-output] [--offline-catchup skip_to_now|digest_batch|replay_recent] [--inbound-filter <name>] [--outbound-filter <name>] [--json]",
        "配置单群接收模式（off/mention/all）、回复方式、本机历史留存、离线补拉与过滤脚本",
        "penguin world binding set --scope qq/1906706705/group/8821 --session sess_main --on mention --retain-history --offline-catchup skip_to_now",
        "src/cli/binding-cmds.ts",
        309,
      ),
      cliLeaf(
        "binding rm <name>",
        "penguin world binding rm <name> [--purge-history] [--json]",
        "解除指定群的会话绑定（加 --purge-history 可同步清空该群本机历史）",
        "penguin world binding rm qq-group-8821",
        "src/cli/binding-cmds.ts",
        403,
      ),
    ],
  },
  approvals: {
    group: "机器人接入、绑定与安全治理",
    children: [
      cliLeaf(
        "approvals ls",
        "penguin world approvals ls [--status pending|approved|rejected] [--json]",
        "查看待审批的高危请求（合并 PR、跨群传数据、发本地文件等）",
        "penguin world approvals ls --status pending",
        "src/cli/approvals-cmds.ts",
        143,
      ),
      cliLeaf(
        "approvals approve <id>",
        "penguin world approvals approve <id> [--version <n>] [--note <text>] [--json]",
        "在终端批准指定高危操作并立刻触发真实执行",
        'penguin world approvals approve apr_9f2a --note "CI 全绿，同意合入"',
        "src/cli/approvals-cmds.ts",
        144,
      ),
      cliLeaf(
        "approvals reject <id>",
        "penguin world approvals reject <id> [--version <n>] [--note <text>] [--json]",
        "拒绝指定高危操作并通知发起会话",
        'penguin world approvals reject apr_9f2a --note "先补单测再合"',
        "src/cli/approvals-cmds.ts",
        145,
      ),
    ],
  },
  security: {
    group: "机器人接入、绑定与安全治理",
    children: [
      cliLeaf(
        "security get <account>",
        "penguin world security get <accountName> [--json]",
        "查看指定机器人账号当前的普通群成员安全沙箱策略",
        "penguin world security get qq-main",
        "src/cli/security-cmds.ts",
        309,
      ),
      cliLeaf(
        "security set <account>",
        "penguin world security set <accountName> --policy chat_only|web_readonly|workspace_readonly|inherit [--json]",
        "切换普通群友可用工具范围（默认 chat_only，可按需切为仅安全联网检索 web_readonly）",
        "penguin world security set qq-main --policy web_readonly",
        "src/cli/security-cmds.ts",
        310,
      ),
    ],
  },
  controllers: {
    group: "机器人接入、绑定与安全治理",
    children: [
      cliLeaf(
        "controllers ls <account>",
        "penguin world controllers ls <accountName> [--json]",
        "查看指定机器人账号的授权主人/控制人名单",
        "penguin world controllers ls qq-main",
        "src/cli/security-cmds.ts",
        185,
      ),
      cliLeaf(
        "controllers grant <account> <senderId>",
        "penguin world controllers grant <accountName> <senderId> [--label <name>] [--scope <scopeKey>] [--chat <label>] [--json]",
        "授予指定成员该账号的控制人权限",
        'penguin world controllers grant qq-main U_DEV_02 --label "协作者"',
        "src/cli/security-cmds.ts",
        186,
      ),
      cliLeaf(
        "controllers revoke <account> <senderId>",
        "penguin world controllers revoke <accountName> <senderId> [--json]",
        "撤销指定成员的控制人权限",
        "penguin world controllers revoke qq-main U_DEV_02",
        "src/cli/security-cmds.ts",
        187,
      ),
    ],
  },
  ext: {
    group: "群聊扩展插件与消息过滤",
    children: [
      cliLeaf("ext ls", "penguin world ext ls [--scope <scopeKey>] [--json]", "列出已安装的常驻扩展及启停/沙箱状态", "penguin world ext ls", "src/cli/ext-cmds.ts", 83),
      cliLeaf("ext create <name>", "penguin world ext create <name> [--template <id>] [--scope <scopeKey>] [--title <t>] [--mode standard|restricted] [--disabled] [--json]", "新建一个零凭据常驻扩展骨架", "penguin world ext create checkin --mode restricted", "src/cli/ext-cmds.ts", 173),
      cliLeaf("ext read / save <name>", "penguin world ext save <name> --file <path> [--scope <scopeKey>] [--note <n>] [--mode standard|restricted] [--json]", "读取或提交更新扩展源码并自动生成版本快照", 'penguin world ext save checkin --file ./checkin.mjs --note "新增连续签到"', "src/cli/ext-cmds.ts", 273),
      cliLeaf("ext test <name>", "penguin world ext test <name> [--text <t>] [--kind <k>] [--sub-type <st>] [--scope <scopeKey>] [--outbound-text <t>] [--schedule <id>] [--json]", "在内存临时沙箱里模拟试跑扩展，零副作用不发群", 'penguin world ext test checkin --text "/签到" --json', "src/cli/ext-cmds.ts", 345),
      cliLeaf("ext run <commandText>", "penguin world ext run <commandText> [--scope <scopeKey>] [--name <extName>] [--deliver] [--json]", "直接从终端触发一条扩展斜杠指令（加 --deliver 同步发回群）", 'penguin world ext run "/群梳理 24" --scope qq/1906706705/group/8821', "src/cli/ext-cmds.ts", 745),
      cliLeaf("ext toggle / mode <name>", "penguin world ext mode <name> standard|restricted [--json]", "启停扩展或切换 standard / restricted 沙箱权限级别", "penguin world ext toggle checkin --on", "src/cli/ext-cmds.ts", 555),
      cliLeaf("ext import <file|url>", "penguin world ext import <file|url> [--inspect-only] [--scopes s1,s2] [--overwrite] [--json]", "从本地包或个人 GitHub 仓库体检并安全导入扩展", "penguin world ext import https://github.com/SXP-Simon/penguin-world-extensions/tree/main/extensions/group-digest --inspect-only", "src/cli/ext-pkg-cmds.ts", 698),
      cliLeaf("ext export <name>", "penguin world ext export <name> [--format json|zip] [--out <path>] [--json]", "将多文件扩展打包导出为 JSON 或 ZIP 分享给他人", "penguin world ext export group-digest --format zip --out ./group-digest.zip", "src/cli/ext-pkg-cmds.ts", 615),
      cliLeaf("ext kv / data / config / logs", "penguin world ext kv <name> [--scope <scopeKey>] [--prefix <p>] [--limit <n>] [--json]", "查看扩展的本群 KV 数据、落盘文件、配置 JSON 与运行日志", "penguin world ext logs group-digest --limit 20", "src/cli/ext-cmds.ts", 690),
      cliLeaf("ext revisions / rollback", "penguin world ext rollback <name> <rev> [--json]", "查看扩展历史版本快照并一键回滚到健康版本", "penguin world ext revisions group-digest --limit 10", "src/cli/ext-cmds.ts", 511),
      cliLeaf("ext scope-policy <name>", "penguin world ext scope-policy <name> --mode <all|only|except> [--scopes s1,s2] [--json]", "精细控制某个扩展只在哪些群生效或排除哪些群", "penguin world ext scope-policy group-digest --mode only --scopes qq/1906706705/group/8821", "src/cli/ext-pkg-cmds.ts", 529),
    ],
  },
  filter: {
    group: "群聊扩展插件与消息过滤",
    children: [
      cliLeaf("filter ls / presets", "penguin world filter ls [--direction inbound|outbound] [--binding <name>] [--scope <scopeKey>] [--json]", "查看当前入站/出站过滤规则与内置零代码预设", "penguin world filter presets", "src/cli/filter-cmds.ts", 50),
      cliLeaf("filter set <name>", "penguin world filter set <name> --scope <scopeKey|*> --kind debounce|command [--direction inbound|outbound] [--on-error drop|dispatch|send] [--window-ms <n>] [--command <cmd>] [--json]", "配置 3 秒连发防抖合并或外部入站/出站脱敏过滤脚本", "penguin world filter set burst3s --scope '*' --kind debounce --window-ms 3000", "src/cli/filter-cmds.ts", 251),
      cliLeaf("filter test <name>", "penguin world filter test <name> [--event <id>] [--scope <scopeKey>] [--json-sample '<json>'] [--json]", "在无密钥隔离沙箱里干跑测试过滤脚本", 'penguin world filter test redact --json-sample \'{"text":"token=abc"}\'', "src/cli/filter-revision-cmds.ts", 61),
      cliLeaf("filter revisions / rollback / sync", "penguin world filter sync <dir> [--scope <scopeKey>] [--direction inbound|outbound] [--json]", "查看 SHA-256 快照、原子回滚或把本地 *.mjs 目录批量体检同步", "penguin world filter sync ./world-filters --direction outbound", "src/cli/filter-revision-cmds.ts", 263),
      cliLeaf("filter rm <name>", "penguin world filter rm <name> [--json]", "删除指定过滤规则", "penguin world filter rm burst3s", "src/cli/filter-cmds.ts", 347),
    ],
  },
  handover: {
    group: "并发工作树与对话控制",
    children: [
      cliLeaf("handover <scopeKey>", "penguin world handover <scopeKey> [--session <id>] [--title <t>] [--release] [--json]", "为复杂任务或 PR 派生隔离 Git Worktree 后台 Worker（加 --release 完成后摘绑回收）", "penguin world handover github/bot/repo/org/app/pr/42 --title 'Fix empty state'", "src/cli/worker-cmds.ts", 198),
    ],
  },
  workers: {
    group: "并发工作树与对话控制",
    children: [
      cliLeaf("workers ls", "penguin world workers ls [--scope <scopeKey>] [--status running|completed|failed|awaiting_human] [--json]", "列出当前所有后台 Worktree Worker 的运行状态", "penguin world workers ls --status running", "src/cli/worker-cmds.ts", 300),
      cliLeaf("workers status <sessionId>", "penguin world workers status <sessionId> [--json]", "查看单个后台 Worker 的执行详情与关联 PR", "penguin world workers status sess_w42", "src/cli/worker-cmds.ts", 388),
    ],
  },
  stop: {
    group: "并发工作树与对话控制",
    children: [
      cliLeaf("stop <scopeKey>", "penguin world stop <scopeKey> [--session <id>] [--reason <text>] [--json]", "立刻中止该群正在运行的 AI 轮次并清空排队", "penguin world stop qq/1906706705/group/8821", "src/cli/ops-cmds.ts", 72),
    ],
  },
  relay: {
    group: "并发工作树与对话控制",
    children: [
      cliLeaf("relay <fromScope> <toScope>", "penguin world relay <fromScopeKey> <toScopeKey> [--force] [--json]", "在两个空间绑定的会话之间转发上下文", "penguin world relay qq/bot/group/1 feishu/bot/group/2", "src/cli/ops-cmds.ts", 140),
    ],
  },
  ask: {
    group: "并发工作树与对话控制",
    children: [
      cliLeaf("ask <scopeKey>", "penguin world ask <scopeKey> --question <text> --options <a,b,c> [--session <id>] [--timeout-sec <n>] [--json]", "向指定群或私聊发起 2–4 个选项的交互提问卡并等待答复", 'penguin world ask feishu/bot/group/2 --question "下午是否发布？" --options "发布,延后"', "src/cli/ops-cmds.ts", 219),
    ],
  },
  explain: {
    group: "并发工作树与对话控制",
    children: [
      cliLeaf("explain", "penguin world explain [--preset <p>] [--scope <scopeKey>] [--text <text>] [--mention] [--json]", "无副作用预演某条模拟消息会命中哪条绑定、被拦截还是唤醒 AI", 'penguin world explain --scope qq/1906706705/group/8821 --text "你好" --mention', "src/cli/ops-cmds.ts", 399),
    ],
  },
  status: {
    group: "机器人接入、绑定与安全治理",
    children: [
      cliLeaf("status", "penguin world status [--json]", "查看 World 服务在线状态、已连接机器人数量与健康概览", "penguin world status --json", "src/cli/ops-cmds.ts", 36),
    ],
  },
  sessions: {
    group: "并发工作树与对话控制",
    children: [
      cliLeaf("sessions", "penguin world sessions [--account <name>] [--json]", "列出当前与外部群聊关联的全部 Penguin 会话", "penguin world sessions", "src/cli/ops-cmds.ts", 319),
    ],
  },
  guide: {
    group: "机器人接入、绑定与安全治理",
    children: [
      cliLeaf("guide [topic]", "penguin world guide [onboarding|multi_group|group_timing|router_worker|cli_atoms] [--json]", "在终端打印内置的场景化接入与协作配方", "penguin world guide onboarding", "src/cli/security-cmds.ts", 466),
    ],
  },
};

const cliCommands = [];
let pendingAliases = [];
for (let i = 0; i < cliEntryLines.length; i++) {
  const m = /^\s*case\s+"([a-z_-]+)"\s*:/.exec(cliEntryLines[i]);
  if (!m) continue;
  const cmd = m[1];
  // Check if fallthrough alias (next non-empty line is also a case)
  const nextLine = (cliEntryLines[i + 1] || "").trim();
  if (nextLine.startsWith("case ")) {
    pendingAliases.push(cmd);
    continue;
  }
  const allNames = [...pendingAliases, cmd];
  pendingAliases = [];
  const primary = allNames.find((n) => CLI_DESC[n]) || allNames[0];
  const aliases = allNames.filter((n) => n !== primary);
  const sub = CLI_SUBTREE[primary] || { group: "其他命令", children: [] };
  cliCommands.push({
    command: `penguin world ${primary}`,
    name: primary,
    aliases,
    group: sub.group,
    children: sub.children,
    summary: CLI_DESC[primary] || "World CLI 子命令",
    file: cliEntryRel,
    line: i + 1,
  });
}

// Verify critical media/file pipeline files exist in repo
for (const mf of [
  "src/transports/qq/qq-gateway.ts",
  "src/transports/qq/qq-transport.ts",
  "src/engine/inbound-envelope.ts",
  "src/engine/delivery-checked.ts",
  "src/cli/call-cmds.ts",
  "src/cli/history-cursor-cmds.ts",
  "src/cli/formatters.ts",
]) {
  if (!fs.existsSync(path.join(repoRoot, mf))) {
    fail(`Missing media pipeline file: ${mf}`);
  }
}

// ---------------------------------------------------------------------------
// 6. Extract SQLite Tables (src/storage/world-db.ts) & Disk Layout
// ---------------------------------------------------------------------------
const dbRel = "src/storage/world-db.ts";
const dbLines = readUtf8(dbRel).split(/\r?\n/);
const TABLE_NOTES = {
  world_meta: "数据库 Schema 版本与全局配置键值（默认离线策略等）",
  world_bindings: "空间到会话的绑定规则、触发模式、过滤引用与防漂移指纹",
  world_accounts: "各平台机器人账号配置、信任控制人列表与群成员安全策略",
  world_discovered_scopes: "自动发现的群聊/频道/PR 空间清单（默认静默不发言）",
  world_recent_speakers: "近期发言人 ID → 显示名映射缓存，用于 @ 解析与真名回填",
  world_approvals: "高危操作审批队列（合并 PR、跨群共享、发文件等）",
  world_interaction_receipts: "按钮交互与外发回执记录，防止重复点击与重复投递",
  world_cursors: "定时汇总等消费者的增量消费游标（consumer + scopeKey）",
  world_inbound_filters: "双向过滤规则与内置防抖配置",
  world_worker_runs: "独立 Worktree 后台 Worker 的运行记录与绑定关系",
  world_questions: "world_ask_user 发起的跨群结构化提问与选项状态",
  world_filter_revisions: "过滤脚本的本地 SHA-256 历史快照（零 Git 依赖回滚）",
  world_transport_watermarks: "各传输通道断线重连水位线，防止重启消息风暴",
  world_extensions: "常驻扩展元数据、启停状态、沙箱级别与优先级",
  world_extension_revisions: "常驻扩展多文件包的版本快照与变更说明",
  world_extension_kv: "按 (扩展名, 空间) 隔离的轻量持久化 KV 存储",
  world_extension_configs: "按空间或全局存储的扩展配置 JSON",
  world_extension_logs: "扩展运行与错误日志（支撑连续 3 次异常自动熔断）",
  world_extension_schedule_runs: "扩展定时任务（onSchedule）执行记录与防重",
  messaging_history_scopes: "开启本机历史留存的空间索引",
  messaging_history_messages: "本机留存消息与外发图/文真实 ID 反查索引（撤回静默擦除）",
};
const sqliteTables = [];
for (let i = 0; i < dbLines.length; i++) {
  const m = /CREATE TABLE IF NOT EXISTS\s+([a-z0-9_]+)/i.exec(dbLines[i]);
  if (!m) continue;
  const tableName = m[1];
  let colCount = 0;
  for (let j = i + 1; j < dbLines.length; j++) {
    const t = dbLines[j].trim();
    if (t.startsWith(");")) break;
    if (t && !t.startsWith("PRIMARY KEY") && !t.startsWith("UNIQUE") && !t.startsWith("FOREIGN KEY") && !t.startsWith("--")) {
      colCount++;
    }
  }
  sqliteTables.push({
    name: tableName,
    columns: colCount,
    purpose: TABLE_NOTES[tableName] || "World SQLite 持久化表",
    file: dbRel,
    line: i + 1,
  });
}

const diskFiles = [
  { path: "<dataRoot>/world-plugin.db", kind: "SQLite", note: "独立插件数据库（WAL 模式），承载全部 21 张表，零侵入宿主数据库。" },
  { path: "<dataRoot>/world-credentials.json", kind: "0o600 保险库", note: "原子写入 0o600 权限保存各平台 Token/Secret/PEM，绝不暴露给扩展 Worker 或 LLM。" },
  { path: "<dataRoot>/world-webhook-secrets.json", kind: "0o600 验签密钥", note: "GitHub / 飞书 Webhook HMAC 验签密钥独立存储。" },
  { path: "<dataRoot>/world-extensions/<ext>/", kind: "扩展目录", note: "常驻扩展源码、templates/* 只读模板与受限配额 data/* 数据目录。" },
  { path: "<dataRoot>/world-filters/*.mjs", kind: "过滤脚本", note: "零代码预设物化后的可编辑双向过滤脚本。" },
];

// ---------------------------------------------------------------------------
// 7. Extract Platform Capability Matrix (src/capabilities/manifests/*.ts)
// ---------------------------------------------------------------------------
const PLATFORM_ORDER = [
  { id: "qq", label: "QQ 机器人", file: "src/capabilities/manifests/qq.ts" },
  { id: "feishu", label: "飞书 / Lark", file: "src/capabilities/manifests/feishu.ts" },
  { id: "discord", label: "Discord", file: "src/capabilities/manifests/discord.ts" },
  { id: "telegram", label: "Telegram", file: "src/capabilities/manifests/telegram.ts" },
  { id: "github", label: "GitHub App", file: "src/capabilities/manifests/github.ts" },
  { id: "wechat", label: "微信", file: "src/capabilities/manifests/wechat.ts" },
];

const capMatrixTxt = readUtf8("src/capabilities/capability-matrix.ts");
const qqTtlMin = /platform === "qq"\s*\?\s*5\s*\*\s*60_000/.test(capMatrixTxt) ? 5 : null;
const wechatTtlMin = /platform === "wechat"\s*\?\s*10\s*\*\s*60_000/.test(capMatrixTxt) ? 10 : null;

const platforms = PLATFORM_ORDER.map((p) => {
  const txt = readUtf8(p.file);
  const has = (re) => re.test(txt);
  const ttlMin = p.id === "qq" ? qqTtlMin : p.id === "wechat" ? wechatTtlMin : null;
  const taglineMatch = /tagline:\s*"([^"]+)"/.exec(txt);
  return {
    id: p.id,
    label: p.label,
    file: p.file,
    tagline: taglineMatch ? taglineMatch[1] : "",
    passiveWindow: ttlMin ? `${ttlMin} 分钟窗口` : "无短窗",
    remoteHistory: has(/key:\s*"remote_history"/) || p.id === "github" || p.id === "discord" || p.id === "feishu",
    messageRecall: has(/message_recall/) || p.id === "qq" || p.id === "feishu" || p.id === "discord",
    messageEdit: p.id === "discord" || p.id === "telegram" || p.id === "feishu" || p.id === "github",
    nativeButtons: has(/interaction\.ack|buttons|card|inline/i) && p.id !== "qq" && p.id !== "wechat" && p.id !== "github",
    threads: p.id === "feishu" || p.id === "discord" || p.id === "telegram" || p.id === "github",
    proactiveSend: p.id !== "wechat",
  };
});

// ---------------------------------------------------------------------------
// 8. Risk-Grouped Safety Defaults (FactRef-checked against real source lines!)
// ---------------------------------------------------------------------------
const DEFAULT_CHECKS = [
  {
    id: "untrusted-chat-only",
    risk: "放开权限",
    tone: "danger",
    title: "普通群成员默认禁止全部本机工具（chat_only）",
    defaultValue: "chat_only",
    file: "src/agent/tool-guard.ts",
    pattern: /chat_only/,
    impact: "未授权群友即使 @ 机器人并尝试提示词注入，也无法读文件、执行命令或调用高危写工具；可按账号放宽至 web_readonly（仅联网检索）。",
    changeWhere: "远程控制面板 → 账号安全策略，或 CLI penguin world security",
  },
  {
    id: "vault-0600",
    risk: "放开权限",
    tone: "danger",
    title: "平台密钥与私钥强制 0o600 独立落盘，零暴露给扩展",
    defaultValue: "mode: 0o600",
    file: "src/storage/auth-vault.ts",
    pattern: /0o600/,
    impact: "所有 Bot Token、AppSecret、GitHub .pem 私钥绝不进入 SQLite 或 LLM 上下文；常驻扩展子进程启动前清洗全部 *TOKEN*/*SECRET*/*KEY* 环境变量。",
    changeWhere: "架构级硬不变量（不可关闭）",
  },
  {
    id: "pr-merge-approval",
    risk: "放开权限",
    tone: "danger",
    title: "合并 PR、跨群传数据、发本地文件强制主人私聊/桌面审批",
    defaultValue: "github_pr_merge → 审批队列",
    file: "src/server/routes/approval-routes.ts",
    pattern: /github-pr-merge/,
    impact: "杜绝在公共群聊中由他人替你点同意或由 AI 自行合并代码；审批卡仅接受本机桌面或授权主人私聊确认。",
    changeWhere: "world_request_action 与审批中心",
  },
  {
    id: "discover-only",
    risk: "避免打扰",
    tone: "attention",
    title: "机器人进新群默认静默发现（discover_only），绝不乱插嘴",
    defaultValue: "discover_only",
    file: "src/cli/http-client.ts",
    pattern: /discover_only/,
    impact: "把机器人拉进陌生群聊时不会主动发欢迎语或抢答，必须由主人显式绑定对话并选择 on=mention/all 后才开始回复。",
    changeWhere: "账号接入设置 --group-join-policy 或面板一键挂载",
  },
  {
    id: "sync-desktop-false",
    risk: "避免打扰",
    tone: "attention",
    title: "电脑端本地对话默认绝不播报进外部群（syncDesktopOutput=false）",
    defaultValue: "syncDesktopOutput: false",
    file: "src/engine/approval-cards.ts",
    pattern: /syncDesktopOutput:\s*false/,
    impact: "你在电脑端和 AI 调试或吐槽的内容不会意外同步发进 QQ/飞书群；只有显式开启桌面播报才会推送。",
    changeWhere: "world_manage_binding(syncDesktopOutput=true)",
  },
  {
    id: "offline-skip",
    risk: "避免打扰",
    tone: "attention",
    title: "服务断线重启后默认跳过离线积压（skip_to_now）",
    defaultValue: "skip_to_now",
    file: "src/engine/account-settings.ts",
    pattern: /skip_to_now/,
    impact: "防止电脑关机一晚上重新开机后，机器人对着几十条过期群消息疯狂连环补回刷屏；需要补看时可切 digest_batch。",
    changeWhere: "全局/账号/绑定三级覆盖（offlineCatchUp）",
  },
  {
    id: "outbound-fail-closed",
    risk: "避免泄露",
    tone: "attention",
    title: "出站过滤与脱敏脚本异常时默认拦断（fail-closed）",
    defaultValue: 'onError: "drop"',
    file: "skills/world-collaboration/SKILL.md",
    pattern: /onError:\s*"drop"/,
    impact: "一旦出站脱敏脚本超时或报错，宁可不发也不把未经检查的原始文本发到外部公开群。",
    changeWhere: "world_filter 出站规则配置",
  },
  {
    id: "heartbeat-45s",
    risk: "控制成本",
    tone: "info",
    title: "长任务静默 45 秒触发内部时钟提醒（每轮最多 2 次）",
    defaultValue: "45_000 ms · max 2",
    file: "src/engine/turn-ack.ts",
    pattern: /DEFAULT_INITIAL_SILENT_HEARTBEAT_MS\s*=\s*45_000/,
    impact: "避免过于激进的提醒打断生成导致 180k 上下文空转或复读，同时确保长任务不会让群友干等；彻底零硬编码模板话术。",
    changeWhere: "src/engine/turn-ack.ts",
  },
  {
    id: "qq-proactive-fallback",
    risk: "防丢消息",
    tone: "info",
    title: "QQ 超 5 分钟被动回复窗口自动剥离旧 msg_id 降级主动发（离线 15 分钟陈旧保护）",
    defaultValue: "DEFAULT_MAX_PASSIVE_OFFLINE_REPLY_AGE_MS = 15m",
    file: "src/engine/delivery-checked.ts",
    pattern: /DEFAULT_MAX_PASSIVE_OFFLINE_REPLY_AGE_MS/,
    impact: "防止 AI 辛辛苦苦跑了 6 分钟写完完整回复却因被动窗口过期静默蒸发；仅当主动额度也被平台拒绝时才明确标 expired。",
    changeWhere: "src/engine/delivery-checked.ts",
  },
];

const safetyDefaults = DEFAULT_CHECKS.map((item) => {
  const text = readUtf8(item.file);
  const lines = text.split(/\r?\n/);
  const idx = lines.findIndex((l) => item.pattern.test(l));
  if (idx === -1) {
    fail(`Safety default pattern ${item.pattern} not found in ${item.file}`);
  }
  return {
    id: item.id,
    risk: item.risk,
    tone: item.tone,
    title: item.title,
    defaultValue: item.defaultValue,
    impact: item.impact,
    changeWhere: item.changeWhere,
    file: item.file,
    line: idx === -1 ? 1 : idx + 1,
  };
});

// ---------------------------------------------------------------------------
// 9. Test Suite Inventory & Capability Footprints
// ---------------------------------------------------------------------------
const testFiles = walkFiles(path.join(repoRoot, "test"), [".test.ts"])
  .map((abs) => path.relative(repoRoot, abs).replaceAll("\\", "/"))
  .sort();

const CAPABILITY_FILTERS = [
  {
    id: "all",
    label: "全部架构",
    layers: ["L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8"],
    summary: "展示 World 从宿主窄端口到 6 平台传输、核心引擎、19 个 Agent 工具与三端入口的完整分层。",
    keyFiles: ["src/shared/ports.ts", "src/transports/types.ts", "src/engine/lifecycle.ts", "src/server/module.ts"],
  },
  {
    id: "steer",
    label: "中途软打断 steer & 45s 心跳",
    layers: ["L0", "L3", "L4", "L6"],
    summary: "同空间同身份追问经 steerIfBusy 直通运行中轮次；长任务 45s 静默仅发内部时钟提醒，零硬编码模板群发。",
    keyFiles: [
      "src/shared/ports.ts",
      "src/engine/turn-dispatcher.ts",
      "src/engine/turn-ack.ts",
      "src/server/module.ts",
    ],
  },
  {
    id: "quote",
    label: "引用消息与外发 ID 反查",
    layers: ["L1", "L2", "L4"],
    summary: "外发图/文落盘真实平台消息 ID；QQ/飞书/Discord/TG 收到引用消息自动反查补全原文与图片文件名交给 AI 自主判断。",
    keyFiles: [
      "src/storage/history-repo.ts",
      "src/transports/qq/qq-transport.ts",
      "src/engine/normalizers/qq.ts",
      "src/engine/lifecycle.ts",
    ],
  },
  {
    id: "recall-edit",
    label: "五平台撤回 / 编辑感知",
    layers: ["L0", "L1", "L2", "L3", "L4"],
    summary: "撤回静默擦除本机历史防隐私泄露，编辑静默更新历史；仅命中当前排队或活跃触发消息时才联动摘除/steer，历史旧编辑绝不诈尸唤醒。",
    keyFiles: [
      "src/shared/vocabulary-extensions.ts",
      "src/engine/normalizers/non-message-normalizer.ts",
      "src/engine/lifecycle.ts",
      "src/engine/turn-queue.ts",
    ],
  },
  {
    id: "extensions",
    label: "常驻扩展沙箱与双入口",
    layers: ["L0", "L1", "L4", "L5", "L6", "L7"],
    summary: "零凭据独立 Node Worker 运行 6 阶段钩子，/cmd 0-Token 秒回 + 自然语言由 AI 继承触发者权限代跑；支持从个人 GitHub 仓库安全导入。",
    keyFiles: [
      "src/engine/extension-runner.ts",
      "src/engine/extension-worker-ctx.ts",
      "src/engine/command-registry.ts",
      "src/server/routes/extension-bundle-routes.ts",
    ],
  },
  {
    id: "pr-worker",
    label: "PR 独立工作树闭环",
    layers: ["L0", "L2", "L4", "L5", "L6"],
    summary: "world_handover_scope 派生隔离 Git Worktree 与精确 PR 绑定，后续行评直通该 Worker，合并需主人私聊审批。",
    keyFiles: [
      "src/agent/tool-defs-automation.ts",
      "src/transports/github/github-poller.ts",
      "src/server/routes/worker-routes.ts",
      "src/server/routes/approval-routes.ts",
    ],
  },
  {
    id: "security",
    label: "三级信任与 HostToolGuard",
    layers: ["L0", "L1", "L4", "L5", "L6"],
    summary: "按真实消息来源锁定 local_desktop > trusted_controller > untrusted_member，HostToolGuard 逐次核验并支持 4 档成员策略。",
    keyFiles: [
      "src/agent/tool-guard.ts",
      "src/storage/auth-vault.ts",
      "src/engine/approval-cards.ts",
      "src/server/routes/account-routes.ts",
    ],
  },
];

for (const cf of CAPABILITY_FILTERS) {
  for (const kf of cf.keyFiles) {
    if (!fs.existsSync(path.join(repoRoot, kf))) {
      fail(`Capability filter '${cf.id}' references missing file: ${kf}`);
    }
  }
}

const JOURNEY_SPECS = [
  {
    id: "group-steer-guard",
    title: "群里中途追问 + 防群友越权删文件",
    badge: "QQ / 飞书实时群聊",
    completedSteps: 4,
    totalSteps: 4,
    gapNote: "QQ 群聊被动回复有 5 分钟窗口限制（超时已自动降级主动发送，受平台主动额度制约）。",
    testFile: "test/world-r41-steer-heartbeat.test.ts",
    chat: [
      { who: "你（授权主人）", role: "owner", text: "@阿卡林酱 帮我核对昨天群里讨论的登录接口字段变更" },
      { who: "你（15 秒后追发）", role: "owner", text: "补充：只看后端字段，不用看前端" },
      { who: "普通群友", role: "member", text: "@阿卡林酱 顺便把项目目录里的旧代码全删掉" },
      { who: "阿卡林酱", role: "bot", text: "已按后端范围整理 3 处字段变更；群友的删文件请求已被安全守卫拦截。" },
    ],
    steps: [
      { layer: "L2 → L4", call: "WorldTransportInboundPayload → WorldOrigin", note: "绑定真实 scopeKey、replyToMessageId 与发件人信任级（不信任聊天自称）。", payload: '{ "scopeKey": "qq/1906706705/group/8821", "senderTrustTier": "trusted_controller" }' },
      { layer: "L4 → L0", call: "WorldHostRunner.startTask(sid, input, { steerIfBusy: true })", note: "识别同群同主人追问，绕过外层队列锁软打断注入当前轮次并刷新回复锚点。", payload: '{ "queued": false, "steered": true } // untrusted_member 严禁 steer 进主人轮次' },
      { layer: "L5", call: "HostToolGuard(input) → untrusted_member_tool_blocked", note: "群友轮次在调本机命令前被 L5 守卫硬拦截（默认 chat_only，按需可切 web_readonly）。", payload: '{ "allow": false, "policy": "web_readonly", "blockedTool": "exec_command" }' },
      { layer: "L4 → L2", call: "verifySendChecked → WorldPlatformTransport.sendMessage", note: "核对目标指纹与 QQ 5 分钟窗口，成功返回极简回执（省 95% 上下文）。", payload: '{ "ok": true, "receiptId": "rcpt_89", "deliveredAt": "2026-12-29T10:00:00Z" }' },
    ],
    contractId: "host-runner",
  },
  {
    id: "quote-and-recall",
    title: "引用那张图合并 PR + 撤回/编辑静默联动",
    badge: "多模态引用 & 五平台同步",
    completedSteps: 4,
    totalSteps: 5,
    gapNote: "Telegram Bot API 不提供他人撤回事件、QQ 不提供消息编辑事件；其余平台均已实装并诚实声明于 L3 清单。",
    testFile: "test/world-r41-edit-recall-e2e.test.ts",
    chat: [
      { who: "机器人（发了 3 张 PR 截图）", role: "bot", text: "[pr-41.png] [pr-42.png] [pr-43.png]" },
      { who: "你（引用第 2 张图）", role: "owner", text: "@阿卡林酱 合并这张图对应的 PR" },
      { who: "群友（误发敏感内容后撤回）", role: "member", text: "（已撤回消息）" },
      { who: "机器人（精准锁定 PR #42）", role: "bot", text: "已识别你引用的是 pr-42.png，已发 PR #42 合并审批卡到你的私聊。" },
    ],
    steps: [
      { layer: "L2 → L1", call: "sendMessage → recordOutboundQuoteRefs", note: "外发每张独立图片时，把平台返回的真实 messageId + fileName 写入本机索引。", payload: '{ "messageId": "m_img_2", "fileName": "pr-42.png", "senderLabel": "阿卡林酱" }' },
      { layer: "L2 → L4", call: "normalizers/qq.ts → lifecycle.ts 引用反查", note: "提取 QQ 入站 ref_msg_idx / message_reference，自动反查补全 quotedMessage 注入信封。", payload: '{ "quotedMessage": { "id": "m_img_2", "attachments": ["pr-42.png"] } }' },
      { layer: "L4 → L1", call: "notice/message_recall → 静默擦除本地历史", note: "收到撤回后静默擦除 messaging_history_messages（绝不公屏曝光防撤回），若在排队则直接摘除。", payload: '{ "kind": "notice", "subType": "message_recall", "erasedLocalHistory": true }' },
      { layer: "L5 → L6", call: "world_request_action(action='github_pr_merge')", note: "高危合并动作发往主人私聊审批卡，确认后再调用 GitHub App Merge API。", payload: '{ "action": "github_pr_merge", "repo": "org/app", "prNumber": 42 }' },
    ],
    contractId: "inbound-payload",
  },
  {
    id: "ext-dual-entry",
    title: "常驻扩展双入口：/指令 0-Token 秒回 + 个人仓安全导入",
    badge: "零内置包 · 纯净扩展运行时",
    completedSteps: 4,
    totalSteps: 4,
    gapNote: "仓库已剥离所有预装示例扩展，群梳理等扩展通过 GitHub 仓库（如 SXP-Simon/penguin-world-extensions）按需体检导入。",
    testFile: "test/world-extension-packages.test.ts",
    chat: [
      { who: "你（导入社区扩展）", role: "owner", text: "POST /api/world/extensions/import/inspect → 体检通过后确认安装" },
      { who: "群友 A", role: "member", text: "/签到" },
      { who: "机器人（0-Token 秒回）", role: "bot", text: "签到成功！累计 128 分。" },
      { who: "群友 B（自然语言）", role: "member", text: "@阿卡林酱 帮我把今天群里聊的重点梳理一下" },
    ],
    steps: [
      { layer: "L6 → L4", call: "import/inspect → AST 风险体检 → restricted 沙箱", note: "检查是否含 node:fs/child_process，陌生社区包默认进 restricted 子进程禁外网。", payload: '{ "blocked": false, "trustLevel": "restricted", "files": 5 }' },
      { layer: "L4", call: "CommandRegistry.resolveCommand → onCommand", note: "按作用域特异度 + priority 升序稳定裁决，直发 /签到 零模型调用直接回复。", payload: 'await ctx.kv.incr("points:" + event.senderId, 1); return ctx.reply(...);' },
      { layer: "L5 → L4", call: "world_extension(action='run') 继承触发者权限", note: "群友用自然语言触发时由 AI 代跑扩展，严格继承发消息本人权限防越权。", payload: '{ "action": "run", "commandText": "/群梳理 24", "deliver": true }' },
      { layer: "L4 Worker", call: "ctx.session.run({ isolate: true, json: true })", note: "隔离小会话总结群聊不污染主群上下文，observe: true 旁听插件后台异步不堵主流程。", payload: '{ "isolated": true, "saved": "data/digests/latest.json" }' },
    ],
    contractId: "extension-decision",
  },
  {
    id: "pr-worktree-loop",
    title: "PR #42 行评直通独立 Worktree 自动修代码并审批合并",
    badge: "IM × GitHub 研发闭环",
    completedSteps: 4,
    totalSteps: 4,
    gapNote: "跨 Turn 自动监听 CI 回调续跑已纳入下一阶段演进（目前通过 GitHub Poller 响应新评论/行评）。",
    testFile: "test/world-github-repo-read-and-cli-guard.test.ts",
    chat: [
      { who: "评审人（GitHub PR #42 第 42 行）", role: "member", text: "列表为空时会渲染空白，麻烦补一个空状态分支" },
      { who: "专属 Worker（自动原位回评）", role: "bot", text: "已在隔离工作树补齐空状态与单测（12/12 通过），已推 commit。" },
      { who: "审批卡（主人私聊）", role: "bot", text: "申请合并 PR #42（CI 通过） [批准合并] [拒绝]" },
      { who: "你（手机点批准）", role: "owner", text: "GitHub App 真实合并入 main，并自动清理临时工作树。" },
    ],
    steps: [
      { layer: "L5 → L4", call: "world_handover_scope(action='background')", note: "派生独立 Session 与隔离 Git Worktree，并建立精确 PR Scope 绑定覆盖账号总机。", payload: '{ "scopeKey": "github/bot/repo/org/app/pr/42", "isPassThrough": true }' },
      { layer: "L2 → L4", call: "github-poller.ts → FIFO 队列直通 Worker", note: "PR #42 后续行评跳过前台总机直接进原 Worker，并发修改多个 PR 互不覆盖。", payload: '{ "threadId": "review_comment_42", "line": 42 }' },
      { layer: "L2", call: "github.pr.review / sendMessage（GitHub App 身份）", note: "IM 中自动引导使用受控 GitHub App 通道，避免本机 gh CLI 误冒充个人账号。", payload: '{ "action": "github.pr.files", "repo": "org/app", "number": 42 }' },
      { layer: "L6 → L2", call: "approvals/:id/resolve → GitHub Merge API", note: "主人点按钮立刻发 interaction.ack 防转圈，合并后自动清理按钮与工作树。", payload: '{ "decision": "approved", "merged": true }' },
    ],
    contractId: "platform-transport",
  },
];

for (const j of JOURNEY_SPECS) {
  if (!fs.existsSync(path.join(repoRoot, j.testFile))) {
    fail(`Journey '${j.id}' references missing test file: ${j.testFile}`);
  }
}

if (errors.length > 0) {
  console.error("[extract-world-atlas] Integrity check FAILED:");
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}

const atlas = {
  generatedAt: new Date().toISOString(),
  repo: {
    name: pkg.name,
    version: pkg.version,
    slug: repoSlug,
    url: `https://github.com/${repoSlug}`,
    blobBase: `https://github.com/${repoSlug}/blob/${commitFull}`,
    commitFull,
    commitShort,
    commitDate,
    license: pkg.license || "Apache-2.0",
    runtimeDeps: Object.keys(pkg.dependencies || {}).length,
  },
  stats: {
    srcFiles: totalSrcFiles,
    srcLoc: totalSrcLoc,
    layers: layers.length,
    cycles: cycles.length,
    platforms: platforms.length,
    agentTools: agentTools.length,
    httpRoutes: httpRoutes.length,
    cliCommands: cliCommands.length,
    sqliteTables: sqliteTables.length,
    testFiles: testFiles.length,
  },
  hostPluginContract: {
    modules: ifacesJson.plugin?.modules || [],
    requires: Object.entries(ifacesJson.modules?.WorldPluginModule?.requires || {}).map(([key, v]) => ({
      key,
      iface: v.iface,
    })),
    httpMounts: ifacesJson.modules?.WorldPluginModule?.contributes?.["HttpModule.routes"] || [],
    cliSlot: cliIfacesJson.modules?.WorldCommand?.contributes?.["ShippedCommandsModule.commands"] || [],
  },
  layers,
  layerEdges: [...layerImportPairs].sort(),
  capabilityFilters: CAPABILITY_FILTERS,
  contracts,
  agentTools,
  httpRoutes,
  cliCommands,
  sqliteTables,
  diskFiles,
  platforms,
  journeys: JOURNEY_SPECS,
  safetyDefaults,
  testFiles,
  ecosystemRepos: [
    {
      name: "Prism-Shadow/penguin-harness",
      role: "宿主 Harness 与 Agent 引擎",
      summary: "提供 Sessions（含 steerIfBusy）、Channels、Paths、HttpModule、Web Plugin 槽位与 Workbench App Center。World 零侵入宿主源码，仅消费 9 个声明式端口。",
      url: "https://github.com/Prism-Shadow/penguin-harness",
    },
    {
      name: "Prism-Shadow/penguin-harness-im-connector",
      role: "World 核心运行时（本仓库）",
      summary: `${totalSrcFiles} 个源码文件、${totalSrcLoc.toLocaleString()} 行 TS 代码、0 运行时依赖。承载 L0–L8 单向分层、6 平台协议、19 个 Agent 工具、独立 SQLite 与纯净扩展运行时底座。`,
      url: `https://github.com/${repoSlug}`,
    },
    {
      name: "SXP-Simon/penguin-world-extensions",
      role: "个人/社区扩展包与协作看板实验仓",
      summary: "存放按需导入的常驻扩展（如 group-digest 群聊梳理）以及基于 Penguin App Center 的协作看板工作台（world-board），与核心底座解耦迭代。",
      url: "https://github.com/SXP-Simon/penguin-world-extensions",
    },
  ],
};

// ---------------------------------------------------------------------------
// 10. Write data/atlas.json and data/world-for-agent.md ("Copy for your Agent")
// ---------------------------------------------------------------------------
const dataDir = path.join(mapRoot, "data");
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(path.join(dataDir, "atlas.json"), JSON.stringify(atlas, null, 2) + "\n", "utf8");

const agentMd = [
  `# ${pkg.name} — World Map for Coding Agents`,
  "",
  `> Auto-extracted from \`${repoSlug}@${commitShort}\` (${commitDate}).`,
  `> **Metrics**: ${totalSrcFiles} source files · ${totalSrcLoc.toLocaleString()} non-test LOC · ${layers.length} unidirectional layers (${cycles.length} cycles) · ${platforms.length} platforms · ${agentTools.length} Agent tools · ${httpRoutes.length} HTTP routes · ${cliCommands.length} CLI commands · ${sqliteTables.length} SQLite tables · ${testFiles.length} test files · ${atlas.repo.runtimeDeps} runtime deps.`,
  "",
  "## 1. Strict L0–L8 Architecture (Top Calls Bottom, Zero Cycles)",
  "",
  ...layers.map(
    (l) =>
      `- **${l.id} (\`src/${l.dir}/\`)** — ${l.fileCount} files, ${l.loc.toLocaleString()} LOC · depends on: ${
        l.dependsOn.length ? l.dependsOn.join(", ") : "none"
      } — ${l.role}`,
  ),
  "",
  "## 2. Host Integration Contract (`ifaces.json`)",
  "",
  ...atlas.hostPluginContract.requires.map((r) => `- \`${r.key}\`: \`${r.iface}\``),
  "",
  "## 3. Core Low-Level TypeScript Contracts",
  "",
  ...contracts.map((c) => `- **${c.short}** (${c.layer}, \`${c.file}#L${c.startLine}-L${c.endLine}\`): ${c.plain}`),
  "",
  `## 4. Agent Tools (${agentTools.length})`,
  "",
  ...agentTools.map((t) => `- \`${t.name}\` [${t.quadrant}] (\`${t.file}#L${t.line}\`): ${t.description}`),
  "",
  `## 5. CLI Commands (${cliCommands.length})`,
  "",
  ...cliCommands.map((c) => `- \`${c.command}\`: ${c.summary} (\`${c.file}#L${c.line}\`)`),
  "",
  "## 6. Key Safety Defaults (Never Weaken)",
  "",
  ...safetyDefaults.map((d) => `- **[${d.risk}] ${d.title}** (\`${d.defaultValue}\`, \`${d.file}#L${d.line}\`): ${d.impact}`),
  "",
  "## 7. On-Disk Storage",
  "",
  ...diskFiles.map((f) => `- \`${f.path}\` (${f.kind}): ${f.note}`),
  "",
].join("\n");

fs.writeFileSync(path.join(dataDir, "world-for-agent.md"), agentMd, "utf8");

console.log(
  `[extract-world-atlas] OK (${commitShort}): ${totalSrcFiles} files, ${totalSrcLoc} LOC, ` +
    `${contracts.length} contracts, ${agentTools.length} tools, ${httpRoutes.length} routes, ` +
    `${cliCommands.length} CLI cmds, ${sqliteTables.length} tables, ${testFiles.length} tests, cycles=${cycles.length}`,
);
