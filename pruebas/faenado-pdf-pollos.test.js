const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=SAL;
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8830);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=250)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+'],acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('http://localhost:8830/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg,500);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
await pg.evaluate(()=>{S.live.push({id:'L1',date:today(),ticket:'1',farm:'Granja',driver:'x',birds:1000,gross:2929.6,tare:638.1,price:13.5,by:'V'});save();location.hash='logistica'});await W(pg,400);
await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);
const W25=[45,48.5,42,46.5,50,43,47.5,44,49,40.5,46,45.5,48,41,47,44.5,49.5,43.5,46,42.5,50,45,48.5,41.5,44];
for(let i=0;i<W25.length;i++){await pg.click(`#dr [data-pfk="${i}"]`);await pg.keyboard.type(String(W25[i]).replace('.',','));await pg.keyboard.press('Enter');await W(pg,60)}
let t=await pg.textContent('#pftot');ok(t.includes('25 pesadas')&&t.includes('50')&&t.includes('1138,5 kg')&&t.includes('100 kg')&&t.includes('1038,5 kg'),'el ejemplo: 25 pesadas · 50 cajas · 1.138,5 brutos − 100 tara = 1.038,5 netos');
await pg.selectOption('#dr [data-pf="nota"]','L1');await W(pg,300);ok(!!(await pg.$('#dr [data-a="pfq"]')),'al vincular la nota ofrece usar sus pollos');
await pg.fill('#dr [data-pf="pollos"]','450');await pg.fill('#dr [data-pf="precio"]','19');await pg.dispatchEvent('#dr [data-pf="precio"]','change');await pg.dispatchEvent('#dr [data-pf="pollos"]','change');await W(pg);
t=await pg.textContent('#pftot');console.log(t.replace(/\s+/g,' '));ok(t.includes('2,308 kg')&&t.includes('merma'),'peso promedio: 1.038,5 ÷ 450 = 2,308 kg por pollo, y la merma contra el vivo');
t=await pg.textContent('#pftot');console.log(t.replace(/\s+/g,' ').slice(-260));ok(t.includes('Bs 19.731,50')&&t.includes('13.920,86')&&t.includes('5.810,64'),'plata que debería haber Bs 19.731,50 · costo vivo proporcional Bs 13.920,86 · margen Bs 5.810,64');
await pg.click('#dr [data-a="pfok"]');await W(pg,400);ok((await pg.textContent('#dr')).includes('Pesaje guardado')&&!!(await pg.$('#dr [data-a="pfpdf"][data-i="sh:c"]')),'al terminar: «Compartir PDF» y «Descargar PDF»');
await pg.screenshot({path:OUT+'pfpdf-1.png'});
for(const [k,f] of [['dl:p','pdf-pesos.pdf'],['dl:c','pdf-completo.pdf']]){const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:20000}),pg.click(`#dr [data-a="pfpdf"][data-i="${k}"]`)]);await dl.saveAs(OUT+f);ok(dl.suggestedFilename().includes(k.endsWith('p')?'-pesos-':'-completo-'),'descarga '+dl.suggestedFilename())}
await pg.click('#dr [data-a="pfed"]');await W(pg,300);await pg.fill('#dr [data-pf="precio"]','');await pg.dispatchEvent('#dr [data-pf="precio"]','change');await pg.click('#dr [data-a="pfpdf"][data-i="dl:c"]');await W(pg,300);ok((await pg.textContent('#toast')).includes('Precio de venta'),'PDF completo sin precio: pide el precio');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
