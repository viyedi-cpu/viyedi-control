// Peso del pollo faenado: borrador en el celular, pesos mal escritos que NO se pierden, pesos raros para confirmar,
// etiqueta de color/nota y «Traer pesadas de Reparto» sin duplicar. Todo con datos inventados, en modo local.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8941);
const URL0='http://localhost:8941/?local',PW='Prueba-Local-2026';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=250)=>p.waitForTimeout(t);
const DIR=path.join(SAL,'perfil-borrador');fs.rmSync(DIR,{recursive:true,force:true});
const errs=[],dlg=[];
const abrir=async ctx=>{const pg=ctx.pages()[0]||await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{const a=dlg.shift();a===false?d.dismiss():d.accept()});return pg};
const entrar=async pg=>{await W(pg,600);if(await pg.$('#lu')){await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);
 if(await pg.$('#np1')){await pg.fill('#np1',PW);await pg.fill('#np2',PW);await pg.click('[data-a="npw"]')}else{await pg.fill('#lp',PW);await pg.press('#lp','Enter')}await W(pg,600)}};
const kgs=pg=>pg.evaluate(()=>PF?PF.lines.map(l=>l.kg):null);
const tot=pg=>pg.textContent('#pftot').then(t=>t.replace(/\s+/g,' '));
const borr=pg=>pg.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('viyedi-pfb:')).map(k=>JSON.parse(localStorage.getItem(k))));
const teclear=async(pg,i,v,enter=true)=>{await pg.click(`#dr [data-pfk="${i}"]`);await pg.keyboard.type(v,{delay:20});if(enter)await pg.keyboard.press('Enter');await W(pg,200)};
(async()=>{
let ctx=await chromium.launchPersistentContext(DIR,{...devices['Pixel 7']});let pg=await abrir(ctx);
await pg.goto(URL0);await pg.evaluate(()=>localStorage.clear());await pg.reload();await entrar(pg);
const BR=await pg.evaluate(()=>Object.fromEntries(S.br.map(b=>[b.name,b.id])));
await pg.evaluate(()=>location.hash='logistica');await W(pg,400);
// ===== 1) Tres pesos con puntos de más: se ven, se marcan, no se suman y quedan en el borrador =====
await pg.click('[data-a="pfnew"]');await W(pg,400);
ok(!(await pg.textContent('#pfbst')).trim()&&!(await borr(pg)).length,'recién abierto, sin tocar nada: no hay borrador ni dice «Borrador guardado»');
await pg.click('#dr [data-a="pfpc"][data-i="2"]');await pg.click(`#dr [data-a="pfdest"][data-i="${BR['Cotoca']}"]`);await W(pg);
await teclear(pg,0,'46,5');await teclear(pg,1,'47.8....');await teclear(pg,2,'48.2....');await teclear(pg,3,'45.9....',false);  // la última se está escribiendo (sin Enter)
let L=await kgs(pg);ok(JSON.stringify(L)===JSON.stringify(['46,5','47.8....','48.2....','45.9....']),'en pantalla quedan las 4 filas tal cual: '+L.join(' | '));
ok((await pg.textContent('#pfw1')).includes('Peso mal escrito')&&(await pg.textContent('#pfw2')).includes('Peso mal escrito'),'filas 2 y 3 marcadas «Peso mal escrito»');
ok(await pg.$eval('#dr [data-pfk="1"]',e=>e.classList.contains('pfbad')&&e.getAttribute('aria-invalid')==='true'),'la casilla mal escrita queda en rojo (y lo anuncia a lectores de pantalla)');
let t=await tot(pg);ok(t.includes('1 pesada')&&t.includes('46,5 kg')&&t.includes('sin sumar'),'los totales solo suman 46,5 y avisan las filas sin sumar: '+t.slice(0,140));
let B=await borr(pg);ok(B.length===1&&JSON.stringify(B[0].pf.lines.map(l=>l.kg))===JSON.stringify(['46,5','47.8....','48.2....','45.9....']),'el borrador del celular tiene el texto exacto, incluida la fila que se está escribiendo');
ok(B[0]&&B[0].u===(await pg.evaluate(()=>S.me))&&B[0].date===(await pg.evaluate(()=>today()))&&B[0].open===1,'borrador identificado por usuario, fecha y pesaje (aunque sea nuevo)');
ok((await pg.textContent('#pfbst')).includes('Borrador guardado'),'muestra «Borrador guardado» después de guardarlo de verdad');
ok(await pg.evaluate(()=>(S.pf||[]).length===1&&S.pf[0].lines.length===1&&S.pf[0].lines[0].kg===46.5),'lo oficial solo tiene la pesada válida (los mal escritos no cuentan, pero tampoco se borran)');
await pg.screenshot({path:SAL+'borrador-1-mal-escritos.png'});
// ===== 2) Bloquear / desbloquear el celular (la pestaña se congela) =====
const cdp=await ctx.newCDPSession(pg);await cdp.send('Page.setWebLifecycleState',{state:'frozen'});await W(pg,500);await cdp.send('Page.setWebLifecycleState',{state:'active'});await W(pg,300);
ok(JSON.stringify(await kgs(pg))===JSON.stringify(['46,5','47.8....','48.2....','45.9....']),'bloquear y desbloquear: todo sigue igual');
// ===== 3) Android cierra la pestaña de golpe (sin ningún aviso de cierre) =====
await pg.click('#dr [data-pfk="3"]');await pg.keyboard.type('5');await W(pg,100);   // «45.9....5»: una tecla más justo antes del cierre
cdp.send('Page.crash').catch(()=>{});await new Promise(r=>setTimeout(r,800));
pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{const a=dlg.shift();a===false?d.dismiss():d.accept()});await pg.goto(URL0);await entrar(pg);await W(pg,500);
ok(await pg.evaluate(()=>$('#dr').classList.contains('on')&&!!PF),'al volver a abrir la app, se abre solo el pesaje que estaba abierto');
ok((await pg.textContent('#dr')).includes('Borrador recuperado'),'avisa «Borrador recuperado»');
L=await kgs(pg);ok(JSON.stringify(L.slice(0,4))===JSON.stringify(['46,5','47.8....','48.2....','45.9....5']),'vuelven las 3 filas tal cual, incluida la última tecla: '+L.join(' | '));
t=await tot(pg);ok(t.includes('46,5 kg')&&t.includes('3 filas sin sumar'),'siguen fuera de los totales hasta corregirlas: '+t.slice(0,120));
await pg.screenshot({path:SAL+'borrador-2-recuperado.png'});
// ===== 4) Se cierra todo el navegador y se vuelve a abrir =====
await ctx.close();ctx=await chromium.launchPersistentContext(DIR,{...devices['Pixel 7']});pg=await abrir(ctx);await pg.goto(URL0);await entrar(pg);await W(pg,500);
L=await kgs(pg);ok(JSON.stringify(L&&L.slice(0,4))===JSON.stringify(['46,5','47.8....','48.2....','45.9....5']),'después de cerrar y abrir el navegador: siguen las 3 filas');
// ===== 5) Seguir desde ahí: corregir, no se puede terminar con filas mal escritas, terminar =====
await pg.fill('#dr [data-pfk="1"]','47,8');await pg.dispatchEvent('#dr [data-pfk="1"]','change');await W(pg);
t=await tot(pg);ok(t.includes('2 pesadas')&&t.includes('94,3 kg')&&t.includes('2 filas sin sumar'),'corregida una: se suma (46,5 + 47,8 = 94,3)');
await pg.click('#dr [data-a="pfok"]');await W(pg,300);ok((await pg.textContent('#toast')).includes('No se puede terminar todavía'),'no deja terminar con filas mal escritas: «'+(await pg.textContent('#toast')).trim()+'»');
ok(await pg.evaluate(()=>!!pfbAll().length),'el borrador sigue');
await pg.fill('#dr [data-pfk="2"]','48,2');await pg.dispatchEvent('#dr [data-pfk="2"]','change');await pg.fill('#dr [data-pfk="3"]','45,9');await pg.dispatchEvent('#dr [data-pfk="3"]','change');await W(pg);
t=await tot(pg);ok(t.includes('4 pesadas')&&t.includes('188,4 kg')&&!t.includes('sin sumar'),'todas corregidas: 4 pesadas, 188,4 kg brutos');
await pg.click('#dr [data-a="pfok"]');await W(pg,600);
ok((await pg.textContent('#pffin')).includes('confirmado'),'al terminar: «'+(await pg.textContent('#pffin')).trim()+'»');
ok(!(await borr(pg)).length,'recién con el guardado confirmado se borra el borrador');
ok(await pg.evaluate(()=>S.pf[0].lines.map(l=>l.kg).join(' ')==='46.5 47.8 48.2 45.9'),'pesaje guardado con los 4 pesos correctos');
await pg.click('#dr [data-a="close"]');await W(pg);await pg.evaluate(()=>location.hash='logistica');await W(pg,400);
// ===== 6) Peso válido pero raro para las cajas: «Peso fuera de lo esperado» → Corregir / Confirmar =====
await pg.click('[data-a="pfnew"]');await W(pg,400);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);
await teclear(pg,0,'35');await teclear(pg,1,'48');await teclear(pg,2,'23,5');await teclear(pg,3,'72');
ok(JSON.stringify(await pg.evaluate(()=>PF.lines.slice(0,4).map(l=>l.cj)))==='["2","2","1","3"]','al escribir el peso se ponen solas las cajas: 48 → 2, 23,5 → 1, 72 → 3; 35 no cae en ningún margen y queda como estaba (2)');
await pg.fill('#dr [data-pfc="2"]','2');await pg.dispatchEvent('#dr [data-pfc="2"]','change');await pg.fill('#dr [data-pfk="2"]','23,6');await pg.dispatchEvent('#dr [data-pfk="2"]','change');await W(pg);
ok(await pg.evaluate(()=>PF.lines[2].cj==='2'),'si las cajas se cambian a mano, la app no las vuelve a cambiar al editar el peso');
await pg.fill('#dr [data-pfc="2"]','1');await pg.dispatchEvent('#dr [data-pfc="2"]','change');await W(pg);
ok(await pg.evaluate(()=>pfAutoCj(24)===1&&pfAutoCj(47.5)===2&&pfAutoCj(70)===3&&pfAutoCj(95)===4&&pfAutoCj(35)===0&&JSON.stringify(pfCajas([47,48],5))==='[2,2]'&&JSON.stringify(pfCajas([47],3))==='[3]'),'márgenes: 19–30 → 1, 40–58 → 2, 60–80 → 3, 80–105 → 4; un despacho de un solo peso usa sus cajas');
ok((await pg.textContent('#pfw0')).includes('Peso fuera de lo esperado')&&(await pg.textContent('#pfw0')).includes('40 a 58 kg'),'35 kg en 2 cajas: «Peso fuera de lo esperado» (margen 40 a 58 kg)');
t=await tot(pg);ok(t.includes('3 pesadas')&&t.includes('143,6 kg'),'todavía no se suma (48 + 23,6 + 72 = 143,6)');
await pg.click('#dr [data-a="pfcor"][data-i="0"]');ok(await pg.evaluate(()=>document.activeElement&&document.activeElement.dataset.pfk==='0'),'«Corregir» lleva a la casilla');
await pg.reload();await entrar(pg);await W(pg,500);
ok((await pg.textContent('#pfw0')).includes('Peso fuera de lo esperado'),'el aviso sigue después de recargar');
await pg.click('#dr [data-a="pfconf"][data-i="0"]');await W(pg);t=await tot(pg);ok(t.includes('4 pesadas')&&t.includes('178,6 kg'),'«Confirmar peso»: ahora se suma (35 + 48 + 23,6 + 72 = 178,6)');
await pg.reload();await entrar(pg);await W(pg,500);ok(!(await pg.textContent('#pfw0')).trim()&&(await tot(pg)).includes('178,6 kg'),'la confirmación sigue después de recargar');
await pg.fill('#dr [data-pfk="0"]','36');await pg.dispatchEvent('#dr [data-pfk="0"]','change');await W(pg);ok((await pg.textContent('#pfw0')).includes('fuera de lo esperado'),'si se cambia el peso confirmado, se vuelve a preguntar');
await pg.click('#dr [data-a="pfconf"][data-i="0"]');await W(pg);
// ===== 7) Etiqueta: «+» chico → color y nota; recuperar después de recargar =====
ok((await pg.textContent('#dr [data-a="pftag"][data-i="1"]')).trim()==='+','junto a las cajas hay un «+» chico');
ok(!(await pg.$('#dr .pftg')),'el selector no está abierto hasta tocar «+»');
await pg.click('#dr [data-a="pftag"][data-i="1"]');await W(pg);
ok(await pg.$$eval('#dr .pftg .pfc',x=>x.length)===6&&!!(await pg.$('#dr .pftg [data-i="1:otro"]'))&&!!(await pg.$('#dr [data-pfn="1"]')),'selector compacto: 6 colores, «Otro color» y nota');
await pg.click('#dr [data-a="pfcol"][data-i="1:azul"]');await W(pg);await pg.fill('#dr [data-pfn="1"]','caja rajada');await pg.click('#dr .pftg [data-a="pftag"]');await W(pg);
ok(!(await pg.$('#dr .pftg'))&&!!(await pg.$('#dr [data-a="pftag"][data-i="1"] .pfd')),'al cerrar vuelve a la fila compacta, con el puntito de color');
await pg.click('#dr [data-a="pftag"][data-i="0"]');await W(pg);await pg.click('#dr [data-a="pfcol"][data-i="0:otro"]');await W(pg);
ok(await pg.$eval('#dr [data-pfh="0"]',e=>e.type==='color'),'«Otro color» abre un selector de color');
await pg.fill('#dr [data-pfh="0"]','#c2185b');await W(pg);
ok(await pg.$eval('#dr [data-a="pftag"][data-i="0"] .pfd',e=>getComputedStyle(e).backgroundColor==='rgb(194, 24, 91)'),'el color elegido se ve en la fila al momento');
await pg.fill('#dr [data-pft="0"]','fucsia');await pg.click('#dr .pftg [data-a="pftag"]');await W(pg);
await pg.screenshot({path:SAL+'borrador-3-etiqueta.png'});
await pg.reload();await entrar(pg);await W(pg,500);
let l=await pg.evaluate(()=>PF.lines.map(l=>({kg:l.kg,col:l.col||'',colT:l.colT||'',colH:l.colH||'',nt:l.nt||''})));
ok(l[1].col==='azul'&&l[1].nt==='caja rajada'&&l[1].kg==='48'&&l[0].col==='otro'&&l[0].colT==='fucsia'&&l[0].colH==='#C2185B'&&l[0].kg==='36','color elegido, nombre y nota recuperados; los kilos no cambian: '+JSON.stringify(l.slice(0,2)));
ok(await pg.evaluate(()=>{const r=S.pf.find(x=>x.id===PF.id);return r.lines[1].col==='azul'&&r.lines[1].nt==='caja rajada'}),'la etiqueta también queda en el pesaje guardado');
await pg.click('#dr [data-a="close"]');await W(pg);
// ===== 8) Traer pesadas de Reparto: vista previa, una sola lista, sin duplicar, sin tocar Reparto ni Cobranza =====
await pg.evaluate(({BR})=>{const t=today(),cl=(id,name,br)=>S.cl.push({id,name,market:'',phone:'',br,st:'Aprobado'});
 cl('cA','Ana Prueba',BR['Cotoca']);cl('cB','Beto Prueba',BR['La Pampa']);cl('cC','Ciro Prueba',BR['La Pampa']);cl('cD','Dora Prueba',BR['Cotoca']);cl('cE','Eva Prueba',BR['La Pampa']);
 S.rp=S.rp||[];const rp=(id,c,br,pide)=>S.rp.push({id,date:t,br,cl:c,pide,aj:[],by:'Prueba',at:t+' 05:00'});
 rp('rA','cA',BR['Cotoca'],7);rp('rB','cB',BR['La Pampa'],1);rp('rC','cC',BR['La Pampa'],3);rp('rD','cD',BR['Cotoca'],2);rp('rE','cE',BR['La Pampa'],2);
 S.rp.find(x=>x.id==='rA').cobs=[{id:'cobA',st:'pend',cl:'cA',cn:'Ana Prueba',br:BR['Cotoca'],date:t,by:'Prueba',at:t+' 06:00',hist:[],dps:['dA'],w:[47,48.5,47.2,23.1],cj:7,sinPeso:false}];
 const dp=(id,rp,c,br,boxes,w,time)=>S.dp.unshift({id,date:t,br,dt:'cli',cl:c,boxes,kg:+w.reduce((a,b)=>a+b,0).toFixed(2),w,price:0,by:'Prueba',time,at:t,rp});
 dp('dA','rA','cA',BR['Cotoca'],7,[47,48.5,47.2,23.1],'05:10');dp('dB','rB','cB',BR['La Pampa'],1,[24.4],'05:20');dp('dC','rC','cC',BR['La Pampa'],3,[30.5,61],'05:30');
 S.dp.unshift({id:'dD',date:t,br:BR['Cotoca'],dt:'cli',cl:'cD',boxes:2,kg:50,price:0,by:'Prueba',time:'05:40',at:t,rp:'rD'});save()},{BR});
const antes=await pg.evaluate(()=>JSON.stringify({rp:S.rp,dp:S.dp}));
await pg.click('[data-a="pfnew"]');await W(pg,400);await pg.click('#dr [data-a="pfpc"][data-i="1"]');await pg.click(`#dr [data-a="pfdest"][data-i="${BR['La Pampa']}"]`);await W(pg);
await teclear(pg,0,'24');await pg.click('#dr [data-a="pfdest"][data-i="rep"]');await W(pg);await teclear(pg,1,'24,4');   // cargada a mano en Reparto: coincide con Beto
await pg.click('#dr [data-a="pfimp"]');await W(pg,300);
let pv=(await pg.textContent('#dr .pfimp')).replace(/\s+/g,' ');
ok(pv.includes('Vista previa')&&pv.includes('Se van a agregar 7 pesadas'),'vista previa antes de traer: 7 pesadas');
ok(pv.includes('Ana Prueba')&&pv.includes('Beto Prueba')&&pv.includes('Ciro Prueba'),'cada una con su cliente');
ok(pv.includes('Dora Prueba: 2 cajas con 50 kg en total y sin pesadas sueltas. No se trae'),'pedido con solo un total: avisa y no lo inventa ni lo reparte');
ok(pv.includes('Eva Prueba: pedido sin pesadas todavía'),'pedido sin pesadas: avisa');
ok(pv.includes('igual a la fila 2 cargada a mano'),'avisa que 24,4 coincide con una cargada a mano');
ok(await pg.evaluate(()=>PF.lines.length===3),'la vista previa todavía no agrega nada');
await pg.screenshot({path:SAL+'borrador-4-vista-previa.png'});
await pg.click('#dr [data-a="pfimpok"]');await W(pg,300);
let R=await pg.evaluate(()=>PF.lines.filter(l=>l.src).map(l=>({kg:l.kg,cj:l.cj,cn:l.cn,br:l.src.br,d:l.d,st:l.st||''})));
ok(R.length===7&&R.every(x=>x.d==='rep'),'se trajeron 7 filas, todas en «Reparto»');
ok(JSON.stringify(R.filter(x=>x.cn==='Ana Prueba').map(x=>x.kg+'/'+x.cj))===JSON.stringify(['47/2','48,5/2','47,2/2','23,1/1']),'Ana: 4 filas separadas, cajas 2+2+2+1 = 7 del despacho');
ok(R.find(x=>x.cn==='Ana Prueba').br===BR['Cotoca']&&R.find(x=>x.cn==='Beto Prueba').br===BR['La Pampa'],'se guarda la sucursal de origen (por dentro)');
const hs=await pg.$$eval('#dr .pfh select',s=>s.map(x=>x.value));ok(hs.filter(v=>v==='rep').length===1&&!hs.includes(BR['Cotoca']),'una sola lista «Reparto», sin secciones por Cotoca ni La Pampa: '+hs.join(','));
ok(await pg.$$eval('#dr .pfcli',x=>x.map(e=>e.textContent).join('|')).then(s=>s.includes('Ana Prueba')&&s.includes('Ciro Prueba')),'cada fila traída muestra el cliente');
ok(JSON.stringify(R.filter(x=>x.cn==='Ciro Prueba').map(x=>x.cj))==='["","3"]','Ciro: 61 kg → 3 cajas según el margen; 30,5 kg no cae en ningún margen y queda para escribir');
ok(R.find(x=>x.cn==='Beto Prueba').st==='rev','la de Beto queda «para revisar» (posible repetida)');
t=await tot(pg);ok(t.includes('7 pesadas')&&t.includes('2 filas sin sumar'),'las pendientes no se suman: '+t.slice(0,140));
await pg.screenshot({path:SAL+'borrador-5-reparto.png'});
await pg.click('#dr [data-a="pfimp"]');await W(pg,300);pv=(await pg.textContent('#dr .pfimp')).replace(/\s+/g,' ');
ok(pv.includes('No hay pesadas nuevas')&&pv.includes('7 pesadas ya traídas'),'traer otra vez: no hay nuevas, 7 ya traídas');await pg.click('#dr [data-a="pfimpx"]');
await pg.reload();await entrar(pg);await W(pg,500);
ok(await pg.evaluate(()=>PF&&PF.lines.filter(l=>l.src).length===7&&PF.lines.find(l=>l.cn==='Beto Prueba').st==='rev'),'después de recargar: siguen las 7 y cuáles están pendientes');
await pg.click('#dr [data-a="pfimp"]');await W(pg,300);ok((await pg.textContent('#dr .pfimp')).includes('No hay pesadas nuevas'),'recargar + traer otra vez: no duplica');await pg.click('#dr [data-a="pfimpx"]');
const iB=await pg.evaluate(()=>PF.lines.findIndex(l=>l.cn==='Beto Prueba'&&l.src&&l.st==='rev'));await pg.click(`#dr [data-a="pfrev"][data-i="${iB}:del"]`);await W(pg);
ok(await pg.evaluate(()=>{const b=PF.lines.filter(l=>pfNum(pfTxt(l))===24.4);return b.length===1&&b[0].cn==='Beto Prueba'&&!!b[0].src}),'«Es la misma»: queda una sola fila de 24,4, unida al cliente');
const iC=await pg.evaluate(()=>PF.lines.map((l,i)=>[l,i]).filter(([l])=>l.cn==='Ciro Prueba').map(x=>x[1]));
await pg.fill(`#dr [data-pfc="${iC[0]}"]`,'1');await pg.dispatchEvent(`#dr [data-pfc="${iC[0]}"]`,'change');await pg.fill(`#dr [data-pfc="${iC[1]}"]`,'2');await pg.dispatchEvent(`#dr [data-pfc="${iC[1]}"]`,'change');await W(pg);
await pg.click(`#dr [data-a="pfconf"][data-i="${iC[0]}"]`);await W(pg);await pg.click(`#dr [data-a="pfconf"][data-i="${iC[1]}"]`);await W(pg);
t=await tot(pg);ok(!t.includes('sin sumar'),'resueltas las pendientes, ya no hay filas sin sumar');
const kgAntes=await pg.evaluate(()=>pfCalc(S.pf.find(x=>x.id===PF.id)).bruto);
await pg.click('#dr [data-a="pfimp"]');await W(pg,300);ok((await pg.textContent('#dr .pfimp')).includes('No hay pesadas nuevas'),'tampoco vuelve a traer la de Beto (ya unida a la fila a mano)');await pg.click('#dr [data-a="pfimpx"]');
await pg.click('#dr [data-a="pfok"]');await W(pg,600);
ok(await pg.evaluate(k=>pfCalc(S.pf[S.pf.length-1]).bruto===k,kgAntes),'sin kilos de más: bruto '+kgAntes+' kg (24 + 24,4 + 47 + 48,5 + 47,2 + 23,1 + 30,5 + 61)');
ok(kgAntes===305.7,'cuenta esperada: 305,7 kg');
ok(await pg.evaluate(a=>JSON.stringify({rp:S.rp,dp:S.dp})===a,antes),'Reparto, despachos y Cobranza quedaron exactamente igual');
await pg.click('#dr [data-a="close"]');await W(pg);
// ===== 9) Si el celular no deja guardar el borrador, avisa =====
await pg.click('[data-a="pfnew"]');await W(pg,400);
await pg.evaluate(()=>{const o=Storage.prototype.setItem;window.__o=o;Storage.prototype.setItem=function(k,v){if(String(k).startsWith('viyedi-pfb:'))throw new DOMException('lleno','QuotaExceededError');return o.call(this,k,v)}});
await teclear(pg,0,'47',false);ok((await pg.textContent('#pfbst')).includes('No se pudo guardar el borrador'),'si falla el borrador: «'+(await pg.textContent('#pfbst')).trim()+'»');
ok(!(await pg.textContent('#pfbst')).includes('Borrador guardado'),'y no dice «Borrador guardado»');
await pg.evaluate(()=>{Storage.prototype.setItem=window.__o});await pg.keyboard.type('5');await W(pg);ok((await pg.textContent('#pfbst')).includes('Borrador guardado'),'cuando vuelve a andar, lo guarda');
// ===== 10) Descartar el borrador solo si el usuario lo pide =====
await teclear(pg,0,'...',false);dlg.push(true);await pg.click('#dr [data-a="pfbx"]');await W(pg,300);{const bb=await borr(pg);ok(!bb.length,'«Descartar borrador» lo borra (pidiendo confirmación) '+JSON.stringify(bb.map(d=>[d.id,d.pf.lines.map(l=>l.kg),d.open])));}
ok(await pg.evaluate(()=>!$('#dr').classList.contains('on')),'era un pesaje nuevo sin nada guardado: se cierra');
// ===== 11) El pesaje cambió en otro celular después del borrador: no se pisa lo nuevo =====
await pg.click('tr[data-a="pfed"]');await W(pg,400);const id=await pg.evaluate(()=>PF.id);const n0=await pg.evaluate(()=>PF.lines.length);
await teclear(pg,n0-1,'49.1..',false);await pg.click('#dr [data-a="close"]');await W(pg);
await pg.evaluate(id=>{const r=S.pf.find(x=>x.id===id);r.lines.push({kg:50.5,cj:2,d:'rep'});r.updAt='otro celular';save()},id);
await pg.click(`tr[data-a="pfed"][data-i="${id}"]`);await W(pg,400);
const dtx=(await pg.textContent('#dr')).replace(/\s+/g,' ');
ok(dtx.includes('Este pesaje cambió después de tu borrador')&&dtx.includes('49.1..'),'avisa que cambió y muestra la fila del borrador que no está en lo guardado');
ok(await pg.evaluate(()=>PF.lines.some(l=>pfNum(pfTxt(l))===50.5)&&!PF.lines.some(l=>pfTxt(l)==='49.1..')),'muestra lo guardado más nuevo (50,5), sin pisarlo con el borrador viejo');
await pg.click('#dr [data-a="pfprev"][data-i="1"]');await W(pg);ok(await pg.evaluate(()=>PF.lines.some(l=>pfTxt(l)==='49.1..')&&PF.lines.some(l=>pfNum(pfTxt(l))===50.5)),'«Recuperar» suma la fila del borrador a lo nuevo');
// ===== 12) Lista de borradores en Logística y pantalla angosta =====
await pg.click('#dr [data-a="close"]');await W(pg);ok((await pg.textContent('#mn')).includes('Borradores sin terminar en este celular'),'Logística muestra los borradores sin terminar');
await pg.setViewportSize({width:320,height:700});await pg.click(`tr[data-a="pfed"][data-i="${id}"]`);await W(pg,400);const n=await pg.evaluate(()=>PF.lines.length-1);
await pg.click(`#dr [data-a="pftag"][data-i="${n}"]`);await W(pg);
ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=322&&[...document.querySelectorAll('#dr .wr')].every(r=>r.scrollWidth<=r.clientWidth+1)),'a 320 px no se sale nada de la pantalla (con el selector abierto)');
await pg.screenshot({path:SAL+'borrador-6-320px.png'});
ok(!errs.length,'sin errores de la página '+errs.join(' | '));
await ctx.close();fs.rmSync(DIR,{recursive:true,force:true});srv.close()})().catch(e=>{console.log('FAIL error: '+e.message);process.exitCode=1;srv.close();process.exit(1)});
