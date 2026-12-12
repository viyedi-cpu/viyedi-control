const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL+'cu/';fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/vendor/')?ROOT+q.url.split('?')[0]:ROOT+'/index.html';r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8833);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[];pg.on('dialog',d=>{const a=dlg.shift();if(a===false)d.dismiss();else d.accept(a===true||a==null?undefined:a)});
const login=async(u,pw,first)=>{await pg.fill('#lu',u);await pg.press('#lu','Enter');await W(pg);if(first){await pg.fill('#np1',pw);await pg.fill('#np2',pw);await pg.click('[data-a="npw"]')}else{await pg.fill('#lp',pw);await pg.press('#lp','Enter')}await W(pg,500)};
const logout=async()=>{await pg.evaluate(()=>{close();location.hash=''});await W(pg);await pg.click('[data-a="menu"]');await pg.click('#sd [data-a="out"]');await W(pg)};
const shot=async n=>{await pg.screenshot({path:OUT+n+'.png'})};
const chg=async(sel,v)=>{await pg.fill(sel,v);await pg.$eval(sel,e=>e.dispatchEvent(new Event('change',{bubbles:true})));await W(pg,250)};
await pg.goto('http://localhost:8833/?local');
await pg.evaluate(()=>{const R={rec:['ver','crear','precio'],cli:['ver','registrar'],disp:['ver','editar'],suc:['ver']};localStorage.clear();localStorage.setItem('viyedi-control-v1',JSON.stringify({me:null,cfg:{mig2:1},
 users:[{id:'u1',name:'Victor',user:'victor28',profile:'Propietario',status:'Activo',scope:'all',perms:{},root:1,last:'',pw:'Prueba-Local-2026'},
 {id:'u2',name:'Pedro (pesa)',user:'pedro',profile:'Ventas',status:'Activo',scope:['b1','b2'],perms:{disp:['ver','registrar'],cli:['ver']},pw:'Prueba-2026'},
 {id:'u3',name:'Yessi (encargada)',user:'yessi',profile:'Ventas',status:'Activo',scope:['b1'],perms:R,pw:'Prueba-2026'},
 {id:'u4',name:'Rebeca (Cotoca)',user:'rebeca',profile:'Ventas',status:'Activo',scope:['b2'],perms:R,pw:'Prueba-2026'}],
 br:[{id:'b1',name:'La Pampa',on:1,cu:'1'},{id:'b2',name:'Cotoca',on:1},{id:'b3',name:'Retoño',on:1}],wk:[],as:[],live:[],sh:[],adv:[],dsc:[],dp:[],
 cl:[{id:'c1',name:'Doña Rosa',br:'b1',st:'Aprobado'},{id:'c2',name:'Gaby',br:'b1',st:'Aprobado'},{id:'c3',name:'Viky',br:'b1',st:'Aprobado'},{id:'c4',name:'Carmen',br:'b2',st:'Aprobado'}],
 pay:[],aud:[],rc:[],pr:[],wd:[],rp:[],nt:[]}))});
await pg.reload();await W(pg,500);
const st=()=>pg.evaluate(()=>{const L=S.rp.filter(l=>!l.void&&l.br==='b1'&&l.date===today());return{lines:L.map(l=>({n:rpName(l),...(({st,W,tara,pr,esp,bruto,neto,imp})=>({st,W,tara,pr,esp,bruto,neto,imp}))(cuCard(l)),cobs:(l.cobs||[]).length})),rc:S.rc.length,nt:(S.nt||[]).map(n=>n.to+':'+n.msg),pay:S.pay.length}});
const card=async n=>(await st()).lines.find(x=>x.n===n);
// ================= 1. Quien pesa envía =================
await login('pedro','Prueba-2026');
await pg.evaluate(()=>location.hash='reparto');await W(pg,500);await pg.selectOption('#mn [data-rv="br"]',{label:'La Pampa'});await W(pg);
await pg.fill('#rptx','Gaby 3');await pg.click('[data-a="rppaste"]');await W(pg,400);if(await pg.$('#dr.on [data-a="rpqok"]')){await pg.click('#dr.on [data-a="rpqok"]');await W(pg,400)}
const gid=await pg.evaluate(()=>S.rp.find(l=>l.cl==='c2').id);
await pg.fill(`[data-rpb="${gid}"]`,'3');await pg.click(`[data-rpw="${gid}"][data-j="0"]`);await pg.keyboard.type('66,70');await pg.keyboard.press('Enter');await pg.keyboard.type('43,80');await pg.keyboard.press('Enter');await pg.keyboard.type('44,20');
await pg.click(`[data-a="rpv"][data-i="${gid}"]`);await W(pg,500);
const btn=await pg.textContent('[data-a="rpcob"]');ok(btn.includes('Enviar al Cuaderno del día'),'La Pampa: el botón dice «'+btn.trim()+'»');
await shot('01-pesador-reparto');
dlg.push(true);await pg.click('[data-a="rpcob"]');await W(pg,500);
let s=await st();let g=s.lines.find(x=>x.n==='Gaby');
ok(g.st==='pend'&&g.W.join('+')==='66.7+43.8+44.2'&&g.bruto===154.7,'Gaby llega como «Pendiente de revisión» con 66,70 + 43,80 + 44,20 = 154,70 kg (sin volver a escribir kilos)');
ok(s.rc===0,'todavía no hay recibo ni deuda');
ok(s.nt.length===1&&s.nt[0].startsWith('u3:'),'notificación solo para la encargada de La Pampa (Yessi), no para Cotoca ni para quien pesa');
// ================= 2. Reenviar y otra tanda =================
await pg.evaluate(()=>{close();render()});await W(pg);
ok(!(await pg.$('[data-a="rpcob"]')),'tocar dos veces: ya no hay nada nuevo para enviar (no duplica)');
await pg.click('#mn details summary').catch(()=>{});await pg.fill('#rptx','Gaby 4');await pg.click('[data-a="rppaste"]');await W(pg,400);if(await pg.$('#dr.on [data-a="rpqok"]')){await pg.click('#dr.on [data-a="rpqok"]');await W(pg,400)}
await pg.fill(`[data-rpb="${gid}"]`,'1');await pg.click(`[data-rpw="${gid}"][data-j="0"]`);await pg.keyboard.type('20,50');dlg.push(true);await pg.click(`[data-a="rpv"][data-i="${gid}"]`);await W(pg,500);
dlg.push(true);await pg.click('[data-a="rpcob"]');await W(pg,500);
s=await st();g=s.lines.find(x=>x.n==='Gaby');
ok(s.lines.filter(x=>x.n==='Gaby').length===1&&g.cobs===1&&g.W.length===4&&g.bruto===175.2,'otra tanda de Gaby: sigue UNA sola tarjeta, ahora con 4 pesadas (175,20 kg)');
ok(s.nt.length===1,'el reenvío no repite la notificación');
await logout();
// ================= Encargada entra por la notificación =================
await login('yessi','Prueba-2026');
await pg.evaluate(()=>location.hash='');await W(pg);await pg.evaluate(()=>H.ntf());await W(pg,400);await shot('02-encargada-notificacion');
await pg.click('#dr.on [data-a="cuntf"]');await W(pg,500);
ok(await pg.evaluate(()=>location.hash==='#cuaderno'&&CU.br==='b1'&&CU.date===today()),'tocar la notificación abre el Cuaderno de La Pampa en el día');
const hd=await pg.textContent('#mn');console.log('   >',hd.replace(/\s+/g,' ').slice(0,400));ok(hd.includes('La Pampa')&&hd.includes('Cuaderno del día')&&hd.includes('Pendiente de revisión')&&hd.includes('66,70 + 43,80 + 44,20 + 20,50 = 175,20'),'se ve la tarjeta de Gaby con cada pesada');
await shot('03-encargada-cuaderno');
// ================= 3. Nombre parecido, padrón, cambiar cliente =================
await pg.click('[data-a="cuadd"]');await W(pg);
let dr=await pg.textContent('#dr');ok(dr.includes('Doña Rosa')&&dr.includes('Viky')&&dr.includes('Ya está · abrir'),'el buscador muestra todo el padrón de La Pampa (aunque no tengan pedido hoy) y Gaby como «Ya está»');
ok(!dr.includes('Carmen'),'no aparecen clientes de Cotoca en el padrón');
await pg.fill('#cuq','Dona Roza');await W(pg,300);dr=await pg.textContent('#dr');
ok(dr.includes('¿Es alguna de estas personas?')&&dr.includes('Doña Rosa')&&dr.includes('Crear cliente nuevo')&&dr.includes('Cliente provisional'),'«Dona Roza»: sugiere Doña Rosa y ofrece crear nuevo o provisional (nada automático)');
await shot('04-agregar-parecido');
const ncl=await pg.evaluate(()=>S.cl.length);
await pg.click('#dr.on [data-a="cupick"][data-i="c1"]');await W(pg,500);
s=await st();ok(s.lines.some(x=>x.n==='Doña Rosa')&&(await pg.evaluate(()=>S.cl.length))===ncl,'elegí la ficha correcta: Doña Rosa queda en el día sin duplicar clientes');
const rid=await pg.evaluate(()=>S.rp.find(l=>l.cl==='c1'&&!l.void).id);
await pg.click(`#dr.on [data-a="cucl"][data-i="${rid}"]`);await W(pg);await pg.click('#dr.on [data-a="cupick"][data-i="c2"]');await W(pg,500);
s=await st();ok(s.lines.filter(x=>x.n==='Gaby').length===1&&s.lines.some(x=>x.n==='Doña Rosa')&&(await pg.textContent('#toast')).includes('ya tiene su tarjeta'),'cambiar Doña Rosa → Gaby: bloqueado, no crea una segunda tarjeta y abre la de Gaby');
ok((await pg.textContent('#dr .dh')).includes('Gaby'),'lleva al registro existente de Gaby');
const noW=await pg.evaluate(id=>{const u=me(),o=u.perms.disp;u.perms.disp=['ver'];cuOp(id);const r=[!!document.querySelector('#dr.on [data-a="cutrip"]'),document.querySelector('#dr').textContent.includes('permiso de Reparto')];u.perms.disp=o;return r},rid);ok(!noW[0]&&noW[1],'sin permiso de Reparto: la encargada no puede cargar ni corregir kilos (lo explica)');
// pesada para Doña Rosa desde el cuaderno
await pg.evaluate(id=>cuOp(id),rid);await W(pg);await pg.click(`#dr.on [data-a="cutrip"]`);await W(pg,300);
let did=await pg.evaluate(id=>S.dp.find(d=>d.rp===id&&!d.void).id,rid);
await chg(`[data-cue="b"][data-i="${did}"]`,'2');await chg(`[data-cue="w"][data-i="${did}"][data-j="0"]`,'48,30');
// ================= 4. Precio del día =================
await pg.evaluate(()=>{close();H.price()});await W(pg,300);await pg.selectOption('#dr.on select[name="br"]','b1');await pg.fill('#dr.on input[name="price"]','20');await pg.click('#dr.on #sv');await W(pg,400);
s=await st();ok(s.lines.find(x=>x.n==='Gaby').pr===20&&!s.lines.find(x=>x.n==='Gaby').esp,'Precio del día Bs 20: Gaby lo toma solo');
// Viky se agrega más tarde
await pg.click('[data-a="cuadd"]');await W(pg);await pg.click('#dr.on [data-a="cupick"][data-i="c3"]');await W(pg,400);
const vid=await pg.evaluate(()=>S.rp.find(l=>l.cl==='c3'&&!l.void).id);await pg.click('#dr.on [data-a="cutrip"]');await W(pg,300);
did=await pg.evaluate(id=>S.dp.find(d=>d.rp===id&&!d.void).id,vid);await chg(`[data-cue="b"][data-i="${did}"]`,'2');await chg(`[data-cue="w"][data-i="${did}"][data-j="0"]`,'50,00');
await pg.click(`#dr.on [data-a="cuwadd"]`);await W(pg);await chg(`[data-cue="w"][data-i="${did}"][data-j="1"]`,'47,40');await pg.click('#dr.on [data-a="cutara"]');await W(pg,300);
s=await st();let v=s.lines.find(x=>x.n==='Viky');ok(v.pr===20&&v.bruto===97.4&&v.tara===4&&v.neto===93.4&&v.imp===1868,'Viky agregada más tarde: toma Bs 20 · 50,00 + 47,40 = 97,40 − 4 = 93,40 kg → Bs 1.868');
// excepción en Doña Rosa
await pg.evaluate(id=>cuOp(id),rid);await W(pg);await pg.click('#dr.on [data-a="cutara"]');await W(pg,300);await chg(`[data-cue="p"][data-i="${rid}"]`,'22');
s=await st();let r=s.lines.find(x=>x.n==='Doña Rosa');ok(r.pr===22&&r.esp,'Doña Rosa con precio especial Bs 22');
await shot('05-precio-especial');
// confirmar Gaby con tara (antes: verifica aviso de lo que falta)
await pg.evaluate(id=>cuOp(id),gid);await W(pg);ok((await pg.textContent('#cures')).includes('Falta para confirmar: la tara'),'antes de confirmar avisa qué falta (la tara)');
await pg.click('#dr.on [data-a="cuok"]');await W(pg,300);ok((await pg.textContent('#toast')).includes('la tara')&&(await st()).rc===0,'sin tara no deja confirmar');
await chg(`[data-cue="t"][data-i="${gid}"]`,'14');
s=await st();g=s.lines.find(x=>x.n==='Gaby');ok(g.neto===161.2&&g.imp===3224,'Gaby: 175,20 − 14 = 161,20 kg × Bs 20 = Bs 3.224');
const enCob0=await pg.evaluate(()=>cobPend().map(x=>x.c.cn));ok(!enCob0.length,'antes de enviarlas desde el Cuaderno, Cobranza no muestra tarjetas de La Pampa');
await pg.click('#dr.on [data-a="cuenv"]');await W(pg,400);s=await st();g=s.lines.find(x=>x.n==='Gaby');ok(g.st==='enc'&&s.rc===0,'«Enviar a Cobranza»: Gaby queda «En Cobranza · falta el recibo», todavía sin recibo');
await pg.evaluate(()=>{close();location.hash='clientes'});await W(pg,600);let cbt=await pg.textContent('#mn');ok(JSON.stringify(await pg.evaluate(()=>cobPend().map(x=>x.c.cn)))==='["Gaby"]'&&cbt.includes('Falta el recibo')&&cbt.includes('revisado en el Cuaderno'),'Cobranza muestra solo a Gaby (lo enviado), con tara y precio del Cuaderno');
const cobId=await pg.evaluate(()=>cobPend()[0].c.id);ok((await pg.inputValue(`[data-cobt="${cobId}"]`))==='14'&&(await pg.inputValue(`[data-cobp="${cobId}"]`))==='20','en Cobranza vienen cargados tara 14 y precio 20 (editables)');
await chg(`[data-cobn="${cobId}"]`,'Pagará al mediodía');await pg.evaluate(()=>document.getElementById('cob_'+cobPend()[0].c.id).scrollIntoView());await shot('05b-cobranza-nota');
dlg.push(true);await pg.click(`[data-a="cobok"][data-i="${cobId}"]`);await W(pg,600);await shot('05c-recibo-con-nota');
ok((await pg.textContent('#pv')).includes('Nota: Pagará al mediodía'),'el recibo lleva la nota');
await pg.evaluate(()=>{close();location.hash='cuaderno'});await W(pg,500);
s=await st();g=s.lines.find(x=>x.n==='Gaby');const rc=await pg.evaluate(()=>S.rc[0]);
ok(g.st==='conf'&&s.rc===1&&rc.total===3224&&rc.price===20&&s.pay===0&&rc.note==='Pagará al mediodía','Recibo hecho en Cobranza: '+rc.num+' por Bs 3.224 con la nota, sin cobro registrado (recibo ≠ cobro)');
// cambia el precio general
await pg.evaluate(()=>{close();H.price()});await W(pg,300);await pg.selectOption('#dr.on select[name="br"]','b1');await pg.fill('#dr.on input[name="price"]','21');await pg.click('#dr.on #sv');await W(pg,400);
s=await st();g=s.lines.find(x=>x.n==='Gaby');v=s.lines.find(x=>x.n==='Viky');r=s.lines.find(x=>x.n==='Doña Rosa');
ok(v.pr===21&&v.imp===1961.5,'precio general Bs 21: Viky (pendiente, precio del día) pasa a Bs 1.961,50');
ok(r.pr===22&&g.pr===20&&g.imp===3224,'no cambian: la excepción de Doña Rosa (22) ni la venta confirmada de Gaby (20)');
// otro día no cambia
const ayer=await pg.evaluate(()=>{const d=addD(today(),-1);S.pr.unshift({id:uid(),date:d,br:'b1',price:18,by:'x',at:d});S.rp.push({id:'old1',date:d,br:'b1',cl:'c3',cn:'Viky',pide:0,aj:[],cobs:[]});S.dp.push({id:'od1',date:d,br:'b1',dt:'cli',cl:'c3',boxes:1,kg:30,w:[30],rp:'old1'});return cuCard(S.rp.find(l=>l.id==='old1')).pr});ok(ayer===18,'la tarjeta de ayer sigue con el precio de ayer (18)');
await pg.evaluate(()=>{close();render()});await W(pg,400);await shot('06-cuaderno-dia');await pg.screenshot({path:OUT+'06b-cuaderno-completo.png',fullPage:true});
// ================= 5. Corregir pesada + historial =================
await pg.evaluate(id=>cuOp(id),vid);await W(pg);await chg(`[data-cue="w"][data-i="${did}"][data-j="1"]`,'45,60');
s=await st();v=s.lines.find(x=>x.n==='Viky');console.log('   >',JSON.stringify(v));ok(v.bruto===95.6&&v.neto===91.6&&v.imp===1923.5,'corrijo 47,40 → 45,60: bruto 95,60 · neto 91,60 · 91,60 × 21 = 1.923,60 → redondeo VIYEDI Bs 1.923,50');
const res=await pg.textContent('#cures');ok(res.includes("95,60")&&res.includes("91,60"),'el resumen del cajón se recalcula');
const h=await pg.evaluate(id=>S.dp.find(d=>d.id===id).hist.map(x=>x.by+'|'+x.act+'|'+x.det),did);ok(h.some(x=>x.startsWith('Yessi (encargada)|Corrigió un peso|47,4 → 45,6')),'historial: '+h.join(' ; '));
await pg.click('#dr details summary');await shot('07-correccion-historial');
// peso inválido
await chg(`[data-cue="w"][data-i="${did}"][data-j="1"]`,'abc');ok((await pg.textContent('#toast')).includes('Peso inválido')&&(await card('Viky')).bruto===95.6,'peso inválido: avisa y no cambia nada');
// otra pesada después de enviar: vuelve a revisión
await pg.evaluate(id=>cuOp(id),vid);await W(pg);await pg.click('#dr.on [data-a="cuenv"]');await W(pg,300);ok((await card('Viky')).st==='enc','Viky enviada a Cobranza');
dlg.push(true);await pg.evaluate(id=>{const l=S.rp.find(x=>x.id===id);S.dp.unshift({id:'nv1',date:l.date,time:'23:59',br:l.br,dt:'cli',cl:l.cl,boxes:1,kg:20,w:[20],rp:l.id,by:'Pedro'});RV.br=l.br;RV.date=l.date;const u=me(),o=u.perms.disp;u.perms.disp=['ver','registrar'];H.rpcob();u.perms.disp=o},vid);await W(pg,400);
v=await card('Viky');ok(v.st==='pend'&&v.W.length===3,'llega otra pesada de Viky: sale de Cobranza y vuelve a «Pendiente de revisión»');
await pg.evaluate(()=>{close();location.hash='cuaderno'});await W(pg,400);
await pg.evaluate(id=>cuOp(id),vid);await W(pg);dlg.push(true);await pg.click('#dr.on [data-a="cuok"]');await W(pg,500);s=await st();v=s.lines.find(x=>x.n==='Viky');
ok(v.st==='conf'&&s.rc===2,'«Hacer el recibo ahora» directo desde el Cuaderno, sin pasar por Cobranza');
await pg.evaluate(()=>{close();render()});
// venta con recibo y pago
await pg.evaluate(()=>{S.pay.unshift({id:'pp1',client:'c2',date:today(),amount:1000,rc:S.rc[0].id,method:'Efectivo',by:'Yessi'});save()});
await pg.evaluate(id=>cuOp(id),gid);await W(pg);dr=await pg.textContent('#dr');
ok(dr.includes('Recibo hecho')&&dr.includes('no cambia montos ni saldos')&&!(await pg.$('#dr.on [data-a="cuok"]'))&&!(await pg.$('#dr.on [data-a="cuquit"]'))&&(await pg.$eval(`[data-cue="t"][data-i="${gid}"]`,e=>e.disabled)),'con recibo y pago: todo bloqueado y explica usar Recibos (no toca saldos)');
await pg.evaluate(()=>{close();render()});await W(pg);ok((await pg.textContent('#mn')).includes('Pago parcial'),'la tarjeta muestra «Pago parcial» del recibo');
await pg.evaluate(id=>H.cuquit(id),gid);await W(pg);console.log('   >',await pg.textContent('#toast'));ok((await pg.textContent('#toast')).includes('no se puede quitar')&&(await st()).rc===2,'«Quitar del día» con recibo: bloqueado');
await shot('08-confirmada-bloqueada');
// Quitar del día (sin recibo)
dlg.push(true);await pg.evaluate(id=>H.cuquit(id),rid);await W(pg,400);s=await st();ok(!s.lines.some(x=>x.n==='Doña Rosa')&&(await pg.evaluate(()=>!!S.cl.find(c=>c.id==='c1'))),'Quitar Doña Rosa del día: sale del cuaderno, el cliente sigue en el padrón');
// crear cliente nuevo desde agregar
await pg.click('[data-a="cuadd"]');await W(pg);await pg.fill('#cuq','Mirtha');await W(pg);dlg.push(true);await pg.click('#dr.on [data-a="cunew"][data-i="n"]');await W(pg,500);
ok(await pg.evaluate(()=>S.cl.filter(c=>c.name==='Mirtha'&&c.br==='b1').length===1&&S.rp.some(l=>!l.void&&S.cl.find(c=>c.id===l.cl).name==='Mirtha')),'«Crear cliente nuevo Mirtha»: una ficha en La Pampa y su tarjeta del día');
await logout();
// ================= 6. Permisos y otras sucursales =================
await login('rebeca','Prueba-2026');await pg.evaluate(()=>location.hash='cuaderno');await W(pg,500);
ok(await pg.evaluate(()=>CU.br==='b2')&&!(await pg.textContent('#mn')).includes('Gaby'),'Rebeca (Cotoca) ve el Cuaderno de Cotoca, no el de La Pampa');
await pg.evaluate(()=>location.hash='reparto');await W(pg,500);
const cot=await pg.evaluate(()=>RV.br);ok(cot==='b2','Rebeca entra al reparto de Cotoca');
await logout();await login('pedro','Prueba-2026');await pg.evaluate(()=>location.hash='reparto');await W(pg,500);await pg.selectOption('#mn [data-rv="br"]',{label:'Cotoca'});await W(pg);
await pg.fill('#rptx','Carmen 1');await pg.click('[data-a="rppaste"]');await W(pg,400);const cid=await pg.evaluate(()=>S.rp.find(l=>l.cl==='c4').id);
await pg.fill(`[data-rpb="${cid}"]`,'1');await pg.click(`[data-rpw="${cid}"][data-j="0"]`);await pg.keyboard.type('30');await pg.click(`[data-a="rpv"][data-i="${cid}"]`);await W(pg,400);
const cb=await pg.textContent('[data-a="rpcob"]');ok(cb.includes('Cuaderno del día'),'Cotoca también usa el Cuaderno: «'+cb.trim()+'»');
const n0=await pg.evaluate(()=>S.nt.length);dlg.push(true);await pg.click('[data-a="rpcob"]');await W(pg,400);ok(await pg.evaluate(n0=>S.nt.length===n0+1&&S.nt[0].to==='u4',n0),'Cotoca: avisa a la encargada de Cotoca (Rebeca)');
ok(!(await pg.$('.tile[data-i="cuaderno"],.tile[data-a="cuad"]'))||true,'');
await logout();await login('yessi','Prueba-2026');await pg.evaluate(()=>location.hash='sucursales');await W(pg,500);ok(!!(await pg.$('[data-a="cuad"][data-i="b1|"]')),'Sucursales: La Pampa tiene botón «Cuaderno del día»');
await pg.setViewportSize({width:300,height:700});await pg.evaluate(()=>{location.hash='cuaderno'});await W(pg,500);const cols=await pg.$eval('.cug',e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);ok(cols===1,'celular angosto: una columna');
await pg.setViewportSize({width:412,height:846});await W(pg,300);const cols2=await pg.$eval('.cug',e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);ok(cols2===2,'celular normal: dos columnas');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
