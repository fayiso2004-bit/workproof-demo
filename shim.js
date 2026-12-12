// Browser side: answers the app's own requests from the server running in this page, and saves data on this device.
(()=>{const real=window.fetch.bind(window),enc=new TextEncoder(),dec=new TextDecoder();let jar='',M;const MJ={get v(){return jar},set v(x){jar=x}};
const sync=p=>new Promise(r=>M.FS.syncfs(p,r));
const ready=new Promise(done=>{window.Module={noInitialRun:true,onRuntimeInitialized:async()=>{M=window.Module;M.FS.mkdir('/data');M.FS.mount(M.FS.filesystems.IDBFS,{},'/data');await sync(true);
 const wipe=d=>{for(const n of M.FS.readdir(d))if(n!='.'&&n!='..'){const f=d+'/'+n;if(M.FS.isDir(M.FS.stat(f).mode)){wipe(f);M.FS.rmdir(f)}else M.FS.unlink(f)}};
 if((!M.FS.analyzePath('/data/seed.v3').exists||!localStorage.getItem('wp_demo11'))&&window.WPSEED){wipe('/data');Object.keys(localStorage).filter(k=>k.startsWith('wp_')&&k!='wp_theme').forEach(k=>localStorage.removeItem(k));sessionStorage.clear();localStorage.setItem('wp_demo11','1');await sync(false)}
 if(!M.FS.analyzePath('/data/journal.log').exists&&window.WPSEED)for(const[f,b]of Object.entries(window.WPSEED)){M.FS.mkdirTree(('/data/'+f).replace(/\/[^/]*$/,''));M.FS.writeFile('/data/'+f,Uint8Array.from(atob(b),c=>c.charCodeAt(0)))}
 M.FS.mkdirTree('/app/web');M.FS.chdir('/app');try{M.callMain([])}catch(e){if(e!=='unwind'&&e.name!=='ExitStatus')console.error(e)}
 const s=sessionStorage.wpLogin;if(s)call('POST','/auth/login',enc.encode(s));done()}}});
function call(method,url,body,J=MJ){const head=enc.encode(`${method} ${url} HTTP/1.1\r\n${J.v?'Cookie: '+J.v+'\r\n':''}Content-Length: ${body.length}\r\n\r\n`);
 const n=head.length+body.length,p=M._malloc(n);M.HEAPU8.set(head,p);M.HEAPU8.set(body,p+head.length);const o=M._wp_req(p,n),res=M.HEAPU8.slice(o,o+M._wp_len());M._free(p);
 let i=0;while(i<res.length-3&&!(res[i]==13&&res[i+1]==10&&res[i+2]==13&&res[i+3]==10))i++;const h=dec.decode(res.subarray(0,i)).split('\r\n'),H=new Headers();
 for(const l of h.slice(1)){const k=l.indexOf(':'),name=l.slice(0,k),v=l.slice(k+1).trim();if(/^set-cookie$/i.test(name)){const c=v.split(';')[0];J.v=/=$/.test(c)?'':c}else H.append(name,v)}
 return new Response(res.slice(i+4),{status:+h[0].split(' ')[1],headers:H})}
const PZTIPS={easy:'Quick knowledge puzzles take about two minutes and add to the Knowledge level on your profile.',medium:'Applied puzzles ask you to use what you know on a real situation, and they build the Applied understanding level on your profile.',hard:'Harder puzzles show employers you can reason through a problem, not just recall facts. Your best result counts.'};
async function synthCard(c,lastKind){let done=[];try{done=JSON.parse(sessionStorage.getItem('wpPopDone')||'[]')}catch(e){}
 const lib=await(await call('GET','/api/library?c='+encodeURIComponent(c),new Uint8Array(0))).json().catch(()=>[]),pz=await(await call('GET','/api/puzzles?c='+encodeURIComponent(c),new Uint8Array(0))).json().catch(()=>[]);
 const libs=(Array.isArray(lib)?lib:[]).map((x,i)=>({x,id:9000+i})).filter(o=>!done.includes(o.id)&&o.x.body&&!o.x.internal),pzs=(Array.isArray(pz)?pz:[]).map((x,i)=>({x,id:9500+i})).filter(o=>!done.includes(o.id)&&BEST.test(o.x.id));
 const rnd=a=>a[Math.floor(Math.random()*a.length)],wantLib=lastKind!='lib';
 const o=(wantLib?rnd(libs):rnd(pzs))||rnd(libs)||rnd(pzs);if(!o)return null;
 if(o.id<9500){const s=String(o.x.body).replace(/\s+/g,' ').trim(),first=(s.match(/^.{20,220}?[.!?](\s|$)/)||[s.slice(0,180)])[0].trim();
  return{packId:o.id,kind:'did_you_know',message:'Did you know? '+first,library:{id:o.x.id,title:o.x.title}}}
 return{packId:o.id,kind:'did_you_know',message:'Did you know? '+(PZTIPS[o.x.difficulty]||PZTIPS.medium),puzzle:{id:o.x.id,done:false}}}
const uiBusy=()=>{try{const a=document.activeElement;return !!(document.getElementById('wpModal')||guideOpen()||document.getElementById('wpPill')||(a&&['INPUT','SELECT','TEXTAREA'].includes(a.tagName))||(typeof play!='undefined'&&play)||(typeof formDirty=='function'&&formDirty()))}catch(e){return false}};
window.fetch=async(u,o={})=>{if(typeof u!='string'||!/^\/(api|auth)\//.test(u))return real(u,o);await ready;
 const body=o.body?new Uint8Array(await new Response(o.body).arrayBuffer()):new Uint8Array(0),m=o.method||'GET',url=new URL(u,'http://x');
 if(m=='POST'&&url.pathname=='/auth/login')return await demoLogin(body);
 if(m=='POST'&&url.pathname=='/api/popup/seen'){const pk=+(new URLSearchParams(dec.decode(body)).get('pack'));if(pk>=9000){let d=[];try{d=JSON.parse(sessionStorage.getItem('wpPopDone')||'[]')}catch(e){}d.push(pk);sessionStorage.setItem('wpPopDone',JSON.stringify(d));sessionStorage.removeItem('wpPopCard');return JR({ok:true})}}
 const r=call(m,url.pathname+url.search,body);
 if(m=='GET'&&url.pathname=='/api/profile'&&r.ok){const x=await profileFor(url,r);if(x)return x}
 if(m=='GET'&&url.pathname=='/api/coach'&&r.ok){const x=await coachFor(url,r);if(x)return x}
 if(m=='POST'&&url.pathname=='/api/puzzle/submit'&&r.ok)trackPuzzle(r.clone());
 if(m=='GET'&&url.pathname=='/api/popups'&&r.ok){try{const L=await r.clone().json();if(Array.isArray(L)){
  const drop=L.filter(x=>x.kind=='new_puzzles');for(const x of drop)call('POST','/api/popup/seen',enc.encode('pack='+x.packId));if(drop.length)sync(false);
  // "Did you know" cards are calm: none in the first 100 s, then spaced further and further apart (100, 150, 240, 360 s), at most 4 a session,
  // never while a guide, a pop-up, a typed box or a puzzle is open, and alternating between a library fact and a puzzle to try.
  const keep=L.filter(x=>x.kind!='new_puzzles');
  const since=+sessionStorage.getItem('wpSince')||(sessionStorage.setItem('wpSince',Date.now()),Date.now());
  let shown=[];try{shown=JSON.parse(sessionStorage.getItem('wpPopShown')||'[]')}catch(e){}
  const cur=keep.find(x=>shown.includes(x.packId));if(cur)return JR([cur]);
  let sc=null;try{sc=JSON.parse(sessionStorage.getItem('wpPopCard')||'null')}catch(e){}if(sc)return JR([sc]);
  const GAPS=[100,150,240,360],last=+sessionStorage.getItem('wpPopLast')||0,n=shown.length;
  if(n>=4||Date.now()-since<GAPS[0]*1000||(last&&Date.now()-last<GAPS[Math.min(n,3)]*1000)||uiBusy())return JR([]);
  const lk=sessionStorage.getItem('wpPopKind')||'';let pick=keep.find(x=>(x.library?'lib':'pz')!=lk)||keep[0];
  if(!pick)pick=await synthCard(url.searchParams.get('c')||viewerId(),lk);
  if(!pick)return JR([]);
  shown.push(pick.packId);sessionStorage.setItem('wpPopShown',JSON.stringify(shown));sessionStorage.setItem('wpPopLast',Date.now());sessionStorage.setItem('wpPopKind',pick.library?'lib':'pz');
  if(pick.packId>=9000)sessionStorage.setItem('wpPopCard',JSON.stringify(pick));
  return JR([pick])}}catch(e){console.warn('popups',e)}}
 if(u.startsWith('/auth/login')&&r.ok){const t=await r.clone().text();if(jar&&!/"ok":\s*false/.test(t))sessionStorage.wpLogin=dec.decode(body)}
 if(u.startsWith('/auth/logout'))delete sessionStorage.wpLogin;
 if(m=='POST')sync(false);
 if(m=='POST'&&url.pathname=='/api/employer/trial'&&r.ok)r.clone().json().then(j=>{if(j&&j.ok)demoEmployer(j.message||'',new URLSearchParams(dec.decode(body)).get('title')||'your trial')}).catch(()=>{});
 // the demo shows only the strongest instant-feedback puzzles
 if(url.pathname=='/api/puzzles'&&r.ok){const L=await r.clone().json();if(Array.isArray(L)){L.forEach(x=>{PZD[x.id]=x.difficulty})}if(Array.isArray(L))return new Response(JSON.stringify(L.filter(x=>BEST.test(x.id))),{headers:{'Content-Type':'application/json'}})}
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
// ---- Realistic sample evidence, one per trial: [match, answer, assessor comment]
const EV=[
['Mixing room',"1. Make safe: stop the agitator, isolate and lock off, prove dead. Treat the starter panel as damaged until inspected for heat marks and loose terminals.\n2. Readings: the motor takes 13 A against an 11 A nameplate (118%). The relay at 10 A trips correctly, so the fault is the load or the motor, not the relay.\n3. Likely causes: powder overdosed or poorly wetted so the mix is thicker; gearbox bearing or oil failure adding drag; a loose connection heating the panel.\n4. Checks: turn the shaft by hand, check gearbox oil level and colour, compare the dose with 5 kg, meg the motor, torque the terminals.\n5. Fire: CO2 or dry powder on live electrics, never water. Set the overload to 11 A only after the cause is fixed.","Good order of work and the overload was not simply turned up."],
['Conveyor gearbox',"Milky oil means water in the oil. Water and the substitute grade thin the oil film, so the bearings and teeth run hot (94 C against 62 C) and whine under load.\nActions: stop at a planned break, lock out, drain and sample the oil, inspect the breather and shaft seals, check teeth and bearings through the cover, flush and refill with the specified grade.\nCost: a 4 hour planned stop is about USD 1 200; a gearbox failure of two days is over USD 9 000.\nPrevention: hold the correct oil in stock, fit a desiccant breather, record temperature weekly.","Correctly read the milky oil and costed the stop."],
['carton sealer',"11 stops x about 6.5 min = 72 min lost per shift. The sealer cannot be judged alone: the filler (140/min) can overfill it while the palletiser (110/min) is slower than the line, so cartons back up.\nThe new carton supplier started three weeks ago, so I would log each stop for two shifts (time, carton batch, glue temperature, backup at the palletiser), then run old and new cartons side by side and measure size and board thickness.\nFive whys ends at incoming cartons not being checked against a specification.","Used the line rates well. A trial plan for the two cartons is practical."],
['gripper',"The reed switch only shows the jaws reached a position, not that they grip firmly, so it stays on while the part slides.\nThe cell is 20% faster, so acceleration forces rose about 44% on the fast move. Rubber pads hold by friction: needed grip = m(g+a)/(2 x friction) x safety factor.\nSafe entry: stop the cell, exhaust and lock off air before reaching in. Then check pressure at the gripper during the move, inspect pads, reduce acceleration as a test. Fix with form-fit fingers or more grip pressure, and confirm over 500 cycles.","Excellent. Separates position from grip force and tests it safely."],
['borehole pump',"One phase reads 19.8 A against about 15.2 A on the other two, an imbalance of about 18%, so the motor overheats on that phase. The relay at 18 A is above the 15.4 A nameplate and should be 15.4 A.\nSupply of 372 V is low, which raises current further, especially late afternoon.\nCauses to check in order: loose or burnt terminal, contactor contact, supply voltage imbalance, cable joint, winding fault (swap supply leads to see whether the high current follows the supply or the motor). Isolate, lock off and prove dead before touching terminals.","Right diagnosis. Add the measured voltage on all three phases."],
['Cracked slab',"Measure first: crack width with a gauge at marked points weekly, levels across the slab to find settlement, and the wall crack. A new 2 t vibrating base on ground left damp by the burst pipe points to the soil settling under the load.\nInterim safety: tape off, watch the pump pipework for strain, stop if the width grows.\nThen: check drainage, probe or core beneath the slab, and only after the ground is stable repair the crack and give the pump its own isolated foundation.","Clear measuring order and sensible interim safety."],
['Chlorine dosing',"Hypochlorite loses strength in heat and sun, and it releases gas that can collect in the long horizontal suction line, so the pump delivers less in the afternoon and recovers when cool.\nChecks: drop test on the pump morning and afternoon, test the solution strength, look for bubbles in the suction line.\nFix: shade and vent the tank, order smaller deliveries, shorten the suction line or use a degassing head, then log residual hourly for a week to confirm 1.0 to 1.5 mg/L. Wear goggles and gloves; keep acids away.","Waiting for assessment."],
['press creeps down when stopped',"Possible leak paths: the pilot operated check valve seat, the new cylinder piston seals, and external fittings. The spool alone cannot cause it if the check valve seals.\nMake safe: block the ram mechanically before any work and release trapped pressure slowly.\nSeparate them: with the ram blocked, isolate the cylinder line with a rated test plug. If drift continues, it is the piston seals; if it stops, inspect the check valve for dirt and confirm the pilot line drains to tank. Check oil cleanliness, since 18 month old oil often carries the dirt that holds a seat open.","Waiting for assessment."],
['Hydraulic press creeps down overnight',"It began after the seal change, so check the piston seals for damage or wrong fit, then the holding valve. Block the ram before any work. Cap the line at the cylinder: if it still drifts the leak is inside the cylinder, otherwise it is the valve.","Sound test to separate seal and valve."],
['Cooling tower',"Vibration at 1x running speed after a gearbox change points to misalignment, a loose holding down bolt or imbalance. Lock off the fan, check bolts and soft foot, laser align the drive shaft, then check blade angles and tip clearance and take readings again.","Good ranked checks."],
['compressor',"Grinders: 4 x 0.35 = 1.4 m3/min, used 40%, so 0.56 average; with the blow gun and nail guns about 0.65. Peak about 1.9 m3/min.\nChoose 1.2 m3/min free air at 8 bar (about 7.5 kW) with a 500 L receiver. That leaves margin for leaks and growth; at peak the receiver supplies the 0.7 m3/min shortfall for over a minute between 8 and 6 bar.\nEnergy: about 5.5 kW average x 2 000 h x USD 0.15 = about USD 1 650 a year. Fit an auto drain and check leaks monthly.","Assumptions are stated and the receiver is justified."],
['crane hoist',"The brake release delay was shortened last week, so the drive and brake are no longer in step and the load creeps while neither is fully holding it.\nCorrect sequence: drive builds torque, then brake releases; on stopping, drive holds zero speed, brake closes, then torque is removed.\nRestore the old parameters, check lining wear and air gap, then prove with test lifts raised only a little, area cleared, up to rated load. Do not use the crane at full load until it passes.","Safety first and the sequence is right."],
['bracket',"Radius of 0.5 x thickness (1 mm) is very tight for stainless, and bending along the rolling direction is the weakest way. A new sheet batch with lower elongation tips some parts into cracking.\nTest: compare mill certificates, bend samples across and along the grain at 1 mm and 2 mm radius. Change the punch radius to at least 2 mm and rotate the nesting.","Both material and process considered."],
['cavitating',"Hot water (85 C) has a vapour pressure near 58 kPa, so little pressure margin is left. A low tank level and a blocked strainer on a 12 m suction line reduce NPSH available below what the pump needs, and it cavitates.\nNPSHa = atmospheric head + static head - vapour head - suction losses. First clean the strainer, then keep the level above one third, shorten bends or raise the tank.","Correct NPSH reasoning."],
['wasted motion',"Biggest wastes: operator walking (about 6 km a shift), parts waiting at three points, the paint line fed from the far end, double handling and searching. Move paint next to welding, set a U shaped flow with point of use tools. Time the walk before and after.","Practical layout change."],
['Servo axis',"Heavier tool means more inertia, so the old gains are wrong for the load and the loop oscillates at 4 Hz. Limit speed and torque, clear the area, lower the gain, then raise it in small steps while logging following error; add a notch filter only if needed.","Safe, ordered tuning."],
['Lighting circuit',"Rain lets water into old fittings or joints and leaks current to earth, tripping the 30 mA device. Isolate and prove dead, then insulation test section by section (expect above 1 megohm) to find the wet one, and replace its seals, fitting or joint.","Good section by section method."],
['Retaining wall',"With no weep holes, rain water builds up behind the wall in clay and adds a large sideways pressure. Keep people and loads away, monitor the bulge weekly, then add drainage with weep holes and granular backfill, and rebuild the bulged part.","Understands the water pressure."],
['Filter press',"Blinded five month old cloths and a weaker feed pump both slow filtration. Cycle up from 70 to 105 min means a third fewer batches. Wash or change one set of cloths, check the pump impeller and pressure, and compare cake moisture.","Good causes and throughput estimate."]];
const evFor=t=>EV.find(e=>String(t).includes(e[0]));
const ANS=t=>{const e=evFor(t);return e?e[1]:'I made the equipment safe, gathered readings, ranked the likely causes, tested the most likely one first and checked the fix under load.'};
const ANS_B=(t,c)=>{const a=ANS(t);return c=='test-cand-a'?a:a.split('\n').slice(0,c=='test-cand-b'?3:2).join('\n').slice(0,c=='test-cand-b'?600:380)};
const holds=()=>{try{return JSON.parse(localStorage.getItem('wp_hold')||'[]')}catch(e){return[]}};
const SIM_PW='password=test1234';
let quiet=false;const simJar={},simSeen={},simStart=Date.now();let simN=0,simPosted=0,simBusy=false,simLastScore=0;
const simApi=async(who,m,u,o)=>{await ready;const J=simJar[who]||(simJar[who]={v:''});if(!J.v){const r=call('POST','/auth/login',enc.encode('id='+who+'&'+SIM_PW),J);if(!r.ok)return{}}
 const b=enc.encode(o?new URLSearchParams(o).toString():'');try{const r=call(m,u,b,J);const j=await r.json();if(m=='POST'&&!quiet)sync(false);return j}catch(e){return{}}};
const viewerId=()=>{try{return(new URLSearchParams(sessionStorage.wpLogin||'')).get('id')||''}catch(e){return''}};
const say=m=>{try{if(typeof toast=='function')toast(m)}catch(e){}};
const dot=()=>{if(document.getElementById('wpLive'))return;const d=document.createElement('div');d.id='wpLive';d.textContent='● Live';d.title='Other people are using WorkProof while you look: new trials arrive and hand-ins get scored.';d.style.cssText='position:fixed;left:10px;bottom:10px;z-index:50;font:600 11px system-ui,sans-serif;color:#0a7d4f;background:rgba(255,255,255,.92);border:1px solid #bfe3d2;border-radius:99px;padding:3px 9px;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.12)';(document.body||document.documentElement).appendChild(d)};
const refresh=()=>{setTimeout(()=>{try{const ae=document.activeElement;if(typeof ME!='undefined'&&ME&&!play&&!(ae&&['INPUT','SELECT','TEXTAREA'].includes(ae.tagName))&&!formDirty())load(true)}catch(e){}},400)};
const SITES=['Mutare plant','Bulawayo depot','Harare works','Kwekwe mine','Gweru mill','Chitungwiza site'];
async function pickTrial(){const prob=await simApi('test-staff','GET','/api/problems');if(!Array.isArray(prob))return null;const have=new Set(prob.map(p=>p.draft&&p.draft.title));
 for(let k=0;k<=SITES.length;k++)for(const t of POOL){const title=k?t.title+' ('+SITES[k-1]+')':t.title;if(!have.has(title))return{...t,title}}return null}
async function postTrial(who,company){const t=await pickTrial();if(!t)return null;const r=await simApi(who,'POST','/api/employer/trial',{...t,company});const id=((r.message||'').match(/TR-T\d+/)||[])[0];return id?{id,tid:'TEST-T-'+id,title:t.title}:null}
async function simPost(){const p=await postTrial('test-employer','Acme Utilities (test)');if(!p)return false;
 setTimeout(async()=>{const e=await simApi('test-staff','POST','/api/escalation',{id:p.id,pass:'1'});if(e.ok){refresh();say('New trial open: '+p.title)}},4000);return true}
async function simSubmit(){const me=viewerId();const who=['test-cand-b','test-cand','test-cand-a'].filter(x=>x!=me);
 for(const c of who.sort(()=>Math.random()-.5)){const l=await simApi(c,'GET','/api/trials');if(!l.trials)continue;
  const t=l.trials.find(x=>x.open&&!x.submitted&&/^TEST-T-TR-T\d+$/.test(x.id)&&Number(x.id.split('T').pop())>=3);if(!t)continue;
  const r=await simApi(c,'POST','/api/trial/submit',{id:t.id,text:ANS_B(t.title,c)});
  if(r.ok){say('A candidate just handed in work for "'+t.title+'"');refresh();return true}}return false}
async function simScore(){if(Date.now()-simLastScore<25000)return false;const a=await simApi('test-staff','GET','/api/assess');if(!a.submissions)return false;const now=Date.now(),me=viewerId();
 const pend=a.submissions.filter(s=>/^TEST-T-TR-T\d+$/.test(s.trial)&&!s.scores&&s.work&&s.candidate!=me&&!holds().includes(s.id));
 for(const s of pend){if(!simSeen[s.id])simSeen[s.id]=now}
 const due=pend.filter(s=>now-simSeen[s.id]>(s.id<=18?150000:40000)).sort((x,y)=>((x.id<=18)-(y.id<=18))||(x.candidate==me?-1:0)-(y.candidate==me?-1:0)||x.id-y.id)[0];if(!due)return false;
 const score=58+Math.floor(Math.random()*36),met=score>=70?1:0;
 await simApi('test-staff','POST','/api/assign',{sub:due.id,assessor:'test-assessor'});const f=await simApi('test-assessor','POST','/api/finalize',{sub:due.id,score,met});
 if(!f.ok)return false;simLastScore=Date.now();
 const l=await simApi(due.candidate,'GET','/api/trials');const t=(l.trials||[]).find(x=>x.id==due.trial);const title=t?t.title:'a trial';
 say(due.candidate==me?'Your result is in for "'+title+'": '+score+'/100, verified by a person':'An assessor scored a hand-in for "'+title+'"');refresh();return true}
async function simTick(){if(simBusy||document.hidden||guidedBusy||!role()||Date.now()-roleSince<20000)return;simBusy=true;try{dot();simN++;
 if((simN==1||simN%6==3)&&simPosted<POOL.length&&await simPost())simPosted++;
 else if(simN%3==1)await simSubmit();
 await simScore()}catch(e){console.warn('live',e)}finally{simBusy=false}}

// ---- Guided demo moments: the first two trials an employer posts, and the first two new trials a candidate is shown.
const role=()=>{try{return ME.role}catch(e){return''}};
const cnt=k=>{try{return+sessionStorage.getItem(k)||0}catch(e){return 0}},bump=k=>{try{sessionStorage.setItem(k,cnt(k)+1)}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const guideOpen=()=>{const g=document.getElementById('gd');return !!(g&&g.classList.contains('open'))};
async function modal(...a){while(document.getElementById('wpModal')||guideOpen())await wait(400);return modal0(...a)}
function modal0(tag,title,html,buttons){return new Promise(res=>{const o=document.createElement('div');o.id='wpModal';o.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(15,20,30,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif';
 const c=document.createElement('div');c.style.cssText='background:#fff;color:#1b2430;border-radius:18px;max-width:420px;width:100%;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.3);max-height:85vh;overflow:auto';
 c.innerHTML='<div style="display:inline-block;font:700 11px system-ui;background:#e7e9ff;color:#3b3fb5;border-radius:99px;padding:3px 9px;margin-bottom:8px">'+tag+'</div><div style="font:700 18px system-ui;margin-bottom:8px">'+title+'</div><div style="font-size:14px;line-height:1.5;color:#3a4553">'+html+'</div>';
 const bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;justify-content:flex-end;margin-top:16px';
 for(const [t,v,pri] of buttons){const b=document.createElement('button');b.textContent=t;b.style.cssText='border:0;border-radius:12px;padding:10px 16px;font:600 14px system-ui;cursor:pointer;'+(pri?'background:#111827;color:#fff':'background:#eef0f3;color:#1b2430');b.onclick=()=>{o.remove();res(v)};bar.appendChild(b)}
 c.appendChild(bar);o.appendChild(c);document.body.appendChild(o)})}
const esc=x=>String(x).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const mark=sc=>'<b style="font-size:18px">'+sc+'/100</b>';
async function demoEmployer(msg,title){if(cnt('wp_demoE')>=6||guidedBusy)return;bump('wp_demoE');guidedBusy=true;try{
 const id=(msg.match(/TR-T\d+/)||[])[0];if(!id)return;const tid='TEST-T-'+id;
 await modal('DEMO','Trial submitted','<b>'+esc(title)+'</b><br><br>On the real platform a person checks it first. Here it is approved in a few seconds, then candidates do the work for you, so you can see what happens next.',[['Show me','go',1]]);
 try{pickSec('trials')}catch(e){}
 await simApi('test-staff','POST','/api/escalation',{id,pass:'1'});refresh();say('Approved. Your trial is open to candidates.');await wait(6000);
 const names=[];for(const c of ['test-cand-a','test-cand-b','test-cand']){const t=ANS_B(title,c);const r=await simApi(c,'POST','/api/trial/submit',{id:tid,text:t});if(r.ok){names.push(c);say('Candidate '+names.length+' handed in their work');refresh();await wait(4000)}}
 await modal('DEMO',names.length+' candidates handed in','Their work is in. You see them as Candidate 1, 2, 3: never names. A person now assesses each one.<br><br>'+names.map((n,i)=>'Candidate '+(i+1)+' · <i>waiting for assessment</i>').join('<br>'),[['Wait for the marks','go',1]]);
 await wait(6000);const A=await simApi('test-staff','GET','/api/assess');const rows=[];
 for(const s of(A.submissions||[]).filter(x=>x.trial==tid)){const score=60+Math.floor(Math.random()*32);await simApi('test-staff','POST','/api/assign',{sub:s.id,assessor:'test-assessor'});const f=await simApi('test-assessor','POST','/api/finalize',{sub:s.id,score,met:score>=70?1:0});if(f.ok)rows.push(score)}
 refresh();if(rows.length)await modal('DEMO MARK','Marks are in','Assessed by a person, with bots only helping.<br><br>'+rows.map((x,i)=>'Candidate '+(i+1)+' · '+mark(x)).join('<br>')+'<br><br>Average '+mark(Math.round(rows.reduce((a,b)=>a+b,0)/rows.length)),[['Done','ok',1]])}finally{guidedBusy=false}}
let guidedBusy=false;
const num=id=>+String(id).split('T').pop();
async function assess(sub,score,assessor){await simApi('test-staff','POST','/api/assign',{sub,assessor:assessor||'test-assessor'});return simApi(assessor||'test-assessor','POST','/api/finalize',{sub,score,met:score>=70?1:0})}
const TXT=ANS;

// ---- Candidate flow: a new trial opens, the person reads it, hands in demo evidence, and the mark arrives.
async function candGuided(){if(guidedBusy)return;guidedBusy=true;try{
 const me=viewerId();const p=await postTrial('test-employer','Acme Utilities (test)');if(!p){say('No new trial available right now');return}
 await wait(1200);await simApi('test-staff','POST','/api/escalation',{id:p.id,pass:'1'});refresh();
 const o=await modal('NEW TRIAL','A new trial just opened','<b>'+esc(p.title)+'</b><br><br>An employer has just posted this. Have a look at it first.',[['Later','no'],['Open the trial','yes',1]]);if(o!='yes')return;
 try{go('trials');await wait(700);await openTrial(p.tid)}catch(e){}await wait(2500);
 say('Read the trial, then press Hand in your work.')
}finally{guidedBusy=false}}

// ---- Employer flow: post a sample trial through the real screen; demoEmployer then plays out approval, hand-ins and marks.
async function empGuided(){if(guidedBusy)return;try{go('employer');await wait(500);pickSec('post')}catch(e){}
 for(let i=0;i<20&&!document.querySelector('button[onclick="postTrialA()"]');i++)await wait(300);
 pointAt('Press Post trial and it fills in for you','button[onclick="postTrialA()"]')}
async function empOffer(){if(guidedBusy)return;const v=await modal('DEMO','Welcome, employer','Want to see what happens after you post a trial? Press Post trial and a sample is filled in for you. Then it is approved, candidates hand in work and a person marks it, all in about a minute. Nothing is really published.',[['Not now','no'],['Take me there','yes',1]]);if(v=='yes')await empGuided()}

// ---- The viewer's own waiting work gets marked quickly, with a pop-up (candidate: own hand-ins; employer: hand-ins on own trials)
const firstSeen={};let scoring=false;
async function viewerScore(){if(scoring||document.hidden||guidedBusy)return;const me=viewerId(),r=role();if(!me||(r!='candidate'&&r!='employer'))return;scoring=true;try{
 const A=await simApi('test-staff','GET','/api/assess');if(!A.submissions)return;let own=null;
 if(r=='employer'){const P=await simApi('test-staff','GET','/api/problems');own=new Set((Array.isArray(P)?P:[]).filter(p=>p.owner==me&&p.trialId).map(p=>p.trialId))}
 const now=Date.now(),mine=A.submissions.filter(s=>!(s.scores>0)&&!holds().includes(s.id)&&s.work&&/^TEST-T-/.test(s.trial)&&(r=='candidate'?s.candidate==me:own.has(s.trial)));
 for(const s of mine)if(!firstSeen[s.id])firstSeen[s.id]=now;
 const due=mine.filter(s=>now-firstSeen[s.id]>(r=='candidate'?6000:12000))[0];if(!due)return;
 const score=64+Math.floor(Math.random()*29),f=await assess(due.id,score);if(!f.ok)return;
 const l=await simApi(r=='candidate'?me:due.candidate,'GET','/api/trials');const t=(l.trials||[]).find(x=>x.id==due.trial);const title=t?t.title:'a trial';refresh();
 if(r=='candidate'){const x=await modal('RESULT','Your result is in','<b>'+esc(title)+'</b><br><br>'+mark(score)+' · verified by a person.<br>It is now in your portfolio.',[['See my portfolio','go'],['Next','ok',1]]);
   if(x=='go'){try{go('candidate')}catch(e){}}
   else{const z=await modal('PUZZLE','Now try a quick puzzle','Puzzles build the Knowledge and Applied levels in your portfolio.',[['Later','no'],['Show me the puzzle','yes',1]]);if(z=='yes'){try{go('puzzles')}catch(e){}await wait(900);pointAt('Start this puzzle','button[onclick^="startP"]')}}}
 else await modal('RESULT','A candidate was assessed','<b>'+esc(title)+'</b><br><br>One of your candidates was marked by a person: '+mark(score)+'.',[['OK','ok',1]])
}catch(e){console.warn('viewerScore',e)}finally{scoring=false}}


// ---- The real "Hand in your work" button: offer demo evidence there
let lastTouch=0;['touchstart','touchmove','wheel'].forEach(e=>window.addEventListener&&window.addEventListener(e,()=>{lastTouch=Date.now()},{passive:true}));
function patchApp(){if(typeof window.go!='function'||window.go.__wp)return;const og=window.go;
 const g=function(k){const r=og.apply(this,arguments);for(const t of[300,900,1800])setTimeout(()=>{if(Date.now()-lastTouch>1500&&window.scrollY>0)window.scrollTo(0,0)},t);return r};g.__wp=1;window.go=g}

// ---- Demo fill: nothing is sent anywhere. When someone presses a real submit button on an empty form, offer to fill it in,
// fill every box, then point (with a floating button) at the real submit button.
(()=>{const st=document.createElement('style');st.textContent='@keyframes wpPulse{0%,100%{box-shadow:0 0 0 0 rgba(59,63,181,.55)}50%{box-shadow:0 0 0 10px rgba(59,63,181,0)}}.wp-target{outline:3px solid #3b3fb5!important;outline-offset:3px;border-radius:10px;animation:wpPulse 1.2s infinite}';(document.head||document.documentElement).appendChild(st)})();
let pillTimer=0;
function clearPill(){const p=document.getElementById('wpPill');if(p)p.remove();document.querySelectorAll('.wp-target').forEach(x=>x.classList.remove('wp-target'));clearInterval(pillTimer)}
async function pointAt(text,sel){clearPill();while(guideOpen())await wait(300);const t=document.querySelector(sel);if(!t)return;t.classList.add('wp-target');
 const p=document.createElement('button');p.id='wpPill';p.textContent=text+' ↓';
 p.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:66px;z-index:90;max-width:92vw;font:700 14px system-ui,sans-serif;color:#fff;background:#3b3fb5;border:0;border-radius:99px;padding:11px 18px;box-shadow:0 4px 16px rgba(0,0,0,.35);cursor:pointer';
 p.onclick=()=>{const e=document.querySelector(sel);if(e)e.scrollIntoView({behavior:'smooth',block:'center'})};(document.body||document.documentElement).appendChild(p);
 t.scrollIntoView({behavior:'smooth',block:'center'});t.addEventListener('click',clearPill,{once:true});
 pillTimer=setInterval(()=>{if(!document.querySelector(sel))clearPill()},800)}
const val=(id,v)=>{const e=document.getElementById(id);if(!e)return;if(e.tagName=='SELECT'){const o=Array.from(e.options).find(x=>x.value==v||x.text==v);if(o)e.value=o.value}else e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
const emptyId=id=>{const e=document.getElementById(id);return !e||e.value.trim().length<(id=='tw'?20:3)};
const DEMO_B={prob:'The compressed air line to our packing station loses pressure every afternoon and the machines slow down. The compressor runs all day, the receiver drain is rarely opened, and nobody has checked the line for leaks in over a year.',ch:'No spare compressor. The plant cannot stop for more than an hour at a time. Staff have no leak detection equipment.',out:'Stable pressure all shift, a leak survey with a ranked repair list, and a simple weekly check the operators can do.',con:'Budget under USD 1 500. Work must be done outside production hours. Must follow the site safety rules.'};
const FORMS={
 submitTrial:{empty:()=>emptyId('tw'),title:'Fill in demo evidence?',msg:'Your answer box is empty. Nothing you do here is really sent anywhere. Want demo evidence filled in so you can see the whole flow?',btn:'Fill it in',
  fill:()=>{let t='this trial';try{t=trialOpen.title||t}catch(e){}val('tw',ANS(t));val('tl','https://example.com/demo-photo-of-my-work')},sel:()=>'button[onclick^="submitTrial"]',next:'Filled in. Now press Hand in'},
 postTrialA:{empty:()=>emptyId('a_title')||emptyId('a_task'),title:'Fill in a sample trial?',msg:'The form is empty. Nothing here is really published. Want a sample trial filled in so you can see what happens next?',btn:'Fill it in',
  fill:async()=>{const t=await pickTrial();if(!t)return;val('a_title',t.title);val('a_industry',t.industry);val('a_skills',t.skills);val('a_task',t.task);val('a_del',t.deliverables);val('a_crit',t.criteria);val('a_days',t.days);if(emptyId('a_co'))val('a_co',(typeof ME!='undefined'&&ME&&ME.name)||'Acme Utilities (demo)')},sel:()=>'button[onclick="postTrialA()"]',next:'Filled in. Now press Post trial'},
 sendProblemB:{empty:()=>emptyId('b_prob'),title:'Fill in a sample problem?',msg:'The form is empty. Nothing here is really sent. Want a sample problem filled in?',btn:'Fill it in',
  fill:()=>{val('b_prob',DEMO_B.prob);val('b_ind','Mechanical Engineering');val('b_ch',DEMO_B.ch);val('b_out',DEMO_B.out);val('b_con',DEMO_B.con);if(emptyId('b_co'))val('b_co',(typeof ME!='undefined'&&ME&&ME.name)||'Acme Utilities (demo)')},sel:()=>'button[onclick="sendProblemB()"]',next:'Filled in. Now press Send problem'}};
function patchHandIn(){for(const[n,c]of Object.entries(FORMS)){const orig=window[n];if(typeof orig!='function'||orig.__wp)continue;
 const w=async function(...a){if(c.empty()){const v=await modal('DEMO',c.title,c.msg,[['Cancel','no'],[c.btn,'yes',1]]);if(v!='yes')return;await c.fill();const go2=await modal('DEMO','Everything is filled in','Press <b>Submit</b> to send it. In this demo nothing leaves your phone.',[['Look first','no'],['Submit','yes',1]]);
   if(go2!='yes'){pointAt(c.next,c.sel());return}return send(a)}
  clearPill();
  if(n=='submitTrial'){const v=await modal('HAND IN','Hand in your work?','You can hand in only once for this trial. In this demo nothing leaves your phone.',[['Cancel','no'],['Hand in','yes',1]]);if(v!='yes')return}
  return send(a)};
  const send=async a=>{if(n!='submitTrial')return orig(...a);const oc=window.confirm;window.confirm=()=>true;try{await orig(...a)}finally{window.confirm=oc}if(typeof trialOpen!='undefined'&&trialOpen&&trialOpen.submitted!==false)say('Handed in. It is being assessed now.')};w.__wp=1;window[n]=w}}

// ---- Demo button and first-visit pop-up
let roleSince=0,lastRole='';
function chip(){const r=role(),e=document.getElementById('wpDemo');
 if(r!='candidate'&&r!='employer'){if(e)e.remove();roleSince=0;lastRole='';return}
 if(lastRole!=r){lastRole=r;roleSince=Date.now()}
 if(!e){const b=document.createElement('button');b.id='wpDemo';b.textContent='▶ Demo';b.title=r=='candidate'?'Open a new trial and send in demo evidence':'Post a sample trial and watch it get marked';
  b.style.cssText='position:fixed;right:10px;bottom:84px;z-index:50;font:700 12px system-ui,sans-serif;color:#fff;background:#3b3fb5;border:0;border-radius:99px;padding:8px 13px;box-shadow:0 2px 8px rgba(0,0,0,.3);cursor:pointer';
  b.onclick=()=>{r=='candidate'||role()=='candidate'?candGuided():empGuided()};(document.body||document.documentElement).appendChild(b)}}
async function quickTick(){try{chip();patchHandIn();patchApp();if(!role()||typeof play!='undefined'&&play)return;
 const k='wpWelcome:'+viewerId();if(!sessionStorage.getItem(k)&&Date.now()-roleSince>4000&&!guidedBusy&&!document.hidden){sessionStorage.setItem(k,'1');if(role()=='candidate')candGuided();else empOffer();return}
 await viewerScore()}catch(e){console.warn('quick',e)}}

// ---- Starter history for new t- accounts, so nothing looks empty
const EMP_POOL=[
{title:'Hydraulic press creeps down overnight',industry:'Mechanical Engineering',skills:'Hydraulics; Seals; Check valves; Safe isolation',task:'A 100 tonne hydraulic press drifts down by about 15 mm overnight with the motor off and the ram parked up. The operators say it only started after the cylinder seals were replaced last month. Explain the possible causes, how you would separate cylinder seal leakage from valve leakage, and how to depressurise the system safely before opening any line.',deliverables:'1. A fault tree. 2. A step by step test to separate the causes. 3. A safe depressurising sequence.',criteria:'Separates seal and valve leakage (30). Safe release of stored pressure (30). Sensible tests (20). Practical recommendation (20).',days:'60'},
{title:'Cooling tower fan vibrates after the gearbox was changed',industry:'Chemical and Process Engineering',skills:'Vibration; Alignment; Fans; Condition monitoring',task:'A cooling tower fan started vibrating strongly two days after its gearbox was replaced. The vibration is highest at the fan speed of 1 times running speed and the fan blades look clean. Explain the likely causes, the measurements you would take and the order you would check things in.',deliverables:'1. A ranked list of causes. 2. A measurement plan. 3. A short report with a recommendation.',criteria:'Links 1x vibration to imbalance, misalignment or looseness (35). Sensible measurement plan (30). Safe working (15). Clear report (20).',days:'60'}];
async function seedCandidate(sid){quiet=true;try{
 const l=await simApi(sid,'GET','/api/trials');const pick=(l.trials||[]).filter(x=>x.open&&!x.submitted&&/^TEST-T-TR-T\d+$/.test(x.id)&&num(x.id)>=3).sort((a,b)=>num(a.id)-num(b.id)).slice(0,7);
 for(const t of pick)await simApi(sid,'POST','/api/trial/submit',{id:t.id,text:TXT(t.title)});
 const A=await simApi('test-staff','GET','/api/assess');const mine=(A.submissions||[]).filter(s=>s.candidate==sid&&!(s.scores>0)&&/^TEST-T-/.test(s.trial)).sort((a,b)=>a.id-b.id);
 const sc=[86,79,91,74,83];for(let i=0;i<mine.length-2&&i<sc.length;i++)await assess(mine[i].id,sc[i]);
 try{localStorage.setItem('wp_hold',JSON.stringify(holds().concat(mine.slice(-2).map(s=>s.id))))}catch(e){}
 pzPut(sid,[{id:'pz-label',score:88,diff:'easy',at:Date.now()-5*864e5},{id:'pz-match',score:92,diff:'easy',at:Date.now()-4*864e5},{id:'pz-seq',score:76,diff:'medium',at:Date.now()-3*864e5},{id:'pz-fault',score:81,diff:'hard',at:Date.now()-2*864e5}]);
 achPut(sid,[{competition:'Regional Skills Challenge (demo)',placing:2,competency:'Fault diagnosis'}])
}finally{quiet=false;sync(false)}}
async function seedEmployer(sid,name){quiet=true;try{
 const made=[];for(const t of EMP_POOL){const r=await simApi(sid,'POST','/api/employer/trial',{...t,company:name});const id=((r.message||'').match(/TR-T\d+/)||[])[0];if(!id)continue;await simApi('test-staff','POST','/api/escalation',{id,pass:'1'});made.push('TEST-T-'+id)}
 const plan=[[made[0],['test-cand-a','test-cand-b','test-cand']],[made[1],['test-cand-a','test-cand-b']]];
 for(const[tid,cs]of plan)if(tid)for(const c of cs)await simApi(c,'POST','/api/trial/submit',{id:tid,text:ANS_B(EMP_POOL[made.indexOf(tid)].title,c)});
 const A=await simApi('test-staff','GET','/api/assess');const sc={'test-cand-a':84,'test-cand-b':72,'test-cand':0};
 const rows=(A.submissions||[]).filter(s=>made.includes(s.trial)&&!(s.scores>0)).sort((a,b)=>a.id-b.id);
 for(const s of rows){const k=s.trial==made[0]?sc[s.candidate]:(s.candidate=='test-cand-a'?90:66);if(k)await assess(s.id,k);else try{localStorage.setItem('wp_hold',JSON.stringify(holds().concat(s.id)))}catch(e){}}
}finally{quiet=false;sync(false)}}

// ---- Sign-in: t-anything + test123 works on both sides; unknown t- names become new demo accounts
async function demoLogin(body){
 const p=new URLSearchParams(dec.decode(body));const typed=(p.get('id')||'').trim(),low=typed.toLowerCase();let pw=p.get('password')||'';
 const isTest=/^test-.+/.test(low),isT=!isTest&&!!low&&(/^t-.+/.test(low)||pw==='test123');let id=typed;
 if(isT)id='test-'+low.replace(/^t-/,'').replace(/[^a-z0-9._-]/g,'-');else if(isTest)id=low;
 if((isT||isTest)&&(pw==='test123'||pw==='test1234'))pw='test1234';
 p.set('id',id);p.set('password',pw);let nb=enc.encode(p.toString());
 let r=call('POST','/auth/login',nb),j=await r.clone().json().catch(()=>({}));
 const door=p.get('door')||'';
 if(!j.ok&&isT&&pw==='test1234'&&(door==''||door=='candidate'||door=='employer')){
  const role=door=='employer'?'employer':'candidate';
  const c=await simApi('test-admin','POST','/auth/create',{id,name:typed,password:'test1234',role});
  if(c.ok){r=call('POST','/auth/login',nb);j=await r.clone().json().catch(()=>({}))}else{ // same name already used on the other door: give this door its own account
   id+=role=='employer'?'-emp':'-cand';p.set('id',id);nb=enc.encode(p.toString());r=call('POST','/auth/login',nb);j=await r.clone().json().catch(()=>({}));
   if(!j.ok){const c2=await simApi('test-admin','POST','/auth/create',{id,name:typed,password:'test1234',role});if(c2.ok){r=call('POST','/auth/login',nb);j=await r.clone().json().catch(()=>({}))}else return JR({ok:false,message:'Could not set up the demo account: '+(c2.message||'try again')})}}}
 if(j.ok&&jar){sessionStorage.wpLogin=dec.decode(nb);sessionStorage.setItem('wpSince',Date.now());sessionStorage.removeItem('wpPopShown');
  if(isT)try{Object.keys(localStorage).filter(k=>k.startsWith('wp_gseen:')).forEach(k=>localStorage.removeItem(k));localStorage.setItem('wp_guides','on')}catch(e){}
  if(isT&&j.me){try{if(j.me.role=='candidate'){const l=await simApi(id,'GET','/api/trials');if(!(l.trials||[]).some(x=>x.submitted))await seedCandidate(id)}
   else if(j.me.role=='employer'){const P=await simApi('test-staff','GET','/api/problems');if(!(Array.isArray(P)?P:[]).some(x=>x.owner==id))await seedEmployer(id,j.me.name||typed)}}catch(e){console.warn('seed',e)}}
  sync(false)}
 return r}

// ---- Profile and coach built from real hand-ins plus puzzle results, because the server keeps test records out of the profile
const PZD={},PZK='wp_pz',ACH='wp_ach';
const lget=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(e){return{}}};
const pzGet=c=>lget(PZK)[c]||[],pzPut=(c,a)=>{try{const o=lget(PZK);o[c]=a;localStorage.setItem(PZK,JSON.stringify(o))}catch(e){}};
const achGet=c=>lget(ACH)[c]||[],achPut=(c,a)=>{try{const o=lget(ACH);o[c]=a;localStorage.setItem(ACH,JSON.stringify(o))}catch(e){}};
async function trackPuzzle(rc){try{const j=await rc.json();if(!j||!j.ok||j.message!='Scored')return;const me=viewerId(),id=(typeof play!='undefined'&&play&&play.id)||'';const f=Number(j.final);
 const a=pzGet(me);a.push({id,score:Math.round(f<=1?f*100:f),diff:PZD[id]||'medium',at:Date.now()});pzPut(me,a)}catch(e){}}
const JR=o=>new Response(JSON.stringify(o),{headers:{'Content-Type':'application/json'}});
async function evidence(c){const A=await simApi('test-staff','GET','/api/assess');const subs=(A.submissions||[]).filter(s=>s.candidate==c&&/^TEST-T-/.test(s.trial)).sort((a,b)=>a.id-b.id);
 return{done:subs.filter(s=>s.scores>0&&s.latest>0),waiting:subs.filter(s=>!(s.scores>0)),pz:pzGet(c)}}
async function profileFor(url,r){try{const c=url.searchParams.get('c')||viewerId(),real=await r.clone().json();if(!real||!real.levels)return null;
 const E=await evidence(c),it=(name)=>{const a=[];
  if(name=='Knowledge')E.pz.filter(x=>x.diff=='easy').forEach(x=>a.push({s:x.score,k:'bot'}));
  if(name=='Applied understanding')E.pz.filter(x=>x.diff!='easy').forEach(x=>a.push({s:x.score,k:'bot'}));
  if(name=='Practical completion')E.done.forEach(x=>a.push({s:x.latest,k:'human'}));
  if(name=='Met professional requirements')E.done.filter(x=>x.latest>=70).forEach(x=>a.push({s:x.latest,k:'human'}));return a};
 const levels=real.levels.map(l=>{const a=it(l.name),n=a.length+l.count,sum=a.reduce((t,x)=>t+x.s,0)+l.average*l.count;
  return{...l,count:n,average:n?sum/n:0,bot:l.bot+a.filter(x=>x.k=='bot').length,human:l.human+a.filter(x=>x.k=='human').length}});
 const g={};E.done.forEach(x=>(g[x.competency]=g[x.competency]||{level:'Practical completion',points:[]}).points.push(x.latest));
 E.pz.forEach(x=>{const k=x.diff=='easy'?'Knowledge checks':'Applied puzzles';(g[k]=g[k]||{level:x.diff=='easy'?'Knowledge':'Applied understanding',points:[]}).points.push(x.score)});
 const trends=real.trends.concat(Object.entries(g).map(([competency,v])=>({competency,level:v.level,points:v.points,change:v.points.length>1?v.points[v.points.length-1]-v.points[0]:0})));
 const out={...real,levels,trends,awaiting:real.awaiting+E.waiting.length,achievements:real.achievements.concat(achGet(c))};
 try{if(typeof ME!='undefined'&&ME&&ME.id==c&&ME.name)out.candidate=ME.name}catch(e){}return JR(out)}catch(e){console.warn('profile',e);return null}}
async function coachFor(url,r){try{const c=url.searchParams.get('c')||viewerId(),real=await r.clone().json();if(!real||!real.headline)return null;
 const E=await evidence(c);if(!E.done.length&&!E.pz.length)return null;
 const by={};E.done.forEach(x=>(by[x.competency]=by[x.competency]||[]).push(x.latest));
 const avg=Object.entries(by).map(([k,v])=>[k,v.reduce((a,b)=>a+b,0)/v.length]);
 const strengths=avg.filter(x=>x[1]>=80).map(x=>x[0]+': average '+Math.round(x[1])+', verified by a person'),weak=avg.filter(x=>x[1]<75);
 const l=/^test-/.test(c)?await simApi(c,'GET','/api/trials'):{};const open=(l.trials||[]).filter(x=>x.open&&!x.submitted&&/^TEST-T-TR-T\d+$/.test(x.id));
 const have=n=>E.pz.some(x=>(x.diff=='easy')==(n=='Knowledge'))||(n=='Practical completion'||n=='Met professional requirements')&&E.done.length>0;
 return JR({...real,headline:E.done.length?'You have '+E.done.length+' trial result'+(E.done.length>1?'s':'')+' checked by a person'+(E.waiting.length?' and '+E.waiting.length+' waiting to be marked.':'.'):real.headline,
  nextStep:open.length?'Open the trial "'+open[0].title+'" and hand in your work.':real.nextStep,strengths,
  gaps:weak.map(x=>({topic:x[0],why:'Your average here is '+Math.round(x[1])+'. Another trial on this topic would show whether it is improving.',library:[]})),
  recommended:open.slice(0,2).map(x=>({title:x.title,reason:'Open trial that matches your field.'})),
  noEvidence:['Knowledge','Applied understanding','Practical completion','Met professional requirements'].filter(n=>!have(n))})}catch(e){console.warn('coach',e);return null}}
window.wpPortfolio=async c=>{const l=await simApi(c,'GET','/api/trials'),out=[];for(const t of(l.trials||[]).filter(x=>x.submitted||x.assessed)){const d=await simApi(c,'GET','/api/trials/detail?id='+encodeURIComponent(t.id));out.push({title:t.title,work:d.myWork||'',result:d.result,comment:(evFor(t.title)||[])[2]})}return out};
ready.then(()=>{setTimeout(()=>{simTick();setInterval(simTick,15000)},6000);setInterval(quickTick,3000)});

})();
