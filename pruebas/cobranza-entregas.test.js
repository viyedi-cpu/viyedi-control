const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8816);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext(devices['Galaxy S9+']);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[];pg.on('dialog',d=>{const a=dlg.shift();if(a===false)d.dismiss();else d.accept(a===true||a==null?undefined:a)});
await pg.goto('http://localhost:8816/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg,500);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
await pg.evaluate(()=>{S.pr.push({id:'p1',date:today(),br:'all',price:19,by:'Victor'});save()});
await pg.evaluate(()=>location.hash='reparto');await W(pg,500);await pg.selectOption('#mn [data-rv="br"]',{label:'La Pampa'});await W(pg);
await pg.fill('#rptx','Gaby 8\nYanet 3\nNena 1');await pg.click('[data-a="rppaste"]');await W(pg,300);if(await pg.$('#dr.on [data-a="rpqok"]')){await pg.click('#dr.on [data-a="rpqok"]');await W(pg,400)}await W(pg,500);
const id=n=>pg.evaluate(n=>S.rp.find(l=>S.cl.find(c=>c.id===l.cl).name===n).id,n);const G=await id('Gaby'),Y=await id('Yanet'),F=await id('Nena');
const trip=async(l,bx,ws)=>{await pg.fill(`[data-rpb="${l}"]`,String(bx));for(let j=0;j<ws.length;j++){await pg.click(`[data-rpw="${l}"][data-j="${j}"]`);await pg.keyboard.type(ws[j]);if(j<ws.length-1)await pg.keyboard.press('Enter')}await pg.click(`[data-a="${ws.length?'rpv':'rpvn'}"][data-i="${l}"]`);await W(pg,400)};
await trip(G,5,['77,36','49,68']);await trip(Y,3,['74,86']);await trip(F,1,[]);
ok((await pg.textContent('[data-a="rpcob"]')).includes('Enviar al Cuaderno del día (3 clientes)'),'Reparto: botón grande «📒 Enviar al Cuaderno del día (3 clientes)»');
dlg.push(false);await pg.click('[data-a="rpcob"]');await W(pg);ok(await pg.evaluate(()=>!S.rp.some(l=>(l.cobs||[]).length)),'«Cancelar» no envía nada');
dlg.push(true);await pg.click('[data-a="rpcob"]');await W(pg,400);
ok(await pg.evaluate(()=>S.rp.filter(l=>(l.cobs||[]).some(c=>c.st==='pend')).length===3)&&(await pg.textContent('#mn')).includes('En Cobros'),'enviado: los 3 quedan «💳 En Cobros»');
ok(!(await pg.$('[data-a="rpcob"]'))&&(await pg.textContent('#mn')).includes('Todo lo entregado ya está en Cobros'),'ya no se puede enviar dos veces lo mismo');
// otro viaje de Gaby después de enviar: se suma al mismo pendiente
await trip(G,3,['73,98']);ok((await pg.textContent('[data-a="rpcob"]')).includes('(1 cliente)'),'otro viaje de Gaby: vuelve a aparecer «Enviar a Cobros (1 cliente)»');
dlg.push(true);await pg.click('[data-a="rpcob"]');await W(pg,400);
let g=await pg.evaluate(G=>{const c=S.rp.find(l=>l.id===G).cobs;return c.length+'|'+c[0].cj+'|'+c[0].w.join('+')},G);ok(g==='1|8|77.36+49.68+73.98','el viaje nuevo se suma al mismo pendiente de Gaby (8 cjs, 3 pesos)');
await pg.evaluate(()=>{S.rp.forEach(l=>(l.cobs||[]).forEach(c=>{if(c.st==='pend'){c.env=1;c.envBy='Victor';c.envAt=today()}}));save()}); // la encargada los manda desde el Cuaderno a Cobranza
// ---------- Cobros ----------
await pg.evaluate(()=>location.hash='');await W(pg,400);let ini=await pg.textContent('#mn');ok(ini.includes('Cobranza (3)')&&ini.includes('3 entregas del reparto esperan recibo'),'Inicio: «💳 Cobranza (3)» y aviso');
await pg.evaluate(()=>location.hash='clientes');await W(pg,400);ok((await pg.textContent('#mn')).includes('Reparto por cobrar'),'también se ve en Clientes y Cobranza');
await pg.evaluate(()=>location.hash='recibos');await W(pg,500);
const cid=n=>pg.evaluate(n=>S.rp.flatMap(l=>l.cobs||[]).find(c=>c.cn===n&&c.st==='pend').id,n);const cG=await cid('Gaby'),cY=await cid('Yanet'),cF=await cid('Nena');
ok(await pg.$eval(`[data-a="cobok"][data-i="${cF}"]`,e=>e.disabled),'Nena salió sin pesar: no se puede confirmar');
dlg.push('Falta pesar la caja');await pg.click(`[data-a="cobno"][data-i="${cF}"]`);await W(pg,400);
ok(await pg.evaluate(()=>S.rp.flatMap(l=>l.cobs||[]).some(c=>c.cn==='Nena'&&c.st==='rech'&&c.why==='Falta pesar la caja')),'«Devolver» con motivo: vuelve a Reparto');
await pg.click(`[data-a="cobaj"][data-i="${cG}"]`);await W(pg);ok((await pg.inputValue(`[data-cobt="${cG}"]`))==='16','«Usar 8 cajas × 2» pone tara 16 kg');
let res=await pg.textContent('#cobr_'+cG);ok(res.includes('185,02 kg')&&res.includes('19'),'vista previa: neto 185,02 kg × 19 = '+res);
await pg.screenshot({path:OUT+'cob-1.png',fullPage:true});
await pg.click(`[data-a="cobok"][data-i="${cG}"]`);await W(pg,600);
let r=await pg.evaluate(()=>S.rc[0]);ok(r.num==='REC-000001'&&r.cn==='Gaby'&&r.w.join('+')==='77.36+49.68+73.98'&&r.d.join()==='16'&&r.price===19&&r.total===3515.5,'confirmado: recibo REC-000001 de Gaby con los 3 pesos, tara 16, precio 19 = Bs 3.515,50');
ok(!!(await pg.$('#dr [data-a="rshare"]')),'se abre el recibo listo para «Compartir imagen» (WhatsApp)');
await pg.click('#dr [data-a="close"]');await W(pg);
await pg.click(`[data-a="cobok"][data-i="${cY}"]`);await W(pg);ok((await pg.textContent('#toast')).includes('tara'),'sin tara no deja confirmar');
await pg.fill(`[data-cobt="${cY}"]`,'6');await pg.click(`[data-a="cobok"][data-i="${cY}"]`);await W(pg,600);await pg.click('#dr [data-a="close"]');await W(pg);
let L=await pg.evaluate(()=>[...document.querySelectorAll('[data-a="rv"]')].map(e=>e.closest('.wr')?e.closest('.wr').textContent:'').filter(Boolean).join(' | '));
ok(L.includes('Gaby')&&L.includes('Yanet')&&L.includes('Mandar recibo'),'«Recibos del reparto»: Gaby y Yanet con «📤 Mandar recibo»');
// Reparto ve el número de recibo y el devuelto
await pg.evaluate(()=>location.hash='reparto');await W(pg,500);let tx=await pg.textContent('#mn');ok(tx.includes('REC-000001')&&tx.includes('Cobros lo devolvió: Falta pesar la caja'),'en Reparto se ve «🧾 REC-000001» y el motivo de Nena');
ok((await pg.textContent('[data-a="rpcob"]')).includes('(1 cliente)'),'Nena se puede volver a enviar');
// anular recibo: vuelve a por cobrar; vincular a recibo existente
await pg.evaluate(()=>location.hash='recibos');await W(pg,400);const gid=await pg.evaluate(()=>S.rc.find(r=>r.num==='REC-000001').id);
await pg.click(`[data-a="rv"][data-i="${gid}"]`);await W(pg);await pg.click('#dr [data-a="rvoid"]');await W(pg);await pg.fill('#dr [name="why"]','Precio mal');await pg.click('#sv');await W(pg,500);
ok(await pg.evaluate(cG=>S.rp.flatMap(l=>l.cobs||[]).find(c=>c.id===cG).st==='pend',cG),'anular el recibo: Gaby vuelve a «por cobrar»');
await pg.evaluate(()=>{S.rc.unshift({id:'man1',num:'REC-000099',cl:S.cl.find(c=>c.name==='Gaby').id,cn:'Gaby',br:'b1',bn:'La Pampa',date:today(),time:'08:00',w:[200],d:[14],price:19,neto:186,sub:3534,total:3534,by:'Victor'});save();render()});await W(pg);
ok((await pg.textContent('#cob_'+cG)).includes('ya tiene el recibo REC-000099'),'si ya hicieron el recibo a mano, avisa');
dlg.push(true);await pg.click(`[data-a="coblink"][data-i="${cG}:man1"]`);await W(pg,400);ok(await pg.evaluate(cG=>S.rp.flatMap(l=>l.cobs||[]).find(c=>c.id===cG).rc==='man1',cG)&&await pg.evaluate(()=>S.rc.filter(r=>!r.void).length===2),'«vincular»: no crea otro recibo');
const aud=await pg.evaluate(()=>S.aud.map(a=>a.act));ok(['Envió entregas a Cobros','Creó recibo','Devolvió entrega a Reparto','Vinculó entrega a recibo'].every(a=>aud.includes(a)),'todo queda en Auditoría');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
