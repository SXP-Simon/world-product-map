// Deterministic, in-memory examples. No network, host tools or live approvals.
export const topics = [
  { path: "queue", label: "并发调度", icon: "gitBranch" },
  { path: "access", label: "权限隔离", icon: "shield" },
  { path: "recovery", label: "故障恢复", icon: "history" },
];

const messages = [
  { group: "研发群", user: "小林", task: "汇总未关闭的 PR", seconds: 4, follow: "只看今天的", reply: "有 5 个 PR 待处理", updated: "今天有 2 个 PR 待处理" },
  { group: "研发群", user: "小陈", task: "检查构建结果", seconds: 3, follow: "只看主分支", reply: "共 3 次构建，1 次失败", updated: "主分支构建通过" },
  { group: "设计群", user: "阿青", task: "整理评审意见", seconds: 3, follow: "只列阻塞项", reply: "已汇总 4 条评审意见", updated: "有 1 项阻塞发布" },
];

export function createQueue(shared = false) {
  return {
    shared, now: 1, earliest: 0, playing: false,
    jobs: messages.map((m,i)=>({
      ...m, session: shared || i<2 ? "A" : "B", origin: i+1, stopped: false, followed: false,
    })),
  };
}

export function schedule(queue) {
  const ends = {};
  return queue.jobs.map((job,i)=>{
    const start = ends[job.session] || 0;
    const end = ends[job.session] = start + job.seconds;
    const status = job.stopped ? "stopped" : end<=queue.now ? "done" : start<=queue.now ? "active" : "pending";
    return { ...job, index:i, start, end, status };
  });
}

export function advanceQueue(q, action, index) {
  if (action==="shared" || action==="separate") return createQueue(action==="shared");
  const jobs = schedule(q);
  const end = Math.max(...jobs.map(j=>j.end));
  if (action==="play") {
    if (q.now===end) return {...createQueue(q.shared), now:0, playing:true};
    q.playing = !q.playing;
  }
  if (action==="seek") {
    q.now = Math.max(q.earliest,Math.min(end,index));
    q.playing = false;
  }
  if (action==="tick" || action==="step") {
    q.now = Math.min(end,q.now+1);
    if (q.now===end || action==="step") q.playing = false;
  }
  const active = jobs[index];
  if (active?.status==="active") {
    const job = q.jobs[index];
    // A seek changes the clock only. Earlier timestamps would undo a user action.
    if (action==="abort" || (action==="follow" && !job.followed)) q.earliest=q.now;
    if (action==="follow" && !job.followed) {
      // Same scope, same sender and trust tier. The running turn accepts steer.
      job.followed = true;
      job.origin = messages.length+q.jobs.filter(j=>j.followed).length;
      job.seconds++;
    }
    if (action==="abort") {
      job.stopped = true;
      job.seconds = q.now-active.start;
      if (!schedule(q).some(j=>j.status==="active")) q.playing = false;
    }
  }
  return q;
}

export function createAccess() {
  return { who:0, policy:0, worker:0, approval:"idle", channel:0 };
}

export function permissions({who,policy,worker}) {
  // Results for the World guard, before any host-specific checks.
  return {
    history:true, read:who!==0 || policy>=1, write:who!==0 || policy===2,
    request:who!==0, kv:true, fetch:worker===1, action:worker===1,
  };
}

export function changeAccess(s, action, value) {
  if (["who","policy","worker","channel"].includes(action)) {
    if (action==="who") s.approval="idle";
    s[action]=value;
    if (action==="channel" && s.approval==="blocked") s.approval="pending";
  }
  if (action==="submit") s.approval=permissions(s).request ? "pending" : "denied";
  if (["approve","reject"].includes(action) && ["pending","blocked"].includes(s.approval)) {
    s.approval = s.channel===0 ? "blocked" : action==="approve" ? "approved" : "rejected";
  }
  if (action==="again") s.approval="idle";
  return s;
}

export const versions = [
  { name:"过滤规则", file:"redact.mjs", previous:"r7", current:"r8", limit:3 },
  { name:"常驻扩展", file:"point-checkin.mjs", previous:"r12", current:"r13", limit:3 },
  { name:"插件本体", file:"@penguinharness/world", previous:"v1", current:"v2", limit:1 },
];

export function createRecovery() {
  return { layer:1, failures:0, restored:false, succeeded:false, loaded:false, noBackup:false, mode:2, count:3, reconnected:false };
}

export function recover(s, action, value) {
  if (action==="layer" || action==="retry") {
    if (action==="layer") s.layer=value;
    s.failures=0;
    s.restored=s.succeeded=s.loaded=s.noBackup=false;
  }
  if (action==="backup" && s.layer===1 && !s.restored) s.noBackup=!s.noBackup;
  if (action==="failure" && !s.restored && !s.loaded) {
    s.succeeded=false;
    s.failures++;
    s.restored=s.failures===versions[s.layer].limit;
  }
  if (action==="success" && !s.restored) {
    s.failures=0;
    s.succeeded=true;
    s.loaded=s.layer===2;
  }
  if (action==="mode") s.mode=value;
  if (action==="count") s.count=value;
  if (action==="connect") s.reconnected=true;
  if (action==="disconnect") s.reconnected=false;
  return s;
}

// One bound group, on=all, default replay caps, passive group replies.
export function catchUp(mode, count) {
  const ages = count===2 ? [13,6] : [28,13,6,4,3,2].slice(0,count);
  const fallback = mode===2 && (ages.length>5 || ages.some(age=>age>120));
  const batches = mode===0 ? [] : mode===1 || fallback ? [ages] : ages.map(a=>[a]);
  return { ages, fallback, batches:batches.map(items=>({items, blocked:Math.max(...items)>15})) };
}
