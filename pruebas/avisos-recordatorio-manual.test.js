const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
// «Enviar recordatorio ahora» (Abastecimiento) con un Supabase FALSO: permisos, vista previa, quién no activó, doble toque, resultados y el iconito de Android.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u==='/'?ROOT+'/index.html':ROOT+u;if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8911);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),JWT=s=>b64({alg:'none'})+'.'+b64({sub:s,exp:9999999999})+'.x';
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
const PERF=[{id:'u1',nombre:'Admin Prueba',usuario:'admin',raiz:true,estado:'Activo',perfil:'Propietario',ambito:'all',permisos:{},auth_id:'s-admin'},
 {id:'u2',nombre:'Ana Pampa',usuario:'ana',raiz:false,estado:'Activo',perfil:'Gerencia',ambito:['b1'],permisos:{abs:['pedir']},auth_id:'s-ana'},
 {id:'u3',nombre:'Beto Pampa',usuario:'beto',raiz:false,estado:'Activo',perfil:'Tienda / Sucursal',ambito:['b1'],permisos:{abs:['pedir']},auth_id:'s-beto'},
 {id:'u4',nombre:'Ceci Cotoca',usuario:'ceci',raiz:false,estado:'Activo',perfil:'Gerencia',ambito:['b2'],permisos:{abs:['pedir']},auth_id:'s-ceci'},
 {id:'u5',nombre:'Dani Pampa',usuario:'dani',raiz:false,estado:'Activo',perfil:'Gerencia',ambito:['b1'],permisos:{abs:['pedir']},auth_id:'s-dani'}];
const SUBS=['u2','u4','u5'],RPC=[],ENV={};let QUIEN='s-admin';
(async()=>{const b=await chromium.launch({channel:'chromium'});const ctx=await b.newContext({...devices['Pixel 7'],permissions:['notifications']});
await ctx.route('https://ocduttkmlsnzrydrxwgb.supabase.co/**',async rt=>{const rq=rt.request(),u=new URL(rq.url()),m=rq.method(),J=(o,s=200)=>rt.fulfill({status:s,headers:{...CORS,'content-type':'application/json'},body:JSON.stringify(o)}),E=()=>rt.fulfill({status:201,headers:CORS,body:''});
 if(m==='OPTIONS')return rt.fulfill({status:204,headers:CORS});const p=u.pathname;
 if(p==='/rest/v1/rpc/estado_usuario')return J({estado:'Activo',nombre:'x'});if(p.startsWith('/auth/v1/token'))return J({access_token:JWT(QUIEN),refresh_token:'r',expires_in:3600});
 if(p==='/rest/v1/perfiles')return J(m==='GET'?PERF:[]);if(p==='/rest/v1/permisos_temporales'||p==='/rest/v1/notificaciones')return J([]);
 if(p==='/rest/v1/push_conf')return J([{data:{abs:{},rec:{on:true,hora:'11:30',users:[]}}}]);
 if(p==='/rest/v1/push_subs')return m==='GET'?J(SUBS.map(x=>({perfil:x}))):E();
 if(p==='/rest/v1/rpc/push_manual'){const x=JSON.parse(rq.postData());RPC.push(x);const k='man:'+x.token;if(!ENV[k]){ENV[k]=x.perfiles.map(pf=>({perfil:pf,estado:pf==='u5'?'error 404':'enviado'}))}return J({clave:k,nuevo:RPC.filter(y=>y.token===x.token).length===1})}
 if(p==='/rest/v1/push_envios'){const k=decodeURIComponent(u.search.split('clave=eq.')[1]||'');return J(ENV[k]||[])}
 if(p.startsWith('/rest/v1/rpc/'))return J({});
 if(p==='/rest/v1/registros'){if(m==='GET'){const R=[['br','b1',{id:'b1',name:'La Pampa',on:1}],['br','b2',{id:'b2',name:'Cotoca',on:1}],['cfg','cfg',{mig2:1}]].map(([c,i,d])=>({col:c,id:i,data:d,sucursal:null,actualizado:'2026-12-12T00:00:00Z'}));return J(u.searchParams.get('select')==='col,id'?R.map(x=>({col:x.col,id:x.id})):R)}return E()}
 return J({})});
const login=async(pg,u)=>{await pg.goto('http://localhost:8911/');await W(pg,700);await pg.fill('#lu',u);await pg.press('#lu','Enter');await W(pg,400);await pg.fill('#lp','x');await pg.press('#lp','Enter');await W(pg,1200);await pg.evaluate(()=>location.hash='abastecimiento');await W(pg,800)};
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
QUIEN='s-ana';await login(pg,'ana');ok(!(await pg.$('[data-a="pushman"]')),'una encargada sin permiso de gestionar avisos no ve «Enviar recordatorio ahora»');
await pg.evaluate(()=>{close();H.out()});await W(pg,600);
QUIEN='s-admin';await login(pg,'admin');ok(!!(await pg.$('[data-a="pushman"]')),'quien gestiona avisos ve «📣 Enviar recordatorio ahora»');
await pg.click('[data-a="pushman"]');await W(pg,600);await pg.selectOption('#pmbr','b1');await W(pg,300);
let t=await pg.textContent('#dr');
ok(t.includes('Ana Pampa')&&t.includes('Beto Pampa')&&t.includes('Dani Pampa')&&!t.includes('Ceci Cotoca'),'La Pampa: solo aparecen personas con Abastecimiento en La Pampa (no la de Cotoca)');
ok(/Beto Pampa\s*sin activar: no le llega/.test(t),'marca quién no activó avisos');
ok(t.includes('Abastecimiento · La Pampa: no te olvidés de anotar los productos que faltan en tu sucursal'),'vista previa con el nombre de la sucursal');
await pg.check('#dr [data-pmu][value="u3"]');await W(pg,200);await pg.screenshot({path:SAL+'recordatorio-1.png'});
await pg.click('[data-a="pmnext"]');await W(pg,300);t=await pg.textContent('#dr');
ok(/Le llega a \(2\)/.test(t)&&/No le va a llegar: no activó avisos \(1\)/.test(t)&&t.includes('no cambia el recordatorio de las 11:30'),'antes de confirmar: a quién le llega (2), quién no (1) y que no cambia el automático');
ok(RPC.length===0,'todavía no se envió nada');await pg.screenshot({path:SAL+'recordatorio-2.png'});
await pg.evaluate(()=>{H.pmsend();H.pmsend()});await W(pg,4500);
ok(RPC.length===1&&JSON.stringify(RPC[0].perfiles.sort())==='["u2","u5"]'&&RPC[0].br==='b1','doble toque: un solo envío, solo a quienes activaron avisos ('+JSON.stringify(RPC.map(x=>x.perfiles))+')');
t=await pg.textContent('#dr');
ok(/Aceptados por el servicio de avisos \(1\)\s*Ana Pampa/.test(t)&&/Fallidos \(1\)\s*Dani Pampa/.test(t)&&/No enviados: no activaron avisos \(1\)\s*Beto Pampa/.test(t),'resultado separado: aceptado (Ana), fallido (Dani), no enviado por no activar (Beto)');
ok(t.includes('No confirma que la persona lo haya visto'),'aclara que «aceptado» no es «leído»');await pg.screenshot({path:SAL+'recordatorio-3.png'});
// el aviso usa el iconito de Android (silueta) y abre Abastecimiento de esa sucursal
await pg.evaluate(()=>navigator.serviceWorker.register('sw.js'));await pg.evaluate(()=>navigator.serviceWorker.ready);
const other=await ctx.newPage();await other.goto('about:blank');const cdp=await ctx.newCDPSession(other);await cdp.send('ServiceWorker.enable');let reg=null;cdp.on('ServiceWorker.workerRegistrationUpdated',e=>(e.registrations||[]).forEach(r=>{if(r.scopeURL.includes('8911'))reg=r.registrationId}));await W(other,800);await pg.close();await W(other,400);
await cdp.send('ServiceWorker.deliverPushMessage',{origin:'http://localhost:8911',registrationId:reg,data:JSON.stringify({t:'VIYEDI Control',b:'Abastecimiento · La Pampa: no te olvidés de anotar los productos que faltan en tu sucursal',u:'./?ab=b1#abastecimiento',tag:'man:x'})});await W(other,1200);
const p2=await ctx.newPage();await p2.goto('http://localhost:8911/sw.js');const N=await p2.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration('/');return (await r.getNotifications()).map(n=>({b:n.body,badge:n.badge,icon:n.icon,u:n.data.u}))});
ok(N.length===1&&/badge-96\.png$/.test(N[0].badge)&&/icon-192\.png$/.test(N[0].icon),'con la app cerrada: el aviso usa la silueta como iconito y el logo a color en la tarjeta');
ok(N[0]&&N[0].u.includes('ab=b1'),'al tocarlo abre Abastecimiento de La Pampa');
const bd=await p2.evaluate(async()=>{const r=await fetch('/icons/badge-96.png');const bl=await r.blob();const im=await createImageBitmap(bl);const c=new OffscreenCanvas(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data;let tr=0;for(let i=3;i<d.length;i+=4)if(d[i]===0)tr++;return{w:im.width,h:im.height,trans:tr/(im.width*im.height),corner:d[3]}});
ok(bd.w===96&&bd.h===96&&bd.corner===0&&bd.trans>0.3,'iconito 96×96 con fondo realmente transparente ('+Math.round(bd.trans*100)+' % transparente)');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
