const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;const IMG=DATOS+'pizarra-ficticia.jpg';
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8781);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext(devices['iPhone 13'])).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
pg.on('dialog',d=>d.accept());
const st=()=>pg.evaluate(()=>JSON.parse(localStorage.getItem('viyedi-control-v1')));
await pg.goto('http://localhost:8781/?local');await pg.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('viyedi-control-fotos')});await pg.reload();await W(pg);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
await pg.evaluate(()=>{['Dabeiba','Miguel','Juana','Marcelo','Macayo'].forEach((n,i)=>S.wk.push({id:'p'+i,name:n,type:'prod',br:''}));save()});
await pg.evaluate(()=>location.hash='jornadas');await W(pg,500);
// elegir modo
await pg.click('#mn [data-a="jnew"]');await W(pg);
ok(!!(await pg.$('#dr [data-a="pzimg"]'))&&!!(await pg.$('#dr [data-a="pzman"]')),'«Registrar jornada» ofrece «Con imagen» y «Manual»');
ok(!!(await pg.$('#dr [data-a="new"][data-i="sh"]')),'también «Una actividad suelta»');
await pg.screenshot({path:OUT+'b-1-elegir.png'});
// con imagen: abre la galería directamente
const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),pg.click('#dr [data-a="pzimg"]')]);
ok(!!fc,'«Con imagen» abre la galería al instante');await fc.setFiles(IMG);await W(pg,1800);
ok(!!(await pg.$('#dr img[data-a="pzzoom"]')),'aparece la foto en el borrador');
let S1=await st();ok((S1.pzd||[]).length===1&&S1.pzd[0].photo===true,'al cargar la imagen ya queda guardado como borrador');
ok((await pg.textContent('#pzst')).includes('Borrador guardado'),'indica «Borrador guardado»');
await pg.fill('#dr [data-pz="date"]','2026-11-30');await pg.dispatchEvent('#dr [data-pz="date"]','change');await W(pg,600);
const T=async(w,j,v)=>{if(!(await pg.$(`#dr [data-pz="t"][data-w="${w}"]`))){await pg.selectOption('#dr [data-pz="add"]',w);await W(pg,150)}await pg.fill(`#dr [data-pz="t"][data-w="${w}"][data-j="${j}"]`,String(v))};
await T('p0',0,247);await T('p0',1,129);await T('p1',0,147);await W(pg,900);
S1=await st();ok(S1.pzd[0].date==='2026-11-30'&&S1.pzd[0].rows.p0[1]==='129','lo que escribís se guarda solo en el borrador');
await pg.evaluate(()=>document.querySelector('#dr').scrollTo(0,0));await pg.screenshot({path:OUT+'b-2-borrador.png'});
// seguir después
await pg.click('#dr [data-a="close"].btn');await W(pg);
ok((await pg.textContent('#mn')).includes('Borradores pendientes de aceptar (1)'),'Jornadas muestra el borrador pendiente');
ok((await st()).sh.length===0,'todavía no pasó nada a la planilla');
await pg.screenshot({path:OUT+'b-3-pendientes.png'});
await pg.reload();await W(pg,600);
ok((await pg.textContent('#mn')).includes('Borradores pendientes de aceptar (1)'),'el borrador sigue después de cerrar y volver a abrir la app');
await pg.evaluate(()=>location.hash='');await W(pg,400);ok((await pg.textContent('#mn')).includes('borrador(es) de jornada sin aceptar'),'Inicio avisa que hay un borrador sin aceptar');
await pg.evaluate(()=>location.hash='jornadas');await W(pg,400);
// abrir borrador: datos y foto restaurados
await pg.click('#mn [data-a="pzo"]');await W(pg,900);
ok(await pg.inputValue('#dr [data-pz="t"][data-w="p0"][data-j="1"]')==='129'&&await pg.inputValue('#dr [data-pz="date"]')==='2026-11-30','al abrir el borrador están los números y la fecha');
ok(!!(await pg.$('#dr img[data-a="pzzoom"]')),'al abrir el borrador está la foto');
await T('p1',1,76);await T('p2',0,206);await T('p2',1,111);await T('p3',0,50);await T('p3',1,35);
await pg.selectOption('#dr [data-pz="chw"][data-i="0"]','p3');await pg.selectOption('#dr [data-pz="maw"][data-i="0"]','p4');await W(pg);
await pg.click('#dr [data-a="pzok"]');await W(pg,1200);
S1=await st();ok((S1.pzd||[]).length===0,'al aceptar, el borrador desaparece');
const a=S1.sh.filter(x=>!x.void&&x.date==='2026-11-30');ok(a.length===6&&a.find(x=>x.worker==='p3'&&x.act==='Champador').qty===1001,'se cargó en la planilla (6 jornadas, champado 1001)');
ok((S1.pz||[]).some(x=>x.date==='2026-11-30'),'la foto queda asociada al día');
const left=await pg.evaluate(()=>new Promise(ok=>{const r=indexedDB.open('viyedi-control-fotos');r.onsuccess=()=>{const g=r.result.transaction('fotos').objectStore('fotos').getAllKeys();g.onsuccess=()=>ok(g.result)}}));
ok(!left.some(k=>String(k).startsWith('pzd:'))&&left.includes('piz:2026-11-30'),'se limpia la foto del borrador y queda la del día ('+left.join(', ')+')');
// manual + descartar
await pg.evaluate(()=>location.hash='jornadas');await W(pg,400);await pg.click('#mn [data-a="jnew"]');await W(pg);await pg.click('#dr [data-a="pzman"]');await W(pg);
ok((await pg.textContent('#dr .dh')).includes('Jornada manual'),'«Manual» abre el borrador sin pedir foto');
await pg.fill('#dr [data-pz="date"]','2026-12-01');await pg.dispatchEvent('#dr [data-pz="date"]','change');await T('p0',0,100);await W(pg,900);
await pg.click('#dr [data-a="close"].btn');await W(pg);ok((await st()).pzd.length===1,'borrador manual guardado');
await pg.click('#mn [data-a="pzx"]');await W(pg,400);S1=await st();ok(S1.pzd.length===0&&!S1.sh.some(x=>x.date==='2026-12-01'),'«Descartar» borra el borrador sin tocar la planilla');
ok(S1.aud.some(x=>x.act==='Descartó borrador de jornada'),'el descarte queda en Auditoría');
// abrir manual y cerrar sin escribir nada no crea borrador
await pg.click('#mn [data-a="jnew"]');await W(pg);await pg.click('#dr [data-a="pzman"]');await W(pg);await pg.click('#dr .x');await W(pg);ok(((await st()).pzd||[]).length===0,'si no escribís nada, no queda borrador vacío');
ok(!errs.length,'sin errores de JavaScript '+errs);await b.close();srv.close()})();
