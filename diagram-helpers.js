/**
 * Pure monochrome SVG diagram primitives shared across all product map pages.
 */
import { svgIcon } from "./icons.js";

export function arrowMarkerDefs() {
  return `
    <defs>
      <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M1 1.6 L8.4 5 L1 8.4 Z" fill="var(--border-strong)"/>
      </marker>
    </defs>
  `;
}

export function zoneBox({ x, y, w, h, label, emphasized = false }) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="var(--bg)" stroke="var(--border)"/>
    <text x="${x + 18}" y="${y + 26}" font-size="11.5" font-weight="650" fill="${emphasized ? "var(--ink-900)" : "var(--ink-500)"}">${label}</text>
  `;
}

export function nodeCard({ id, x, y, w, h, icon, title, sub = "" }) {
  const iconBoxY = y + Math.round((h - 32) / 2);
  const textX = x + 56;
  const titleY = sub ? y + Math.round(h / 2) - 4 : y + Math.round(h / 2) + 5;
  const subY = y + Math.round(h / 2) + 16;

  return `
    <g class="arch-node" data-node="${id}" role="button" tabindex="0" aria-label="${title}">
      <rect class="node-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2"/>
      <rect x="${x + 12}" y="${iconBoxY}" width="32" height="32" rx="7" fill="var(--surface-subtle)" stroke="var(--border)" stroke-width="1"/>
      ${svgIcon(icon, x + 20, iconBoxY + 8, 16, "var(--ink-700)")}
      <text x="${textX}" y="${titleY}" font-size="13.5" font-weight="600" fill="var(--ink-900)">${title}</text>
      ${sub ? `<text x="${textX}" y="${subY}" font-size="11.5" fill="var(--ink-500)">${sub}</text>` : ""}
    </g>
  `;
}

export function stepBadge(nodeId, x, y) {
  return `
    <g class="badge-step" data-step-for="${nodeId}" transform="translate(${x}, ${y})">
      <circle cx="0" cy="0" r="10.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2.5"/>
      <text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="#ffffff"></text>
    </g>
  `;
}

export function edgePath(id, d, dashed = false) {
  return `
    <g class="arch-edge" data-edge="${id}">
      <path class="edge-base" d="${d}" fill="none" stroke="var(--border-strong)" stroke-width="1.5" ${dashed ? 'stroke-dasharray="5 4"' : ""} marker-end="url(#arrow-muted)"/>
      <path class="edge-anim" d="${d}"/>
    </g>
  `;
}
