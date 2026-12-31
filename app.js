/**
 * World Map — Interactive CLI/Interface Tree + Multi-Swimlane Sequence Diagrams + Code-derived Atlas.
 */
import { glyph, platformIconSvg } from "./brand-icons.js";
import { createDrawerController, esc, ghLink } from "./drawer.js";
import {
  PRODUCT_NODES,
  renderBeforeAfter,
  renderExplorerTab,
  renderLayersCompact,
  renderReposCompact,
  renderSvgTopology,
} from "./map-views.js";
import {
  SEQUENCE_SCENARIOS,
  renderInterfaceTree,
  renderSequenceDiagram,
} from "./tree-and-sequence.js";

const themeKey = "world-map-theme-v4";
const $ = (id) => document.getElementById(id);

const state = {
  atlas: null,
  agentMd: "",
  treeMode: "cli", // cli | tools | http | ports
  treeQuery: "",
  selectedCliLeaf: null,
  seqId: SEQUENCE_SCENARIOS[0].id,
  seqVariantByScenario: {
    "group-modes": "mention",
    "media-flow": "qq",
    "im-chat-steer": "feishu",
  },
  seqStep: 0,
  seqPlaying: false,
  seqTimer: null,
  topoMode: "shift", // shift | layers | svg | repos
  capFilter: "all",
  expTab: "platforms", // platforms | contracts | storage | defaults
  expQuery: "",
  drawer: null,
};

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeIcon").innerHTML =
    theme === "dark"
      ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
      : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
}

let currentTheme = "dark";
try {
  currentTheme = localStorage.getItem(themeKey) || "dark";
} catch {}
applyTheme(currentTheme);

$("themeToggle").addEventListener("click", () => {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(currentTheme);
  try {
    localStorage.setItem(themeKey, currentTheme);
  } catch {}
});

function renderHero() {
  const { repo, stats, platforms } = state.atlas;
  $("brandVersion").textContent = `v${repo.version}`;
  $("repoCommit").textContent = repo.commitShort;
  $("repoLink").href = repo.url;
  $("footerRepo").href = repo.url;
  $("heroMeta").textContent = `Penguin World · 6 平台协作插件`;

  $("platformDock").innerHTML = platforms
    .map(
      (p) => `<button type="button" class="pf-chip" data-open-platform="${esc(p.id)}">
        ${platformIconSvg(p.id, 18)}
        <span>${esc(p.label.split(" ")[0])}</span>
      </button>`,
    )
    .join("");

  const totalCliLeaves = state.atlas.cliCommands.reduce((s, c) => s + (c.children?.length || 0), 0);
  $("statPills").innerHTML = [
    `<strong>${totalCliLeaves}</strong> 条子命令`,
    `<strong>${stats.agentTools}</strong> 个工具`,
    `<strong>${stats.httpRoutes}</strong> 条接口`,
  ]
    .map((h) => `<span class="stat-pill">${h}</span>`)
    .join("");
}

function renderTree() {
  $("treeStage").innerHTML = renderInterfaceTree(
    state.atlas,
    state.treeMode,
    state.treeQuery,
    state.selectedCliLeaf,
  );
  const input = $("treeFilterInput");
  if (input) {
    input.addEventListener("input", (e) => {
      state.treeQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderTree();
      const next = $("treeFilterInput");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }
}

function renderSequences() {
  $("seqTabs").innerHTML = SEQUENCE_SCENARIOS.map(
    (s) => `<button type="button" role="tab" class="pill" data-seq-id="${esc(s.id)}" aria-selected="${s.id === state.seqId}">
      ${glyph(s.icon, 13)}<span>${esc(s.tab)}</span>
    </button>`,
  ).join("");
  const activeVar = state.seqVariantByScenario[state.seqId] || "";
  $("seqStage").innerHTML = renderSequenceDiagram(
    state.atlas,
    state.seqId,
    activeVar,
    state.seqStep,
    state.seqPlaying,
  );
}

function stopSeq() {
  state.seqPlaying = false;
  if (state.seqTimer) {
    clearInterval(state.seqTimer);
    state.seqTimer = null;
  }
}

function toggleSeq() {
  if (state.seqPlaying) {
    stopSeq();
    renderSequences();
    return;
  }
  const sc = SEQUENCE_SCENARIOS.find((s) => s.id === state.seqId) || SEQUENCE_SCENARIOS[0];
  const activeVar = state.seqVariantByScenario[state.seqId] || "";
  const stepCount = sc.build(activeVar).steps.length;
  state.seqPlaying = true;
  renderSequences();
  state.seqTimer = setInterval(() => {
    state.seqStep = (state.seqStep + 1) % stepCount;
    renderSequences();
  }, 2200);
}

function renderTopology() {
  document.querySelectorAll("[data-topo-mode]").forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.topoMode === state.topoMode));
  });
  const el = $("topologyStage");
  if (state.topoMode === "layers") el.innerHTML = renderLayersCompact(state.atlas);
  else if (state.topoMode === "shift") el.innerHTML = renderBeforeAfter();
  else if (state.topoMode === "svg") el.innerHTML = renderSvgTopology(state.atlas, state.capFilter);
  else el.innerHTML = renderReposCompact(state.atlas);
}

function renderExplorer() {
  document.querySelectorAll("[data-exp-tab]").forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.expTab === state.expTab));
  });
  $("explorerBody").innerHTML = renderExplorerTab(state.atlas, state.expTab, state.expQuery);
}

// ---- Ctrl+K Global Search ----
let searchIndex = [];
function buildSearchIndex() {
  const items = [];
  for (const c of state.atlas.cliCommands) {
    items.push({ kind: "CLI", title: c.command, sub: c.summary, action: () => state.drawer.openCli(c.name) });
    for (const ch of c.children || []) {
      const fl = Array.isArray(ch.flags) ? ch.flags.map((f) => f.flag).join(" ") : "";
      items.push({
        kind: "CLI 子命令",
        title: `penguin world ${ch.cmd}`,
        sub: `${ch.note}${fl ? ` · ${fl}` : ""}`,
        action: () => {
          state.treeMode = "cli";
          state.selectedCliLeaf = ch.id;
          renderTree();
          $("interface-tree").scrollIntoView({ behavior: "smooth" });
        },
      });
    }
  }
  for (const t of state.atlas.agentTools) {
    items.push({ kind: "工具", title: t.name, sub: `${t.quadrant} · ${t.description}`, action: () => state.drawer.openTool(t.name) });
  }
  for (const c of state.atlas.contracts) {
    items.push({ kind: "契约", title: c.short, sub: `${c.layer} · ${c.plain}`, action: () => state.drawer.openContract(c.id) });
  }
  for (const l of state.atlas.layers) {
    items.push({ kind: "层级", title: `${l.id} src/${l.dir}/`, sub: `${l.fileCount} 文件 · ${l.loc} LOC`, action: () => state.drawer.openLayer(l.id) });
  }
  for (const r of state.atlas.httpRoutes) {
    items.push({
      kind: "HTTP",
      title: `${r.method} ${r.path}`,
      sub: `${r.group} · ${r.file}:${r.line}`,
      action: () => {
        state.treeMode = "http";
        state.treeQuery = r.path.replace(/^\/api\/world/, "");
        renderTree();
        $("interface-tree").scrollIntoView({ behavior: "smooth" });
      },
    });
  }
  for (const tb of state.atlas.sqliteTables) {
    items.push({
      kind: "SQLite",
      title: tb.name,
      sub: tb.purpose,
      action: () => {
        state.expTab = "storage";
        renderExplorer();
        $("reference").scrollIntoView({ behavior: "smooth" });
      },
    });
  }
  return items;
}

function openCmdModal() {
  const modal = $("cmdModal");
  const input = $("cmdInput");
  input.value = "";
  renderCmdResults("");
  modal.showModal();
  input.focus();
}

function renderCmdResults(q) {
  const needle = q.trim().toLowerCase();
  const hits = needle
    ? searchIndex.filter((x) => x.title.toLowerCase().includes(needle) || x.sub.toLowerCase().includes(needle) || x.kind.toLowerCase().includes(needle)).slice(0, 30)
    : searchIndex.slice(0, 16);
  const el = $("cmdResults");
  if (hits.length === 0) {
    el.innerHTML = `<div style="padding:20px;text-align:center;color:var(--fg-muted);font-size:0.83rem">没有匹配项</div>`;
    return;
  }
  el.innerHTML = hits
    .map(
      (h, i) => `<button type="button" class="cmd-item" data-cmd-idx="${i}">
        <div class="cmd-item-main"><strong>${esc(h.title)}</strong><span>${esc(h.sub)}</span></div>
        <span class="badge">${esc(h.kind)}</span>
      </button>`,
    )
    .join("");
  el.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("cmdModal").close();
      hits[Number(btn.dataset.cmdIdx)].action();
    });
  });
}

function openPlatformDrawer(pid) {
  const p = state.atlas.platforms.find((x) => x.id === pid);
  if (!p) return;
  state.drawer.open({
    badge: `L2 / L3 平台能力清单 · ${p.id.toUpperCase()}`,
    title: p.label,
    hash: `platform/${p.id}`,
    html: `
      <div class="drawer-sec"><h4>接入说明</h4><p>${esc(p.tagline || "通过 WorldPlatformTransport 统一接入。")}</p></div>
      <div class="drawer-sec">
        <h4>真实能力边界</h4>
        <div class="drawer-files">
          <div class="drawer-file-row"><span>被动回复窗口</span><strong>${esc(p.passiveWindow)}</strong></div>
          <div class="drawer-file-row"><span>远端历史拉取</span><strong>${p.remoteHistory ? "支持" : "仅本机留存"}</strong></div>
          <div class="drawer-file-row"><span>撤回 / 编辑感知</span><strong>${p.messageRecall ? "撤回 ✓" : "无撤回"} · ${p.messageEdit ? "编辑 ✓" : "无编辑"}</strong></div>
          <div class="drawer-file-row"><span>原生按钮 / 话题</span><strong>${p.nativeButtons ? "按钮 ✓" : "文本指令"} · ${p.threads ? "话题 ✓" : "单群流"}</strong></div>
        </div>
      </div>
      <div class="drawer-sec"><a href="${esc(ghLink(state.atlas, p.file))}" target="_blank" rel="noopener noreferrer">查看 L3 能力清单源码 (${esc(p.file)}) ↗</a></div>
    `,
  });
}

function openDefaultDrawer(did) {
  const d = state.atlas.safetyDefaults.find((x) => x.id === did);
  if (!d) return;
  state.drawer.open({
    badge: `安全默认值 · ${d.risk}`,
    title: d.title,
    hash: `default/${d.id}`,
    html: `
      <div class="drawer-sec"><h4>代码默认值</h4><pre class="code-snippet"><code>${esc(d.defaultValue)}</code></pre></div>
      <div class="drawer-sec"><h4>为什么这样设</h4><p>${esc(d.impact)}</p></div>
      <div class="drawer-sec"><h4>在哪里调整</h4><p>${esc(d.changeWhere)}</p></div>
      <div class="drawer-sec"><a href="${esc(ghLink(state.atlas, d.file, d.line))}" target="_blank" rel="noopener noreferrer">打开源码定义行 (${esc(d.file)}#L${d.line}) ↗</a></div>
    `,
  });
}

function bindEvents() {
  $("openSearchHero").addEventListener("click", openCmdModal);
  $("openSearchTop").addEventListener("click", openCmdModal);
  $("cmdInput").addEventListener("input", (e) => renderCmdResults(e.target.value));
  $("cmdInput").addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      $("cmdModal").close();
    }
  });
  $("cmdModal").addEventListener("click", (e) => {
    if (e.target === $("cmdModal")) $("cmdModal").close();
  });

  $("copyForAgent").addEventListener("click", async () => {
    const lbl = $("copyForAgentLabel");
    try {
      await navigator.clipboard.writeText(state.agentMd);
      lbl.textContent = "已复制给 Agent ✓";
      setTimeout(() => {
        lbl.textContent = "复制给 Agent";
      }, 1800);
    } catch {
      lbl.textContent = "打开 data/world-for-agent.md";
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openCmdModal();
    } else if (e.key === "Escape" && state.drawer?.isOpen()) {
      state.drawer.close();
    }
  });

  document.body.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    const pfBtn = t.closest("[data-open-platform]");
    if (pfBtn) return openPlatformDrawer(pfBtn.dataset.openPlatform);

    const treeBtn = t.closest("[data-tree-mode]");
    if (treeBtn) {
      state.treeMode = treeBtn.dataset.treeMode;
      renderTree();
      return;
    }

    const cliLeafBtn = t.closest("[data-select-cli-leaf]");
    if (cliLeafBtn) {
      state.selectedCliLeaf = cliLeafBtn.dataset.selectCliLeaf;
      renderTree();
      return;
    }

    const cliResetBtn = t.closest("[data-cli-reset]");
    if (cliResetBtn) {
      state.selectedCliLeaf = null;
      renderTree();
      return;
    }

    const copyBtn = t.closest("[data-copy-text]");
    if (copyBtn) {
      const text = copyBtn.dataset.copyText || "";
      const span = copyBtn.querySelector("span");
      const orig = span ? span.textContent : null;
      navigator.clipboard?.writeText(text).then(() => {
        copyBtn.classList.add("copied");
        if (span) span.textContent = "已复制 ✓";
        setTimeout(() => {
          copyBtn.classList.remove("copied");
          if (span && orig !== null) span.textContent = orig;
        }, 1500);
      }).catch(() => {});
      return;
    }

    const seqTab = t.closest("[data-seq-id]");
    if (seqTab) {
      stopSeq();
      state.seqId = seqTab.dataset.seqId;
      state.seqStep = 0;
      renderSequences();
      return;
    }

    const seqVar = t.closest("[data-seq-var]");
    if (seqVar) {
      stopSeq();
      state.seqVariantByScenario[state.seqId] = seqVar.dataset.seqVar;
      state.seqStep = 0;
      renderSequences();
      return;
    }

    const seqStepEl = t.closest("[data-seq-step]");
    if (seqStepEl) {
      stopSeq();
      state.seqStep = Number(seqStepEl.dataset.seqStep);
      renderSequences();
      return;
    }

    if (t.closest("#seqPlayBtn")) return toggleSeq();

    const topoBtn = t.closest("[data-topo-mode]");
    if (topoBtn) {
      state.topoMode = topoBtn.dataset.topoMode;
      renderTopology();
      return;
    }

    const capBtn = t.closest("[data-cap-filter]");
    if (capBtn) {
      state.capFilter = capBtn.dataset.capFilter;
      renderTopology();
      return;
    }

    const expBtn = t.closest("[data-exp-tab]");
    if (expBtn) {
      state.expTab = expBtn.dataset.expTab;
      state.expQuery = "";
      renderExplorer();
      return;
    }

    const nodeEl = t.closest("[data-open-node]");
    if (nodeEl) {
      const node = PRODUCT_NODES[nodeEl.dataset.openNode];
      if (node) state.drawer.openProductNode(node);
      return;
    }

    const layerBtn = t.closest("[data-open-layer]");
    if (layerBtn) return state.drawer.openLayer(layerBtn.dataset.openLayer);

    const contractBtn = t.closest("[data-open-contract], [data-jump-contract]");
    if (contractBtn) return state.drawer.openContract(contractBtn.dataset.openContract || contractBtn.dataset.jumpContract);

    const toolBtn = t.closest("[data-open-tool]");
    if (toolBtn) return state.drawer.openTool(toolBtn.dataset.openTool);

    const cliBtn = t.closest("[data-open-cli]");
    if (cliBtn) return state.drawer.openCli(cliBtn.dataset.openCli);

    const defBtn = t.closest("[data-open-default]");
    if (defBtn) return openDefaultDrawer(defBtn.dataset.openDefault);
  });
}

function handleInitialDeepLink() {
  const h = location.hash;
  if (!h.startsWith("#inspect/")) return;
  const [, kind, id] = h.split("/");
  if (kind === "contract") state.drawer.openContract(id);
  else if (kind === "layer") {
    state.topoMode = "layers";
    renderTopology();
    state.drawer.openLayer(id);
  } else if (kind === "tool") state.drawer.openTool(id);
  else if (kind === "cli") state.drawer.openCli(id);
  else if (kind === "platform") openPlatformDrawer(id);
  else if (kind === "default") openDefaultDrawer(id);
  else if (kind === "node" && PRODUCT_NODES[id]) state.drawer.openProductNode(PRODUCT_NODES[id]);
}

async function boot() {
  const [atlasRes, mdRes] = await Promise.all([fetch("./data/atlas.json"), fetch("./data/world-for-agent.md")]);
  state.atlas = await atlasRes.json();
  state.agentMd = mdRes.ok ? await mdRes.text() : "";
  state.drawer = createDrawerController(state.atlas);
  searchIndex = buildSearchIndex();

  renderHero();
  renderSequences();
  renderTree();
  renderTopology();
  renderExplorer();
  bindEvents();
  handleInitialDeepLink();
}

void boot().catch((err) => {
  $("heroMeta").textContent = `加载失败：${err instanceof Error ? err.message : String(err)}`;
});
