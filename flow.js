import { iconHtml } from "./icons.js";

export const bankTone = i=>[0,0,1,2,0][i];

export function flowDiagram(page) {
  return `<div class="flow" role="group" aria-label="${page.stageTitle}">
    <svg class="wires" aria-hidden="true">
      ${page.edges.map(([key,from,to])=>`<g data-wire="${key}" data-from="${from}" data-to="${to}">
        <path/><circle r="3"/><path class="tip" d="M-5 -3 L0 0 L-5 3"/>
        <circle class="packet" r="3.4"/>
      </g>`).join("")}
    </svg>
    ${page.zones.map((zone,i)=>`<div class="bank tone-${bankTone(i)}">
      <h3><span>0${i+1}</span>${zone.label}</h3>
      ${zone.nodes.map(node=>`<button class="flow-node" data-node="${node.id}" aria-controls="spotlight" aria-expanded="false">
        <span class="symbol">${iconHtml(node.icon,20)}</span>
        <span class="node-label"><b>${node.title}</b><small>${node.sub}</small></span>
        <span class="order" hidden></span>
      </button>`).join("")}
    </div>`).join("")}
  </div>`;
}

// Measure the actual button edges, including localization and font resizing.
// The same topology runs left to right on desktop and top to bottom on phones.
export function connectFlow(canvas) {
  const nodes = [...canvas.querySelectorAll(".flow-node")];
  const wires = [...canvas.querySelectorAll("[data-wire]")];
  const observer = new ResizeObserver(()=>{
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width) return;
    const vertical = getComputedStyle(canvas).flexDirection==="column";
    const boxes = new Map(nodes.map(el=>[el.dataset.node,el.getBoundingClientRect()]));
    function port(id, exit) {
      const b = boxes.get(id);
      return vertical
        ? [b.left+b.width/2-bounds.left, (exit?b.bottom:b.top-2)-bounds.top]
        : [(exit?b.right:b.left-2)-bounds.left,b.top+b.height/2-bounds.top];
    }
    for (const wire of wires) {
      const [x,y] = port(wire.dataset.from,true);
      const [u,v] = port(wire.dataset.to,false);
      const dx = vertical ? 0 : (u-x)*.56;
      const dy = vertical ? (v-y)*.56 : 0;
      const d = `M${x} ${y} C${x+dx} ${y+dy} ${u-dx} ${v-dy} ${u} ${v}`;
      const [path,pin,tip,packet] = wire.children;
      path.setAttribute("d",d);
      pin.setAttribute("cx",x);
      pin.setAttribute("cy",y);
      tip.setAttribute("transform",`translate(${u},${v}) rotate(${vertical?90:0})`);
      packet.style.offsetPath = `path("${d}")`;
    }
  });
  observer.observe(canvas);
  nodes.forEach(node=>observer.observe(node));
  return ()=>observer.disconnect();
}

export function traceFlow(canvas,sim,linked,selected,hover) {
  const focus = selected || hover;
  const scene = sim.edges && !hover;
  const active = new Set(linked?.linkNodes || (scene ? sim.nodes : []));
  const related = new Set([focus]);
  for (const wire of canvas.querySelectorAll("[data-wire],[data-edge]")) {
    const {from,to,wire:key,edge} = wire.dataset;
    const touches = from===focus || to===focus;
    const on = scene ? sim.edges.includes(key ?? edge) :
      linked && !hover ? active.has(from) && active.has(to) : touches;
    wire.classList.toggle("lit",on);
    wire.classList.toggle("travel",on && (!focus || touches));
    if (on) { related.add(from); related.add(to); }
  }
  canvas.classList.toggle("tracing",!!focus || !!active.size);
  for (const button of canvas.querySelectorAll("[data-node]")) {
    const id = button.dataset.node;
    const index = sim.steps?.findIndex(s=>s.node===id) ?? -1;
    button.classList.toggle("near",related.has(id) || (!hover && active.has(id)));
    button.classList.toggle("current",focus===id);
    if (button.classList.contains("arch-node")) {
      button.classList.toggle("selected",selected===id);
      button.setAttribute("aria-pressed",selected===id);
      button.querySelector(".badge-step").style.display = index<0 ? "none" : "";
      button.querySelector(".badge-step text").textContent = index+1;
      continue;
    }
    button.setAttribute("aria-expanded",selected===id && !canvas.classList.contains("playing"));
    const badge=button.querySelector(".order");
    badge.hidden=index<0;
    badge.textContent=index<0 ? "" : index+1;
  }
}

const links = [
  ["contracts/host-ports","底层接口",'<path d="M21 8 10 18 21 28 M37 8 48 18 37 28 M32 6 26 30"/>'],
  ["l4","九层依赖",'<path d="M7 11 29 2 51 11 29 20Z M7 18 29 27 51 18 M7 25 29 34 51 25"/>'],
  ["queue","并发调度",'<path d="M4 7H54M4 18H54M4 29H54" opacity=".25"/><path d="M5 7H22M28 7H38M14 18H36M42 18H53M5 29H17M23 29H47" stroke-width="5"/>'],
  ["access","权限隔离",'<path d="M29 2 43 7V16Q43 26 29 34Q15 26 15 16V7Z M23 17 27 21 35 13"/><path d="M3 12H10M3 23H10M48 12H55M48 23H55" opacity=".5"/>'],
  ["recovery","故障恢复",'<path d="M2 20H11L16 8 23 30 29 15 34 20H47 M39 8C54 -2 61 27 44 30M38 3V10H45"/>'],
];

export function architectureLinks() {
  return `<nav class="atlas-links" aria-label="架构专题">${links.map(([path,label,art],i)=>
    `<a href="#lifecycle/${path}" class="tone-${[0,1,2,0,1][i]}">
      <svg class="miniature" viewBox="0 0 58 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${art}</svg>
      ${label}${iconHtml("chevronRight",15)}</a>`).join("")}</nav>`;
}
