// Semana de pago con fechas elegidas (desde–hasta), «Marcar como pagada» y aviso de días ya pagados. Datos inventados, modo local.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8946);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7'],acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[],vistos=[];pg.on('dialog',d=>{vistos.push(d.message());const a=dlg.shift();a===false?d.dismiss():d.accept()});
await pg.goto('http://localhost:8946/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg,400);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,200);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
// Trabajadora inventada: pela 100 pollos por día del 13/12 al 27/12 (Bs 60 por día − Bs 5 de limpieza = Bs 55 por día)
await pg.evaluate(()=>{S.wk.push({id:'wP',name:'Pela Prueba',type:'prod',br:'',on:1});for(let d='2026-12-13';d<='2026-12-27';d=addD(d,1))S.sh.push({id:'s'+d,date:d,worker:'wP',act:'Pelador',qty:100,trips:[100],note:'',by:'Prueba'});
 S.adv.push({id:'a1',date:'2026-12-25',time:'10:00',worker:'wP',amount:20,kind:'Efectivo',detail:'adelanto de prueba',br:S.br[0].id,by:'Prueba'},{id:'a2',date:'2026-12-26',time:'10:00',worker:'wP',amount:30,kind:'Efectivo',detail:'otro adelanto',br:S.br[0].id,by:'Prueba'});
 save();VS.wd='2026-12-16';location.hash='semana'});await W(pg,600);
const sem=()=>pg.evaluate(()=>{const P=spCur(),r=weekRows().find(x=>x.n==='Pela Prueba');return{a:P.a,b:P.b,n:P.ds.length,pag:!!(P.rec&&P.rec.st==='pagada'),net:r?r.net:null,adv:r?r.a:null}});
const hdr=()=>pg.textContent('#mn .hd').then(t=>t.replace(/\s+/g,' '));
let s=await sem();ok(s.a==='2026-12-13'&&s.b==='2026-12-19'&&s.n===7&&s.net===385,'sin tocar nada: domingo 13/12 a sábado 19/12, 7 días × Bs 55 = Bs 385 '+JSON.stringify(s));
ok((await hdr()).includes('13/12/2026 → 19/12/2026')&&(await hdr()).includes('Pago: martes 22/12/2026'),'arriba dice la semana y el pago del martes siguiente: '+(await hdr()).slice(0,90));
// 1) marcar como pagada
dlg.push(true);await pg.click('[data-a="sppay"]');await W(pg);
ok(vistos.pop().includes('¿Marcar como pagada la semana del 13/12/2026 al 19/12/2026 (7 días)?'),'pide confirmar antes de marcar como pagada');
s=await sem();ok(s.pag&&(await hdr()).includes('Pagada'),'queda marcada «✅ Pagada»');
ok((await pg.textContent('#mn')).includes('Semana pagada · la marcó Victor'),'dice quién la marcó y cuándo');
ok(!(await pg.$('[data-a="spedit"]'))&&!!(await pg.$('[data-a="spunpay"]')),'una semana pagada no se cambia de fechas (primero hay que quitar la marca)');
// 2) semana siguiente y elegir fechas que pisan días pagados
await pg.click('[data-a="wk"][data-i="1"]');await W(pg);s=await sem();ok(s.a==='2026-12-20'&&s.b==='2026-12-26','▶ pasa a la semana siguiente: 20/12 al 26/12');
await pg.click('[data-a="spedit"]');await W(pg);
await pg.fill('#spa','2026-12-18');await pg.fill('#spb','2026-12-25');await W(pg);
let w=(await pg.textContent('#spw')).replace(/\s+/g,' ');
ok(w.includes('Los días 18/12/2026 y 19/12/2026 ya están pagados en la semana del 13/12/2026 al 19/12/2026')&&w.includes('la marcó como pagada Victor'),'avisa al elegir las fechas: «'+w.slice(0,170)+'»');
ok(w.includes('8 días')&&w.includes('pago: martes 29/12/2026'),'dice cuántos días son y el día de pago');
await pg.screenshot({path:SAL+'semana-fechas-aviso.png'});
dlg.push(false);await pg.click('[data-a="spok"]');await W(pg);ok(vistos.pop().includes('ya están pagados'),'al guardar vuelve a avisar y pide confirmar');
ok(await pg.evaluate(()=>!(S.sp||[]).some(p=>p.a==='2026-12-18')),'si se cancela, no se guarda nada');
dlg.push(true);await pg.click('[data-a="spok"]');await W(pg);
s=await sem();ok(s.a==='2026-12-18'&&s.b==='2026-12-25'&&s.n===8,'guardado: semana del 18/12 al 25/12 (8 días)');
ok(s.net===8*55-20&&s.adv===20,'cuenta los 8 días (Bs 440) y solo el adelanto del 25/12 (Bs 20), no el del 26/12: '+s.net);
ok(await pg.$$eval('.dsk table.mx thead th',t=>t.length)===8+3,'la planilla muestra 8 columnas de días');
const aviso=(await pg.textContent('#mn')).replace(/\s+/g,' ');ok(aviso.includes('Ojo: Los días 18/12/2026 y 19/12/2026 ya están pagados'),'en la semana queda el aviso a la vista');
ok(await pg.evaluate(()=>S.aud.some(a=>a.act==='Cambió las fechas de la semana de pago'&&a.det.includes('incluye días ya pagados'))),'queda en Auditoría');
await pg.screenshot({path:SAL+'semana-fechas-semana.png'});
// 3) PDF de la semana con las fechas elegidas
const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:20000}),pg.evaluate(()=>semPdf())]);const f=SAL+'semana-fechas.pdf';await dl.saveAs(f);
const txt=execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8'});ok(txt.includes('Semana: 18/12/2026 al 25/12/2026')&&txt.includes('Pago: martes 29/12/2026'),'el PDF usa las fechas elegidas');
// 4) validaciones
await pg.click('[data-a="wk"][data-i="1"]');await W(pg);s=await sem();ok(s.a==='2026-12-26'&&s.b==='2026-12-26','▶ después de 18–25: queda el sábado 26/12 hasta que empieza la semana normal');
await pg.click('[data-a="spedit"]');await W(pg);await pg.fill('#spa','2026-12-27');await pg.fill('#spb','2026-12-20');await W(pg);ok((await pg.textContent('#spw')).includes('«Hasta» tiene que ser'),'«Hasta» antes de «Desde»: avisa');
await pg.fill('#spa','2026-12-26');await pg.fill('#spb','2027-01-15');await W(pg);ok((await pg.textContent('#spw')).includes('hasta 14 días'),'más de 14 días: avisa');
await pg.fill('#spa','2026-12-24');await pg.fill('#spb','2026-12-31');await W(pg);ok((await pg.textContent('#spw')).includes('Se pisa con otra semana guardada sin pagar: del 18/12/2026 al 25/12/2026'),'si pisa otra semana guardada sin pagar: no deja');
await pg.click('[data-a="spok"]');await W(pg);ok(await pg.evaluate(()=>spL().length===2),'y no guarda');await pg.click('#dr [data-a="close"]');await W(pg);
// 5) ◀ vuelve a la semana pagada; quitar la marca
await pg.click('[data-a="wk"][data-i="-1"]');await W(pg);await pg.click('[data-a="wk"][data-i="-1"]');await W(pg);s=await sem();ok(s.a==='2026-12-13'&&s.pag,'◀ ◀ vuelve a la semana pagada del 13/12');
dlg.push(true);await pg.click('[data-a="spunpay"]');await W(pg);s=await sem();ok(!s.pag&&!!(await pg.$('[data-a="spedit"]')),'«Quitar marca de pagada» (con confirmación): se puede volver a cambiar');
await pg.click('[data-a="wk"][data-i="1"]');await W(pg);ok(!(await pg.textContent('#mn')).includes('Ojo:'),'sin la marca, la semana 18–25 ya no avisa');
// 6) volver a la semana normal
dlg.push(true);await pg.click('[data-a="spedit"]');await W(pg);await pg.click('[data-a="spdef"]');await W(pg);s=await sem();ok(s.a==='2026-12-13'||s.a==='2026-12-20','«Volver a la semana normal» quita las fechas elegidas: '+s.a+' al '+s.b);
ok(await pg.evaluate(()=>S.sh.length===15&&S.adv.length===2),'no se borra ninguna jornada ni adelanto');
// 7) se guarda en el celular (y viaja a la nube con el resto)
await pg.reload();await W(pg,800);ok(await pg.evaluate(()=>(S.sp||[]).length===2&&SB_COLS.includes('sp')),'las semanas guardadas siguen después de recargar y se suben a la nube');
await pg.setViewportSize({width:320,height:700});await pg.evaluate(()=>{VS.wd='2026-12-16';render()});await W(pg);ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=322),'a 320 px no se sale de la pantalla');
ok(!errs.length,'sin errores '+errs.join(' | '));await b.close();srv.close()})().catch(e=>{console.log('FAIL error: '+e.message);process.exitCode=1;srv.close();process.exit(1)});
