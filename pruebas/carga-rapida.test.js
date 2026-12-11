const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;const IMG=OUT.replace('scratchpad/','images/1.jpg');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8795);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext(devices['Galaxy S9+'])).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8795/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
const open=async()=>{await pg.evaluate(()=>location.hash='jornadas');await W(pg,400);await pg.click('#mn [data-a="jnew"]');await W(pg);await pg.click('#dr [data-a="pzman"]');await W(pg)};
const id=n=>pg.evaluate(n=>S.wk.find(w=>w.name===n).id,n);
// ===== A) Carga a mano: teclado «Siguiente» =====
await open();await pg.fill('#dr [data-pz="date"]','2026-11-23');await pg.dispatchEvent('#dr [data-pz="date"]','change');await W(pg);
const dad=await id('Dadeiva');await pg.selectOption('#dr [data-pz="add"]',dad);await W(pg);
for(const n of ['182','96','77','59']){await pg.keyboard.type(n);await pg.keyboard.press('Enter');await W(pg,80)}
ok(await pg.$$eval(`#dr [data-pz="t"][data-w="${dad}"]`,x=>x.length)===5,'4 tandas sin tocar ＋: las casillas aparecen solas (queda 1 vacía)');
ok((await pg.textContent('#pzq_'+dad))==='414','Dadeiva suma 414');
await pg.keyboard.press('Enter');await W(pg,80);
const mig=await id('Miguel');
const focusW=await pg.evaluate(()=>S.wk.find(w=>w.id===document.activeElement.dataset.w)?.name);
ok(await pg.evaluate(()=>document.activeElement.dataset.pz==='add'),'«Siguiente» en la casilla vacía vuelve a elegir trabajador');
await pg.screenshot({path:OUT+'r-1-manual.png'});
await pg.click('#dr .x');await W(pg);
// ===== B) Llenar desde texto (como lo escribiría alguien por WhatsApp) =====
await pg.evaluate(()=>{S.pzd=[];save()});await open();
await pg.click('#dr details summary');await W(pg);
await pg.fill('#pztx',`Lunes 23 de Noviembre
Dabeiba = 182+96+77+59 = 414
Miguel 98 55 45 32
*Juana* = 148 + 79 + 62 + 43 = 332
Macayo =
Marcelo = 32+10+16 = 58
Pedrito 10 20
Champo Marcelo
Mato Macayo
Total 1034`);
await pg.click('#dr [data-a="pzpaste"]');await W(pg,500);
const st=await pg.evaluate(()=>({date:PZ.date,tot:PZ.tot,rows:Object.fromEntries(Object.entries(PZ.rows).filter(([k,v])=>v.some(x=>x)).map(([k,v])=>[S.wk.find(w=>w.id===k).name,v.filter(x=>x).join('+')])),ch:PZ.ch.map(r=>S.wk.find(w=>w.id===r.w).name),ma:PZ.ma.map(r=>S.wk.find(w=>w.id===r.w).name)}));
console.log('   ',JSON.stringify(st));
ok(st.date==='2026-11-23','fecha leída: lunes 23 de noviembre → 2026-11-23');
ok(st.rows.Dadeiva==='182+96+77+59'&&st.rows.Miguel==='98+55+45+32'&&st.rows.Juana==='148+79+62+43'&&st.rows.Marcelo==='32+10+16'&&!st.rows.Macayo,'tandas de cada pelador (con «=», con espacios, con negritas)');
ok(st.ch.join()==='Marcelo'&&st.ma.join()==='Macayo'&&st.tot==='1034','champado, matanza y total escrito');
const toast=await pg.textContent('#toast');ok(/Dabeiba → Dadeiva/.test(toast)&&/No encontré: Pedrito/.test(toast),'avisa nombre ajustado (Dabeiba → Dadeiva) y nombre desconocido (Pedrito): '+toast);
const sum=await pg.textContent('#pzs');ok(sum.includes('Total pelado: 1034')&&/champó y pintó 1034/.test(sum)&&/mató 1034/.test(sum)&&!sum.includes('no coincide'),'resumen: 1034 pelados, champado y matanza 1034, total escrito coincide');
await pg.screenshot({path:OUT+'r-2-texto.png'});
await pg.click('#dr [data-a="pzok"]');await W(pg,800);
const sh=await pg.evaluate(()=>S.sh.filter(x=>!x.void&&x.date==='2026-11-23').map(x=>S.wk.find(w=>w.id===x.worker).name+':'+x.act+':'+x.qty).sort());
ok(sh.length===6&&sh.includes('Dadeiva:Pelador:414')&&sh.includes('Marcelo:Champador:1034')&&sh.includes('Macayo:Matador:1034'),'cargado en la planilla: '+sh.join(', '));
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
