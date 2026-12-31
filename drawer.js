/**
 * Right-hand slide-over Inspector Drawer for World Map.
 * Every entity shows "For People" (plain explanation) + "For Developers" (exact signatures, files, callers, GitHub links).
 */
export function esc(raw) {
  return String(raw ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function ghLink(atlas, file, startLine, endLine) {
  const anchor = startLine ? (endLine && endLine !== startLine ? `#L${startLine}-L${endLine}` : `#L${startLine}`) : "";
  return `${atlas.repo.blobBase}/${file}${anchor}`;
}

export function createDrawerController(atlas) {
  const drawer = document.getElementById("inspectorDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const badgeEl = document.getElementById("drawerBadge");
  const titleEl = document.getElementById("drawerTitle");
  const bodyEl = document.getElementById("drawerBody");
  const closeBtn = document.getElementById("drawerClose");

  function close() {
    drawer.hidden = true;
    backdrop.hidden = true;
    if (location.hash.startsWith("#inspect/")) {
      history.replaceState(null, "", "#world-map");
    }
  }

  function open({ badge, title, html, hash }) {
    badgeEl.textContent = badge;
    titleEl.textContent = title;
    bodyEl.innerHTML = html;
    drawer.hidden = false;
    backdrop.hidden = false;
    bodyEl.scrollTop = 0;
    if (hash) history.replaceState(null, "", `#inspect/${hash}`);
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);

  function openContract(id) {
    const c = atlas.contracts.find((x) => x.id === id);
    if (!c) return;
    open({
      badge: `${c.layer} · 核心 TypeScript 契约`,
      title: c.title,
      hash: `contract/${c.id}`,
      html: `
        <div class="drawer-sec">
          <h4>给人看 · 它是干什么的</h4>
          <p>${esc(c.plain)}</p>
        </div>
        <div class="drawer-sec">
          <h4>真实 TypeScript 定义（${esc(c.file)}#L${c.startLine}-L${c.endLine}）</h4>
          <pre class="code-snippet"><code>${esc(c.signature)}</code></pre>
        </div>
        <div class="drawer-sec">
          <h4>运行期真实调用 / 报文示例</h4>
          <pre class="code-snippet"><code>${esc(c.examplePayload)}</code></pre>
        </div>
        <div class="drawer-sec">
          <h4>被哪些核心模块调用</h4>
          <div class="drawer-files">
            ${c.usedBy
              .map(
                (f) => `<div class="drawer-file-row"><span>${esc(f)}</span><a href="${esc(ghLink(atlas, f))}" target="_blank" rel="noopener noreferrer">查看源码 ↗</a></div>`,
              )
              .join("")}
          </div>
        </div>
        <div class="drawer-sec">
          <a href="${esc(ghLink(atlas, c.file, c.startLine, c.endLine))}" target="_blank" rel="noopener noreferrer">在 GitHub 打开精确定义行 ↗</a>
        </div>
      `,
    });
  }

  function openLayer(layerId) {
    const l = atlas.layers.find((x) => x.id === layerId);
    if (!l) return;
    const byId = new Map(atlas.layers.map((x) => [x.id, x]));
    const relatedContracts = atlas.contracts.filter((c) => c.layer === l.id);
    const depBtn = (id) => {
      const target = byId.get(id);
      return `<button type="button" class="dep-pill" data-open-layer="${esc(id)}">${esc(id)}${target ? ` · ${esc(target.short)}` : ""}</button>`;
    };
    open({
      badge: `${l.id} · src/${l.dir}/ · ${l.fileCount} 文件 · ${l.loc.toLocaleString()} LOC`,
      title: l.name,
      hash: `layer/${l.id}`,
      html: `
        <div class="drawer-sec">
          <h4>职责边界</h4>
          <p>${esc(l.role)}</p>
        </div>
        <div class="drawer-sec">
          <h4>层级依赖（0 循环 · 点击可跳转对应层）</h4>
          <div class="dep-row">
            <span class="dep-label">依赖下层</span>
            <div class="dep-pills">${l.dependsOn.length ? l.dependsOn.map(depBtn).join("") : '<span class="badge">最底层（无依赖）</span>'}</div>
          </div>
          <div class="dep-row">
            <span class="dep-label">被谁调用</span>
            <div class="dep-pills">${l.usedBy.length ? l.usedBy.map(depBtn).join("") : '<span class="badge">顶层入口</span>'}</div>
          </div>
        </div>
        ${
          relatedContracts.length
            ? `<div class="drawer-sec">
                <h4>该层核心接口契约</h4>
                <div class="dep-pills">
                  ${relatedContracts
                    .map(
                      (c) => `<button type="button" class="pill active" data-open-contract="${esc(c.id)}">${esc(c.short)} →</button>`,
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
        <div class="drawer-sec">
          <h4>关键职责模块（非按行数机械排序）</h4>
          <div class="drawer-files">
            ${l.topFiles
              .map(
                (f) => `<div class="drawer-file-card">
                  <div class="drawer-file-top">
                    <a href="${esc(ghLink(atlas, f.path))}" target="_blank" rel="noopener noreferrer">${esc(f.path)} ↗</a>
                    <span class="file-loc">${f.lines} 行</span>
                  </div>
                  <div class="drawer-file-role">${esc(f.role || f.docNote || "")}</div>
                  ${
                    f.exports?.length
                      ? `<div class="drawer-exports">${f.exports.map((ex) => `<code>${esc(ex)}</code>`).join("")}</div>`
                      : ""
                  }
                </div>`,
              )
              .join("")}
          </div>
        </div>
        <div class="drawer-sec">
          <a href="${esc(atlas.repo.url)}/tree/${esc(atlas.repo.commitFull)}/src/${esc(l.dir)}" target="_blank" rel="noopener noreferrer">在 GitHub 浏览全部 ${l.fileCount} 个文件 (src/${esc(l.dir)}/) ↗</a>
        </div>
      `,
    });
  }

  function openTool(toolName) {
    const t = atlas.agentTools.find((x) => x.name === toolName);
    if (!t) return;
    open({
      badge: `L5 Agent 工具 · ${t.quadrant}`,
      title: t.name,
      hash: `tool/${t.name}`,
      html: `
        <div class="drawer-sec">
          <h4>用途说明</h4>
          <p>${esc(t.description || "World 受控 Agent 工具。")}</p>
        </div>
        <div class="drawer-sec">
          <h4>归属与权限边界</h4>
          <p><strong>分组：</strong>${esc(t.group)} &nbsp;·&nbsp; <strong>安全门禁：</strong>${esc(t.trust)}</p>
        </div>
        <div class="drawer-sec">
          <h4>主要入参字段</h4>
          <div class="cap-footprint-files">
            ${t.params.length ? t.params.map((p) => `<span class="file-chip">${esc(p)}</span>`).join("") : '<span class="badge">无必填参数</span>'}
          </div>
        </div>
        <div class="drawer-sec">
          <h4>源码位置</h4>
          <div class="drawer-file-row">
            <span>${esc(t.file)}#L${t.line}</span>
            <a href="${esc(ghLink(atlas, t.file, t.line))}" target="_blank" rel="noopener noreferrer">打开定义 ↗</a>
          </div>
        </div>
      `,
    });
  }

  function openProductNode(node) {
    open({
      badge: `${node.layer} · 产品能力组件`,
      title: node.title,
      hash: `node/${node.id}`,
      html: `
        <div class="drawer-sec">
          <h4>给人看 · 解决什么问题</h4>
          <p>${esc(node.plain)}</p>
        </div>
        <div class="drawer-sec">
          <h4>给开发者看 · 涉及的关键接口与源码</h4>
          <div class="drawer-files">
            ${node.files
              .map(
                (f) => `<div class="drawer-file-row"><span>${esc(f)}</span><a href="${esc(ghLink(atlas, f))}" target="_blank" rel="noopener noreferrer">查看源码 ↗</a></div>`,
              )
              .join("")}
          </div>
        </div>
        ${
          node.contractId
            ? `<div class="drawer-sec"><button type="button" class="pill active" data-jump-contract="${esc(node.contractId)}">查看关联 TypeScript 接口契约 →</button></div>`
            : ""
        }
      `,
    });
  }

  function openCli(name) {
    const c = atlas.cliCommands.find((x) => x.name === name);
    if (!c) return;
    const kids = c.children || [];
    open({
      badge: `L8 CLI · ${c.group || "命令行"}`,
      title: c.command,
      hash: `cli/${c.name}`,
      html: `
        <div class="drawer-sec">
          <h4>用途说明</h4>
          <p>${esc(c.summary)}</p>
          ${c.aliases?.length ? `<p style="margin-top:6px"><strong>别名：</strong>${c.aliases.map((a) => `<code>${esc(a)}</code>`).join(" · ")}</p>` : ""}
        </div>
        ${
          kids.length
            ? `<div class="drawer-sec">
                <h4>完整子命令与参数（${kids.length} 条）</h4>
                <div class="drawer-files">
                  ${kids
                    .map((k) => {
                      const flagItems = Array.isArray(k.flags)
                        ? k.flags.map((f) => `${f.flag}${f.value ? ` ${f.value}` : ""}`)
                        : k.flags
                          ? [String(k.flags)]
                          : [];
                      return `<div class="drawer-file-card">
                        <div class="drawer-file-top">
                          <code>penguin world ${esc(k.cmd)}</code>
                          <a href="${esc(ghLink(atlas, k.file, k.line))}" target="_blank" rel="noopener noreferrer">L${k.line} ↗</a>
                        </div>
                        <div class="drawer-file-role">${esc(k.note)}</div>
                        ${
                          flagItems.length
                            ? `<div class="drawer-exports">${flagItems.map((fl) => `<code>${esc(fl)}</code>`).join("")}</div>`
                            : ""
                        }
                        ${k.example ? `<pre class="code-snippet" style="margin-top:6px"><code>$ ${esc(k.example)}</code></pre>` : ""}
                      </div>`;
                    })
                    .join("")}
                </div>
              </div>`
            : ""
        }
        <div class="drawer-sec">
          <a href="${esc(ghLink(atlas, c.file, c.line))}" target="_blank" rel="noopener noreferrer">查看 CLI 路由入口 (${esc(c.file)}#L${c.line}) ↗</a>
        </div>
      `,
    });
  }

  return { close, open, openContract, openLayer, openTool, openCli, openProductNode, isOpen: () => !drawer.hidden };
}
