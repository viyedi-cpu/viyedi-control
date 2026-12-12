// Prueba local (sin nube, datos ficticios): nota de Pollo Vivo del 8/12 y pesada del 9/12.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const D=SAL+'pfn/';fs.mkdirSync(D,{recursive:true});
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8851);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=250)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({...devices['Pixel 7'],acceptDownloads:true})).newPage();const errs=[],net=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('request',r=>{if(r.url().includes('supabase'))net.push(r.url())});pg.on('dialog',d=>d.accept());
await pg.goto('http://localhost:8851/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg,400);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,200);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
// notas ficticias: la del 8 (el lote) y otra del 9 con otro precio (para comprobar que NO se busca por fecha)
await pg.evaluate(()=>{S.live.push({id:'N8',date:'2026-12-08',time:'07:00',ticket:'000808',farm:'Granja Ficticia',driver:'X',birds:1000,gross:7450,tare:4780,price:14,by:'V'},{id:'N9',date:'2026-12-09',time:'07:00',ticket:'000909',farm:'Otra Ficticia',driver:'Y',birds:500,gross:3000,tare:1800,price:99,by:'V'});save();location.hash='logistica'});await W(pg,400);
const nuevo=async(date,kgs,q,precio)=>{await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.fill('#dr [data-pf="date"]',date);await pg.dispatchEvent('#dr [data-pf="date"]','change');await W(pg);
 for(let i=0;i<kgs.length;i++){await pg.click(`#dr [data-pfk="${i}"]`);await pg.keyboard.type(kgs[i]);await pg.keyboard.press('Enter');await W(pg,80)}
 await pg.fill('#dr [data-pf="precio"]',precio);await pg.dispatchEvent('#dr [data-pf="precio"]','change');if(q){await pg.fill('#dr [data-pf="pollos"]',q);await pg.dispatchEvent('#dr [data-pf="pollos"]','change')}await W(pg)};
// ---- 1) sin nota vinculada: venta estimada y aviso ----
await nuevo('2026-12-09',['48,5','49,5'],'600','19');let t=(await pg.textContent('#pftot')).replace(/\s+/g,' ');
ok(t.includes('Plata que debería haber')&&t.includes('Bs 1.710,00')&&t.includes('Falta vincular la nota de Pollo Vivo')&&!t.includes('Margen'),'sin nota: venta estimada Bs 1.710,00 (90 kg × 19) y aviso «Falta vincular la nota…», sin margen');
ok(!t.includes('Bs 99')&&!t.includes('000909'),'no toma sola la nota del mismo día (9/12)');
// ---- 2) vincular la nota del 8 ----
await pg.selectOption('#dr [data-pf="nota"]','N8');await W(pg,300);t=(await pg.textContent('#dr')).replace(/\s+/g,' ');
ok(t.includes('Fecha de la pesada: 09/12/2026')&&t.includes('fecha de la nota: 08/12/2026'),'cada una con su fecha real: pesada 09/12, nota 08/12');
let k=await pg.evaluate(()=>pfCalc({...PF,lines:PF.lines.map(l=>({kg:n2(l.kg),cj:l.cj}))}));console.log('  parte 1:',JSON.stringify({costoPP:k.costoPP,costo:k.costo,venta:k.venta,margen:k.margen}));
ok(Math.abs(k.costoPP-37.38)<1e-9&&k.costo===22428&&k.margen===1710-22428,'costo de la nota del 8: Bs 37.380 ÷ 1000 = Bs 37,38 por pollo × 600 = Bs 22.428 (margen con ESA nota)');
await pg.screenshot({path:D+'1-vinculada.png',fullPage:true});
await pg.click('#dr [data-a="pfok"]');await W(pg,400);await pg.click('#dr [data-a="close"]');await W(pg);
// ---- 3) segunda parte del mismo lote: 400 pollos ----
await nuevo('2026-12-09',['50','47'],'','19');await pg.selectOption('#dr [data-pf="nota"]','N8');await W(pg,300);
ok((await pg.textContent('#dr')).includes('Usar 400 pollos (lo que queda de la nota N.º 000808)'),'segunda parte: ofrece los 400 pollos que quedan de la nota');
await pg.click('#dr [data-a="pfq"]');await W(pg,300);k=await pg.evaluate(()=>pfCalc({...PF,lines:PF.lines.map(l=>({kg:n2(l.kg),cj:l.cj}))}));
ok(k.costo===14952&&k.otros===600&&!k.sobre,'parte 2: 400 × 37,38 = Bs 14.952 (la otra parte usa 600)');
await pg.click('#dr [data-a="pfok"]');await W(pg,400);await pg.click('#dr [data-a="close"]');await W(pg);
const tot=await pg.evaluate(()=>S.pf.filter(x=>x.nota==='N8').map(pfCalc).reduce((a,k)=>a+k.costo,0));ok(Math.abs(tot-37380)<0.01,'las dos partes suman Bs 37.380 = costo de la nota (no se duplica)');
// ---- 4) una tercera parte que se pasa de los pollos de la nota ----
await nuevo('2026-12-09',['20'],'100','19');await pg.selectOption('#dr [data-pf="nota"]','N8');await W(pg,300);t=(await pg.textContent('#pftot')).replace(/\s+/g,' ');
ok(t.includes('Se asignan 1100 pollos y la nota tiene 1000'),'si se asignan más pollos que los de la nota, avisa (no se cuenta el costo de más sin que lo veas)');
await pg.click('#dr [data-a="close"]');await W(pg);
// ---- 5) fechas reales intactas y PDF completo ----
const f=await pg.evaluate(()=>({pf:S.pf.map(x=>x.date),n8:S.live.find(x=>x.id==='N8').date}));ok(f.pf.every(d=>d==='2026-12-09')&&f.n8==='2026-12-08','fechas guardadas: pesadas 09/12, nota 08/12 (no se cambian)');
const pid=await pg.evaluate(()=>S.pf.find(x=>x.nota==='N8'&&x.pollos===600).id);await pg.click(`tr[data-a="pfed"][data-i="${pid}"]`);await W(pg,300);
const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:20000}),pg.click('#dr [data-a="pfpdf"][data-i="dl:c"]')]);await dl.saveAs(D+'completo.pdf');ok(true,'PDF completo generado');
await pg.click('#dr [data-a="close"]');await W(pg);
const sid=await pg.evaluate(()=>S.pf.find(x=>!x.nota)?.id);ok(!sid,'(los pesajes de prueba quedaron vinculados)');
ok(!net.length,'sin conexión a la nube real ('+net.length+' pedidos)');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
