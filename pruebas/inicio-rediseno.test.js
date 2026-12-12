const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
// Rediseño de Inicio (12/12): «Operación diaria», selector de sucursal, prioridad, accesos, íconos y movimiento. Datos ficticios.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/vendor/')?ROOT+q.url.split('?')[0]:ROOT+'/index.html';r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8921);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+'],colorScheme:'dark'});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
const login=async(u)=>{await pg.fill('#lu',u);await pg.press('#lu','Enter');await W(pg);await pg.fill('#lp','Prueba-Local-2026');await pg.press('#lp','Enter');await W(pg,700)};
const logout=async()=>{await pg.evaluate(()=>{close();location.hash=''});await W(pg);await pg.click('[data-a="menu"]');await pg.click('#sd [data-a="out"]');await W(pg)};
const rows=()=>pg.$$eval('#hbody .hprio b, #hbody .hrow b',L=>L.map(e=>e.textContent.trim()));
await pg.goto('http://localhost:8921/?local');
await pg.evaluate(()=>{const t=new Date(Date.now()-4*3600e3).toISOString().slice(0,10);localStorage.clear();const P='Prueba-Local-2026';localStorage.setItem('viyedi-control-v1',JSON.stringify({me:null,cfg:{mig2:1},
 users:[{id:'u1',name:'Victor',user:'victor28',profile:'Propietario',status:'Activo',scope:'all',perms:{},root:1,pw:P},
 {id:'u3',name:'Yessi',user:'yessi',profile:'Gerencia',status:'Activo',scope:['b1'],perms:{rec:['ver','crear','precio'],disp:['ver','editar'],cli:['ver','cobrar'],abs:['pedir'],prov:['ver','registrar']},pw:P},
 {id:'u5',name:'Luna',user:'luna',profile:'Administración y Contabilidad',status:'Activo',scope:'all',perms:{disp:['ver','registrar'],live:['ver','registrar'],abs:['pedir']},pw:P}],
 pref:[{id:'u5',home:['abs','pf','rep','live']}],
 br:[{id:'b1',name:'La Pampa',on:1},{id:'b2',name:'Cotoca',on:1},{id:'b3',name:'Retoño',on:1}],wk:[],as:[],sh:[],adv:[],dsc:[],live:[],aud:[],nt:[],pr:[{id:'p',date:t,br:'all',price:19}],wd:[],pay:[],rc:[],
 cl:[{id:'c1',name:'Rosi',br:'b1',st:'Aprobado'},{id:'c2',name:'Mimí',br:'b1',st:'Aprobado'},{id:'c3',name:'Tito',br:'b1',st:'Aprobado'},{id:'c4',name:'Lupe',br:'b2',st:'Aprobado'}],
 rp:[{id:'l1',date:t,br:'b1',cl:'c1',cn:'Rosi',pide:3,aj:[],cobs:[{id:'k1',st:'pend',cu:1,cl:'c1',cn:'Rosi',br:'b1',date:t,dps:['d1'],w:[48],cj:2}]},{id:'l2',date:t,br:'b1',cl:'c2',cn:'Mimí',pide:2,aj:[]},{id:'l3',date:t,br:'b1',cl:'c3',cn:'Tito',pide:1,aj:[]},{id:'l4',date:t,br:'b2',cl:'c4',cn:'Lupe',pide:2,aj:[]}],
 dp:[{id:'d1',date:t,br:'b1',dt:'cli',cl:'c1',boxes:2,kg:48,w:[48],rp:'l1'}]}))});
await pg.reload();await W(pg,500);
// ===== Víctor (administrador) =====
await login('victor28');let t=await pg.textContent('.opd');
ok(t.includes('Operación diaria')&&t.includes('Victor · Todas las sucursales')&&!t.includes('Todo listo'),'Víctor: «Operación diaria» · «Victor · Todas las sucursales», sin eslogan');
ok(JSON.stringify(await pg.$$eval('.hchip',L=>L.map(e=>e.textContent)))==='["Cotoca","La Pampa","Retoño"]','selector: Cotoca, La Pampa, Retoño');
await pg.click('.hchip[data-i="b1"]');await W(pg,400);t=await pg.textContent('.hprio');
ok(t.includes('PRIORIDAD · LA PAMPA')&&t.includes('Reparto de hoy')&&t.includes('3 entregas pendientes')&&t.includes('Abrir'),'prioridad: Reparto de hoy · La Pampa · «3 entregas pendientes» (dato real del día)');
let R=await rows();ok(R.slice(0,5).join('|')==='Reparto de hoy|Anotar nota de remisión|Abastecimiento|Peso del pollo faenado|Despacho a sucursal','orden: Reparto, Anotar nota, Abastecimiento, Peso faenado, Despacho ('+R.join(', ')+')');
ok(R.length>5,'no se eliminan otros accesos disponibles ('+R.length+')');
await pg.screenshot({path:SAL+'rediseno-victor-noche.png'});
ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&innerWidth<=330),'celular angosto (320): nada se sale de la pantalla ('+await pg.evaluate(()=>document.documentElement.scrollWidth+' / '+innerWidth)+')');
ok(await pg.$eval('.hchip.on',e=>e.getBoundingClientRect().height<50),'«La Pampa» entra en una línea en su botón');
const antes=await pg.evaluate(()=>JSON.stringify([S.rp,S.dp,S.cl,S.pay,S.rc]));
await pg.click('.hchip[data-i="b2"]');await W(pg,400);t=await pg.textContent('.hprio');
ok(t.includes('PRIORIDAD · COTOCA')&&t.includes('1 entrega pendiente'),'al elegir Cotoca: prioridad y conteo de Cotoca («1 entrega pendiente»)');
ok(await pg.evaluate(()=>!!document.querySelector('#hbody.hsw')&&!document.querySelector('.opd.hin')),'al cambiar de sucursal la transición es solo del contenido');
await pg.click('.hchip[data-i="b3"]');await W(pg,300);ok((await pg.textContent('.hprio')).includes('Sin pedidos cargados hoy'),'Retoño sin pedidos: lo dice, sin inventar números');
ok(await pg.evaluate(a=>JSON.stringify([S.rp,S.dp,S.cl,S.pay,S.rc])===a,antes),'cambiar de sucursal no cambia ni duplica datos');
await pg.click('.hchip[data-i="b1"]');await W(pg,300);await pg.click('.hprio');await W(pg,500);
ok(await pg.evaluate(()=>location.hash==='#reparto'&&RV.br==='b1'),'«Abrir» lleva a Reparto de La Pampa');
await pg.evaluate(()=>{location.hash=''});await W(pg,500);ok(await pg.evaluate(()=>!!document.querySelector('.opd.hin')),'al volver a Inicio aparece suave (una vez)');
await pg.evaluate(()=>render());await W(pg,100);ok(await pg.evaluate(()=>!document.querySelector('.opd.hin')&&!document.querySelector('#hbody.hsw')),'al refrescar no se anima de nuevo');
// menú
await pg.click('[data-a="menu"]');await W(pg,400);const M=await pg.$$eval('#sd .nv',L=>L.map(e=>e.textContent.trim()));
ok(M[0].startsWith('🏠')&&M.some(x=>/🔀🚛Logística/.test(x))&&M.some(x=>/🕒📋Jornadas/.test(x))&&M.some(x=>/🗓️🪙Semana de pago/.test(x))&&M.some(x=>/🔑👤Usuarios/.test(x))&&M.some(x=>/📜✅Auditoría/.test(x))&&M.some(x=>/📈📋Reportes/.test(x))&&M.some(x=>/🧹🗑️Papelera/.test(x))&&M.some(x=>/🚚Reparto/.test(x)),'menú con los íconos elegidos (01A, 04C, 06B, 07C, 14B, 15C, 17B, 18C; Reparto conserva el camión)');
await pg.screenshot({path:SAL+'rediseno-menu.png'});await pg.click('[data-a="menu"]').catch(()=>{});await W(pg,300);
const icons=await pg.evaluate(()=>Object.fromEntries(HOME_ALL().map(x=>[x.k,x.ic.replace(/<[^>]+>/g,'')])));
ok(icons.rep==='🗺️📍'&&icons.live==='📄🐔'&&icons.pollo==='🐔'&&icons.sem==='🗓️🪙'&&icons.dp==='🏪📤'&&icons.jnew==='🗓'&&icons.pay==='💵'&&icons.abs==='📦'&&icons.cob==='💳'&&icons.pf==='⚖️','atajos: 19C, 20B, 21=05, 32=07C, 33B; 26 y 27 sin cambio');
ok(await pg.evaluate(()=>!/background/.test(getComputedStyle(document.querySelector('.ic2')).cssText)&&getComputedStyle(document.querySelector('.hri')).backgroundColor==='rgba(0, 0, 0, 0)'),'los íconos no llevan fondos nuevos');
await logout();
// ===== Luna: orden personalizado guardado =====
await login('luna');R=await rows();ok(R[0]==='Abastecimiento'&&R[1]==='Peso del pollo faenado','se respeta el orden que Luna guardó ('+R.slice(0,4).join(', ')+')');await logout();
// ===== Yessi (La Pampa) =====
await login('yessi');ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Yessi en celular angosto: nada se sale de la pantalla');t=await pg.textContent('.opd');ok(t.includes('Yessi · Gerente de La Pampa'),'Yessi: «Yessi · Gerente de La Pampa»');
ok(JSON.stringify(await pg.$$eval('.hchip',L=>L.map(e=>e.textContent)))==='["La Pampa"]','Yessi ve solo «La Pampa»');
t=await pg.textContent('.hprio');ok(t.includes('PRIORIDAD · LA PAMPA')&&t.includes('Cuaderno del día')&&t.includes('1 cliente por revisar'),'prioridad: Cuaderno del día · «1 cliente por revisar»');
R=await rows();ok(R.slice(0,5).join('|')==='Cuaderno del día|Recibos|Abastecimiento|Calculadora de precio|Pagos a proveedores','Yessi: Cuaderno, Recibos, Abastecimiento, Calculadora, Pagos a proveedores');
await pg.evaluate(()=>H.hbr('b2'));await W(pg,300);ok((await pg.textContent('.hprio')).includes('LA PAMPA')&&!(await pg.textContent('#mn')).includes('Cotoca'),'aunque se fuerce Cotoca, sigue en La Pampa y no ve datos de otras sucursales');
await pg.screenshot({path:SAL+'rediseno-yessi-noche.png'});
await pg.emulateMedia({colorScheme:'light'});await pg.evaluate(()=>{document.documentElement.removeAttribute('data-theme');UI.theme='light';applyUI&&applyUI();render()});await W(pg,300);
ok(await pg.evaluate(()=>getComputedStyle(document.body).backgroundColor!=='rgb(18, 22, 20)'),'modo día también funciona');await pg.screenshot({path:SAL+'rediseno-yessi-dia.png'});
await logout();
// ===== movimiento reducido y tablet =====
const c2=await b.newContext({storageState:await ctx.storageState(),viewport:{width:820,height:1180},deviceScaleFactor:1,reducedMotion:'reduce'});const p2=await c2.newPage();await p2.goto('http://localhost:8921/?local');await W(p2,500);
await p2.fill('#lu','victor28');await p2.press('#lu','Enter');await W(p2);await p2.fill('#lp','Prueba-Local-2026');await p2.press('#lp','Enter');await W(p2,700);
ok(await p2.evaluate(()=>getComputedStyle(document.querySelector('.opd')).animationName==='none'),'con «reducir movimiento» no hay animación');
ok(await p2.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'tablet: sin desborde horizontal');await p2.screenshot({path:SAL+'rediseno-tablet.png'});await c2.close();
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
