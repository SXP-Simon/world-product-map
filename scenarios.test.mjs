import test from "node:test";
import assert from "node:assert/strict";
import { architecture } from "./architecture.js";
import { demos } from "./labs.js";
import {
  advanceQueue, schedule, createQueue, permissions, createAccess, changeAccess,
  recover, createRecovery, catchUp, topics,
} from "./scenarios.js";

test("Architecture tabs resolve to interactive scenes with implementation links", () => {
  assert.deepEqual(topics.map(t=>t.path), Object.keys(demos));
  for (const {path} of topics) {
    const {lab,tabs}=architecture(path,"repo");
    assert.equal(lab,path);
    assert.equal(tabs.match(/aria-current="true"/g).length,1);
    const [initial,,view]=demos[lab];
    assert.match(view(initial(),"repo"),/href="repo\/src\//);
  }
});

test("FIFO is per session, including when both groups share a session", () => {
  let q=createQueue();
  assert.deepEqual(schedule(q).map(j=>j.start),[0,4,0]);
  q=advanceQueue(q,"shared");
  assert.deepEqual(schedule(q).map(j=>j.start),[0,4,7]);
  for (let i=0;i<9;i++) advanceQueue(q,"tick");
  assert.ok(schedule(q).every(j=>j.status==="done"));
  q=advanceQueue(q,"play");
  assert.equal(q.playing,true);
  assert.equal(q.now,0);
});

test("Follow-up changes the active reply anchor, stop releases only that session", () => {
  const q=createQueue();
  advanceQueue(q,"follow",1);
  advanceQueue(q,"follow",0);
  advanceQueue(q,"follow",0);
  assert.deepEqual(schedule(q).map(j=>j.origin),[4,2,3]);
  assert.deepEqual(schedule(q).map(j=>j.start),[0,5,0]);
  advanceQueue(q,"abort",0);
  assert.deepEqual(schedule(q).map(j=>j.status),["stopped","active","active"]);
  advanceQueue(q,"follow",1);
  assert.deepEqual(schedule(q).map(j=>j.origin),[4,5,3]);
  advanceQueue(q,"step");
  advanceQueue(q,"step");
  assert.equal(schedule(q)[2].status,"done");
});

test("Member policy is independent of Worker isolation and governance", () => {
  const a=createAccess();
  for (const policy of [0,1,2]) {
    changeAccess(a,"policy",policy);
    const p=permissions(a);
    assert.equal(p.read,policy>0);
    assert.equal(p.write,policy===2);
    assert.equal(p.request,false);
    assert.equal(p.fetch,false);
  }
  changeAccess(a,"worker",1);
  assert.equal(permissions(a).fetch,true);
  changeAccess(a,"submit");
  assert.equal(a.approval,"denied");
});

test("Public approval is blocked and can be decided in trusted DM or locally", () => {
  for (const who of [1,2]) {
    const a=createAccess();
    changeAccess(a,"who",who);
    changeAccess(a,"submit");
    assert.equal(a.approval,"pending");
    changeAccess(a,"approve");
    assert.equal(a.approval,"blocked");
    changeAccess(a,"channel",who);
    changeAccess(a,who===1?"approve":"reject");
    assert.equal(a.approval,who===1?"approved":"rejected");
  }
});

test("Filter and extension count consecutive failures, host restores on first load failure", () => {
  for (const layer of [0,1,2]) {
    const s=recover(createRecovery(),"layer",layer);
    if (layer!==2) {
      recover(s,"failure");
      recover(s,"success");
      recover(s,"failure");
      recover(s,"failure");
      assert.equal(s.restored,false);
    }
    recover(s,"failure");
    assert.equal(s.restored,true);
  }
  const s=recover(createRecovery(),"backup");
  for (let i=0;i<3;i++) recover(s,"failure");
  assert.match(demos.recovery[2](s,"repo"),/熔断停用/);
});

test("Catch-up guards the oldest message in each batch after applying the replay cap", () => {
  assert.deepEqual(catchUp(0,6).batches,[]);
  assert.equal(catchUp(1,2).batches[0].blocked,false);
  assert.equal(catchUp(1,3).batches[0].blocked,true);
  assert.deepEqual(catchUp(2,3).batches.map(b=>b.blocked),[true,false,false]);
  const result=catchUp(2,6);
  assert.equal(result.fallback,true);
  assert.equal(result.batches.length,1);
  assert.equal(result.batches[0].blocked,true);
});

test("Seeking pauses the queue and respects the latest manual change", () => {
  const q=createQueue();
  advanceQueue(q,"play");
  advanceQueue(q,"seek",3);
  assert.equal(q.playing,false);
  assert.equal(schedule(q)[2].status,"done");
  advanceQueue(q,"follow",0);
  advanceQueue(q,"seek",0);
  assert.equal(q.now,3);
  advanceQueue(q,"seek",4);
  advanceQueue(q,"abort",0);
  advanceQueue(q,"seek",1);
  assert.equal(q.now,4);
  assert.equal(schedule(q)[1].status,"active");
  advanceQueue(q,"seek",99);
  assert.equal(q.now,7);
});
