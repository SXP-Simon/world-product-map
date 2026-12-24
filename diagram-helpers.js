import { iconHtml, svgIcon } from "./icons.js";

function zoneBox({ x, y, w, h, label }, i) {
  return `<g class="tone-${i}">
    <rect class="zone-bg" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>
    <text x="${x+20}" y="${y+28}" class="zone-number">0${i+1}</text>
    <text x="${x+49}" y="${y+28}" class="zone-title">${label}</text>
  </g>`;
}

function nodeCard({ id, x, y, w, h, icon, title, sub }, tone) {
  const mid = y + h/2;
  const textX = x + (w < 180 ? 45 : 58);
  const size = w < 180 ? 28 : 34;
  const iconX = x + (w < 180 ? 22 : 30);
  return `<g class="arch-node tone-${tone}" data-node="${id}" role="button" tabindex="0" aria-label="${title}">
    <rect class="node-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>
    <rect x="${iconX-size/2}" y="${mid-size/2}" width="${size}" height="${size}" rx="9" fill="var(--tint)"/>
    ${svgIcon(icon, iconX-9,mid-9,18,"var(--tone)")}
    <text x="${textX}" y="${mid-4}" class="node-title">${title}</text>
    <text x="${textX}" y="${mid+17}" class="node-sub">${sub}</text>
    <g class="badge-step" transform="translate(${x+w-9}, ${y+1})">
      <circle r="11" fill="var(--blue)" stroke="var(--surface)" stroke-width="2"/>
      <text text-anchor="middle" y="4" font-size="12" fill="white"></text>
    </g>
  </g>`;
}

function edgePath([id, d, dashed]) {
  return `<g class="arch-edge" data-edge="${id}">
    <path class="edge-base" d="${d}" ${dashed ? 'stroke-dasharray="5 4"' : ""}/>
    <path class="edge-anim" d="${d}"/>
  </g>`;
}

export function diagram({viewBox, zones, edges, stageTitle}) {
  return `<svg class="arch-svg" viewBox="${viewBox}" aria-label="${stageTitle}">
    <defs>
      ${["line","blue"].map(key=>`<marker id="arrow-${key}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0 0 L10 5 L0 10Z" fill="var(--${key})"/>
      </marker>`).join("")}
    </defs>
    ${zones.map(zoneBox).join("")}
    ${edges.map(edgePath).join("")}
    ${zones.map((zone,i)=>zone.nodes.map(n=>nodeCard(n,i)).join("")).join("")}
  </svg>`;
}

export function nodeText(info) {
  // Copy includes literal Scope placeholders such as <platform>/<botId>.
  const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<p>${escape(info.plain)}</p>${(info.points || []).map(pt=>
    `<p><strong>${escape(pt.title)}</strong> ${escape(pt.body)}</p>`).join("")}`;
}

export function compactMap(page, sim, linked) {
  const row = (node, tone, step, index) => `<div class="mobile-row tone-${tone}">
    <button class="node-row" data-node="${node.id}" aria-expanded="false">
      <span class="node-icon">${step ? index+1 : iconHtml(node.icon,19)}</span>
      <span><b>${node.title}</b><small>${step?.label ?? node.sub}</small></span>
      ${iconHtml("chevronRight")}
    </button>
    <div class="inline-info" hidden>${nodeText(page.nodeDetails[node.id])}</div>
  </div>`;
  if (sim.steps) {
    return sim.steps.map((step,index)=>{
      const tone = page.zones.findIndex(zone=>zone.nodes.some(n=>n.id===step.node));
      return row(page.zones[tone].nodes.find(n=>n.id===step.node),tone,step,index);
    }).join("");
  }
  return page.zones.map((zone,i)=>{
    const nodes = zone.nodes.filter(n=>!linked || linked.linkNodes.includes(n.id));
    if (!nodes.length) return "";
    return `<div class="mobile-zone tone-${i}"><h3><span>0${i+1}</span> ${zone.label}</h3>
      ${nodes.map(node=>row(node,i)).join("")}</div>`;
  }).join("");
}
