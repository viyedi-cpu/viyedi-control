const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8820);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext(devices['Galaxy S9+'])).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[],seen=[];pg.on('dialog',d=>{seen.push(d.message().split('\n')[0]);const a=dlg.shift();if(a===false)d.dismiss();else d.accept(a===true||a==null?undefined:a)});
await pg.goto('http://localhost:8820/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg,500);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
await pg.evaluate(()=>{const t=today();S.cl.push({id:'c1',name:'Gaby',br:'b1',st:'Aprobado'},{id:'c2',name:'Gaby repetida',br:'b1',st:'Aprobado'});
 S.live.push({id:'L1',date:t,ticket:'005107',farm:'Ejemplo',driver:'S',birds:1000,gross:2929.6,tare:638.1,price:13.5,by:'Victor'},{id:'L2',date:t,ticket:'005107',farm:'Ejemplo',driver:'S',birds:1000,gross:2929.6,tare:638.1,price:13.5,by:'Victor'});
 S.rp=[{id:'l1',date:t,br:'b1',cl:'c1',pide:8,aj:[]}];S.dp.push({id:'d1',date:t,time:'06:00',br:'b1',dt:'cli',cl:'c1',boxes:5,kg:127.04,w:[77.36,49.68],rp:'l1',by:'V'},{id:'d2',date:t,time:'07:00',br:'b1',dt:'cli',cl:'c1',boxes:3,kg:739.8,w:[739.8],rp:'l1',by:'V'});
 S.rp[0].cobs=[{id:'k1',st:'pend',cl:'c1',cn:'Gaby',br:'b1',date:t,by:'V',at:t,hist:[],dps:['d1','d2'],w:[77.36,49.68,739.8],cj:8}];
 S.rc.push({id:'R1',num:'REC-000001',cl:'c1',cn:'Gaby',br:'b1',bn:'La Pampa',date:t,time:'08:00',w:[200],d:[14],price:19,neto:186,sub:3534,total:3534,by:'V'},{id:'R2',num:'REC-000002',cl:'c1',cn:'Gaby',br:'b1',bn:'La Pampa',date:t,time:'08:01',w:[200],d:[14],price:19,neto:186,sub:3534,total:3534,by:'V'});
 S.pay.push({id:'P1',client:'c1',amount:65,date:t,time:'06:46',by:'Victor'});save()});
// ---- nota de pollo vivo repetida ----
await pg.evaluate(()=>location.hash='pollo');await W(pg,400);ok(!!(await pg.$('[data-a="papdel"][data-i="live:L2"]')),'Pollo vivo: cada nota tiene ✖ Eliminar');
dlg.push(true,false);await pg.click('[data-a="papdel"][data-i="live:L2"]');await W(pg);ok(await pg.evaluate(()=>S.live.length===2)&&seen.some(x=>x.startsWith('¿ESTÁS SEGURO?')),'pide DOS veces «¿Estás seguro?»; si cancelás la segunda, no borra');
dlg.push(true,true,'Estaba repetida');await pg.click('[data-a="papdel"][data-i="live:L2"]');await W(pg,400);
ok(await pg.evaluate(()=>S.live.length===1&&S.pap[0].col==='live'&&S.pap[0].why==='Estaba repetida'),'confirmado dos veces + motivo: la nota repetida pasa a la Papelera');
await pg.evaluate(()=>location.hash='papelera');await W(pg,400);let t=await pg.textContent('#mn');ok(t.includes('se borra en 7 días')&&t.includes('005107')&&t.includes('Estaba repetida'),'Papelera: «se borra en 7 días», con detalle y motivo');
await pg.click('[data-a="papres"]');await W(pg,300);ok(await pg.evaluate(()=>S.live.length===2&&!S.pap.length),'«↩ Restaurar» la devuelve');
// ---- recibo repetido ----
await pg.evaluate(()=>{S.rp[0].cobs[0].st='rec';S.rp[0].cobs[0].rc='R2';S.rp[0].cobs[0].dps=['d1'];S.rp[0].cobs[0].w=[77.36,49.68];save();location.hash='recibos'});await W(pg,400);
await pg.click('tr[data-a="rv"][data-i="R2"]');await W(pg);dlg.push(true,true,'Recibo repetido');await pg.click('#dr [data-a="papdel"][data-i="rc:R2"]');await W(pg,400);
ok(await pg.evaluate(()=>!S.rc.some(r=>r.id==='R2')&&S.rp[0].cobs[0].st==='pend'),'recibo repetido eliminado; su entrega vuelve a «por cobrar»');
// ---- peso equivocado (viaje) ----
await pg.evaluate(()=>{S.rp[0].cobs[0].dps=['d1','d2'];S.rp[0].cobs[0].w=[77.36,49.68,739.8];save();location.hash='reparto'});await W(pg,400);await pg.selectOption('#mn [data-rv="br"]',{label:'La Pampa'});await W(pg);
ok(!!(await pg.$('[data-a="papdel"][data-i="dp:d2"]')),'Reparto: cada viaje tiene ✖ (peso equivocado)');
dlg.push(true,true,'Peso equivocado');await pg.click('[data-a="papdel"][data-i="dp:d2"]');await W(pg,400);
ok(await pg.evaluate(()=>!S.dp.some(d=>d.id==='d2')&&S.rp[0].cobs[0].w.join()==='77.36,49.68'&&S.rp[0].cobs[0].cj===5),'viaje con peso equivocado eliminado: Cobros ya no lo cuenta');
await pg.evaluate(()=>{S.rp[0].cobs[0].st='rec';S.rp[0].cobs[0].rc='R1';save();render()});await W(pg);dlg.push(true,true,'x');await pg.click('[data-a="papdel"][data-i="dp:d1"]');await W(pg,300);
ok(await pg.evaluate(()=>S.dp.some(d=>d.id==='d1'))&&(await pg.textContent('#toast')).includes('Primero anulá'),'viaje que ya está en un recibo: no deja eliminar');
// ---- cobro y clientes ----
await pg.evaluate(()=>location.hash='clientes');await W(pg,400);await pg.click('#mn [data-a="cf"][data-i="c1"]');await W(pg);dlg.push(true,true,'Prueba');await pg.click('#dr [data-a="paydel"][data-i="P1"]');await W(pg,400);
ok(await pg.evaluate(()=>!S.pay.length&&S.pap.some(x=>x.col==='pay')),'cobro de prueba: va a la Papelera (antes se borraba al instante)');
await pg.click('#dr summary');await pg.click('#dr [data-a="cfdel"]');await W(pg);ok((await pg.textContent('#toast')).includes('usá «Unir»'),'cliente con movimientos: sugiere «Unir»');
await pg.click('#dr [data-a="close"]');await W(pg);await pg.click('#mn [data-a="cf"][data-i="c2"]');await W(pg);await pg.click('#dr summary');dlg.push(true,true,'Repetida');await pg.click('#dr [data-a="cfdel"]');await W(pg,400);
ok(await pg.evaluate(()=>!S.cl.some(c=>c.id==='c2')&&S.pap.some(x=>x.col==='cl')),'cliente repetido sin movimientos: a la Papelera');
// ---- vencimiento ----
await pg.evaluate(()=>{S.pap.forEach(x=>x.until=Date.now()-1000);save();papPurge();render()});await W(pg);ok(await pg.evaluate(()=>!S.pap.length&&S.aud.some(a=>a.act==='Vació la papelera')),'pasados los 7 días se borra solo (queda en Auditoría)');
const aud=await pg.evaluate(()=>S.aud.map(a=>a.act));ok(['Eliminó nota de pollo vivo (papelera)','Restauró de la papelera','Eliminó recibo (papelera)','Eliminó viaje / despacho (papelera)','Eliminó cobro (papelera)','Eliminó cliente (papelera)'].every(a=>aud.includes(a)),'todo queda en Auditoría');
// ---- sin permiso ----
await pg.evaluate(()=>{S.users.push({id:'ux',name:'Cajera',user:'caja1',profile:'Ventas',status:'Activo',scope:'all',perms:{live:['ver','registrar'],rec:['ver']},last:'',pw:'Clave-2026'});S.me='ux';render();location.hash='pollo'});await W(pg,400);
ok(!(await pg.$('[data-a="papdel"]'))&&!(await pg.evaluate(()=>NAV.flatMap(g=>g[1]).some(i=>i[0]==='papelera'&&can(i[3],'ver')))),'sin permiso «Papelera»: no ve ✖ ni la Papelera');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
