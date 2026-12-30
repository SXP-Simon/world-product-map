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
  assert.ok(SEQUENCE_SCENARIOS.length >= 4);
  for (const seq of SEQUENCE_SCENARIOS) {
    const pfList = seq.platforms.length ? seq.platforms : ["qq"];
    for (const pf of pfList) {
      const built = seq.build(pf);
      assert.ok(built.lanes.length >= 4, `${seq.id}:${pf}`);
      assert.ok(built.steps.length >= 4, `${seq.id}:${pf}`);
      assert.ok(contractIds.has(built.contractId), built.contractId);
      for (const st of built.steps) {
        assert.ok(st.from >= 0 && st.from < built.lanes.length, `${seq.id}:${pf} from`);
        assert.ok(st.to >= 0 && st.to < built.lanes.length, `${seq.id}:${pf} to`);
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
