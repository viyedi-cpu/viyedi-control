const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8782);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext(devices['iPhone 13']);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
const st=()=>pg.evaluate(()=>JSON.parse(localStorage.getItem('viyedi-control-v1')));
const login=async(u,pw,first)=>{await pg.fill('#lu',u);await pg.press('#lu','Enter');await W(pg);if(first){await pg.fill('#np1',pw);await pg.fill('#np2',pw);await pg.click('[data-a="npw"]')}else{await pg.fill('#lp',pw);await pg.press('#lp','Enter')}await W(pg,500)};
const logout=async()=>{await pg.evaluate(()=>{location.hash=''});await W(pg);await pg.click('[data-a="menu"]');await pg.click('#sd [data-a="out"]');await W(pg)};
// ---------- 1) Dispositivo con datos previos: Mayra (ejemplo de fábrica) y «Dabeiba» con historial ----------
await pg.goto('http://localhost:8782/?local');await pg.evaluate(()=>{localStorage.clear()});await pg.reload();await W(pg);
await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('viyedi-control-v1'));S.cfg.seed1=0;delete S.cfg.seed1;});
// cargar estado previo simulado antes del registro inicial
await pg.evaluate(()=>{localStorage.setItem('viyedi-control-v1',JSON.stringify({me:null,cfg:{mig2:1},users:[{id:'u1',name:'Victor',user:'victor28',profile:'Propietario',status:'Activo',scope:'all',perms:{},root:1,last:'',pw:'Prueba-Local-2026'}],br:[{id:'b1',name:'La Pampa',on:1},{id:'b2',name:'Cotoca',on:1},{id:'b3',name:'Retoño',on:1}],wk:[{id:'w1',name:'Mayra',type:'tienda',br:'b1'},{id:'wd',name:'Dabeiba',type:'prod',br:''}],as:[],live:[],sh:[{id:'s1',date:'2026-11-30',worker:'wd',act:'Pelador',qty:376,trips:[247,129],by:'Victor'}],adv:[],dsc:[],dp:[],cl:[],pay:[],aud:[],rc:[],pr:[],wd:[]}))});
await pg.reload();await W(pg,500);
let S1=await st();const byN=n=>S1.wk.filter(w=>w.name===n);
ok(S1.cfg.seed1===1,'registro inicial aplicado');
ok(byN('Maira').length===1&&byN('Maira')[0].id==='w1'&&!byN('Mayra').length&&byN('Maira')[0].br==='b3','«Mayra» de ejemplo pasa a ser «Maira» de Retoño (mismo registro, sin duplicar)');
ok(byN('Dadeiva').length===1&&byN('Dadeiva')[0].id==='wd'&&S1.sh[0].worker==='wd','«Dabeiba» pasa a «Dadeiva» y conserva su historial');
const on=S1.wk.filter(w=>w.st==='Habilitado');ok(on.length===15,'15 personas habilitadas ('+on.length+')');
const A=a=>on.filter(w=>w.areas.includes(a)).map(w=>w.name).sort();
ok(A('prod').join()==='Chiqui,Dadeiva,Juana,Macayo,Marcelo,Miguel,Santiago','Producción: 7 → '+A('prod').join(', '));
ok(A('ventas').join()==='Diego,Maira,Nair,Rebeca,Vivi,Yessi','Ventas: 6 → '+A('ventas').join(', '));
ok(A('limp').join()==='Santiago,Yesenia','Limpieza e higiene: 2 → '+A('limp').join(', '));
ok(A('admin').length===1,'Administración y logística: 1 → '+A('admin').join(', '));
ok(byN('Santiago').length===1&&byN('Santiago')[0].areas.join()==='prod,limp','Santiago: un solo registro en Producción + Limpieza');
ok(byN('Yessi')[0].id!==byN('Yesenia')[0].id&&byN('Yessi')[0].br==='b1'&&!byN('Yesenia')[0].br,'Yessi (La Pampa) y Yesenia (limpieza) son personas distintas');
ok(S1.users.length===7,'7 cuentas de usuario ('+S1.users.length+')');
const pend=S1.users.filter(u=>!u.root);ok(pend.every(u=>u.status==='Pendiente de activación'&&!Object.keys(u.perms).length&&u.wk),'las 6 cuentas de ventas: pendientes, sin permisos, vinculadas a su trabajador');
const sc=n=>{const u=S1.users.find(x=>x.name===n);return u.scope.join()};ok(sc('Maira')==='b3'&&sc('Yessi')==='b1'&&sc('Rebeca')==='b2','cada cuenta limitada a su sucursal');
ok(S1.users.filter(u=>u.root).length===1&&S1.users.find(u=>u.root).wk===byN('Víctor')[0]?.id,'Víctor: una sola cuenta raíz, vinculada a su ficha');
ok(!S1.users.some(u=>u.email)&&pend.every(u=>!u.pw),'no se inventaron correos ni contraseñas');
ok(S1.users.filter(u=>!byN('Chiqui').length||true).every(u=>true)&&!S1.users.some(u=>['Macayo','Yesenia','Santiago','Chiqui'].includes(u.name)),'producción y limpieza sin cuenta de usuario');
ok(S1.aud.some(a=>a.act==='Registro inicial de personal'),'el registro inicial queda en Auditoría');
await pg.reload();await W(pg,400);S1=await st();ok(S1.wk.length===15&&S1.users.length===7,'volver a abrir la app no duplica nada ('+S1.wk.length+' fichas, 7 cuentas)');
// ---------- 2) Cuenta pendiente no puede entrar ----------
await pg.fill('#lu','MAIRA01');await pg.press('#lu','Enter');await W(pg);ok(!!(await pg.$('#lu'))&&(await pg.textContent('#toast')).includes('todavía no está activada'),'cuenta pendiente: avisa que no está activada');
// ---------- 3) Victor: trabajadores y activación de Maira ----------
await login('victor28','Prueba-Local-2026');
await pg.evaluate(()=>location.hash='trabajadores');await W(pg,500);const tt=await pg.textContent('#mn');
ok(tt.includes('Personas habilitadas: 15')&&tt.includes('Sin cuenta')&&tt.includes('Pendiente de activación'),'Trabajadores muestra áreas, cuenta y estado');await pg.screenshot({path:OUT+'p-1-trabajadores.png',fullPage:true});
// deshabilitar a Chiqui conserva su ficha
const chiqui=S1.wk.find(w=>w.name==='Chiqui').id;await pg.click(`#mn [data-a="edit"][data-i="wk:${chiqui}"]`);await W(pg);await pg.selectOption('#dr [name="st"]','Deshabilitado');await pg.click('#sv');await W(pg);
S1=await st();ok(S1.wk.find(w=>w.id===chiqui).st==='Deshabilitado','deshabilitar trabajador conserva la ficha');
ok(!(await pg.evaluate(()=>wsel('prod').map(x=>x[1]))).includes('Chiqui'),'deshabilitado no aparece para cargar jornadas nuevas');
// nombre duplicado
await pg.click('#mn [data-a="new"][data-i="wk"]');await W(pg);await pg.fill('#dr [name="name"]','juana');await pg.click('#sv');await W(pg);ok((await st()).wk.length===15,'no deja crear otro trabajador con el mismo nombre');await pg.click('#dr .x');await W(pg);
// pizarra: solo producción; planilla incluye limpieza
const pzN=await pg.evaluate(()=>pzW().map(w=>w.name));ok(pzN.includes('Santiago')&&!pzN.includes('Yesenia')&&!pzN.includes('Chiqui'),'la pizarra lista producción (Santiago sí, Yesenia no, Chiqui deshabilitado no)');
ok((await pg.evaluate(()=>prodW().map(w=>w.name))).includes('Yesenia'),'la planilla semanal incluye a Yesenia (limpieza general se paga por día)');
// activar a Maira con permiso habitual de ver Recibos
const maira=S1.users.find(u=>u.name==='Maira');
await pg.evaluate(()=>location.hash='usuarios');await W(pg,400);ok((await pg.textContent('#mn h1')).includes('Usuarios y permisos'),'módulo «Usuarios y permisos»');
await pg.click(`#mn [data-a="usr"][data-i="${maira.id}"]`);await W(pg);await pg.selectOption('#dr [name="status"]','Activo');await pg.check('#dr [name="p_rec"][value="ver"]');await pg.click('#sv');await W(pg);
// permisos temporales (reemplazo de Diego)
await pg.click(`#mn [data-a="tpu"][data-i="${maira.id}"]`);await W(pg);ok((await pg.textContent('#dr')).includes('Permisos habituales')&&(await pg.textContent('#dr')).includes('Recibos: Ver'),'el panel muestra los permisos habituales');
await pg.click('#dr [data-a="tpn"]');await W(pg);
ok(!(await pg.$('#dr [name="p_usr"]')),'no se pueden dar permisos de Usuarios de forma temporal');
ok(!(await pg.isVisible('#dr [name="until"]')),'la fecha solo aparece si elegís «Hasta una fecha y hora»');
await pg.check('#dr [name="p_disp"][value="ver"]');await pg.check('#dr [name="p_disp"][value="registrar"]');await pg.check('#dr [name="p_rec"][value="crear"]');
await pg.click('#sv');await W(pg);ok(((await st()).tp||[]).length===0,'sin motivo no se guarda');
await pg.fill('#dr [name="why"]','Reemplaza a Diego (enfermo)');await pg.screenshot({path:OUT+'p-2-dar.png'});await pg.click('#sv');await W(pg,500);
S1=await st();const g=S1.tp[0];ok(g&&g.st==='activa'&&g.user===maira.id&&g.perms.disp.join()==='ver,registrar'&&g.until>Date.now(),'autorización temporal creada (hasta hoy 23:59)');
ok(S1.nt.some(n=>n.to===maira.id&&n.msg.includes('Se te otorgaron')),'Maira recibe la notificación');
ok(S1.aud.some(a=>a.act==='Otorgó permisos temporales'&&a.by==='Victor'),'auditoría: quién otorgó');
await pg.screenshot({path:OUT+'p-3-panel.png'});await pg.click('#dr .x');await W(pg);
// ---------- 4) Maira entra con su propia cuenta ----------
await logout();await login('MAIRA01','Maira-2026',true);
ok(!!(await pg.$('.hero'))&&(await pg.textContent('#mn')).includes('Tenés permisos temporales'),'Maira ve en Inicio sus permisos temporales');
ok((await pg.textContent('#ntc'))==='1'||(await pg.textContent('#ntc'))==='1','campana con 1 notificación sin leer');
await pg.screenshot({path:OUT+'p-4-maira.png'});
await pg.click('.top [data-a="ntf"]');await W(pg);ok((await pg.textContent('#dr')).includes('Nueva'),'la notificación aparece como nueva');await pg.click('#dr .x');await W(pg);
ok(((await st()).nt.filter(n=>n.to===maira.id&&!n.read)).length===0,'al abrirla queda como leída');
const nav=await pg.$$eval('#sd [data-a="nav"]',x=>x.map(e=>e.dataset.i));ok(nav.includes('logistica')&&nav.includes('recibos')&&!nav.includes('usuarios')&&!nav.includes('semana'),'Maira solo ve lo autorizado: '+nav.join(', '));
// despacho a su sucursal, a su nombre
await pg.evaluate(()=>location.hash='logistica');await W(pg,400);await pg.click('#mn [data-a="new"][data-i="dp"]');await W(pg);
const brs=await pg.$$eval('#dr [name="br"] option',o=>o.map(x=>x.textContent));ok(brs.join()==='Retoño','solo puede elegir su sucursal (Retoño)');
await pg.fill('#dr [name="boxes"]','12');await pg.click('#sv');await W(pg);
S1=await st();const op=S1.aud.find(a=>a.act==='Creó Despacho');ok(op&&op.by==='Maira'&&op.tp&&op.tp.includes(g.id),'el despacho queda a nombre de Maira y marcado como hecho con permiso temporal');
ok(!(await pg.evaluate(()=>tpMgr(me()))),'Maira no puede darse permisos a sí misma');
// ---------- 5) vencimiento automático ----------
await pg.evaluate(id=>{S.tp.find(x=>x.id===id).until=Date.now()-1000;save()},g.id);
ok(!(await pg.evaluate(()=>can('disp','registrar'))),'al vencer, el permiso deja de valer al instante (control central, no solo botones)');
await pg.evaluate(()=>{tpSweep();render()});await W(pg);S1=await st();
ok(S1.tp[0].st==='vencida'&&S1.nt.some(n=>n.to===maira.id&&n.msg.includes('Terminó')),'se marca vencida y Maira recibe el aviso');
ok(!(await pg.$$eval('#sd [data-a="nav"]',x=>x.map(e=>e.dataset.i))).includes('logistica'),'Maira vuelve a sus permisos habituales (sin Logística)');
ok(S1.aud.some(a=>a.act==='Venció autorización temporal'),'el vencimiento queda en Auditoría');
// ---------- 6) modificar y retirar antes de tiempo ----------
await logout();await login('victor28','Prueba-Local-2026');
await pg.evaluate(()=>location.hash='usuarios');await W(pg,400);await pg.click(`#mn [data-a="tpu"][data-i="${maira.id}"]`);await W(pg);await pg.click('#dr [data-a="tpn"]');await W(pg);
await pg.check('#dr [name="p_disp"][value="ver"]');await pg.selectOption('#dr [name="dur"]','manual');await pg.fill('#dr [name="why"]','Diego sigue de reposo');await pg.click('#sv');await W(pg,500);
S1=await st();const g2=S1.tp.find(x=>x.st==='activa');ok(g2&&g2.until===null,'«Hasta que lo retire» sin fecha de fin');
await pg.click('#dr [data-a="tpe"]');await W(pg);await pg.selectOption('#dr [name="dur"]','fecha');await W(pg,100);ok(await pg.isVisible('#dr [name="until"]'),'al elegir fecha aparece el campo');
await pg.fill('#dr [name="until"]','2026-12-31T18:00');await pg.click('#sv');await W(pg,500);S1=await st();const g2b=S1.tp.find(x=>x.id===g2.id);
ok(g2b.until===Date.parse('2026-12-31T18:00:00-04:00')&&g2b.hist.some(h=>h.act==='Modificó'),'modificar cambia el vencimiento y queda en el historial');
ok(S1.nt.some(n=>n.to===maira.id&&n.msg.includes('Se modificó')),'Maira recibe aviso de modificación');
await pg.click('#dr [data-a="tpr"]');await W(pg);await pg.fill('#dr [name="rwhy"]','Volvió Diego');await pg.click('#sv');await W(pg,500);
S1=await st();ok(S1.tp.find(x=>x.id===g2.id).st==='retirada'&&S1.nt.some(n=>n.to===maira.id&&n.msg.includes('Se retiraron')),'retirar ahora: queda retirada y Maira recibe aviso');
const hist=await pg.textContent('#dr');ok(hist.includes('Historial de autorizaciones')&&hist.includes('Vencida')&&hist.includes('Retirada'),'el historial muestra autorizaciones vencidas y retiradas');
await pg.click('#dr details summary');await W(pg);await pg.screenshot({path:OUT+'p-5-historial.png'});
ok(!(await pg.evaluate(()=>tpMgr(me()))),'nadie se puede dar permisos temporales a sí mismo (ni el administrador)');
await pg.evaluate(()=>location.hash='auditoria');await W(pg,400);ok((await pg.textContent('#mn')).includes('⏱ temporal'),'Auditoría marca lo hecho con permiso temporal');
ok(!errs.length,'sin errores de JavaScript '+errs);await b.close();srv.close()})();
