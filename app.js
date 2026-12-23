import { PAGES } from "./content.js";
import { iconHtml } from "./icons.js";

const state = {
  pageId: PAGES[0].id,
  simByPage: Object.fromEntries(PAGES.map((p) => [p.id, "all"])),
  selectedNodeByPage: Object.fromEntries(PAGES.map((p) => [p.id, null])),
  linkedProblemNodes: null,
  theme: "light",
};

const els = {
  navTabs: document.getElementById("navTabs"),
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  pageRoot: document.getElementById("pageRoot"),
};

function currentPage() {
  return PAGES.find((p) => p.id === state.pageId) || PAGES[0];
}

function renderThemeIcon() {
  els.themeIcon.innerHTML = iconHtml(state.theme === "light" ? "moon" : "sun", 16);
}

function renderNav() {
  els.navTabs.innerHTML = "";
  for (const page of PAGES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `nav-tab${page.id === state.pageId ? " active" : ""}`;
    btn.innerHTML = `${iconHtml(page.tabIcon, 14)}<span>${page.tabLabel}</span>`;
    btn.addEventListener("click", () => {
      if (state.pageId === page.id) return;
      state.pageId = page.id;
      state.linkedProblemNodes = null;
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
          <div class="pcard-icon tone-${p.tone}">${iconHtml(p.icon, 18)}</div>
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

function bindPageEvents(page) {
  const simBar = document.getElementById("simBar");
  const svg = document.getElementById("archSvg");
  const spotClose = document.getElementById("spotClose");
  const reportGrid = document.getElementById("reportGrid");

  simBar.addEventListener("click", (ev) => {
    const pill = ev.target.closest("[data-sim]");
    if (!pill) return;
    state.simByPage[page.id] = pill.dataset.sim;
    state.selectedNodeByPage[page.id] = null;
    state.linkedProblemNodes = null;
    syncStageVisuals(page);
  });

  svg.addEventListener("click", (ev) => {
    const node = ev.target.closest(".arch-node");
    state.linkedProblemNodes = null;
    if (!node) {
      state.selectedNodeByPage[page.id] = null;
      syncStageVisuals(page);
      return;
    }
    const id = node.dataset.node;
    state.selectedNodeByPage[page.id] = state.selectedNodeByPage[page.id] === id ? null : id;
    syncStageVisuals(page);
  });

  spotClose.addEventListener("click", () => {
    state.selectedNodeByPage[page.id] = null;
    syncStageVisuals(page);
  });

  reportGrid.addEventListener("click", (ev) => {
    const card = ev.target.closest("[data-problem-idx]");
    if (!card) return;
    const idx = Number(card.dataset.problemIdx);
    const problem = page.problems[idx];
    if (!problem) return;

    const alreadyLinked =
      state.linkedProblemNodes &&
      state.linkedProblemNodes.idx === idx;

    if (alreadyLinked) {
      state.linkedProblemNodes = null;
    } else {
      state.simByPage[page.id] = "all";
      state.selectedNodeByPage[page.id] = null;
      state.linkedProblemNodes = { idx, nodes: new Set(problem.linkNodes || []) };
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    syncStageVisuals(page);
  });
}

function syncStageVisuals(page) {
  const simId = state.simByPage[page.id] || "all";
  const selectedId = state.selectedNodeByPage[page.id];
  const sim = page.simulations.find((s) => s.id === simId);
  const hasSim = Boolean(sim && sim.id !== "all" && sim.nodes);
  const linked = state.linkedProblemNodes;

  // Pills
  for (const pill of document.querySelectorAll("#simBar .sim-pill")) {
    pill.classList.toggle("active", pill.dataset.sim === simId && !linked);
  }

  // Problem cards linked state
  for (const card of document.querySelectorAll("#reportGrid .problem-card")) {
    card.classList.toggle("linked", Boolean(linked && Number(card.dataset.problemIdx) === linked.idx));
  }

  // Active nodes & edges
  const activeNodes = linked ? linked.nodes : hasSim ? new Set(sim.nodes) : null;
  const activeEdges = hasSim && !linked ? new Set(sim.edges || []) : null;

  for (const nodeEl of document.querySelectorAll("#archSvg .arch-node")) {
    const id = nodeEl.dataset.node;
    const isSel = id === selectedId;
    nodeEl.classList.toggle("is-selected", isSel);
    if (activeNodes) {
      nodeEl.classList.toggle("is-active", activeNodes.has(id) && !isSel);
      nodeEl.classList.toggle("is-dimmed", !activeNodes.has(id) && !isSel);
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

  // Step badges
  const stepMap = hasSim && !linked && sim.stepMap ? sim.stepMap : {};
  for (const badge of document.querySelectorAll("#archSvg .badge-step")) {
    const num = stepMap[badge.dataset.stepFor];
    badge.classList.toggle("visible", num !== undefined);
    const txt = badge.querySelector("text");
    if (txt) txt.textContent = num !== undefined ? String(num) : "";
  }

  // Trace bar
  const traceBar = document.getElementById("traceBar");
  if (hasSim && !linked && sim.steps) {
    const flowHtml = sim.steps
      .map(
        (step, i) =>
          `<span class="trace-step"><span class="trace-num">${i + 1}</span><span>${step}</span></span>`,
      )
      .join('<span class="trace-sep">→</span>');
    traceBar.innerHTML = `
      <div class="trace-flow">${flowHtml}</div>
      <div class="trace-result">${iconHtml("check", 15)}<span>${sim.result || ""}</span></div>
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

els.themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", state.theme);
  renderThemeIcon();
});

renderThemeIcon();
renderPage();
