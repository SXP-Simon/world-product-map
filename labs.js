import { iconHtml as icon } from "./icons.js";
import {
  advanceQueue, catchUp, changeAccess, createAccess, createQueue, createRecovery,
  permissions, recover, schedule, versions,
} from "./scenarios.js";

function button(action, label, value="", cls="", attrs="") {
  return `<button type="button" class="${cls}" data-lab="${action}" data-value="${value}" ${attrs}>${label}</button>`;
}

function options(label,action,values,selected) {
  return `<div class="options" role="group" aria-label="${label}">${values.map((item,i)=>
    button(action,item,i,"",`aria-pressed="${i===selected}"`)).join("")}</div>`;
}

function sources(base, entries, title="实现") {
  return `<details class="sources"><summary>${icon("book")}${title}${icon("chevronRight",14)}</summary>
    ${entries.map(([text,file])=>`<div><span>${text}</span><a href="${base}/${file}" target="_blank" rel="noopener noreferrer">${file.split("#")[0].split("/").pop()} ${icon("externalLink",13)}</a></div>`).join("")}</details>`;
}

const reset = button("reset",icon("rotateCcw",17),"","square",'aria-label="重置演示" title="重置演示"');
const groupIcon = group => icon(group==="研发群"?"gitPr":"message",17);

function queueView(q,base) {
  const jobs = schedule(q);
  const sessions = [...new Set(jobs.map(j=>j.session))];
  const max = Math.max(...jobs.map(j=>j.end));
  const scale = Math.ceil(Math.max(10,max)/2)*2;
  const pct = n => (100*n/scale)+"%";
  const done = jobs.filter(j=>j.status==="done" || j.status==="stopped").sort((a,b)=>a.end-b.end);
  const row = j=>`<div class="time-row">
    <span class="time-name">${groupIcon(j.group)}${j.user}</span>
    <div class="track">
      <div class="time-bar ${j.status}" style="left:${pct(j.start)};width:${pct(j.seconds)}">
        ${j.status==="active"?`<i style="width:${100*(q.now-j.start)/j.seconds}%"></i>`:""}
        <span>${j.status==="stopped" ? icon("x",14) : j.status==="done" ? icon("check",15) : j.group}</span>
      </div>
    </div>
  </div>`;
  const watcher = session=>{
    const job = jobs.find(j=>j.session===session && j.status==="active");
    const waiting = jobs.filter(j=>j.session===session && j.status==="pending");
    return `<section class="session">
      <header><h3>会话 ${session}</h3><span>${job ? `<i class="pulse"></i>处理中` : "空闲"}</span></header>
      ${job ? `<div class="current-job">
        <div class="person">${groupIcon(job.group)}${job.group} · ${job.user}<span>↩ #${job.origin}</span></div>
        <strong>${job.task}${job.followed?"，"+job.follow:""}</strong>
        <div class="job-buttons">
          ${job.followed?`<span class="good">${icon("check",15)} 已合并追问</span>`:button("follow","追问「"+job.follow+"」",job.index)}
          ${button("abort","/stop",job.index)}
        </div>
      </div>`:`<div class="idle">${icon("check")} 已处理完毕</div>`}
      ${waiting.map(j=>`<div class="waiting-job">${icon("clock",15)} ${j.user} · ${j.task}</div>`).join("")}
    </section>`;
  };
  return `<section class="lab-panel queue">
    <header class="lab-tools">
      <div class="options" role="group" aria-label="会话绑定方式">
        ${button("separate","独立会话","","",`aria-pressed="${!q.shared}"`)}
        ${button("shared","共用会话","","",`aria-pressed="${q.shared}"`)}
      </div>
      <div class="player">
        ${reset}
        ${button("play",icon(q.playing?"pause":"play",15)+(q.playing?"暂停":q.now===max?"重播":"播放"),"","primary")}
        ${button("step","+ 1 秒","","",q.now===max?"disabled":"")}
      </div>
    </header>
    <div class="timeline" style="--tick:${pct(2)};--cursor:${pct(q.now)}">
      <div class="time-axis"><b>${q.now} s</b><div>${Array.from({length:scale/2+1},(_,i)=>`<span>${i*2}s</span>`).join("")}</div></div>
      <div class="lanes">
        ${sessions.map(s=>`<div class="lane"><b>${s}</b><div>${jobs.filter(j=>j.session===s).map(row).join("")}</div></div>`).join("")}
        <div class="playhead"><i></i>
          <input type="range" data-lab="seek" aria-label="会话时间（秒）" aria-valuetext="${q.now} 秒"
            min="${q.earliest}" max="${max}" value="${q.now}"
            style="--start:${pct(q.earliest)};--end:${pct(scale-max)}">
        </div>
      </div>
    </div>
    <div class="sessions">${sessions.map(watcher).join("")}</div>
    ${done.length?`<div class="receipts" aria-live="polite">${done.map(j=>`<div>
      <time>${j.end}s</time>${icon(j.stopped?"x":"send",15)}
      <b>${j.group} · ${j.user} #${j.origin}</b>
      <span>${j.stopped ? "已中止，未发送" : j.followed?j.updated:j.reply}</span>
    </div>`).join("")}</div>`:""}
  </section>
  ${sources(base,[
    [q.shared?"两个群绑定同一 sessionId，按到达顺序执行。":"研发群首次同时收到两条消息，按 scopeKey 复用同一个建会话请求。","src/engine/session-routing.ts#L346-L385"],
    [`${jobs.filter(j=>j.status==="active").length} 个活跃 Watcher。每个会话只绑定当前轮次的回复来源。`,"src/engine/turn-dispatcher.ts#L479"],
    ["同空间、同信任级别的原发送者追问时，运行中的任务可接受补充并更新回复锚点。","src/engine/turn-queue.ts#L113-L173"],
    ["同会话依次执行，上一轮结束或失败后释放队列。时间为演示值。","src/engine/turn-queue.ts#L339"],
  ],"调度记录") }`;
}

function status(label,allowed) {
  return `<div class="policy-line"><span>${label}</span><b class="${allowed?"good":"bad"}" title="${allowed?"放行":"拦截"}">
    ${icon(allowed?"check":"x",18)}<span class="sr-only">${allowed?"放行":"拦截"}</span></b></div>`;
}

function accessView(a,base) {
  const p=permissions(a);
  const pending=["pending","blocked"].includes(a.approval);
  const result={denied:"群成员无权发起合并审批", blocked:"群聊确认无效，仍待审批", rejected:"已拒绝，PR 保持打开", approved:"已批准合并"};
  const decision = result[a.approval];
  return `<section class="lab-panel access">
    <section class="tools">
        <header><h3>${icon("shield",19)} 宿主工具</h3></header>
        ${options("发起者","who",["群成员","可信主人","本机"],a.who)}
        ${a.who===0 ? options("群成员策略","policy",["仅聊天","只读","继承宿主"],a.policy):""}
        <div class="policy-list">
          ${status("查询会话历史",p.history)}
          ${status("读取 README.md",p.read)}
          ${status("修改配置文件",p.write)}
          ${status("发起 PR 合并审批",p.request)}
        </div>
    </section>
    <section class="approval">
      <header><h3>${icon("gitPr",19)} PR #42 · 修复空列表</h3>${reset}</header>
      <div class="approval-track">
        <span>${["群成员","可信主人","本机"][a.who]}</span>
        <i class="${p.request && a.approval!=="idle"?"passed":""}"></i>
        <span>${a.approval==="denied"?"无权限":a.approval==="rejected"?"已拒绝":pending?"待确认":"审批"}</span>
        <i class="${a.approval==="approved"?"passed":""}"></i>
        <span>${a.approval==="approved"?"已批准":"合并"}</span>
      </div>
      <div class="approval-actions" aria-live="polite">
        ${a.approval==="idle"?button("submit","模拟申请合并","","primary"):""}
        ${pending ? options("审批入口","channel",["公开群","主人私聊","本机"],a.channel):""}
        ${pending ? `<div>${button("reject","拒绝")}${button("approve","批准","","primary")}</div>`:""}
        ${decision?`<strong class="${a.approval==="approved"?"good":"bad"}">${decision}</strong>`:""}
        ${!pending && decision ? button("again","重新申请"):""}
      </div>
    </section>
    <section class="worker">
      <header><h3>${icon("package",19)} 自定义扩展</h3></header>
      ${options("Worker 隔离模式","worker",["受限进程","标准进程"],a.worker)}
      <div class="policy-list">
        ${status("读取缓存 · ctx.kv",p.kv)}
        ${status("访问网络 · ctx.fetch",p.fetch)}
        ${status("调用平台 · ctx.action",p.action)}
      </div>
    </section>
  </section>
  ${sources(base,[
    ["工具守卫按本轮真实身份判断，继承模式仍受宿主权限限制。","src/agent/tool-guard.ts#L256-L296"],
    ["工具放行后，合并申请仍检查发起人。此处关闭可信主人自动审批。","src/agent/tool-defs-governance.ts#L166-L239"],
    ["受限 Worker 禁用 ctx.fetch 和 ctx.action，切换用户身份不会改变扩展隔离模式。","docs/world-extension-runtime.md#L88-L111"],
  ],"权限规则")}`;
}

function recoveryView(s,base) {
  const v=versions[s.layer];
  const host=s.layer===2;
  const completed=s.restored || s.loaded;
  const current=s.restored ? (s.noBackup?"已停用":v.previous) : v.current;
  const outcome=s.restored ? (s.noBackup?"熔断停用":host?"已恢复快照":"熔断回滚") :
    s.loaded?"热加载成功":s.succeeded?"执行成功":s.failures?`连续失败 ${s.failures} / 3`:host?"等待加载":"运行中";
  const {ages,batches,fallback}=catchUp(s.mode,s.count);
  const offlineMessages=["发布前检查","更新依赖","复查 PR","补充截图","跑单测","生成变更单"];
  const renderBatch = (batch,i) => `<div class="batch">
    <div>${batch.items.map(age=>`<span><time>${age} 分钟前</time>${offlineMessages[ages.indexOf(age)]}</span>`).join("")}</div>
    <span>${batch.items.length>1?"摘要":`第 ${i+1} 轮`}</span>
    <b class="${batch.blocked?"bad":"good"}">${batch.blocked?"超时拦截":"可回复"}</b>
  </div>`;
  return `<div class="recovery-grid">
    <section class="lab-panel versions">
      <header><h3>${icon("history",19)} 版本回滚</h3>${completed?"":button("retry",icon("rotateCcw"),"","square",'aria-label="重置版本"')}</header>
      ${options("更新对象","layer",versions.map(v=>v.name),s.layer)}
      <div class="version-path">
        <b>${v.target}</b>
        <div class="revision">
          <span>${s.noBackup?"无快照":v.previous}</span><i></i>
          <span class="${s.restored?"broken":host&&!s.loaded?"":"live-rev"}">${v.current}</span>
          ${s.restored?`<i></i><span class="live-rev">${current}</span>`:""}
        </div>
        <div class="failure-meter" role="status">
          ${!host ? [1,2,3].map(n=>`<i class="${n<=s.failures?"failed":""}"></i>`).join(""):""}
          <strong>${outcome}</strong>
        </div>
      </div>
      ${s.layer===1?`<label class="backup"><input type="checkbox" data-lab="backup" ${!s.noBackup?"checked":""} ${s.restored?"disabled":""}> 保留上一健康版本</label>`:""}
      <div class="fault-actions">
        ${completed ? button("retry","重新演示","","primary") :
          button("success",host?"加载成功":"执行成功")+button("failure",host?"模拟加载失败":"模拟执行失败","","primary")}
      </div>
    </section>
    <section class="lab-panel offline">
      <header><h3>${icon("clock",19)} 研发群 · 离线恢复</h3>
        <select class="batch-count" aria-label="离线消息数量" data-count>
          ${[2,3,6].map(n=>`<option value="${n}" ${s.count===n?"selected":""}>${n} 条</option>`).join("")}
        </select></header>
      ${options("恢复策略","mode",["跳过","合并摘要","近期回放"],s.mode)}
      <div class="watermark"><span>消息水位</span><b>#120</b>${s.reconnected?`<i></i><b>#${120+s.count}</b>`:""}</div>
      <div class="backlog" aria-live="polite">
        ${!s.reconnected?ages.map((age,i)=>`<div><time>${age} 分钟前</time>${offlineMessages[i]}<code>#${121+i}</code></div>`).join(""):
          batches.length?(fallback?'<strong>超过 5 条，合并为 1 轮</strong>':"")+batches.map(renderBatch).join(""):
          `<div class="skipped">跳过 ${s.count} 条 · 0 轮会话</div>`}
      </div>
      <div class="fault-actions">${s.reconnected?button("disconnect","重新模拟离线"):button("connect","模拟重连","","primary")}</div>
    </section>
  </div>
  ${sources(base,[
    ["过滤规则连续失败达到阈值时，恢复健康脚本。本例使用默认阈值 3。","src/engine/filter-revisions.ts#L448-L511"],
    ["常驻扩展连续失败 3 次后尝试回滚。无健康版本时停用。","src/engine/extension-storage.ts#L300-L378"],
    ["插件本体由宿主保存快照。这里模拟新版本加载失败、原版本恢复成功的路径。","docs/world-product-modeling.md#L176-L185"],
    ["已绑定群接收全部消息。近期回放默认最多 5 条、最长 2 小时，超限改为摘要。","src/engine/offline-catchup.ts#L612-L708"],
    ["群聊离线被动回复默认时限为 15 分钟。摘要按最旧一条计算，推进水位不代表已送达。","src/engine/delivery-checked.ts#L463-L490"],
  ],"回滚与补发规则")}`;
}

export const demos = {
  queue: [createQueue, advanceQueue, queueView],
  access: [createAccess, changeAccess, accessView],
  recovery: [createRecovery, recover, recoveryView],
};

export function mountLab(container, path, base) {
  const [initial, update, view] = demos[path];
  let state=initial();
  let timer=null;
  const events=new AbortController();
  const options={signal:events.signal};
  function render(action,value) {
    const focused=container.contains(document.activeElement)?document.activeElement:null;
    const open=container.querySelector("details")?.open;
    if (action==="reset") state = path==="queue" ? createQueue(state.shared) : initial();
    else if (action) state=update(state,action,value);
    container.innerHTML=view(state,base);
    if (open) container.querySelector("details").open=true;
    if (focused) {
      const replacement=Array.from(container.querySelectorAll("button,input,select")).find(el=>
        el.dataset.lab===focused.dataset.lab && el.dataset.value===focused.dataset.value);
      replacement?.focus({preventScroll:true});
    }
    if (state.playing && !timer) timer=setInterval(()=>render("tick"),1000);
    if (!state.playing && timer) { clearInterval(timer); timer=null; }
  }
  container.addEventListener("click",e=>{
    const btn=e.target.closest("button[data-lab]");
    if (btn) render(btn.dataset.lab,Number(btn.dataset.value));
  },options);
  container.addEventListener("pointerdown",e=>{
    if (e.target.matches("[data-lab=seek]")) {
      clearInterval(timer);
      timer=null;
      state.playing=false;
      const play=container.querySelector("[data-lab=play]");
      if (state.now<Number(e.target.max)) play.innerHTML=icon("play",15)+"播放";
    }
  },options);
  container.addEventListener("input",e=>{
    if (!e.target.matches("[data-lab=seek]")) return;
    const timeline=e.target.closest(".timeline");
    const scale=parseFloat(timeline.style.getPropertyValue("--tick"));
    timeline.style.setProperty("--cursor",(Number(e.target.value)*scale/2)+"%");
    timeline.querySelector(".time-axis b").textContent=e.target.value+" s";
  },options);
  container.addEventListener("change",e=>{
    if (e.target.matches("[data-lab=seek]")) render("seek",Number(e.target.value));
    if (e.target.matches("[data-count]")) render("count",Number(e.target.value));
    if (e.target.matches("[data-lab=backup]")) render("backup");
  },options);
  document.addEventListener("visibilitychange",()=>{
    if (document.hidden && state.playing) render("play");
  },options);
  render();
  return ()=>{ events.abort(); clearInterval(timer); };
}
