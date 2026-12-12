// Browser side: answers the app's own requests from the server running in this page, and saves data on this device.
(()=>{const real=window.fetch.bind(window),enc=new TextEncoder(),dec=new TextDecoder();let jar='',M;const MJ={get v(){return jar},set v(x){jar=x}};
const sync=p=>new Promise(r=>M.FS.syncfs(p,r));
const ready=new Promise(done=>{window.Module={noInitialRun:true,onRuntimeInitialized:async()=>{M=window.Module;M.FS.mkdir('/data');M.FS.mount(M.FS.filesystems.IDBFS,{},'/data');await sync(true);
 const wipe=d=>{for(const n of M.FS.readdir(d))if(n!='.'&&n!='..'){const f=d+'/'+n;if(M.FS.isDir(M.FS.stat(f).mode)){wipe(f);M.FS.rmdir(f)}else M.FS.unlink(f)}};
 if(!M.FS.analyzePath('/data/seed.v3').exists&&window.WPSEED){wipe('/data');await 0}
 if(!M.FS.analyzePath('/data/journal.log').exists&&window.WPSEED)for(const[f,b]of Object.entries(window.WPSEED)){M.FS.mkdirTree(('/data/'+f).replace(/\/[^/]*$/,''));M.FS.writeFile('/data/'+f,Uint8Array.from(atob(b),c=>c.charCodeAt(0)))}
 M.FS.mkdirTree('/app/web');M.FS.chdir('/app');try{M.callMain([])}catch(e){if(e!=='unwind'&&e.name!=='ExitStatus')console.error(e)}
 const s=sessionStorage.wpLogin;if(s)call('POST','/auth/login',enc.encode(s));done()}}});
function call(method,url,body,J=MJ){const head=enc.encode(`${method} ${url} HTTP/1.1\r\n${J.v?'Cookie: '+J.v+'\r\n':''}Content-Length: ${body.length}\r\n\r\n`);
 const n=head.length+body.length,p=M._malloc(n);M.HEAPU8.set(head,p);M.HEAPU8.set(body,p+head.length);const o=M._wp_req(p,n),res=M.HEAPU8.slice(o,o+M._wp_len());M._free(p);
 let i=0;while(i<res.length-3&&!(res[i]==13&&res[i+1]==10&&res[i+2]==13&&res[i+3]==10))i++;const h=dec.decode(res.subarray(0,i)).split('\r\n'),H=new Headers();
 for(const l of h.slice(1)){const k=l.indexOf(':'),name=l.slice(0,k),v=l.slice(k+1).trim();if(/^set-cookie$/i.test(name)){const c=v.split(';')[0];J.v=/=$/.test(c)?'':c}else H.append(name,v)}
 return new Response(res.slice(i+4),{status:+h[0].split(' ')[1],headers:H})}
window.fetch=async(u,o={})=>{if(typeof u!='string'||!/^\/(api|auth)\//.test(u))return real(u,o);await ready;
 const body=o.body?new Uint8Array(await new Response(o.body).arrayBuffer()):new Uint8Array(0),m=o.method||'GET',url=new URL(u,'http://x'),r=call(m,url.pathname+url.search,body);
 if(u.startsWith('/auth/login')&&r.ok){const t=await r.clone().text();if(jar&&!/"ok":\s*false/.test(t))sessionStorage.wpLogin=dec.decode(body)}
 if(u.startsWith('/auth/logout'))delete sessionStorage.wpLogin;
 if(m=='POST')sync(false);
 if(m=='POST'&&url.pathname=='/api/employer/trial'&&r.ok)r.clone().json().then(j=>{if(j&&j.ok)demoEmployer(j.message||'',new URLSearchParams(dec.decode(body)).get('title')||'your trial')}).catch(()=>{});
 // the demo shows only the strongest instant-feedback puzzles
 if(url.pathname=='/api/puzzles'&&r.ok){const L=await r.clone().json();if(Array.isArray(L))return new Response(JSON.stringify(L.filter(x=>BEST.test(x.id))),{headers:{'Content-Type':'application/json'}})}
 return r};
const BEST=/^(PR-T1-P[1-4]|TEST-T-TR-T2-(P[5-8]|Q7)|pz-(calc|seq))$/;
// pictures and file links are not fetch() calls: give them local copies
const fix=async e=>{for(const a of['src','href','data']){const v=e.getAttribute&&e.getAttribute(a);if(v&&v.startsWith('/api/')){const r=await fetch(v);e.setAttribute(a,URL.createObjectURL(await r.blob()));if(a=='href')e.setAttribute('download','')}}};
new MutationObserver(ms=>{for(const m of ms){if(m.type=='attributes')fix(m.target);else m.addedNodes.forEach(n=>{if(n.nodeType==1){fix(n);n.querySelectorAll('[src^="/api/"],[href^="/api/"],[data^="/api/"]').forEach(fix)}})}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','data']});
// ---- Live activity: other people use the platform while you look (employer posts, candidates hand in, assessors score).
// It talks to the same in-page server through its own sign-ins, so your own session is never touched.
const POOL=[
{title:"Boiler feed pump cavitating at low tank level",industry:"Mechanical Engineering",skills:"Pumps; Cavitation; NPSH; Fault diagnosis",task:"A boiler feed pump rattles like gravel and loses pressure when the feed tank drops below a third full. The suction line is 12 m long with two elbows and a strainer that was last cleaned a year ago. Water is at 85 C. Explain why this happens, calculate whether the net positive suction head available is enough, and say what you would change first.",deliverables:"1. A one page diagnosis. 2. An NPSH calculation with your assumptions. 3. A sketch of the suction line marking the losses. 4. A corrective plan.",criteria:"Recognises cavitation and its link to hot water and low level (30). Correct NPSH reasoning (30). Practical fixes (25). Clear report (15).",days:"60"},
{title:"Plant floor audit: find the five biggest sources of wasted motion",industry:"Industrial and Production Engineering",skills:"Lean; Time study; Layout; Waste analysis",task:"A small fabrication shop moves a part through cutting, bending, welding and painting. An operator walks about 6 km a shift, parts wait in 3 places, and the paint line is fed from the other end of the building. Using the layout you will draw, identify the five biggest wastes, estimate the time lost per shift, and propose a cheaper layout and flow.",deliverables:"1. A before and after layout sketch. 2. A spaghetti diagram. 3. A table of wastes with minutes lost. 4. A short plan.",criteria:"Wastes identified correctly (25). Numbers reasonable and explained (25). Better layout (25). Practical plan with cost (25).",days:"60"},
{title:"Servo axis hunting: it oscillates when the load changes",industry:"Mechatronics and Robotics Engineering",skills:"Servo tuning; Feedback; Encoders; Control basics",task:"A linear servo axis moves a 12 kg carriage and hunts with a 4 Hz oscillation when a heavier tool of 20 kg is fitted. Nothing mechanical was changed except the tool. The gains were set when the carriage was lighter. Explain why the axis oscillates, how you would retune it safely, and what you would measure to prove the fix.",deliverables:"1. A short explanation using loop gain and inertia. 2. A tuning procedure with safe limits. 3. A list of measurements before and after.",criteria:"Links the inertia change to loop gain and stability (35). Safe, ordered tuning method (30). Measurable proof (20). Clear writing (15).",days:"60"},
{title:"Lighting circuit keeps tripping its breaker after rain",industry:"Electrical and Electronic Engineering",skills:"Earth leakage; Insulation testing; Safe isolation; Fault finding",task:"A yard lighting circuit fed through a 30 mA earth leakage breaker trips every time it rains. The lights are old fittings on poles with buried cable. Explain the likely cause, describe how you would find the faulty section without guessing, how you would test it safely, and what you would replace.",deliverables:"1. A fault finding sequence. 2. An insulation resistance test plan with expected values. 3. A safe isolation procedure. 4. A recommendation.",criteria:"Identifies moisture ingress and leakage to earth (30). Sensible section by section isolation (25). Correct test method and values (25). Safety (20).",days:"60"},
{title:"Retaining wall: bulging after the rainy season",industry:"Civil and Structural Engineering",skills:"Retaining walls; Drainage; Soil pressure; Site inspection",task:"A 2.5 m high masonry retaining wall behind a workshop has started to bulge near the middle and white stains show at the joints. There are no weep holes and the soil behind the wall is clay. Explain what is happening, what you would measure, what temporary safety measures you would take, and what the permanent repair should include.",deliverables:"1. A site inspection note. 2. A sketch of the pressure on the wall with and without drainage. 3. A temporary safety plan. 4. A repair outline.",criteria:"Understands water pressure behind the wall (30). Measurements and monitoring (20). Temporary safety (25). Permanent drainage and repair (25).",days:"60"},
{title:"Filter press: cake is wet and cycle time is getting longer",industry:"Chemical and Process Engineering",skills:"Filtration; Process troubleshooting; Sampling; Mass balance",task:"A plate and frame filter press dewaters a mineral slurry. Over a month the cake moisture rose from 28 to 36 percent and the cycle time grew from 70 to 105 minutes. The feed solids are the same, but the cloths were last changed 5 months ago and the feed pump pressure gauge now reads lower. Work out the likely causes, a simple mass balance of what it costs in lost throughput, and the checks you would do first.",deliverables:"1. A diagnosis with ranked causes. 2. A mass balance of one batch. 3. A check list. 4. A recommendation.",criteria:"Cloth blinding and low feed pressure considered (30). Correct mass balance (30). Sensible checks (20). Clear recommendation (20).",days:"60"}];
const TEXTS=[
 t=>`On "${t}": first I would make the equipment safe (isolate, lock out and prove dead or depressurised). Then I list the likely causes in order of probability from the evidence in the brief and check the cheapest and most likely one first. I would record readings before and after each step so the result can be checked, and finish with a system level cause so it does not return.`,
 t=>`My answer for "${t}": the evidence points to a gradual fault that got worse after a recent change. I would confirm it with two simple measurements, compare against the normal values, and only then replace parts. Calculations are shown in the attached sheet; the action plan lists who does what and how we check that it worked.`,
 t=>`Approach to "${t}": (1) safe isolation, (2) gather facts and readings, (3) rank causes, (4) test the top cause without changing anything else, (5) fix, (6) verify under load, (7) write the maintenance change into the plan. The main cause I found was a small setting or condition that had drifted out of range, and the same thing can happen elsewhere on the site.`];
const SIM_PW='password=test1234';
const simJar={},simSeen={},simStart=Date.now();let simN=0,simPosted=0,simBusy=false,simLastScore=0;
const simApi=async(who,m,u,o)=>{await ready;const J=simJar[who]||(simJar[who]={v:''});if(!J.v){const r=call('POST','/auth/login',enc.encode('id='+who+'&'+SIM_PW),J);if(!r.ok)return{}}
 const b=enc.encode(o?new URLSearchParams(o).toString():'');try{const r=call(m,u,b,J);const j=await r.json();if(m=='POST')sync(false);return j}catch(e){return{}}};
const viewerId=()=>{try{return(new URLSearchParams(sessionStorage.wpLogin||'')).get('id')||''}catch(e){return''}};
const say=m=>{try{if(typeof toast=='function')toast(m)}catch(e){}};
const dot=()=>{if(document.getElementById('wpLive'))return;const d=document.createElement('div');d.id='wpLive';d.textContent='● Live';d.title='Other people are using WorkProof while you look: new trials arrive and hand-ins get scored.';d.style.cssText='position:fixed;left:10px;bottom:10px;z-index:50;font:600 11px system-ui,sans-serif;color:#0a7d4f;background:rgba(255,255,255,.92);border:1px solid #bfe3d2;border-radius:99px;padding:3px 9px;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.12)';(document.body||document.documentElement).appendChild(d)};
const refresh=()=>{setTimeout(()=>{try{const ae=document.activeElement;if(typeof ME!='undefined'&&ME&&!play&&!(ae&&['INPUT','SELECT','TEXTAREA'].includes(ae.tagName))&&!formDirty())load(true)}catch(e){}},400)};
async function simPost(){const prob=await simApi('test-staff','GET','/api/problems');if(!Array.isArray(prob))return false;const have=new Set(prob.map(p=>p.draft&&p.draft.title));
 const t=POOL.find(x=>!have.has(x.title));if(!t)return false;
 const r=await simApi('test-employer','POST','/api/employer/trial',{...t,company:'Acme Utilities (test)'});const id=((r.message||'').match(/TR-T\d+/)||[])[0];if(!id)return false;
 setTimeout(async()=>{const e=await simApi('test-staff','POST','/api/escalation',{id,pass:'1'});if(e.ok){refresh();if(!demoCand('TEST-T-'+id,t.title))say('New trial open: '+t.title)}},4000);return true}
async function simSubmit(){const me=viewerId();const who=['test-cand-b','test-cand','test-cand-a'].filter(x=>x!=me);
 for(const c of who.sort(()=>Math.random()-.5)){const l=await simApi(c,'GET','/api/trials');if(!l.trials)continue;
  const t=l.trials.find(x=>x.open&&!x.submitted&&/^TEST-T-TR-T\d+$/.test(x.id)&&Number(x.id.split('T').pop())>=3);if(!t)continue;
  const r=await simApi(c,'POST','/api/trial/submit',{id:t.id,text:TEXTS[Math.floor(Math.random()*TEXTS.length)](t.title)});
  if(r.ok){say('A candidate just handed in work for "'+t.title+'"');refresh();return true}}return false}
async function simScore(){if(Date.now()-simLastScore<25000)return false;const a=await simApi('test-staff','GET','/api/assess');if(!a.submissions)return false;const now=Date.now(),me=viewerId();
 const pend=a.submissions.filter(s=>/^TEST-T-TR-T\d+$/.test(s.trial)&&!s.scores&&s.work);
 for(const s of pend){if(!simSeen[s.id])simSeen[s.id]=now}
 const due=pend.filter(s=>now-simSeen[s.id]>(s.id<=18?150000:40000)).sort((x,y)=>((x.id<=18)-(y.id<=18))||(x.candidate==me?-1:0)-(y.candidate==me?-1:0)||x.id-y.id)[0];if(!due)return false;
 const score=58+Math.floor(Math.random()*36),met=score>=70?1:0;
 await simApi('test-staff','POST','/api/assign',{sub:due.id,assessor:'test-assessor'});const f=await simApi('test-assessor','POST','/api/finalize',{sub:due.id,score,met});
 if(!f.ok)return false;simLastScore=Date.now();
 const l=await simApi(due.candidate,'GET','/api/trials');const t=(l.trials||[]).find(x=>x.id==due.trial);const title=t?t.title:'a trial';
 say(due.candidate==me?'Your result is in for "'+title+'": '+score+'/100, verified by a person':'An assessor scored a hand-in for "'+title+'"');refresh();return true}
async function simTick(){if(simBusy||document.hidden)return;simBusy=true;try{dot();simN++;
 if((simN==1||simN%6==3)&&simPosted<POOL.length&&await simPost())simPosted++;
 else if(simN%3==1)await simSubmit();
 await simScore()}catch(e){console.warn('live',e)}finally{simBusy=false}}

// ---- Guided demo moments: the first two trials an employer posts, and the first two new trials a candidate is shown.
const role=()=>{try{return ME.role}catch(e){return''}};
const cnt=k=>{try{return+localStorage.getItem(k)||0}catch(e){return 0}},bump=k=>{try{localStorage.setItem(k,cnt(k)+1)}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function modal(tag,title,html,buttons){return new Promise(res=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(15,20,30,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif';
 const c=document.createElement('div');c.style.cssText='background:#fff;color:#1b2430;border-radius:18px;max-width:420px;width:100%;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.3);max-height:85vh;overflow:auto';
 c.innerHTML='<div style="display:inline-block;font:700 11px system-ui;background:#e7e9ff;color:#3b3fb5;border-radius:99px;padding:3px 9px;margin-bottom:8px">'+tag+'</div><div style="font:700 18px system-ui;margin-bottom:8px">'+title+'</div><div style="font-size:14px;line-height:1.5;color:#3a4553">'+html+'</div>';
 const bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;justify-content:flex-end;margin-top:16px';
 for(const [t,v,pri] of buttons){const b=document.createElement('button');b.textContent=t;b.style.cssText='border:0;border-radius:12px;padding:10px 16px;font:600 14px system-ui;cursor:pointer;'+(pri?'background:#111827;color:#fff':'background:#eef0f3;color:#1b2430');b.onclick=()=>{o.remove();res(v)};bar.appendChild(b)}
 c.appendChild(bar);o.appendChild(c);document.body.appendChild(o)})}
const esc=x=>String(x).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const mark=sc=>'<b style="font-size:18px">'+sc+'/100</b>';
async function demoEmployer(msg,title){if(cnt('wp_demoE')>=2)return;bump('wp_demoE');
 const id=(msg.match(/TR-T\d+/)||[])[0];if(!id)return;const tid='TEST-T-'+id;
 await modal('DEMO','Trial submitted','<b>'+esc(title)+'</b><br><br>On the real platform a person checks it first. Here it is approved in a few seconds, then candidates do the work for you, so you can see what happens next.',[['Show me','go',1]]);
 await simApi('test-staff','POST','/api/escalation',{id,pass:'1'});refresh();say('Approved. Your trial is open to candidates.');await wait(6000);
 const names=[];for(const c of ['test-cand-a','test-cand-b','test-cand']){const t=TEXTS[Math.floor(Math.random()*TEXTS.length)](title);const r=await simApi(c,'POST','/api/trial/submit',{id:tid,text:t});if(r.ok){names.push(c);say('Candidate '+names.length+' handed in their work');refresh();await wait(4000)}}
 await modal('DEMO',names.length+' candidates handed in','Their work is in. You see them as Candidate 1, 2, 3: never names. A person now assesses each one.<br><br>'+names.map((n,i)=>'Candidate '+(i+1)+' · <i>waiting for assessment</i>').join('<br>'),[['Wait for the marks','go',1]]);
 await wait(6000);const A=await simApi('test-staff','GET','/api/assess');const rows=[];
 for(const s of(A.submissions||[]).filter(x=>x.trial==tid)){const score=60+Math.floor(Math.random()*32);await simApi('test-staff','POST','/api/assign',{sub:s.id,assessor:'test-assessor'});const f=await simApi('test-assessor','POST','/api/finalize',{sub:s.id,score,met:score>=70?1:0});if(f.ok)rows.push(score)}
 refresh();if(rows.length)await modal('DEMO MARK','Marks are in','Assessed by a person, with bots only helping.<br><br>'+rows.map((x,i)=>'Candidate '+(i+1)+' · '+mark(x)).join('<br>')+'<br><br>Average '+mark(Math.round(rows.reduce((a,b)=>a+b,0)/rows.length)),[['Done','ok',1]])}
function demoCand(tid,title){if(role()!='candidate'||cnt('wp_demoC')>=2)return false;bump('wp_demoC');
 (async()=>{const o=await modal('NEW TRIAL','A new trial just opened','<b>'+esc(title)+'</b><br><br>Have a look at it first.',[['Later','no'],['Open the trial','yes',1]]);if(o!='yes')return;
  try{go('trials');await wait(700);await openTrial(tid)}catch(e){}await wait(5000);
  const v=await modal('DEMO','Submit demo evidence','Now you have read the trial, send in some demo evidence and see how it gets marked.',[['Not now','no'],['Submit demo evidence','yes',1]]);if(v!='yes')return;
  const r=await(await window.fetch('/api/trial/submit',{method:'POST',body:new URLSearchParams({id:tid,text:TEXTS[Math.floor(Math.random()*TEXTS.length)](title)})})).json();
  if(!r.ok){say(r.message||'Could not hand in');return}refresh();say('Demo evidence handed in. An assessor is looking at it.');
  await wait(25000);const me=viewerId();const A=await simApi('test-staff','GET','/api/assess');const s=(A.submissions||[]).find(x=>x.trial==tid&&x.candidate==me);if(!s)return;
  const score=62+Math.floor(Math.random()*30);await simApi('test-staff','POST','/api/assign',{sub:s.id,assessor:'test-assessor'});const f=await simApi('test-assessor','POST','/api/finalize',{sub:s.id,score,met:score>=70?1:0});refresh();
  if(f.ok)await modal('DEMO MARK','Your mark is in','<b>'+esc(title)+'</b><br><br>'+mark(score)+' · verified by a person.<br>It is now in your portfolio.',[['Nice','ok',1]])})();return true}
ready.then(()=>{setTimeout(()=>{simTick();setInterval(simTick,15000)},6000)});

})();
