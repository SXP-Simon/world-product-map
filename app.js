import { mountLab } from "./labs.js";
import { PAGES } from "./content.js";
import { stories } from "./pages/stories.js";
import { iconHtml } from "./icons.js";
import { diagram, compactMap, nodeText } from "./diagram-helpers.js";
import { globeArt } from "./globe.js";
import { architecture } from "./architecture.js";
import { connectFlow, traceFlow, architectureLinks } from "./flow.js";

const $ = selector => document.querySelector(selector);
const root = $("#pageRoot");
const nav = $("#navTabs");
const menu = $("#menuToggle");
const themeKey = "world-product-map-theme";
const upstream = "https://github.com/Prism-Shadow/penguin-harness-im-connector/blob/408e0f70865cc35db2f3644162401eafc3542eb82ec160091334e014d9b4e783";
let page, sim, linked, step, selected, timer, disposeLab;
let flow, disconnectFlow;
let activeStory = stories[0].id;
const escHtml = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("#themeIcon").innerHTML = iconHtml(theme === "light" ? "moon" : "sun", 18);
}
let theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
try { theme = localStorage.getItem(themeKey) || theme; } catch {}
applyTheme(theme);
$("#themeToggle").onclick = () => {
  theme = theme === "light" ? "dark" : "light";
  applyTheme(theme);
  try { localStorage.setItem(themeKey, theme); } catch {}
};

function setMenu(open) {
  menu.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
}
menu.onclick = () => setMenu(!nav.classList.contains("open"));
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  } else if (selected) clearSelection();
});

function hero() {
  const home = page.id==="overview";
  return `<header class="hero${home?" overview":""}">
    <div class="intro">
      <h1>${home?"World 产品地图":page.stageTitle}</h1>
      ${page.intro ? `<p>${page.intro}</p>` : ""}
      ${home?`<div class="quick">
        <button class="primary" data-action="demo">${iconHtml("play",15)} 看 1 场真实演示</button>
        <a class="quick-link" href="#stories-section">${iconHtml("message",15)} 日常 4 个场景</a>
        <a class="quick-link" href="#lifecycle/contracts/host-ports">${iconHtml("code",15)} 底层接口契约</a>
      </div>`:""}
    </div>
    ${home?globeArt():relatedLink()}
  </header>`;
}

function relatedLink() {
  const related = {
    extensions: ["onCommand","扩展钩子"],
    quadrants: ["step-1","消息链路"],
    scope: ["queue","并发调度"],
    onboarding: ["access","权限隔离"],
  }[page.id];
  return related ? `<a class="arch-jump" href="#lifecycle/${related[0]}">${related[1]} ${iconHtml("chevronRight",15)}</a>` : "";
}

function report() {
  return `<section class="report">
    <h2>${iconHtml("book",20)}使用场景与实现</h2>
    <div class="cases">${page.problems.map((p,i) => `<article class="case tone-${i%3}">
      <h3>${iconHtml(p.icon,19)}${p.title}</h3><p>${p.text}</p>
      <div><button data-case="${i}">在图中查看 ${iconHtml("chevronRight",14)}</button>
      <a href="${upstream}/${p.source}" target="_blank" rel="noopener noreferrer">
      ${p.source.startsWith("test/") ? "回归测试" : p.source.startsWith("skills/") ? "使用指南" : p.source.startsWith("docs/") ? "查看规范" : "查看源码"} ${iconHtml("externalLink",14)}</a></div>
    </article>`).join("")}</div>
  </section>`;
}

function storiesMarkup() {
  const s = stories.find(item => item.id === activeStory) || stories[0];
  return `<div class="story-tabs" role="tablist" aria-label="日常真实场景">${stories.map(item=>`<button type="button" role="tab" data-story="${item.id}" aria-selected="${item.id===s.id}">${iconHtml(item.icon,15)}${item.tab}</button>`).join("")}</div>
  <div class="story-card">
    <div class="story-head">
      <span class="story-badge">${escHtml(s.badge)}</span>
      <h3>${escHtml(s.headline)}</h3>
      <p class="story-pain"><strong>为什么需要这套设计：</strong>${escHtml(s.pain)}</p>
    </div>
    <div class="story-grid">
      <div class="story-col">
        <h4>${iconHtml("message",16)}群里 / 手机上发生了什么</h4>
        <ol class="chat-feed">${s.chat.map(m=>`<li class="chat-msg role-${m.role}">
          <span class="chat-who">${escHtml(m.who)}</span>
          <p>${escHtml(m.text)}</p>
        </li>`).join("")}</ol>
      </div>
      <div class="story-col">
        <h4>${iconHtml("code",16)}同一时刻，底层依次调了哪些接口</h4>
        <ol class="trace-feed">${s.trace.map((t,idx)=>`<li class="trace-step">
          <div class="trace-meta"><span class="trace-num">0${idx+1}</span><span class="trace-layer">${escHtml(t.layer)}</span><code>${escHtml(t.call)}</code></div>
          <p>${escHtml(t.plain)}</p>
          <pre><code>${escHtml(t.payload)}</code></pre>
        </li>`).join("")}</ol>
      </div>
    </div>
    <div class="story-foot">
      <a class="arch-jump" href="#lifecycle/contracts/${s.contractId}">深入查看该场景对应的完整接口契约 ${iconHtml("chevronRight",15)}</a>
      <a href="${upstream}/${s.source}" target="_blank" rel="noopener noreferrer">查看对应源码 ${iconHtml("externalLink",13)}</a>
    </div>
  </div>`;
}

function storiesSection() {
  if (page.id !== "overview") return "";
  return `<section class="report" id="stories-section">
    <h2>${iconHtml("sparkles",20)}日常怎么用？从聊天对话一眼看到底层接口</h2>
    <p>把抽象概念放回你每天真的会遇到的 4 件事——左边是群里和手机上的真实对话，右边是同一秒钟底层调用的函数与真实报文。</p>
    <div id="storiesBody">${storiesMarkup()}</div>
  </section>`;
}

function contractsPreview() {
  if (!page.contractsSummary) return "";
  const { title, intro, headers, rows } = page.contractsSummary;
  return `<section class="report" id="contracts-overview">
    <h2>${iconHtml("code",20)}${title}</h2>
    <p>${intro}</p>
    <div class="matrix"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(row=>`<tr>
      <th scope="row"><a href="#lifecycle/contracts/${row.id}">${row.name}</a></th>
      <td data-label="${headers[1]}"><code>${row.iface}</code></td>
      <td data-label="${headers[2]}">${row.detail}</td>
      <td data-label="${headers[3]}"><a href="#lifecycle/contracts/${row.id}">查看契约 ${iconHtml("chevronRight",13)}</a></td>
    </tr>`).join("")}</tbody></table></div>
  </section>`;
}

function comparison() {
  if (!page.comparison) return "";
  const {title,headers,rows} = page.comparison;
  return `<section class="report" id="compare" tabindex="-1">
    <h2>${iconHtml("layers",20)}${title}</h2>
    ${page.id!=="onboarding"?`<p>实际可用范围取决于账号权限和平台限制，本机历史需要提前开启留存。 <a target="_blank" rel="noopener noreferrer" href="${upstream.replace("/blob/","/tree/")}/src/capabilities/manifests">平台能力声明 ${iconHtml("externalLink",13)}</a></p>`:""}
    <div class="matrix"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(row=>`<tr><th scope="row">${row[0]}</th>${row.slice(1).map((cell,i)=>
      `<td data-label="${headers[i+1]}">${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  </section>`;
}

function renderPage() {
  disconnectFlow?.();
  document.title = `${page.tabLabel} · World 产品地图`;
  nav.innerHTML = PAGES.map(p=>`<a class="nav-tab" href="#${p.id}" ${p===page?'aria-current="page"':""}>
    ${iconHtml(p.tabIcon,16)}${p.tabLabel}</a>`).join("");
  menu.innerHTML = page.tabLabel + iconHtml("chevronRight",14);
  root.innerHTML = `${hero()}
    ${page.id==="lifecycle" ? '<div id="architecture"></div>' : ""}
    <div id="walkthrough">
    <section class="stage${page.flow?" atlas":""}" id="map" aria-label="交互架构图">
      <header class="stage-header">
        <h2>${iconHtml(page.id==="overview"?"gitBranch":"play",20)}${page.id==="overview"?page.stageTitle:"流程演示"}</h2>
        <div class="sim-bar">${page.simulations.map(s=>`<button data-sim="${s.id}">${iconHtml(s.icon,16)}${s.label}</button>`).join("")}</div>
        <label class="choose"><select aria-label="切换演示场景">${page.simulations.map(s=>`<option value="${s.id}">${s.id==="all"?"全部模块":s.label}</option>`).join("")}</select>${iconHtml("chevronRight",15)}</label>
        ${page.flow?`<button class="layout-toggle" data-action="layout" aria-label="切换到列表" title="切换到列表">${iconHtml("list",18)}</button>`:""}
      </header>
      <div id="traceBar"></div>
      <div class="map-canvas">${diagram(page)}<div class="mobile-map"></div></div>
      <div id="spotlight" hidden></div>
    </section>
    ${page.flow?architectureLinks():""}
    ${storiesSection()}${contractsPreview()}${comparison()}${report()}</div>`;
  flow = $(".flow, .arch-svg");
  disconnectFlow = page.flow ? connectFlow(flow) : null;
  for (const button of flow.querySelectorAll("[data-node]")) {
    button.onpointerenter = e=>{
      if (e.pointerType==="mouse" && !timer && !sim.steps && !linked && !selected)
        traceFlow(flow,sim,linked,selected,button.dataset.node);
    };
    button.onpointerleave = ()=>traceFlow(flow,sim,linked,selected);
  }
}

function renderPath() {
  stop();
  selected = step = null;
  $(".choose select").value = sim.id;
  document.querySelectorAll("[data-sim]").forEach(btn=>btn.setAttribute("aria-pressed",btn.dataset.sim===sim.id && !linked));
  document.querySelectorAll("[data-case]").forEach((btn,i)=>btn.closest(".case").classList.toggle("linked",page.problems[i]===linked));
  $(".mobile-map").innerHTML = compactMap(page,sim,linked);
  const bar = $("#traceBar");
  if (linked) {
    bar.innerHTML = `<div class="trace-head"><strong>${linked.title}</strong><button data-action="reset">返回全图</button></div>`;
  } else if (sim.steps) {
    bar.innerHTML = `<div class="trace-head">
      <div class="trace-flow">${sim.steps.map((st,i)=>`<button data-step="${i}"><span>${i+1}</span>${st.label}</button>`).join("")}</div>
      <div class="controls">
        <button data-action="prev" aria-label="上一步">${iconHtml("chevronLeft")}</button>
        <button data-action="play"></button>
        <button data-action="next" aria-label="下一步">${iconHtml("chevronRight")}</button>
        <button data-action="full" title="全路径" aria-label="全路径">${iconHtml("rotateCcw")}</button>
      </div></div>
      <div class="result" aria-live="polite"></div>`;
  } else bar.innerHTML = "";
  sync();
}

function sync() {
  flow.classList.toggle("playing",!!timer);
  traceFlow(flow,sim,linked,selected);
  for (const row of document.querySelectorAll(".node-row")) {
    const current = row.dataset.node===selected;
    row.setAttribute("aria-expanded",current && !timer);
    row.nextElementSibling.hidden = !current || !!timer;
    row.classList.toggle("playing",current && !!timer);
  }
  if (sim.steps) {
    const action = key => $(`[data-action="${key}"]`);
    action("prev").disabled = step===0;
    action("next").disabled = step===sim.steps.length-1;
    action("play").innerHTML = timer ? iconHtml("pause",15)+"暂停" : iconHtml("play",15)+"播放";
    const current = sim.steps[step];
    const result = $(".result");
    result.textContent = current ? current.example || current.label : sim.result;
    if (current) {
      const counter = document.createElement("b");
      counter.textContent = `${step+1} / ${sim.steps.length}`;
      result.prepend(counter);
      if (current.call) {
        const tag = document.createElement("code");
        tag.className = "step-call";
        tag.textContent = current.call;
        result.append(tag);
      }
    }
    document.querySelectorAll("[data-step]").forEach((btn,i)=>btn.setAttribute("aria-pressed",step===i));
  }
  const info = !timer && page.nodeDetails[selected];
  const target = page.flow && info && page.zones.flatMap(z=>z.nodes).find(n=>n.id===selected);
  const spot = $("#spotlight");
  spot.hidden = !info;
  spot.innerHTML = !info ? "" : `<h3>${iconHtml(info.icon,18)}${info.title.replaceAll("<","&lt;")}</h3>
    ${nodeText(info)}
    ${target ? `<a class="arch-jump" href="#${target.link}">${target.more} ${iconHtml("chevronRight",15)}</a>` : ""}
    <button data-action="full" aria-label="收起说明">${iconHtml("x")}</button>`;
}

function stop() {
  clearInterval(timer);
  timer = null;
}
function goStep(idx) {
  step = idx;
  selected = sim.steps?.[idx]?.node ?? null;
  sync();
}
function clearSelection() {
  stop();
  goStep(null);
}
function togglePlay() {
  if (timer) { stop(); sync(); return; }
  const end = sim.steps.length-1;
  timer = setInterval(()=>{
    if (step===end) clearSelection();
    else goStep(step+1);
  }, 3000);
  goStep(step===null || step===end ? 0 : step+1);
}

function showMap() {
  $("#map").scrollIntoView({block:"start"});
}
function choose(id, problem=null) {
  sim = page.simulations.find(s=>s.id===id) || page.simulations[0];
  linked = problem;
  const hash = `#${page.id}${sim.steps?"/"+sim.id:page.id==="lifecycle"?"/host":""}`;
  if (hash!==location.hash) history.pushState(null,"",hash);
  renderPath();
}
function activate(node) {
  const wasPlaying = Boolean(timer);
  stop();
  const id = node.dataset.node;
  const closing = selected===id && !wasPlaying;
  selected = closing ? null : id;
  const idx = sim.steps?.findIndex(st=>st.node===selected) ?? -1;
  step = idx>=0 ? idx : null;
  sync();
  if (closing) return;
  if (node.classList.contains("node-row")) {
    node.nextElementSibling.scrollIntoView({block:"nearest"});
  }
  else $("#spotlight").scrollIntoView({block:"nearest"});
}

root.addEventListener("change", e=>{
  if (e.target.matches(".choose select")) choose(e.target.value);
});
root.addEventListener("keydown", e=>{
  if (e.target.matches(".arch-node") && ["Enter"," "].includes(e.key)) {
    e.preventDefault();
    activate(e.target);
  }
});
root.addEventListener("click", e=>{
  const node = e.target.closest("[data-node]");
  if (node) return activate(node);
  const btn = e.target.closest("button");
  if (!btn) return;
  const data = btn.dataset;
  if (data.story) {
    activeStory = data.story;
    const host = $("#storiesBody");
    if (host) host.innerHTML = storiesMarkup();
    return;
  }
  if (data.codeTab) {
    const card = btn.closest(".contract-detail");
    if (card) {
      card.querySelectorAll("[data-code-tab]").forEach(b=>b.setAttribute("aria-selected", b===btn));
      card.querySelectorAll("[data-code-panel]").forEach(p=>p.hidden = p.dataset.codePanel !== data.codeTab);
    }
    return;
  }
  if (data.sim) return choose(data.sim);
  if (data.case!==undefined) {
    choose("all",page.problems[Number(data.case)]);
    showMap();
    return;
  }
  if (data.step!==undefined) {
    stop();
    return goStep(step===Number(data.step) ? null : Number(data.step));
  }
  switch (data.action) {
    case "layout": {
      const list = $("#map").classList.toggle("as-list");
      btn.title = list ? "切换到关系图" : "切换到列表";
      btn.setAttribute("aria-label",btn.title);
      btn.innerHTML = iconHtml(list ? "gitBranch" : "list",18);
      break;
    }
    case "compare": $("#compare").focus({preventScroll:true}); $("#compare").scrollIntoView(); break;
    case "demo": choose("sim-command"); togglePlay(); showMap(); break;
    case "reset": choose("all"); break;
    case "play": togglePlay(); break;
    case "prev": stop(); goStep(step===null?sim.steps.length-1:step-1); break;
    case "next": stop(); goStep(step===null?0:step+1); break;
    case "full": clearSelection(); break;
  }
});

function route() {
  disposeLab?.();
  disposeLab = null;
  if (location.hash==="#overview/sim-checkin") history.replaceState(null,"","#overview/sim-command");
  const [id,path,format] = location.hash.replace(/^#\/?/,"").split("/");
  if (id === "stories-section") {
    if (page !== PAGES[0]) { page = PAGES[0]; renderPage(); renderPath(); }
    $("#stories-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const next = PAGES.find(p=>p.id===id) || PAGES[0];
  const inArchitecture = page===next && next.id==="lifecycle";
  const focused = inArchitecture && document.activeElement.closest("#architecture a");
  const previous = new Map();
  if (inArchitecture && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const card of document.querySelectorAll(".layer-node")) {
      previous.set(card.dataset.layer,card.getBoundingClientRect());
    }
  }
  if (page!==next) {
    page = next;
    renderPage();
  }
  linked = null;
  sim = page.simulations.find(s=>s.id===path) || page.simulations[0];
  if (page.id==="lifecycle") {
    const {tabs,content,lab} = architecture(path, upstream, Boolean(sim.steps), format);
    $("#architecture").innerHTML = tabs+content;
    $("#walkthrough").hidden = Boolean(content);
    if (lab) disposeLab = mountLab($("#lab"),lab,upstream);
    for (const card of document.querySelectorAll(".layer-node")) {
      const before = previous.get(card.dataset.layer);
      if (!before) continue;
      const after = card.getBoundingClientRect();
      const dx = before.left-after.left, dy = before.top-after.top;
      if (dx || dy) card.animate([{ transform:`translate(${dx}px,${dy}px)` }, { transform:"none" }],
        { duration:230, easing:"cubic-bezier(.2,.7,.2,1)" });
    }
    if (focused) {
      const region = focused.closest(".arch-nav,.view-switch,.arch-flow,.drawing");
      const container = region ? $("."+region.classList[0]) : $("#architecture .drawing");
      const target = Array.from(container?.querySelectorAll("a") || []).find(a=>a.hash===focused.hash);
      target?.focus({preventScroll:true});
    }
  }
  renderPath();
  if (!inArchitecture || !path || $("#lab")) window.scrollTo(0,0);
  else if ($("#architecture").getBoundingClientRect().top < 0) {
    $("#architecture").scrollIntoView();
  }
}
document.querySelector(".topbar").addEventListener("click", e=>{
  const link = e.target.closest('a[href^="#"]');
  if (link && link.hash===location.hash) {e.preventDefault(); route();}
});
window.addEventListener("hashchange",route);
document.addEventListener("visibilitychange",()=>{
  if (document.hidden && timer) {stop(); sync();}
});
route();
