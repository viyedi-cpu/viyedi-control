// Android simulado + Supabase FALSO: activar avisos, configurar destinatarios, aviso con la app cerrada y toque que abre Abastecimiento.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL+'push/';fs.mkdirSync(OUT,{recursive:true});
const R=ROOT;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u==='/'?R+'/index.html':R+u;if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':f.endsWith('.ico')?'image/x-icon':f.endsWith('.webmanifest')?'application/manifest+json':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8881);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),SUB='11111111-1111-1111-1111-111111111111',JWT=b64({alg:'none'})+'.'+b64({sub:SUB,exp:9999999999})+'.x';
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
const DB={reg:{},subs:{},conf:{abs:{},rec:{on:true,hora:'11:30',users:[]}},patch:null};
const PERF=[{id:'u1',nombre:'Victor',usuario:'victor28',raiz:true,estado:'Activo',perfil:'Propietario',ambito:'all',permisos:{},auth_id:SUB},
 {id:'u3',nombre:'Yessi',usuario:'yessi01',raiz:false,estado:'Activo',perfil:'Gerencia',ambito:['b1'],permisos:{abs:['pedir']},auth_id:'x3'},
 {id:'u4',nombre:'Diego',usuario:'diego',raiz:false,estado:'Activo',perfil:'Tienda / Sucursal',ambito:['b3'],permisos:{abs:['pedir']},auth_id:'x4'},
 {id:'u5',nombre:'Luna',usuario:'luna',raiz:false,estado:'Activo',perfil:'Administración y Contabilidad',ambito:'all',permisos:{rec:['ver']},auth_id:'x5'}];
[['br','b1',{id:'b1',name:'La Pampa',on:1}],['br','b2',{id:'b2',name:'Cotoca',on:1}],['br','b3',{id:'b3',name:'Retoño',on:1}],['cfg','cfg',{mig2:1}]].forEach(([c,i,d])=>DB.reg[c+'|'+i]={col:c,id:i,data:d,sucursal:null,actualizado:'2026-12-11T00:00:00Z'});
(async()=>{const b=await chromium.launch({channel:'chromium'});const ctx=await b.newContext({...devices['Galaxy S9+'],permissions:['notifications']});
await ctx.route('https://ocduttkmlsnzrydrxwgb.supabase.co/**',async rt=>{const rq=rt.request(),u=new URL(rq.url()),m=rq.method(),J=(o,s=200)=>rt.fulfill({status:s,headers:{...CORS,'content-type':'application/json'},body:JSON.stringify(o)}),E=()=>rt.fulfill({status:201,headers:CORS,body:''});
 if(m==='OPTIONS')return rt.fulfill({status:204,headers:CORS});const p=u.pathname;
 if(p==='/rest/v1/rpc/estado_usuario')return J({estado:'Activo',nombre:'Victor'});if(p.startsWith('/auth/v1/token'))return J({access_token:JWT,refresh_token:'r',expires_in:3600});
 if(p==='/rest/v1/perfiles')return J(m==='GET'?PERF:[]);if(p==='/rest/v1/permisos_temporales'||p==='/rest/v1/notificaciones')return J([]);
 if(p==='/rest/v1/push_conf'){if(m==='GET')return J([{data:DB.conf}]);DB.patch=JSON.parse(rq.postData());DB.conf=DB.patch.data;return E()}
 if(p==='/rest/v1/push_subs'){if(m==='GET')return J(Object.values(DB.subs).map(x=>({perfil:x.perfil})));if(m==='POST'){const x=JSON.parse(rq.postData());DB.subs[x.endpoint]=x;return E()}if(m==='DELETE'){const ep=decodeURIComponent(u.search.split('endpoint=eq.')[1]||'');delete DB.subs[ep];return E()}}
 if(p.startsWith('/rest/v1/rpc/'))return J({});
 if(p==='/rest/v1/registros'){if(m==='GET'){if(u.searchParams.get('select')==='col,id')return J(Object.values(DB.reg).map(x=>({col:x.col,id:x.id})));return J(Object.values(DB.reg))}if(m==='POST'){let rows=JSON.parse(rq.postData()||'[]');if(!Array.isArray(rows))rows=[rows];rows.forEach(x=>DB.reg[x.col+'|'+x.id]={...x,actualizado:new Date().toISOString()});return E()}return E()}
 return J({})});
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('http://localhost:8881/');await W(pg,800);
// en localhost la app no registra el service worker (solo en https): lo registro igual para la prueba
await pg.evaluate(()=>navigator.serviceWorker.register('sw.js'));await pg.evaluate(()=>navigator.serviceWorker.ready);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,500);await pg.fill('#lp','x');await pg.press('#lp','Enter');await W(pg,1200);
// Chromium de pruebas no tiene servicio de avisos de Google: simulo solo la suscripción (el resto es real)
await pg.evaluate(()=>{PushManager.prototype.getSubscription=async function(){return window.__sub||null};PushManager.prototype.subscribe=async function(o){window.__key=o.applicationServerKey;window.__sub={endpoint:'https://fcm.googleapis.com/fcm/send/prueba-victor',toJSON(){return{endpoint:this.endpoint,keys:{p256dh:'BPrueba',auth:'APrueba'}}},unsubscribe:async()=>{window.__sub=null;return true}};return window.__sub}});
await pg.evaluate(()=>location.hash='abastecimiento');await W(pg,800);
ok((await pg.textContent('#mn')).includes('Avisos en el celular')&&!!(await pg.$('[data-a="pushon"]')),'Abastecimiento: tarjeta «🔔 Avisos en el celular» con «Activar notificaciones»');
ok((await pg.textContent('#mn')).includes('¿Qué le falta'),'el flujo para registrar pedidos sigue igual');
await pg.screenshot({path:OUT+'1-abastecimiento.png'});
await pg.click('[data-a="pushon"]');await W(pg,800);
const s=Object.values(DB.subs);ok(s.length===1&&s[0].perfil==='u1'&&s[0].p256dh==='BPrueba','al activar, se guarda la suscripción de ESTE celular para la cuenta (u1)');
ok(await pg.evaluate(()=>window.__key&&window.__key.length===65),'usa la clave pública VAPID de VIYEDI (65 bytes)');
ok((await pg.textContent('#mn')).includes('Activadas en este celular'),'muestra «✅ Activadas en este celular»');
// configuración
await pg.click('[data-a="pushcfg"]');await W(pg,600);let t=await pg.textContent('#dr');
ok(t.includes('Pedido nuevo')&&t.includes('Recordatorio diario')&&(await pg.inputValue('#pchora'))==='11:30','configuración: por sucursal y recordatorio con 11:30 por defecto');
ok(t.includes('no le llega: sin Abastecimiento en esta sucursal'),'avisa a quién no le llegaría (sin permiso o sin esa sucursal)');
await pg.check('[data-pca="b1"][value="u3"]');await pg.check('[data-pca="b1"][value="u1"]');await pg.check('[data-pcr][value="u3"]');await pg.check('[data-pcr][value="u4"]');await pg.check('[data-pcr][value="u5"]');await pg.fill('#pchora','12:15');
await pg.screenshot({path:OUT+'2-config.png',fullPage:false});
await pg.click('[data-a="pushsave"]');await W(pg,600);
ok(JSON.stringify(DB.conf.abs)==='{"b1":["u1","u3"]}'&&DB.conf.rec.hora==='12:15'&&DB.conf.rec.users.slice().sort().join()==='u3,u4,u5'&&DB.conf.rec.on===true,'se guarda: La Pampa → Victor y Yessi; recordatorio 12:15 para Yessi, Diego y Luna');
ok(await pg.evaluate(()=>{const u=S.users.find(x=>x.id==='u3');return JSON.stringify(u.perms)==='{"abs":["pedir"]}'&&JSON.stringify(u.scope)==='["b1"]'}),'elegir destinatarios no cambia permisos ni sucursales');
// aviso con la app cerrada
const other=await ctx.newPage();await other.goto('about:blank');const cdp=await ctx.newCDPSession(other);await cdp.send('ServiceWorker.enable');let regId=null;cdp.on('ServiceWorker.workerRegistrationUpdated',e=>{(e.registrations||[]).forEach(r=>{if(r.scopeURL.includes('localhost:8881'))regId=r.registrationId})});await W(pg,600);
await pg.close();await W(other,500);
ok(ctx.pages().every(p=>!p.url().includes('localhost:8881')),'VIYEDI cerrada (no queda ninguna pantalla abierta)');
await cdp.send('ServiceWorker.deliverPushMessage',{origin:'http://localhost:8881',registrationId:regId,data:JSON.stringify({t:'VIYEDI Control',b:'Abastecimiento · La Pampa: nuevo pedido registrado. Hay 3 solicitudes pendientes',u:'./?ab=b1&abd=2026-12-12#abastecimiento',tag:'abs:ab-b1-2026-12-12'})}).catch(e=>console.log('CDP',e.message));
await W(other,1500);
const p2=await ctx.newPage();await p2.goto('http://localhost:8881/sw.js');const N=await p2.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration('/');const L=r?await r.getNotifications():[];return L.map(n=>({t:n.title,b:n.body,u:n.data&&n.data.u,tag:n.tag}))});
ok(N.length===1&&N[0].b.includes('Hay 3 solicitudes pendientes')&&N[0].t==='VIYEDI Control','con la app cerrada, el aviso aparece: «'+(N[0]||{}).b+'»');
ok(N[0]&&N[0].u.includes('ab=b1'),'el aviso lleva a Abastecimiento de La Pampa');
await p2.close();
// tocar el aviso: abre esa dirección
const p3=await ctx.newPage();await p3.goto('http://localhost:8881/?ab=b2&abd=2026-12-12#abastecimiento');await W(p3,1500);
const ab=await p3.evaluate(()=>({br:AB.br,d:AB.date,url:location.href}));ok(ab.d==='2026-12-12'&&!ab.url.includes('ab=')&&ab.url.endsWith('#abastecimiento'),'al abrir desde el aviso: Abastecimiento en la fecha del pedido ('+ab.br+' '+ab.d+')');
// iPhone sin agregar a la pantalla de inicio
const ci=await b.newContext({...devices['iPhone 13']});await ci.route('https://ocduttkmlsnzrydrxwgb.supabase.co/**',rt=>ctx._routes?0:0);
const pi=await ci.newPage();await pi.goto('http://localhost:8881/?local');await W(pi,600);const io=await pi.evaluate(()=>{H.pushios();return document.querySelector('#dr').textContent});
ok(io.includes('Agregar a pantalla de inicio')&&io.includes('Compartir')&&io.includes('Activar notificaciones'),'iPhone: explica cómo agregar VIYEDI a la pantalla de inicio para poder activar los avisos');
ok(await pi.evaluate(()=>pushIOS()),'iPhone en Safari (sin agregar) se detecta');await pi.screenshot({path:OUT+'3-iphone.png'});
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
