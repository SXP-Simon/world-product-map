import test from "node:test";
import assert from "node:assert/strict";
import { PAGES } from "./content.js";
import { compactMap, diagram } from "./diagram-helpers.js";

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
import { architecture } from "./architecture.js";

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
