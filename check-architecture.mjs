// Optional, offline source check. Run with the path to a World plugin checkout.
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import assert from "node:assert/strict";
import { layers, stages, hooks } from "./pages/architecture.js";
import { contracts } from "./pages/contracts.js";
import { stories } from "./pages/stories.js";
import { demos } from "./labs.js";
import { architecture } from "./architecture.js";

const checkout = resolve(process.argv[2] || "../penguin-harness-im-connector");
const src = join(checkout, "src");
const ts = createRequire(join(checkout, "package.json"))("typescript");
let files = 0;
const problems = [];

for (const [i, layer] of layers.entries()) {
  const folder = join(src, layer.dir);
  const observed = new Set();
  for (const name of readdirSync(folder, {recursive:true})) {
    if (!/\.tsx?$/.test(name)) continue;
    files++;
    const file = join(folder, name);
    const imports = ts.preProcessFile(readFileSync(file,"utf8"), true, true).importedFiles;
    for (const spec of imports) {
      if (!spec.fileName.startsWith(".")) continue;
      const target = resolve(file, "..", spec.fileName);
      const dir = relative(src, target).split(sep)[0];
      // Package-level generated assets such as cli-ifaces.json aren't src/ layers.
      if (dir===".." || dir===layer.dir) continue;
      const index = layers.findIndex(l=>l.dir===dir);
      if (index<0) problems.push(`Unmapped import in ${file}: ${spec.fileName}`);
      else observed.add(index);
    }
  }
  const actual = [...observed].sort((a,b)=>a-b);
  console.log(`L${i} ${layer.dir} → ${actual.map(n=>"L"+n).join(", ") || "∅"}`);
  if (String(actual)!==String(layer.imports)) problems.push(`L${i} differs from displayed imports`);
  for (const n of actual) {
    if (!layer.allowed.includes(n)) problems.push(`L${i} → L${n} outside declared boundary`);
  }
}

const links = new Set([
  ...[...layers,...stages,...hooks,...contracts].flatMap(entry=>entry.files.map(f=>"src/"+f)),
  ...stories.map(s=>s.source),
]);
for (const [path, sub] of [["l4",false],["contracts","host-ports"],["step-1",false],["onCommand",false]]) {
  const {content} = architecture(path,"repo",false,sub);
  for (const match of content.matchAll(/href="repo\/([^"]+)"/g)) links.add(match[1]);
}
for (const [create,,view] of Object.values(demos)) {
  for (const match of view(create(),"repo").matchAll(/href="repo\/([^"]+)"/g)) links.add(match[1]);
}
for (const target of links) {
  const [file, lines] = target.split("#");
  const count = readFileSync(join(checkout, file),"utf8").trimEnd().split("\n").length;
  if (lines && Number(lines.split("L").pop())>count) problems.push(`Bad line anchor: ${target}`);
}
assert.deepEqual(problems,[]);
console.log(`Checked ${files} TypeScript files and ${links.size} source/document references`);
