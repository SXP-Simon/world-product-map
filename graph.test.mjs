import test from "node:test";
import assert from "node:assert/strict";
import { architecture } from "./architecture.js";
import { layers } from "./pages/architecture.js";

test("Layer graph shows direct imports and their reverse edges for every selection", () => {
  for (const [i, layer] of layers.entries()) {
    const { content } = architecture("l"+i, "repo");
    const nodes = [...content.matchAll(/<a class="layer-node\b([^"]*)"[^>]+data-layer="(\d+)"[^>]*>/g)];
    assert.equal(nodes.length, layers.length);
    assert.equal(Number(nodes[4][2]), i);
    const incoming = layers.flatMap((other, n) => other.imports.includes(i) ? [n] : []);
    for (const [direction, ids] of [["incoming", incoming], ["outgoing", layer.imports]]) {
      const matching = nodes.filter(([, cls]) => cls.trim()===direction);
      assert.deepEqual(new Set(matching.map(([, , id]) => +id)), new Set(ids), `L${i} ${direction}`);
      assert.equal(content.split(`marker-end="url(#${direction})"`).length-1, ids.length);
    }
    assert.ok(content.includes(`href="#lifecycle/l${i}/matrix"`));
  }
});

test("Matrix keeps the selected layer and distinguishes unused allowed imports", () => {
  const { content } = architecture("l5", "repo", false, true);
  const rows = [...content.matchAll(/href="#lifecycle\/l(\d+)\/matrix" class="dep-row"([^>]*)>(.*?)<\/a>/gs)];
  assert.equal(rows.length, layers.length);
  for (const [, id, attrs, row] of rows) {
    const layer = layers[id];
    assert.equal(attrs.includes('aria-current="true"'), id==="5");
    const cells = [...row.matchAll(/class="dep-cell (\w+)"/g)].map(m => m[1]);
    assert.deepEqual(cells, layers.map((_, i) =>
      layer.imports.includes(i) ? "used" : layer.allowed.includes(i) ? "allowed" : "empty"));
  }
  assert.ok(content.includes('href="#lifecycle/l5"'));
});
