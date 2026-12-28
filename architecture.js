import { topics } from "./scenarios.js";
import { iconHtml } from "./icons.js";
import { layers, stages, hooks } from "./pages/architecture.js";
import { contracts } from "./pages/contracts.js";

const modeling = "docs/world-product-modeling.md";
const runtime = "docs/world-extension-runtime.md";
const views = [
  { label: "九层依赖", icon: "layers", path: "l4", title: "源码依赖",
    doc: "规范", source: modeling+"#L153-L174" },
  { label: "底层接口", icon: "code", path: "contracts/host-ports", title: "底层接口契约",
    doc: "规范", source: modeling+"#L153-L198" },
  { label: "消息链路", icon: "gitBranch", path: "step-1", title: "被动收发的八个步骤",
    doc: "规范", source: modeling+"#L45-L76" },
  { label: "扩展钩子", icon: "zap", path: "onCommand", title: "六个扩展入口",
    doc: "规范", source: runtime+"#L29-L67" },
  { label: "加载卸载", icon: "power", path: "host" },
];

const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function external(url, text) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ${iconHtml("externalLink",13)}</a>`;
}
function jump(path, text) {
  return `<a class="arch-jump" href="#lifecycle/${path}">${text} ${iconHtml("chevronRight",15)}</a>`;
}

function layerLink(n, matrix) {
  return "#lifecycle/l"+n+(matrix ? "/matrix" : "");
}

// A fixed three-by-three grid keeps every layer reachable at phone widths.
// Only edges incident to the central layer are drawn. Arrows follow imports.
function layerGraph(index) {
  const slots = layers.map((_, i)=>i).reverse().filter(i=>i!==index);
  slots.splice(4,0,index);
  const lines = [];
  const cards = slots.map((id,pos)=>{
    const layer = layers[id];
    const source = layer.imports.includes(index);
    const target = layers[index].imports.includes(id);
    const relation = source ? "incoming" : target ? "outgoing" : "";
    const dx = pos%3-1, dy = Math.floor(pos/3)-1;
    if (relation) {
      // Each node occupies 28% by 22% of a 600 × 400 drawing area.
      const fromX = dx*(dy ? 48 : 84);
      const toX = dx*(dy ? 216 : 132);
      const outer = [toX,dy*112], inner = [fromX,dy*44];
      const [a,b] = source ? [outer,inner] : [inner,outer];
      lines.push(`<path class="${relation}" d="M${a} C${a[0]} ${dy*78} ${b[0]} ${dy*78} ${b}" marker-end="url(#${relation})"/>`);
    }
    const label = source ? "，引用 L"+index : target ? "，被 L"+index+" 引用" : "";
    return `<a class="layer-node ${relation}" href="${layerLink(id)}" data-layer="${id}" aria-current="${index===id}"
      aria-label="L${id} ${layer.title}${label}">
      <span>${iconHtml(layer.icon,19)}L${id}</span><strong>${layer.title}</strong><code>${layer.dir}</code>
    </a>`;
  }).join("");
  return `<div class="layer-graph">
    <svg viewBox="-300 -200 600 400" preserveAspectRatio="none" aria-hidden="true">
      <defs>${["incoming","outgoing"].map(key=>`<marker id="${key}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0 0 L10 5 L0 10Z" fill="var(--${key})"/></marker>`).join("")}</defs>
      ${lines.join("")}
    </svg>
    ${cards}
  </div>
  <div class="graph-key"><span class="incoming">引用 L${index} 的层</span><span class="outgoing">L${index} 依赖的层</span></div>`;
}

function dependencyMap(index) {
  const rows = layers.map((layer, i) => {
    const used = layer.imports.map(n=>"L"+n).join("、") || "无";
    const cells = layers.map((target,j)=>{
      const status = layer.imports.includes(j) ? "used" : layer.allowed.includes(j) ? "allowed" : "empty";
      const title = {used:"有直接引用",allowed:"允许但未引用",empty:i===j?"同层":"未开放"}[status];
      return `<span class="dep-cell ${status}" title="L${i} → L${j} · ${title}" aria-hidden="true"></span>`;
    }).join("");
    return `<a href="${layerLink(i,true)}" class="dep-row" aria-current="${index===i}" aria-label="L${i} ${layer.title}，直接引用层级：${used}">
      <span class="dep-name"><b>L${i}</b>${layer.title}</span>${cells}
    </a>`;
  });
  return `<div class="deps">
    <div class="dep-head"><span>引用方 ↓<span>　被引用方 →</span></span>${layers.map((_,i)=>`<span>L${i}</span>`).join("")}</div>
    ${rows.reverse().join("")}
    <div class="dep-key"><span class="dep-cell used"></span>源码已引用
      <span class="dep-cell allowed"></span>允许但未引用
      <span class="dep-cell empty"></span>同层或未开放</div>
  </div>`;
}

function flowMap(items, index) {
  const isHook = items===hooks;
  return `<div class="arch-flow ${isHook?"hook-flow":""}">${items.map((item,i)=>{
    const path = isHook ? item.title : "step-"+(i+1);
    return `<a href="#lifecycle/${path}" aria-current="${index===i}">
      <span>${isHook ? iconHtml(item.icon,17) : "0"+(i+1)}</span>
      <strong>${item.title}</strong></a>`;
  }).join("")}</div>`;
}

function contractList(index) {
  return `<div class="contract-nav">${contracts.map((c,i)=>`<a class="contract-card" href="#lifecycle/contracts/${c.id}" aria-current="${index===i}">
    <span class="contract-badge">${iconHtml(c.icon,17)}${c.layer}</span>
    <div><strong>${c.title}</strong><small>${esc(c.subtitle)}</small></div>
    ${iconHtml("chevronRight",15)}
  </a>`).join("")}</div>`;
}

function contractDetail(item, base) {
  return `<article class="arch-detail contract-detail tone-0" aria-live="polite">
    <div class="detail-title"><span>${iconHtml(item.icon,22)}</span><div><h3>${item.layer} · ${item.title}</h3>
      <code>${esc(item.subtitle)}</code></div></div>
    <div class="contract-lead">
      <p><strong>大白话理解</strong>${esc(item.analogy)}</p>
      <p><strong>日常何时触发</strong>${esc(item.moment)}</p>
    </div>
    <div class="code-switch" role="tablist" aria-label="接口视角切换">
      <button type="button" role="tab" data-code-tab="sig" aria-selected="true">TS 接口签名</button>
      <button type="button" role="tab" data-code-tab="payload" aria-selected="false">真实调用报文</button>
    </div>
    <pre class="contract-code" data-code-panel="sig"><code>${esc(item.signature)}</code></pre>
    <pre class="contract-code" data-code-panel="payload" hidden><code>${esc(item.payload)}</code></pre>
    <div class="contract-members">${item.members.map(m=>`<div class="contract-row">
      <div class="contract-sig"><code>${esc(m.sig)}</code><span>${esc(m.io)}</span></div>
      <p>${esc(m.note)}</p>
    </div>`).join("")}</div>
    <p class="contract-why"><strong>为什么这样设计：</strong>${esc(item.why)}</p>
    <p class="boundary">${esc(item.boundary)}</p>
    <div class="arch-files">${item.files.map(file=>external(base+"/src/"+file,file.split("#")[0].split("/").pop())).join("")}</div>
    ${item.next?jump(...item.next):""}
  </article>`;
}

function detail(item, index, base, matrix) {
  const layer = !!item.dir;
  const heading = layer ? "L"+index+" · "+item.title : item.title;
  const refs = ids => ids.length ? ids.map(n=>`<a href="${layerLink(n,matrix)}" title="${layers[n].title}">L${n}</a>`).join("") : "无";
  const ifaceList = item.contracts?.length ? `<ul class="iface-list" aria-label="核心底层接口">${item.contracts.map(c=>
    `<li><code>${esc(c.sig)}</code><span>${esc(c.note)}</span></li>`).join("")}</ul>` : "";
  return `<article class="arch-detail tone-0" aria-live="polite">
    <div class="detail-title"><span>${iconHtml(item.icon,22)}</span><div><h3>${heading}</h3>
      <code>${layer?"src/"+item.dir+"/":item.tag}</code></div></div>
    <p>${esc(item.summary)}</p>
    ${layer?`<dl>
      ${item.allowed.length!==item.imports.length?`<div><dt>规范允许</dt><dd>${refs(item.allowed)}</dd></div>`:""}
      <div><dt>源码引用</dt><dd>${refs(item.imports)}</dd></div>
      <div><dt>引用此层</dt><dd>${refs(layers.flatMap((layer,i)=>layer.imports.includes(index)?[i]:[]))}</dd></div>
    </dl>`:""}
    ${ifaceList}
    <p class="arch-example">${esc(item.example)}</p>
    <p class="boundary">${esc(item.boundary)}</p>
    <div class="arch-files">${item.files.map(file=>external(base+"/src/"+file,file.split("#")[0].split("/").pop())).join("")}</div>
    ${item.next?jump(...item.next):""}
  </article>`;
}

function readingNotes(view, base) {
  const notes = [
    [
      ["引用和请求的区别","L7 和 L8 都通过 HTTP 请求 L6。源码中两者仅引用 L0 的共享类型，因此矩阵中没有指向 L6 的直接引用。","src/web/api.ts","Web 请求入口"],
      ["两种分层的区别","九层描述源码依赖。文档另用 Layer 0 和 Layer 1 表示控制面与扩展的权限边界，两者不对应 shared 和 storage 目录。",modeling+"#L84-L92","信任与隔离"],
    ],
    [
      ["如何接入一个全新平台或宿主？","接入新平台只需在 L2 实现 WorldPlatformTransport 并于 L3 声明 PlatformManifest；换用新宿主只需在 L6 满足 L0 的 WorldHost* 窄端口，L4 调度与扩展层零改动。","src/transports/types.ts#L221-L270","传输契约源码"],
      ["为什么 CLI、Web 与 Agent 能力一致？","L7 CLI 与 L8 Web 共用 L6 的 /api/world/* 路由，L5 的 19 个 Agent 工具直接调用同一 L4 控制器，所有安全校验、审批与审计集中在单一内核。",modeling+"#L100-L115","三端对齐规范"],
    ],
    [
      ["为什么有的消息不进队列？","指令可以直接回复，过滤器可以拦截或合并。八个步骤描述普通被动回复的完整路径，主动读取和推送有各自入口。",modeling+"#L132-L142","四象限规则"],
      ["离线消息如何恢复？","L1 持久化水位，L4 按策略跳过、汇总或回放近期消息。发出前还会检查过时的群聊回复。","src/engine/offline-catchup.ts","离线策略"],
    ],
    [
      ["六个入口不必依次执行","规范图将 onEvent 画在 onCommand 之前。当前实现优先检查指令，未被消费的事件才进入通用钩子。onSchedule 由定时器单独触发。","src/engine/extension-manager.ts#L617-L635","实际分流顺序"],
      ["扩展通过 ctx 调用哪些能力？","ctx.reply 与 ctx.send 负责收发，ctx.kv 和 ctx.files 保存状态，ctx.session.run 请求隔离推理。受限模式禁用 ctx.fetch 和 ctx.action。",runtime+"#L88-L111","ctx 接口与隔离"],
    ],
  ];
  return `<div class="arch-notes">${notes[view].map(([title,text,path,label])=>`<details class="case"><summary>${title}${iconHtml("chevronRight",16)}</summary><p>${text}</p>${external(base+"/"+path,label)}</details>`).join("")}</div>`;
}

export function architecture(path, base, simulation = false, sub = false) {
  const layer = layers.findIndex((_,n)=>path==="l"+n);
  const isContracts = path==="contracts";
  const stage = stages.findIndex((_,n)=>path==="step-"+(n+1));
  const hook = hooks.findIndex(h=>path===h.title);
  const view = path==="host" || simulation ? 4 : hook>=0 ? 3 : stage>=0 ? 2 : isContracts ? 1 : 0;
  const lab = topics.find(t=>t.path===path);
  const tabs = `<nav class="arch-nav" aria-label="架构视角">${[...views,...topics].map((v,i)=>
    `<a href="#lifecycle/${v.path}" aria-current="${lab?lab===v:i===view}">${i>=5?iconHtml(v.icon,16):""}${v.label}</a>`).join("")}</nav>`;
  if (lab) return { tabs, lab:lab.path, content:`<section id="lab" aria-label="${lab.label}模拟"></section>` };
  if (view===4) return { tabs, content:"" };
  if (view===1) {
    const cIndex = Math.max(0, contracts.findIndex(c=>c.id===sub));
    const meta = views[1];
    const content = `<section class="arch-board contract-board">
      <div class="arch-map">
        <header><h2>${meta.title}</h2>${external(base+"/"+meta.source,meta.doc)}</header>
        <div class="drawing contract-drawing">${contractList(cIndex)}</div>
      </div>
      ${contractDetail(contracts[cIndex], base)}
    </section>${readingNotes(1, base)}`;
    return { tabs, content };
  }
  const matrix = sub==="matrix" || sub===true;
  const items = {0:layers, 2:stages, 3:hooks}[view];
  const index = {0:layer<0?4:layer, 2:stage, 3:hook}[view];
  const meta = views[view];
  const switcher = view===0 ? `<div class="view-switch">
    <a href="${layerLink(index)}" aria-current="${!matrix}">${iconHtml("gitBranch",15)}关系图</a>
    <a href="${layerLink(index,true)}" aria-current="${matrix}">${iconHtml("grid",15)}矩阵</a>
  </div>` : "";
  const content = `<section class="arch-board">
    <div class="arch-map">
      <header><h2>${meta.title}</h2>${external(base+"/"+meta.source,meta.doc)}${switcher}</header>
      <div class="drawing">${view===0 ? (matrix ? dependencyMap(index) : layerGraph(index)) : flowMap(items,index)}</div>
    </div>
    ${detail(items[index],index,base,matrix)}
  </section>${readingNotes(view,base)}`;
  return { tabs, content };
}
