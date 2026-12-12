const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8796);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext(devices['Galaxy S9+'])).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
let dlg='Ramiro';pg.on('dialog',d=>d.accept(dlg));
await pg.goto('http://localhost:8796/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
const id=n=>pg.evaluate(n=>S.wk.find(w=>w.name===n).id,n);
await pg.evaluate(()=>location.hash='jornadas');await W(pg,400);await pg.click('#mn [data-a="jnew"]');await W(pg);await pg.click('#dr [data-a="pzman"]');await W(pg);
await pg.fill('#dr [data-pz="date"]','2026-11-23');await pg.dispatchEvent('#dr [data-pz="date"]','change');await W(pg);
ok(!(await pg.$('#dr [data-pz="t"]')),'al abrir no aparecen todos los trabajadores esperando');
const opts=await pg.$$eval('#dr [data-pz="add"] option',o=>o.map(x=>x.textContent));ok(opts.includes('Dadeiva')&&opts.some(t=>t.includes('Trabajador por un día'))&&!opts.includes('Yesenia'),'«Seleccionar trabajador» lista producción + «Trabajador por un día»');
const dad=await id('Dadeiva');await pg.selectOption('#dr [data-pz="add"]',dad);await W(pg);
ok(await pg.evaluate(()=>document.activeElement.dataset.pz==='t'),'al elegirlo, el cursor queda en su 1.er tiempo');
ok((await pg.getAttribute(`#dr [data-pz="t"][data-w="${dad}"][data-j="0"]`,'placeholder'))==='1.er tiempo'&&(await pg.getAttribute(`#dr [data-pz="t"][data-w="${dad}"][data-j="1"]`,'placeholder'))==='2.º tiempo','casillas «1.er tiempo», «2.º tiempo»');
for(const n of ['182','96','77']){await pg.keyboard.type(n);await pg.keyboard.press('Enter');await W(pg,80)}
ok((await pg.getAttribute(`#dr [data-pz="t"][data-w="${dad}"][data-j="2"]`,'placeholder'))==='3.er tiempo','aparece solo el «3.er tiempo»');
await pg.keyboard.press('Enter');await W(pg,100);ok(await pg.evaluate(()=>document.activeElement.dataset.pz==='add'),'«Siguiente» en casilla vacía vuelve a «Seleccionar trabajador»');
ok((await pg.$$eval('#dr [data-pz="add"] option',o=>o.map(x=>x.textContent))).every(t=>t!=='Dadeiva'),'quien ya está cargado no se repite en la lista');
// trabajador por un día
await pg.selectOption('#dr [data-pz="add"]','__ev');await W(pg,400);
const ram=await pg.evaluate(()=>S.wk.find(w=>w.name==='Ramiro'));ok(ram&&ram.ev===1&&ram.areas.join()==='prod','«Ramiro» queda como trabajador por un día');
ok(await pg.evaluate(()=>document.activeElement.dataset.w)===ram.id,'y queda listo para escribir sus tiempos');
await pg.keyboard.type('40');await pg.keyboard.press('Enter');await pg.keyboard.type('20');
await pg.screenshot({path:OUT+'t-1-tiempos.png'});
// quitar una fila
await pg.selectOption('#dr [data-pz="add"]',await id('Miguel'));await W(pg);await pg.click(`#dr [data-a="pzrm"][data-i="${await id('Miguel')}"]`);await W(pg);ok(!(await pg.$(`#dr [data-pz="t"][data-w="${await id('Miguel')}"]`)),'✕ quita a alguien agregado por error');
await pg.selectOption('#dr [data-pz="chw"][data-i="0"]',await id('Marcelo'));await pg.selectOption('#dr [data-pz="maw"][data-i="0"]',await id('Macayo'));await W(pg);
ok((await pg.textContent('#pzs')).includes('Total pelado: 415'),'total pelado 355 + 60 = 415');
await pg.click('#dr [data-a="pzok"]');await W(pg,800);
const sh=await pg.evaluate(()=>S.sh.filter(x=>!x.void&&x.date==='2026-11-23').map(x=>S.wk.find(w=>w.id===x.worker).name+':'+x.act+':'+x.qty).sort());
ok(sh.join()==='Dadeiva:Pelador:355,Macayo:Matador:415,Marcelo:Champador:415,Ramiro:Pelador:60','cargado: '+sh.join(', '));
// planilla: Ramiro aparece en esa semana y cobra; no en otra semana
const enSemana=await pg.evaluate(()=>{VS.wd='2026-11-23';const r=weekRows().find(x=>x.n==='Ramiro');VS.wd='2026-12-07';const otra=prodW().some(w=>w.name==='Ramiro');return{pago:r&&r.g,otra}});
ok(enSemana.pago===36&&!enSemana.otra,'Ramiro cobra en su semana (60 × 0,60 = Bs 36) y no aparece en otras semanas');
// si vuelve, no se duplica
await pg.evaluate(()=>location.hash='jornadas');await W(pg,400);await pg.click('#mn [data-a="jnew"]');await W(pg);await pg.click('#dr [data-a="pzman"]');await W(pg);
ok((await pg.$$eval('#dr [data-pz="add"] option',o=>o.map(x=>x.textContent))).includes('Ramiro (por un día)'),'si vuelve, aparece en la lista como «Ramiro (por un día)»');
dlg='ramiro';await pg.selectOption('#dr [data-pz="add"]','__ev');await W(pg,300);ok((await pg.evaluate(()=>S.wk.filter(w=>nrm(w.name)==='ramiro').length))===1,'escribir el nombre otra vez no lo duplica');
await pg.click('#dr .x');await W(pg);await pg.evaluate(()=>location.hash='trabajadores');await W(pg,400);ok((await pg.textContent('#mn')).includes('por un día'),'en Trabajadores figura con la marca «por un día»');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
