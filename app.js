import { PAGES } from "./content.js";
import { iconHtml } from "./icons.js";

const THEME_STORAGE_KEY = "world-product-map-theme";
const AUTOPLAY_INTERVAL_MS = 2300;

function resolveInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch { /* ignore storage restrictions */ }
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function parseLocationHash() {
  const raw = (window.location.hash || "").replace(/^#\/?/, "").trim();
  if (!raw) return { pageId: PAGES[0].id, simId: "all" };
  const [rawPage, rawSim] = raw.split("/");
  const page = PAGES.find((p) => p.id === rawPage) || PAGES[0];
  const simValid = rawSim && page.simulations.some((s) => s.id === rawSim);
  return { pageId: page.id, simId: simValid ? rawSim : "all" };
}

const initialRoute = parseLocationHash();

const state = {
  pageId: initialRoute.pageId,
  simByPage: Object.fromEntries(
    PAGES.map((p) => [p.id, p.id === initialRoute.pageId ? initialRoute.simId : "all"]),
  ),
  stepIdxByPage: Object.fromEntries(PAGES.map((p) => [p.id, null])),
  selectedNodeByPage: Object.fromEntries(PAGES.map((p) => [p.id, null])),
  linkedProblem: null,
  playingTimer: null,
  theme: resolveInitialTheme(),
};

const els = {
  brandHome: document.getElementById("brandHome"),
  navTabs: document.getElementById("navTabs"),
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  pageRoot: document.getElementById("pageRoot"),
};

function currentPage() {
  return PAGES.find((p) => p.id === state.pageId) || PAGES[0];
}

function stopAutoplay() {
  if (state.playingTimer !== null) {
    clearInterval(state.playingTimer);
    state.playingTimer = null;
  }
}

function syncUrlHash() {
  const page = currentPage();
  const simId = state.simByPage[page.id] || "all";
  const nextHash = simId && simId !== "all" ? `#${page.id}/${simId}` : `#${page.id}`;
  if (window.location.hash !== nextHash) {
    history.replaceState(null, "", nextHash);
  }
}

function applyTheme(nextTheme) {
  state.theme = nextTheme;
  document.documentElement.setAttribute("data-theme", nextTheme);
  els.themeIcon.innerHTML = iconHtml(nextTheme === "light" ? "moon" : "sun", 16);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch { /* ignore storage restrictions */ }
}

function renderNav() {
  els.navTabs.innerHTML = "";
  for (const page of PAGES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.setAttribute("aria-selected", String(page.id === state.pageId));
    btn.className = `nav-tab${page.id === state.pageId ? " active" : ""}`;
    btn.innerHTML = `${iconHtml(page.tabIcon, 14)}<span>${page.tabLabel}</span>`;
    btn.addEventListener("click", () => {
      if (state.pageId === page.id) return;
      stopAutoplay();
      state.pageId = page.id;
      state.linkedProblem = null;
      syncUrlHash();
      renderPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    els.navTabs.appendChild(btn);
  }
}

function renderPage() {
  renderNav();
  const page = currentPage();
  const simId = state.simByPage[page.id] || "all";

  const simPillsHtml = page.simulations
    .map(
      (s) =>
        `<button type="button" class="sim-pill${s.id === simId ? " active" : ""}" data-sim="${s.id}">${iconHtml(s.icon, 13)}<span>${s.label}</span></button>`,
    )
    .join("");

  const problemsHtml = (page.problems || [])
    .map(
      (p, idx) => `
      <article class="problem-card" data-problem-idx="${idx}">
        <div class="pcard-top">
          <div class="pcard-icon">${iconHtml(p.icon, 18)}</div>
          <h3 class="pcard-title">${p.title}</h3>
        </div>
        <div class="pcard-rows">
          <div class="pcard-row"><span class="row-tag">问题是什么</span><span>${p.problem}</span></div>
          <div class="pcard-row"><span class="row-tag">怎么发现的</span><span>${p.discovery}</span></div>
          <div class="pcard-row"><span class="row-tag solve">如何解决</span><span>${p.solution}</span></div>
          <div class="pcard-row"><span class="row-tag gain">效果与收益</span><span>${p.gain}</span></div>
        </div>
        <div class="evidence-bar">
          ${(p.evidence || []).map((e) => `<span class="ev-chip">${e}</span>`).join("")}
        </div>
      </article>
    `,
    )
    .join("");

  const comparisonHtml = page.comparison
    ? `
      <section class="report-section">
        <div class="section-header">
          <div class="section-icon">${iconHtml("layers", 16)}</div>
          <h2 class="section-title">${page.comparison.title}</h2>
        </div>
        <div class="matrix-card">
          <table class="matrix-table">
            <thead>
              <tr>${page.comparison.headers.map((h) => `<th>${h}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${page.comparison.rows
                .map(
                  (row) => `
                  <tr>
                    ${row
                      .map((cell, i) => {
                        const cls =
                          i === 0
                            ? "col-lead"
                            : i === row.length - 1 && page.id === "overview"
                              ? "col-world"
                              : "";
                        return `<td class="${cls}">${cell}</td>`;
                      })
                      .join("")}
                  </tr>
                `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    `
    : "";

  els.pageRoot.innerHTML = `
    <section class="stage-card">
      <div class="stage-header">
        <h1 class="stage-title">${page.stageTitle}</h1>
        <div class="sim-bar" id="simBar">${simPillsHtml}</div>
      </div>

      <div class="trace-bar hidden" id="traceBar"></div>

      <div class="map-canvas">
        <div class="canvas-hint" id="canvasHint">
          <span>点击图中任意模块查看原理解释，或在上方切换场景逐步演进</span>
          <span class="canvas-scroll-hint">左右滑动查看完整架构图 →</span>
        </div>
        <div class="map-svg-wrap">
          <svg class="arch-svg" id="archSvg" viewBox="${page.viewBox}" xmlns="http://www.w3.org/2000/svg">
            ${page.renderSvg()}
          </svg>
        </div>
      </div>

      <div class="node-spotlight hidden" id="nodeSpotlight">
        <div>
          <div class="spot-head">
            <div class="spot-icon" id="spotIcon"></div>
            <h2 class="spot-title" id="spotTitle"></h2>
          </div>
          <p class="spot-plain" id="spotPlain"></p>
        </div>
        <div class="spot-grid" id="spotGrid"></div>
        <button type="button" class="spot-close" id="spotClose" title="收起">${iconHtml("x", 15)}</button>
      </div>
    </section>

    <section class="report-section">
      <div class="section-header">
        <div class="section-icon">${iconHtml("sparkles", 16)}</div>
        <h2 class="section-title">为什么这样设计（点击卡片联动高亮上方架构模块）</h2>
      </div>
      <div class="report-grid" id="reportGrid">${problemsHtml}</div>
    </section>

    ${comparisonHtml}
  `;

  bindPageEvents(page);
  syncStageVisuals(page);
}

function startAutoplay(page, sim) {
  stopAutoplay();
  const total = sim.steps?.length || 0;
  if (total === 0) return;

  const cur = state.stepIdxByPage[page.id];
  const nextStart = cur === null || cur >= total - 1 ? 0 : cur + 1;
  state.stepIdxByPage[page.id] = nextStart;
  state.selectedNodeByPage[page.id] = sim.steps[nextStart].node;
  syncStageVisuals(page);

  state.playingTimer = setInterval(() => {
    const activePage = currentPage();
    if (activePage.id !== page.id) {
      stopAutoplay();
      return;
    }
    const idx = state.stepIdxByPage[page.id];
    const nextIdx = idx === null ? 0 : idx + 1;
    if (nextIdx >= total) {
      stopAutoplay();
      state.stepIdxByPage[page.id] = null;
      state.selectedNodeByPage[page.id] = null;
      syncStageVisuals(page);
      return;
    }
    state.stepIdxByPage[page.id] = nextIdx;
    state.selectedNodeByPage[page.id] = sim.steps[nextIdx].node;
    syncStageVisuals(page);
  }, AUTOPLAY_INTERVAL_MS);
}

function bindPageEvents(page) {
  const simBar = document.getElementById("simBar");
  const traceBar = document.getElementById("traceBar");
  const svg = document.getElementById("archSvg");
  const spotClose = document.getElementById("spotClose");
  const reportGrid = document.getElementById("reportGrid");

  simBar.addEventListener("click", (ev) => {
    const pill = ev.target.closest("[data-sim]");
    if (!pill) return;
    stopAutoplay();
    state.simByPage[page.id] = pill.dataset.sim;
    state.stepIdxByPage[page.id] = null;
    state.selectedNodeByPage[page.id] = null;
    state.linkedProblem = null;
    syncUrlHash();
    syncStageVisuals(page);
  });

  traceBar.addEventListener("click", (ev) => {
    const clearLinkedBtn = ev.target.closest("[data-clear-linked]");
    if (clearLinkedBtn) {
      state.linkedProblem = null;
      syncStageVisuals(page);
      return;
    }

    const sim = page.simulations.find((s) => s.id === (state.simByPage[page.id] || "all"));
    if (!sim || !sim.steps) return;

    const stepBtn = ev.target.closest("[data-step-idx]");
    if (stepBtn) {
      stopAutoplay();
      const idx = Number(stepBtn.dataset.stepIdx);
      if (state.stepIdxByPage[page.id] === idx) {
        state.stepIdxByPage[page.id] = null;
        state.selectedNodeByPage[page.id] = null;
      } else {
        state.stepIdxByPage[page.id] = idx;
        state.selectedNodeByPage[page.id] = sim.steps[idx]?.node || null;
      }
      syncStageVisuals(page);
      return;
    }

    const actionBtn = ev.target.closest("[data-trace-action]");
    if (!actionBtn) return;
    const action = actionBtn.dataset.traceAction;
    const total = sim.steps.length;
    const cur = state.stepIdxByPage[page.id];

    if (action === "play") {
      if (state.playingTimer !== null) {
        stopAutoplay();
        syncStageVisuals(page);
      } else {
        startAutoplay(page, sim);
      }
    } else if (action === "prev") {
      stopAutoplay();
      const nextIdx = cur === null ? total - 1 : Math.max(0, cur - 1);
      state.stepIdxByPage[page.id] = nextIdx;
      state.selectedNodeByPage[page.id] = sim.steps[nextIdx]?.node || null;
      syncStageVisuals(page);
    } else if (action === "next") {
      stopAutoplay();
      const nextIdx = cur === null ? 0 : Math.min(total - 1, cur + 1);
      state.stepIdxByPage[page.id] = nextIdx;
      state.selectedNodeByPage[page.id] = sim.steps[nextIdx]?.node || null;
      syncStageVisuals(page);
    } else if (action === "full") {
      stopAutoplay();
      state.stepIdxByPage[page.id] = null;
      state.selectedNodeByPage[page.id] = null;
      syncStageVisuals(page);
    }
  });

  const handleNodeActivate = (node) => {
    stopAutoplay();
    state.linkedProblem = null;
    if (!node) {
      state.selectedNodeByPage[page.id] = null;
      state.stepIdxByPage[page.id] = null;
      syncStageVisuals(page);
      return;
    }
    const id = node.dataset.node;
    state.selectedNodeByPage[page.id] = state.selectedNodeByPage[page.id] === id ? null : id;
    syncStageVisuals(page);
  };

  svg.addEventListener("click", (ev) => handleNodeActivate(ev.target.closest(".arch-node")));
  svg.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const node = ev.target.closest(".arch-node");
    if (!node) return;
    ev.preventDefault();
    handleNodeActivate(node);
  });

  spotClose.addEventListener("click", () => {
    stopAutoplay();
    state.selectedNodeByPage[page.id] = null;
    state.stepIdxByPage[page.id] = null;
    syncStageVisuals(page);
  });

  reportGrid.addEventListener("click", (ev) => {
    const card = ev.target.closest("[data-problem-idx]");
    if (!card) return;
    stopAutoplay();
    const idx = Number(card.dataset.problemIdx);
    const problem = page.problems[idx];
    if (!problem) return;

    const alreadyLinked = state.linkedProblem && state.linkedProblem.pageId === page.id && state.linkedProblem.idx === idx;
    if (alreadyLinked) {
      state.linkedProblem = null;
    } else {
      state.simByPage[page.id] = "all";
      state.stepIdxByPage[page.id] = null;
      state.selectedNodeByPage[page.id] = null;
      state.linkedProblem = {
        pageId: page.id,
        idx,
        title: problem.title,
        nodes: new Set(problem.linkNodes || []),
      };
      syncUrlHash();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    syncStageVisuals(page);
  });
}

function syncStageVisuals(page) {
  const simId = state.simByPage[page.id] || "all";
  const stepIdx = state.stepIdxByPage[page.id];
  const selectedId = state.selectedNodeByPage[page.id];
  const sim = page.simulations.find((s) => s.id === simId);
  const hasSim = Boolean(sim && sim.id !== "all" && sim.nodes);
  const linked = state.linkedProblem && state.linkedProblem.pageId === page.id ? state.linkedProblem : null;
  const isPlaying = state.playingTimer !== null;

  for (const pill of document.querySelectorAll("#simBar .sim-pill")) {
    pill.classList.toggle("active", pill.dataset.sim === simId && !linked);
  }

  for (const card of document.querySelectorAll("#reportGrid .problem-card")) {
    card.classList.toggle("linked", Boolean(linked && Number(card.dataset.problemIdx) === linked.idx));
  }

  const focusNodeId =
    hasSim && !linked && stepIdx !== null && sim.steps?.[stepIdx]
      ? sim.steps[stepIdx].node
      : null;

  const activeNodes = linked ? linked.nodes : hasSim ? new Set(sim.nodes) : null;
  const activeEdges = hasSim && !linked ? new Set(sim.edges || []) : null;

  for (const nodeEl of document.querySelectorAll("#archSvg .arch-node")) {
    const id = nodeEl.dataset.node;
    const isFocus = id === focusNodeId;
    const isSel = id === selectedId;
    nodeEl.classList.toggle("is-focus", isFocus);
    nodeEl.classList.toggle("is-selected", isSel && !isFocus);
    if (activeNodes) {
      nodeEl.classList.toggle("is-active", activeNodes.has(id) && !isSel && !isFocus);
      nodeEl.classList.toggle("is-dimmed", !activeNodes.has(id) && !isSel && !isFocus);
    } else if (selectedId) {
      nodeEl.classList.remove("is-active");
      nodeEl.classList.toggle("is-dimmed", !isSel);
    } else {
      nodeEl.classList.remove("is-active", "is-dimmed");
    }
  }

  for (const edgeEl of document.querySelectorAll("#archSvg .arch-edge")) {
    const id = edgeEl.dataset.edge;
    if (activeEdges) {
      edgeEl.classList.toggle("is-active", activeEdges.has(id));
      edgeEl.classList.toggle("is-dimmed", !activeEdges.has(id));
    } else if (linked) {
      edgeEl.classList.remove("is-active");
      edgeEl.classList.add("is-dimmed");
    } else {
      edgeEl.classList.remove("is-active", "is-dimmed");
    }
  }

  const stepMap = {};
  if (hasSim && !linked && sim.steps) {
    sim.steps.forEach((st, i) => {
      stepMap[st.node] = i + 1;
    });
  }
  for (const badge of document.querySelectorAll("#archSvg .badge-step")) {
    const num = stepMap[badge.dataset.stepFor];
    badge.classList.toggle("visible", num !== undefined);
    const txt = badge.querySelector("text");
    if (txt) txt.textContent = num !== undefined ? String(num) : "";
  }

  // Quiet discoverability hint
  const canvasHint = document.getElementById("canvasHint");
  if (canvasHint) {
    canvasHint.classList.toggle("hidden", Boolean(selectedId || hasSim || linked));
  }

  // Trace bar (either linked problem banner OR interactive step walkthrough)
  const traceBar = document.getElementById("traceBar");
  if (linked) {
    traceBar.innerHTML = `
      <div class="linked-banner">
        ${iconHtml("sparkles", 14)}
        <span>已联动高亮：<strong>${linked.title}</strong></span>
      </div>
      <div class="step-controls">
        <button type="button" class="step-btn" data-clear-linked="1">${iconHtml("rotateCcw", 12)}<span>返回全景</span></button>
      </div>
    `;
    traceBar.classList.remove("hidden");
  } else if (hasSim && sim.steps) {
    const isFull = stepIdx === null;
    const flowHtml = sim.steps
      .map((step, i) => {
        const cls =
          stepIdx === i ? "trace-step is-current" : stepIdx !== null && i < stepIdx ? "trace-step is-past" : "trace-step";
        return `<button type="button" class="${cls}" data-step-idx="${i}" title="点击聚焦第 ${i + 1} 步"><span class="trace-num">${i + 1}</span><span>${step.label}</span></button>`;
      })
      .join('<span class="trace-sep">→</span>');

    traceBar.innerHTML = `
      <div class="trace-flow${isFull ? " is-full" : ""}">${flowHtml}</div>
      <div class="trace-right">
        <div class="step-controls">
          <button type="button" class="step-btn" data-trace-action="prev" ${stepIdx === 0 ? "disabled" : ""} title="上一步">${iconHtml("chevronLeft", 13)}</button>
          <button type="button" class="step-btn${isPlaying ? " is-playing" : ""}" data-trace-action="play" title="${isPlaying ? "暂停自动演进" : "逐步自动演进"}">
            ${iconHtml(isPlaying ? "pause" : "play", 12)}<span>${isPlaying ? "暂停" : "逐步演进"}</span>
          </button>
          <button type="button" class="step-btn" data-trace-action="next" ${stepIdx === sim.steps.length - 1 ? "disabled" : ""} title="下一步">${iconHtml("chevronRight", 13)}</button>
          ${!isFull ? `<button type="button" class="step-btn" data-trace-action="full" title="查看全路径">${iconHtml("rotateCcw", 12)}<span>全路径</span></button>` : ""}
        </div>
        <div class="trace-result">${iconHtml("check", 15)}<span>${sim.result || ""}</span></div>
      </div>
    `;
    traceBar.classList.remove("hidden");
  } else {
    traceBar.classList.add("hidden");
  }

  // Node Spotlight
  const spotlight = document.getElementById("nodeSpotlight");
  const info = selectedId ? page.nodeDetails?.[selectedId] : null;
  if (info) {
    document.getElementById("spotIcon").innerHTML = iconHtml(info.icon || "globe", 18);
    document.getElementById("spotTitle").textContent = info.title;
    document.getElementById("spotPlain").textContent = info.plain;
    const grid = document.getElementById("spotGrid");
    grid.innerHTML = (info.points || [])
      .map((pt) => `<div class="spot-item"><strong>${pt.title}</strong>${pt.body}</div>`)
      .join("");
    spotlight.classList.remove("hidden");
  } else {
    spotlight.classList.add("hidden");
  }
}

els.brandHome.addEventListener("click", (ev) => {
  ev.preventDefault();
  stopAutoplay();
  state.pageId = PAGES[0].id;
  state.simByPage[PAGES[0].id] = "all";
  state.stepIdxByPage[PAGES[0].id] = null;
  state.selectedNodeByPage[PAGES[0].id] = null;
  state.linkedProblem = null;
  syncUrlHash();
  renderPage();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

els.themeToggle.addEventListener("click", () => {
  applyTheme(state.theme === "light" ? "dark" : "light");
});

window.addEventListener("hashchange", () => {
  const next = parseLocationHash();
  stopAutoplay();
  state.pageId = next.pageId;
  state.simByPage[next.pageId] = next.simId;
  state.stepIdxByPage[next.pageId] = null;
  state.selectedNodeByPage[next.pageId] = null;
  state.linkedProblem = null;
  renderPage();
});

applyTheme(state.theme);
renderPage();
