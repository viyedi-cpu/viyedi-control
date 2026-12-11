const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8812);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+'],permissions:['clipboard-read','clipboard-write']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[];pg.on('dialog',d=>{const a=dlg.shift();if(a===false)d.dismiss();else d.accept(a===true||a==null?undefined:a)});
await pg.goto('http://localhost:8812/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg,500);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
ok(!!(await pg.$('.tile[data-a="nav"][data-i="reparto"]')),'Inicio: botón «Reparto de hoy»');
await pg.click('.tile[data-i="reparto"]');await W(pg,500);
await pg.selectOption('#mn [data-rv="br"]',{label:'La Pampa'});await W(pg);
ok((await pg.textContent('#mn')).includes('Cargar la lista de pedidos'),'sucursal elegida y lista vacía');
// ---- Pegar el WhatsApp real (viernes) ----
await pg.fill('#rptx','Gaby 6\nYanet 3\nRosi 3\nViky 2\nLupe 1\nTito 1\nNena 1\nMimí 2\nLupe cj');await pg.click('[data-a="rppaste"]');await W(pg,300);if(await pg.$('#dr.on [data-a="rpqok"]')){await pg.click('#dr.on [data-a="rpqok"]');await W(pg,400)}await W(pg,500);
let S1=await pg.evaluate(()=>({rp:S.rp.map(l=>[S.cl.find(c=>c.id===l.cl).name,l.pide]),cl:S.cl.filter(c=>c.br===S.br.find(b=>b.name==='La Pampa').id).map(c=>c.name+':'+c.st)}));
ok(S1.rp.length===8&&S1.rp[0][0]==='Gaby'&&S1.rp[0][1]===6&&S1.rp[7][0]==='Mimí','8 pedidos cargados en orden: '+S1.rp.map(x=>x.join(' ')).join(', '));
ok(S1.cl.length===8&&S1.cl.every(c=>c.endsWith('Aprobado')),'clientes nuevos creados en La Pampa');
ok((await pg.textContent('#toast')).includes('Sin cantidad'),'avisa «Lupe cj» sin cantidad: '+(await pg.textContent('#toast')));
await pg.screenshot({path:OUT+'rp-1-lista.png'});
// ---- Dictado y formatos ----
const P=await pg.evaluate(()=>[rpParse('Gaby ocho, Yanet tres, Mimí dos').items,rpParse('6 gaby\nYaneth 3cjs\nRosi 3 Viky 2').items,rpParse('Doña Tere 4').items]);
ok(JSON.stringify(P[0])==='[{"name":"Gaby","n":8},{"name":"Yanet","n":3},{"name":"Mimí","n":2}]','dictado «Gaby ocho, Yanet tres, Mimí dos»');
ok(JSON.stringify(P[1])==='[{"name":"gaby","n":6},{"name":"Yaneth","n":3},{"name":"Rosi","n":3},{"name":"Viky","n":2}]','«6 gaby», «Yaneth 3cjs», dos en una línea');
ok(P[2][0].name==='Doña Tere'&&P[2][0].n===4,'nombre de dos palabras «Doña Tere 4»');
const yaneth=await pg.evaluate(()=>{const br=S.br.find(b=>b.name==='La Pampa').id;return[rpFind('Yaneth',br),clCands('Yaneth',br)[0]?.c.name]});ok(yaneth[0]===null&&yaneth[1]==='Yanet','«Yaneth» no se adivina: se sugiere Yanet y se pide confirmar');
const fg=await pg.evaluate(()=>{const br=S.br.find(b=>b.name==='La Pampa').id;return [rpFind('Nena',br)?.name,rpFind('Gabi',br)?.name,rpFind('Vicky',br)?.name]});ok(fg[0]==='Nena'&&fg[1]==null&&fg[2]==null,'solo se reconoce el nombre exacto (Nena); Gabi y Vicky se preguntan');
// ---- Viaje parcial con 2 pesos ----
const gid=await pg.evaluate(()=>S.rp.find(l=>S.cl.find(c=>c.id===l.cl).name==='Gaby').id);
ok((await pg.inputValue(`[data-rpb="${gid}"]`))==='6','cajas del viaje vienen con lo que falta (6)');
await pg.fill(`[data-rpb="${gid}"]`,'5');await pg.click(`[data-rpw="${gid}"][data-j="0"]`);await pg.keyboard.type('70,52');await pg.keyboard.press('Enter');await pg.keyboard.type('48,35');
ok((await pg.textContent('#rpk_'+gid))==='118,87 kg','suma automática de pesos: 118,87 kg');
await pg.screenshot({path:OUT+'rp-2-viaje.png'});
await pg.click(`[data-a="rpv"][data-i="${gid}"]`);await W(pg,500);
let g=await pg.evaluate(id=>{const l=S.rp.find(x=>x.id===id);return{lleva:rpLleva(l),falta:rpFalta(l),est:rpEst(l)[0],dp:S.dp.filter(d=>d.rp===id).map(d=>[d.boxes,d.kg,d.w.join('/'),d.dt,d.cl===l.cl])}},gid);
ok(g.lleva===5&&g.falta===1&&g.est==='Entrega parcial','Gaby: lleva 5 · faltan 1 · ENTREGA PARCIAL (no es error)');
ok(JSON.stringify(g.dp)==='[[5,118.87,"70.52/48.35","cli",true]]','el viaje queda como Despacho real al cliente con sus pesos');
// segundo viaje SIN peso
ok((await pg.inputValue(`[data-rpb="${gid}"]`))==='1','el siguiente viaje propone lo que falta (1)');
await pg.click(`[data-a="rpvn"][data-i="${gid}"]`);await W(pg,500);
g=await pg.evaluate(id=>{const l=S.rp.find(x=>x.id===id);return{lleva:rpLleva(l),est:rpEst(l)[0],sinpeso:S.dp.find(d=>d.rp===id&&d.boxes===1).kg}},gid);
ok(g.lleva===6&&g.est==='Completo'&&g.sinpeso===0,'segundo viaje sin pesar: se guarda igual y queda COMPLETO');
// ---- Aumento: Yanet pidió 3, lleva 4 ----
const yid=await pg.evaluate(()=>S.rp.find(l=>S.cl.find(c=>c.id===l.cl).name==='Yanet').id);
await pg.fill(`[data-rpb="${yid}"]`,'4');dlg.push(false);await pg.click(`[data-a="rpv"][data-i="${yid}"]`);await W(pg,300);
ok((await pg.evaluate(id=>rpLleva(S.rp.find(x=>x.id===id)),yid))===0,'aumento: «Cancelar» no guarda nada');
await pg.fill(`[data-rpb="${yid}"]`,'4');dlg.push(true);await pg.click(`[data-a="rpv"][data-i="${yid}"]`);await W(pg,400);
let y=await pg.evaluate(id=>{const l=S.rp.find(x=>x.id===id);return{pide:l.pide,aut:rpAut(l),est:rpEst(l)[0],aj:l.aj.map(a=>a.de+'→'+a.a+' '+a.motivo)}},yid);
ok(y.pide===3&&y.aut===4&&y.est==='Completo con ajuste'&&y.aj[0]==='3→4 Aumento confirmado al despachar','aumento confirmado: pidió 3 → 4, queda en el historial');
// ---- Ajuste a la baja: Mimí 2 → 1 ----
const cid=await pg.evaluate(()=>S.rp.find(l=>S.cl.find(c=>c.id===l.cl).name==='Mimí').id);
dlg.push('1','Deuda anterior');await pg.click(`[data-a="rpaj"][data-i="${cid}"]`);await W(pg,400);
let c=await pg.evaluate(id=>{const l=S.rp.find(x=>x.id===id);return{pide:l.pide,aut:rpAut(l),falta:rpFalta(l),aj:l.aj[0]}},cid);
ok(c.pide===2&&c.aut===1&&c.falta===1&&c.aj.motivo==='Deuda anterior'&&c.aj.by==='Victor','ajuste: pidió 2 (se conserva) → autorizado 1 · motivo y usuario');
// ---- Cierre parcial: Viky pidió 2, lleva 1 ----
const vid=await pg.evaluate(()=>S.rp.find(l=>S.cl.find(c=>c.id===l.cl).name==='Viky').id);
await pg.fill(`[data-rpb="${vid}"]`,'1');await pg.click(`[data-rpw="${vid}"][data-j="0"]`);await pg.keyboard.type('52,02');await pg.click(`[data-a="rpv"][data-i="${vid}"]`);await W(pg,400);
dlg.push('No hay más pollo');await pg.click(`[data-a="rpcl"][data-i="${vid}"]`);await W(pg,400);
let v=await pg.evaluate(id=>{const l=S.rp.find(x=>x.id===id);return{est:rpEst(l)[0],aut:rpAut(l),pide:l.pide}},vid);
ok(v.est==='Completo con ajuste'&&v.aut===1&&v.pide===2,'cerrar con lo entregado: Viky 1 de 2 → COMPLETO CON AJUSTE');
// ---- Deshacer último viaje (queda anulado) ----
dlg.push(true);await pg.click(`[data-a="rpun"][data-i="${vid}"]`);await W(pg,400);
v=await pg.evaluate(id=>({lleva:rpLleva(S.rp.find(x=>x.id===id)),anulado:S.dp.some(d=>d.rp===id&&d.void&&d.why==='Deshecho en reparto')}),vid);
ok(v.lleva===0&&v.anulado,'deshacer último viaje: queda anulado en el historial, no se borra');
// ---- Copiar ----
await pg.click('[data-a="rpcr"]');await W(pg,400);const res=await pg.evaluate(()=>navigator.clipboard.readText());
console.log('--- Copiar entregas ---\n'+res+'\n---');
ok(res.startsWith('Gaby 6cjs\n70,52\n48,35\n\nYanet 4cjs'),'«Copiar entregas» con el formato de WhatsApp');
await pg.click('[data-a="rpcp"]');await W(pg,300);const ped=await pg.evaluate(()=>navigator.clipboard.readText());ok(ped.split('\n')[0]==='Gaby 6'&&ped.includes('Mimí 1'),'«Copiar pedido»: '+ped.replace(/\n/g,' | '));
// ---- se ve en Logística e historial ----
await pg.evaluate(()=>location.hash='logistica');await W(pg,500);ok((await pg.textContent('#mn')).includes('La Pampa · Gaby'),'los viajes aparecen en Logística (La Pampa · Gaby)');
const aud=await pg.evaluate(()=>S.aud.map(a=>a.act));ok(['Cargó pedidos de reparto','Creó Despacho','Ajustó pedido de reparto','Cerró pedido de reparto','Anuló Despacho'].every(a=>aud.includes(a)),'todo queda en Auditoría con usuario y hora');
// ---- re-pegar actualiza sin duplicar ----
await pg.evaluate(()=>location.hash='reparto');await W(pg,500);await pg.click('#mn details summary');await pg.fill('#rptx','Nena 2');await pg.click('[data-a="rppaste"]');await W(pg,300);if(await pg.$('#dr.on [data-a="rpqok"]')){await pg.click('#dr.on [data-a="rpqok"]');await W(pg,400)}await W(pg,400);
const f=await pg.evaluate(()=>S.rp.filter(l=>S.cl.find(c=>c.id===l.cl).name==='Nena').map(l=>l.pide));ok(f.length===1&&f[0]===2,'volver a pegar «Nena 2» actualiza su pedido, no lo duplica');
await pg.evaluate(()=>window.scrollTo(0,0));await pg.screenshot({path:OUT+'rp-3-estado.png',fullPage:true});
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
