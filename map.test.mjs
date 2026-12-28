import test from "node:test";
import assert from "node:assert/strict";
import { PAGES } from "./content.js";
import { compactMap, diagram, routeEdge } from "./diagram-helpers.js";

function uniqueIds(items) {
  const ids = new Set(items.map(item => item.id));
  assert.equal(ids.size, items.length, "Duplicate ID");
  return ids;
}

test("Navigation keeps unique page links and a default overview", () => {
  uniqueIds(PAGES);
  assert.equal(PAGES[0].id, "overview");
});

for (const page of PAGES) {
  test(page.id + " uses consistent diagram, walkthrough and detail data", () => {
    uniqueIds(page.simulations);
    assert.equal(page.simulations[0].id, "all");
    const nodes = uniqueIds(page.zones.flatMap(zone => zone.nodes));
    const edges = uniqueIds(page.edges.map(([id]) => ({id})));
    assert.deepEqual(nodes, new Set(Object.keys(page.nodeDetails)));
    const svg = diagram(page);
    const cards = page.zones.flatMap(zone=>zone.nodes);
    for (const [key,path,target] of page.edges) {
      const {from,to,d} = page.flow ? {from:path,to:target} : routeEdge(path,cards);
      assert.ok(nodes.has(from) && nodes.has(to), key);
      assert.ok(svg.includes(`data-from="${from}" data-to="${to}"`),key);
      if (d) assert.doesNotMatch(d,/NaN|undefined/);
    }
    const mobile = compactMap(page, page.simulations[0]);
    for (const id of nodes) {
      assert.ok(svg.includes(`data-node="${id}"`), id);
      assert.ok(mobile.includes(`data-node="${id}"`), id);
    }
    for (const sim of page.simulations.slice(1)) {
      for (const id of sim.nodes) assert.ok(nodes.has(id), id);
      for (const id of sim.edges) assert.ok(edges.has(id), id);
      assert.ok(sim.steps.length > 0);
      const path = compactMap(page, sim);
      for (const {node} of sim.steps) {
        assert.ok(sim.nodes.includes(node), node);
        assert.ok(path.includes(`data-node="${node}"`), node);
      }
    }
    for (const item of page.problems) {
      assert.ok(item.source);
      for (const id of item.linkNodes) assert.ok(nodes.has(id), id);
    }
    for (const row of page.comparison?.rows ?? []) {
      assert.equal(row.length, page.comparison.headers.length);
    }
  });
}

import { layers, stages, hooks } from "./pages/architecture.js";
import { contracts } from "./pages/contracts.js";
import { stories } from "./pages/stories.js";
import { architecture } from "./architecture.js";

test("Overview routes move forward and each scenario uses connected stages", ()=>{
  const {zones,edges,simulations} = PAGES[0];
  const column = new Map(zones.flatMap((z,i)=>z.nodes.map(n=>[n.id,i])));
  for (const [id,from,to] of edges) assert.equal(column.get(to),column.get(from)+1,id);
  for (const scene of simulations.slice(1)) {
    const path = scene.edges.map(key=>edges.find(([id])=>id===key));
    const visited = [path[0][1],...path.map(e=>e[2])];
    path.forEach((edge,i)=>assert.equal(edge[1],visited[i],scene.id));
    assert.deepEqual(new Set(visited),new Set(scene.nodes));
    assert.deepEqual(visited.filter(id=>scene.steps.some(s=>s.node===id)),scene.steps.map(s=>s.node));
  }
});

test("Architecture distinguishes allowed dependencies from recorded imports", () => {
  assert.equal(layers.length, 9);
  for (const [i,layer] of layers.entries()) {
    assert.ok(layer.allowed.every(n=>n>=0 && n<i),layer.dir);
    assert.ok(layer.imports.every(n=>layer.allowed.includes(n)),layer.dir);
    assert.ok(architecture("l"+i,"base").content.includes("src/"+layer.dir+"/"));
  }
});

test("Every runtime step and hook has a deep link and implementation references", () => {
  assert.equal(stages.length,8);
  assert.equal(hooks.length,6);
  for (const [i,entry] of [...stages,...hooks].entries()) {
    const path = i<stages.length ? "step-"+(i+1) : entry.title;
    const {content} = architecture(path,"base");
    assert.ok(content.includes(`<h3>${entry.title}</h3>`));
    for (const file of entry.files) assert.ok(content.includes("base/src/"+file));
  }
  assert.equal(architecture("host","base").content,"");
  assert.equal(architecture("lc-mount","base",true).content,"");
});

test("Low-level interface contracts render every contract group with source links", () => {
  assert.equal(contracts.length, 5);
  const ids = new Set(contracts.map(c => c.id));
  assert.equal(ids.size, contracts.length);
  for (const c of contracts) {
    const { content } = architecture("contracts", "base", false, c.id);
    assert.ok(content.includes(`<h3>${c.layer} · ${c.title}</h3>`), c.id);
    assert.ok(content.includes("contract-code"), c.id);
    assert.ok(c.analogy && c.moment && c.payload && c.why, c.id);
    assert.ok(c.members.length >= 4, c.id);
    for (const file of c.files) assert.ok(content.includes("base/src/"+file), file);
  }
  const overview = PAGES[0];
  assert.equal(overview.contractsSummary.rows.length, contracts.length);
  for (const row of overview.contractsSummary.rows) assert.ok(ids.has(row.id), row.id);
  assert.equal(stories.length, 4);
  for (const s of stories) {
    assert.ok(ids.has(s.contractId), s.id);
    assert.ok(s.chat.length >= 3 && s.trace.length >= 2 && s.source, s.id);
  }
});
