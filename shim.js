// Browser side: answers the app's own requests from the server running in this page, and saves data on this device.
(()=>{const real=window.fetch.bind(window),enc=new TextEncoder(),dec=new TextDecoder();let jar='',M;
const sync=p=>new Promise(r=>M.FS.syncfs(p,r));
const ready=new Promise(done=>{window.Module={noInitialRun:true,onRuntimeInitialized:async()=>{M=window.Module;M.FS.mkdir('/data');M.FS.mount(M.FS.filesystems.IDBFS,{},'/data');await sync(true);
 const wipe=d=>{for(const n of M.FS.readdir(d))if(n!='.'&&n!='..'){const f=d+'/'+n;if(M.FS.isDir(M.FS.stat(f).mode)){wipe(f);M.FS.rmdir(f)}else M.FS.unlink(f)}};
 if(!M.FS.analyzePath('/data/seed.v2').exists&&window.WPSEED){wipe('/data');await 0}
 if(!M.FS.analyzePath('/data/journal.log').exists&&window.WPSEED)for(const[f,b]of Object.entries(window.WPSEED)){M.FS.mkdirTree(('/data/'+f).replace(/\/[^/]*$/,''));M.FS.writeFile('/data/'+f,Uint8Array.from(atob(b),c=>c.charCodeAt(0)))}
 M.FS.mkdirTree('/app/web');M.FS.chdir('/app');try{M.callMain([])}catch(e){if(e!=='unwind'&&e.name!=='ExitStatus')console.error(e)}
 const s=sessionStorage.wpLogin;if(s)call('POST','/auth/login',enc.encode(s));done()}}});
function call(method,url,body){const head=enc.encode(`${method} ${url} HTTP/1.1\r\n${jar?'Cookie: '+jar+'\r\n':''}Content-Length: ${body.length}\r\n\r\n`);
 const n=head.length+body.length,p=M._malloc(n);M.HEAPU8.set(head,p);M.HEAPU8.set(body,p+head.length);const o=M._wp_req(p,n),res=M.HEAPU8.slice(o,o+M._wp_len());M._free(p);
 let i=0;while(i<res.length-3&&!(res[i]==13&&res[i+1]==10&&res[i+2]==13&&res[i+3]==10))i++;const h=dec.decode(res.subarray(0,i)).split('\r\n'),H=new Headers();
 for(const l of h.slice(1)){const k=l.indexOf(':'),name=l.slice(0,k),v=l.slice(k+1).trim();if(/^set-cookie$/i.test(name)){const c=v.split(';')[0];jar=/=$/.test(c)?'':c}else H.append(name,v)}
 return new Response(res.slice(i+4),{status:+h[0].split(' ')[1],headers:H})}
window.fetch=async(u,o={})=>{if(typeof u!='string'||!/^\/(api|auth)\//.test(u))return real(u,o);await ready;
 const body=o.body?new Uint8Array(await new Response(o.body).arrayBuffer()):new Uint8Array(0),m=o.method||'GET',url=new URL(u,'http://x'),r=call(m,url.pathname+url.search,body);
 if(u.startsWith('/auth/login')&&r.ok){const t=await r.clone().text();if(jar&&!/"ok":\s*false/.test(t))sessionStorage.wpLogin=dec.decode(body)}
 if(u.startsWith('/auth/logout'))delete sessionStorage.wpLogin;
 if(m=='POST')sync(false);
 // the demo shows only the strongest instant-feedback puzzles
 if(url.pathname=='/api/puzzles'&&r.ok){const L=await r.clone().json();if(Array.isArray(L))return new Response(JSON.stringify(L.filter(x=>BEST.test(x.id))),{headers:{'Content-Type':'application/json'}})}
 return r};
const BEST=/^(PR-T1-P[1-4]|TEST-T-TR-T2-(P[5-8]|Q7)|pz-(calc|seq))$/;
// pictures and file links are not fetch() calls: give them local copies
const fix=async e=>{for(const a of['src','href','data']){const v=e.getAttribute&&e.getAttribute(a);if(v&&v.startsWith('/api/')){const r=await fetch(v);e.setAttribute(a,URL.createObjectURL(await r.blob()));if(a=='href')e.setAttribute('download','')}}};
new MutationObserver(ms=>{for(const m of ms){if(m.type=='attributes')fix(m.target);else m.addedNodes.forEach(n=>{if(n.nodeType==1){fix(n);n.querySelectorAll('[src^="/api/"],[href^="/api/"],[data^="/api/"]').forEach(fix)}})}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','data']});
})();
