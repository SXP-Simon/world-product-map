import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCT_NODES, REPLAY_SCENARIOS } from "./map-views.js";
import { SEQUENCE_SCENARIOS } from "./tree-and-sequence.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const atlas = JSON.parse(fs.readFileSync(path.join(root, "data/atlas.json"), "utf8"));
const agentMd = fs.readFileSync(path.join(root, "data/world-for-agent.md"), "utf8");

test("Code-derived atlas has 9 unidirectional layers with 0 cycles", () => {
  assert.equal(atlas.layers.length, 9);
  assert.equal(atlas.stats.cycles, 0);
  assert.ok(atlas.stats.srcFiles > 100);
  assert.ok(atlas.stats.srcLoc > 10000);
  for (const l of atlas.layers) {
    assert.ok(l.topFiles.length > 0, `layer ${l.id} has topFiles`);
    for (const f of l.topFiles) {
      assert.ok(f.path.startsWith(`src/${l.dir}/`), f.path);
      assert.ok(typeof f.role === "string" && f.role.length > 0, `role for ${f.path}`);
    }
  }
});

test("Atlas contracts, tools, routes, CLI, tables, and defaults are populated", () => {
  assert.ok(atlas.contracts.length >= 7);
  for (const c of atlas.contracts) {
    assert.ok(c.signature.length > 20, c.id);
    assert.ok(c.startLine >= 1 && c.endLine >= c.startLine, c.id);
  }
  assert.ok(atlas.agentTools.length >= 19);
  assert.ok(atlas.httpRoutes.length >= 50);
  assert.ok(atlas.cliCommands.length >= 15);
  let totalCliLeaves = 0;
  for (const c of atlas.cliCommands) {
    assert.ok(Array.isArray(c.children) && c.children.length >= 1, `cli children for ${c.name}`);
    for (const ch of c.children) {
      totalCliLeaves++;
      assert.ok(typeof ch.id === "string" && ch.id.length > 0, `id for ${ch.cmd}`);
      assert.ok(typeof ch.usage === "string" && ch.usage.startsWith("penguin world "), `usage for ${ch.cmd}`);
      assert.ok(typeof ch.example === "string" && ch.example.startsWith("penguin world "), `example for ${ch.cmd}`);
      assert.ok(Array.isArray(ch.flags), `flags array for ${ch.cmd}`);
      assert.ok(typeof ch.file === "string" && ch.line >= 1, `source for ${ch.cmd}`);
    }
  }
  assert.ok(totalCliLeaves >= 45, `expected >= 45 CLI leaf commands, got ${totalCliLeaves}`);
  assert.ok(atlas.sqliteTables.length >= 20);
  assert.equal(atlas.platforms.length, 6);
  assert.ok(atlas.safetyDefaults.length >= 9);
});

test("Replay scenarios, sequence diagrams, and product nodes reference valid atlas contracts", () => {
  const contractIds = new Set(atlas.contracts.map((c) => c.id));
  for (const sc of REPLAY_SCENARIOS) {
    assert.equal(sc.steps.length, 4, sc.id);
    assert.ok(contractIds.has(sc.contractId), sc.contractId);
  }
  assert.ok(SEQUENCE_SCENARIOS.length >= 5);
  for (const seq of SEQUENCE_SCENARIOS) {
    const varList = seq.variants?.length ? seq.variants : [""];
    for (const v of varList) {
      const built = seq.build(v);
      assert.ok(built.lanes.length >= 4, `${seq.id}:${v}`);
      assert.ok(built.steps.length >= 4, `${seq.id}:${v}`);
      assert.ok(contractIds.has(built.contractId), built.contractId);
      for (const st of built.steps) {
        assert.ok(st.from >= 0 && st.from < built.lanes.length, `${seq.id}:${v} from`);
        assert.ok(st.to >= 0 && st.to < built.lanes.length, `${seq.id}:${v} to`);
      }
    }
  }
  for (const node of Object.values(PRODUCT_NODES)) {
    if (node.contractId) assert.ok(contractIds.has(node.contractId), node.contractId);
  }
});

test("Agent Markdown brief is non-empty and references current commit", () => {
  assert.ok(agentMd.includes(atlas.repo.commitShort));
  assert.ok(agentMd.includes("WorldHostRunner"));
});
