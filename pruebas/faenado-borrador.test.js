// Pedido 19/12: en «Peso del pollo faenado» no se pierde nada de lo escrito (borrador en el celular),
// los pesos mal escritos quedan visibles y marcados, avisos de peso fuera de lo esperado, y etiqueta de color/nota.
// Solo datos ficticios, modo local (no toca la nube ni el sitio publicado).
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8841);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=200)=>p.waitForTimeout(t);
const PW='Prueba-Local-2026';
async function entrar(pg){await W(pg,600);if(await pg.$('#lu')){await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,300);
 if(await pg.$('#np1')){await pg.fill('#np1',PW);await pg.fill('#np2',PW);await pg.click('[data-a="npw"]')}else{await pg.fill('#lp',PW);await pg.press('#lp','Enter')}await W(pg,800)}}
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
const kgs=()=>pg.evaluate(()=>PF.lines.map(l=>l.kg));const T=s=>pg.textContent(s);
const fila=async(i,v,enter=true)=>{await pg.click(`#dr [data-pfk="${i}"]`);await pg.keyboard.type(v);if(enter){await pg.keyboard.press('Enter');await W(pg,150)}};
const abierto=()=>pg.evaluate(()=>$('#dr').classList.contains('on')&&!!document.querySelector('#dr [data-pfk]'));
const borradores=()=>pg.evaluate(async()=>({ls:Object.keys(localStorage).filter(k=>k.startsWith('viyedi-pfb:')).length,idb:(await pfbIdb('all')).length}));
await pg.goto('http://localhost:8841/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await entrar(pg);
await pg.evaluate(()=>location.hash='logistica');await W(pg,500);
const CO=await pg.evaluate(()=>S.br.find(b=>b.name==='Cotoca').id);

// ===== 1) tres pesos con puntos de más: no se borran, se marcan y no cuentan =====
await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);await pg.click(`#dr [data-a="pfdest"][data-i="${CO}"]`);await W(pg);
await fila(0,'45');await fila(1,'46,5');
await fila(2,'47.8....');                       // Enter con peso mal escrito: no avanza, marca la fila
ok((await T('#pfwn_2')).includes('Peso mal escrito')&&(await pg.getAttribute('#pfrw_2','class')).includes('bad'),'«47.8....» queda marcada «Peso mal escrito» al dar Enter');
ok(await pg.evaluate(()=>document.activeElement&&document.activeElement.dataset.pfk==='2'),'el cursor se queda en la fila para corregirla');
await pg.click('#dr [data-a="pfadd"]');await W(pg);await pg.keyboard.type('48.2....');
await pg.click('#dr [data-a="pfadd"]');await W(pg);await pg.keyboard.type('46.9..');   // la última se está escribiendo (sin Enter)
const esperado=['45','46,5','47.8....','48.2....','46.9..'];
ok(JSON.stringify(await kgs())===JSON.stringify(esperado),'en pantalla quedan las 5 filas tal cual: '+(await kgs()).join(' | '));
let tot=await T('#pftot');ok(tot.includes('2 pesadas')&&tot.includes('91,5 kg')&&tot.includes('sin contar'),'los totales cuentan solo las 2 correctas (91,5 kg) y avisan las que no se cuentan');
ok((await T('#pfst')).includes('Borrador guardado'),'aparece «Borrador guardado» → '+(await T('#pfst')).trim());
await W(pg,500);const bd=await borradores();ok(bd.ls===1&&bd.idb===1,'el borrador está en el celular (localStorage y IndexedDB): '+JSON.stringify(bd));
ok(await pg.evaluate(()=>{const r=S.pf[0];return r.lines.length===2&&r.lines.map(l=>l.kg).join()==='45,46.5'}),'el pesaje oficial lleva solo las 2 filas correctas (ninguna guardada como cero)');

// ===== 2) bloquear / desbloquear el celular (congelar y despertar la pestaña) y seguir =====
let lock='no se pudo emular';try{const c=await ctx.newCDPSession(pg);await c.send('Page.setWebLifecycleState',{state:'frozen'});await W(pg,400);await c.send('Page.setWebLifecycleState',{state:'active'});lock='ok'}catch(e){lock=e.message}
ok(lock==='ok','bloqueo emulado (pestaña congelada y despertada): '+lock);
await pg.click('#dr [data-pfk="4"]');await pg.keyboard.press('End');await pg.keyboard.type('.');await W(pg,100);
ok(await pg.evaluate(()=>PF.lines[4].kg==='46.9...'&&JSON.parse(localStorage.getItem(pfbK(PF.id))).pf.lines[4].kg==='46.9...'),'después del desbloqueo se sigue escribiendo y el borrador se actualiza al instante');

// ===== 3) recargar: vuelven las filas tal cual, incluida la última que se escribía =====
const esp2=['45','46,5','47.8....','48.2....','46.9...'];
await pg.reload();await entrar(pg);await W(pg,700);
ok(await abierto(),'al recargar, el pesaje se vuelve a abrir solo');
ok((await T('#pfst')).includes('Borrador recuperado'),'aparece «Borrador recuperado» → '+(await T('#pfst')).trim());
let L=await kgs();ok(JSON.stringify(L.slice(0,5))===JSON.stringify(esp2),'vuelven las filas exactas: '+L.join(' | '));
ok(await pg.evaluate(()=>[2,3,4].every(i=>$('#pfrw_'+i).className.includes('bad')&&$('#pfwn_'+i).textContent.includes('Peso mal escrito'))),'las 3 siguen marcadas «Peso mal escrito» después de recargar');
tot=await T('#pftot');ok(tot.includes('2 pesadas')&&tot.includes('91,5 kg')&&tot.includes('3 filas sin contar'),'siguen sin contarse en los totales');
await pg.click('#dr [data-a="pfok"]');await W(pg,300);
ok(await abierto()&&await pg.evaluate(()=>!S.aud.some(a=>a.act==='Terminó pesaje de pollo faenado')),'«Terminar» no deja terminar con filas mal escritas');
await pg.screenshot({path:SAL+'faenado-borrador-marcadas.png'});

// ===== 4) cerrar y volver a abrir el mismo pesaje desde la lista =====
await pg.click('#dr [data-a="close"]');await W(pg,300);
ok((await T('#mn')).includes('Borradores sin terminar')&&(await T('#mn')).includes('3 para revisar'),'en Logística aparece el aviso de borrador sin terminar (3 para revisar)');
await pg.click(`#mn tr[data-a="pfed"][data-i="${await pg.evaluate(()=>PF.id)}"]`);await W(pg,400);
L=await kgs();ok(JSON.stringify(L.slice(0,5))===JSON.stringify(esp2)&&(await T('#pfst')).includes('Borrador recuperado'),'reabrir el pesaje recupera el borrador (no la versión sin esas filas)');

// ===== 5) corregir y seguir desde ahí =====
for(const [i,v] of [[2,'47,8'],[3,'48,2'],[4,'46,9']]){await pg.fill(`#dr [data-pfk="${i}"]`,v);await pg.dispatchEvent(`#dr [data-pfk="${i}"]`,"change");await W(pg,320)}
tot=await T('#pftot');ok(tot.includes('5 pesadas')&&tot.includes('234,4 kg')&&!tot.includes('sin contar'),'corregidas, entran en los totales (5 pesadas · 234,4 kg)');
await pg.click('#dr [data-a="pfok"]');await W(pg,700);
ok((await T('#pffin')).includes('El borrador se borró'),'al terminar: se confirma lo guardado y recién ahí se borra el borrador → '+(await T('#pffin')).trim());
ok(JSON.stringify(await borradores())==='{"ls":0,"idb":0}','no queda borrador en el celular');
ok(await pg.evaluate(()=>S.pf[0].lines.map(l=>l.kg).join()==='45,46.5,47.8,48.2,46.9'),'pesaje oficial con los 5 pesos correctos');
await pg.click('#dr [data-a="close"]');await W(pg,300);

// ===== 6) peso válido pero fuera de lo esperado (rango de prueba: 2 cajas 40–55 kg) =====
await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);
await pg.click('#dr details summary');await pg.fill('#dr [data-rgmin="2"]','40');await pg.fill('#dr [data-rgmax="2"]','55');await pg.click('#dr [data-a="pfrgok"]');await W(pg,300);
ok(await pg.evaluate(()=>JSON.stringify(S.cfg.pfRg)==='{"2":{"min":40,"max":55}}'),'rango de prueba guardado para 2 cajas');
await fila(0,'62,7');await fila(1,'47');
ok((await T('#pfwn_0')).includes('Peso fuera de lo esperado')&&!!await pg.$('#pfwn_0 [data-a="pffix"]')&&!!await pg.$('#pfwn_0 [data-a="pfcf"]'),'62,7 kg con 2 cajas: «Peso fuera de lo esperado» con «Corregir» y «Confirmar peso»');
tot=await T('#pftot');ok(tot.includes('1 pesada')&&tot.includes('47 kg'),'sin confirmar no entra en los totales');
await pg.click('#pfwn_0 [data-a="pffix"]');ok(await pg.evaluate(()=>document.activeElement.dataset.pfk==='0'),'«Corregir» lleva a la casilla del peso');
await pg.reload();await entrar(pg);await W(pg,700);
ok(await abierto()&&(await T('#pfwn_0')).includes('Peso fuera de lo esperado'),'el aviso sigue después de recargar');
await pg.click('#dr [data-a="pfok"]');await W(pg,300);ok(await abierto(),'no deja terminar con un peso sin confirmar');
await pg.click('#pfwn_0 [data-a="pfcf"]');await W(pg,200);
tot=await T('#pftot');ok((await T('#pfwn_0')).includes('Peso confirmado')&&tot.includes('2 pesadas')&&tot.includes('109,7 kg'),'«Confirmar peso»: se cuenta (2 pesadas · 109,7 kg)');
await pg.reload();await entrar(pg);await W(pg,700);ok((await T('#pfwn_0')).includes('Peso confirmado'),'la confirmación sigue después de recargar');
await pg.fill('#dr [data-pfk="0"]','63');await pg.dispatchEvent("#dr [data-pfk=\"0\"]","change");await W(pg,320);
ok((await T('#pfwn_0')).includes('Peso fuera de lo esperado'),'si se cambia el peso, hay que volver a confirmarlo');
await pg.fill('#dr [data-pfk="0"]','52');await pg.dispatchEvent("#dr [data-pfk=\"0\"]","change");await W(pg,320);

// ===== 7) etiqueta: «+» chico → color y nota; no cambia los kilos =====
const k1=await pg.evaluate(()=>PF.lines[1].k);
await pg.click(`#dr .pftg[data-i="${k1}"]`);await W(pg,150);ok(!!await pg.$('#dr .pftp'),'al tocar «+» se abre el selector compacto');
ok((await pg.$$('#dr .pftp .pfsw')).length===6&&(await T('#dr .pftp')).includes('Otro color'),'6 colores fijos + «Otro color»');
await pg.click('#dr .pftp .pfsw[aria-label="Azul"]');await W(pg,150);await pg.fill('#dr [data-pft="1"][data-f="nt"]','caja con fisura');await pg.dispatchEvent('#dr [data-pft="1"][data-f="nt"]','change');
await pg.click('#dr .pftp [data-a="pftag"]');await W(pg,150);
ok(!await pg.$('#dr .pftp')&&!!await pg.$(`#dr .pftg[data-i="${k1}"] .pfdot`),'al cerrar vuelve la fila compacta con un puntito de color');
ok(await pg.evaluate(()=>PF.lines[1].kg==='47'&&PF.lines[1].col==='azul'&&PF.lines[1].nt==='caja con fisura'),'la etiqueta no cambia los kilos');
const k0=await pg.evaluate(()=>PF.lines[0].k);await pg.click(`#dr .pftg[data-i="${k0}"]`);await W(pg,150);await pg.click('#dr .pftp [data-a="pfcol"][data-i="0:otro"]');await W(pg,150);
await pg.keyboard.type('celeste');await pg.click('#dr .pftp [data-a="pftag"]');await W(pg,150);
await pg.reload();await entrar(pg);await W(pg,700);
ok(await pg.evaluate(()=>PF.lines[1].col==='azul'&&PF.lines[1].nt==='caja con fisura'&&PF.lines[0].col==='otro'&&PF.lines[0].colT==='celeste'),'después de recargar se recuperan color, «otro color» y nota');
await pg.click('#dr [data-a="pfok"]');await W(pg,700);
ok(await pg.evaluate(()=>{const l=S.pf[1].lines;return l[1].col==='azul'&&l[1].nt==='caja con fisura'&&l[0].colT==='celeste'&&l[1].kg===47}),'el pesaje guardado conserva color y nota');
await pg.click('#dr [data-a="close"]');await W(pg,300);

// ===== 8) falla al guardar el pesaje definitivo: el borrador NO se borra =====
await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);await fila(0,'44');await fila(1,'45.5..');
await pg.fill('#dr [data-pfk="1"]','45,5');await pg.dispatchEvent("#dr [data-pfk=\"1\"]","change");await W(pg,320);
await pg.evaluate(()=>{window.__o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===LS)throw new DOMException('lleno','QuotaExceededError');return window.__o.call(this,k,v)}});
await pg.click('#dr [data-a="pfok"]');await W(pg,700);
ok((await T('#dr .dh')).includes('Pesaje sin confirmar')&&(await T('#pffin')).includes('El borrador sigue guardado'),'si falla el guardado: avisa y el borrador sigue → '+(await T('#pffin')).trim());
ok((await borradores()).ls===1,'el borrador sigue en el celular');
await pg.evaluate(()=>{Storage.prototype.setItem=window.__o});
await pg.click('#dr [data-a="pfed"]');await W(pg,400);ok((await T('#pfst')).includes('Borrador recuperado'),'«Seguir editando» abre el borrador');
await pg.click('#dr [data-a="pfok"]');await W(pg,700);ok((await T('#pffin')).includes('El borrador se borró')&&(await borradores()).ls===0,'al guardar bien, recién ahí se borra el borrador');
await pg.click('#dr [data-a="close"]');await W(pg,300);

// ===== 9) si no se puede guardar el borrador, avisa (no dice «guardado») =====
await pg.click('[data-a="pfnew"]');await W(pg,300);
await pg.evaluate(()=>{window.__o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(String(k).startsWith('viyedi-pfb'))throw new DOMException('lleno','QuotaExceededError');return window.__o.call(this,k,v)};PFB_DB=null;window.__io=indexedDB.open.bind(indexedDB);indexedDB.open=()=>{throw new Error('sin IndexedDB')}});
await pg.click('#dr [data-pfk="0"]');await pg.keyboard.type('4');await W(pg,400);
ok((await T('#pfst')).includes('No se pudo guardar el borrador')&&!(await T('#pfst')).includes('Borrador guardado'),'si falla el borrador: aviso en rojo, nunca «Borrador guardado» → '+(await T('#pfst')).trim());
await pg.evaluate(()=>{Storage.prototype.setItem=window.__o;indexedDB.open=window.__io;PFB_DB=null});
await pg.keyboard.type('5');await W(pg,300);ok((await T('#pfst')).includes('Borrador guardado'),'al volver a funcionar, vuelve «Borrador guardado»');

// ===== 10) otro usuario no ve este borrador; un cambio más nuevo hecho en otro lado no se pisa =====
ok(await pg.evaluate(()=>{const m=S.me;S.me='otro-usuario';const n=pfbMine().length;S.me=m;return n===0&&pfbMine().length===1}),'el borrador es de este usuario: otro usuario no lo ve');
await pg.keyboard.press('Enter');await W(pg,100);await fila(1,'46');await fila(2,'47.7...');
await pg.click('#dr [data-a="close"]');await W(pg,400);
const idK=await pg.evaluate(()=>{const r=S.pf.find(x=>x.id===PF.id);r.lines[0].kg=44;r.updMs=Date.now()+60000;save();return PF.id});   // después, otro celular corrigió la fila 1
await pg.click(`#mn tr[data-a="pfed"][data-i="${idK}"]`);await W(pg,400);
L=await kgs();ok(L[0]==='44'&&L.includes('47.7...')&&(await T('#pfst')).includes('juntado'),'el cambio más nuevo (44) se respeta y la fila mal escrita del borrador vuelve: '+L.join(' | '));

// ===== 11) pantalla chica (320 px): la fila con «+» entra sin desbordar =====
await pg.setViewportSize({width:320,height:720});await W(pg,300);
const ov=await pg.evaluate(()=>({doc:document.documentElement.scrollWidth,dr:$('#dr').scrollWidth-$('#dr').clientWidth}));
ok(ov.doc<=320&&ov.dr<=1,'a 320 px no hay desborde: '+JSON.stringify(ov));
await pg.screenshot({path:SAL+'faenado-borrador-320.png'});
ok(!errs.length,'sin errores en la página '+errs.join(' | '));
await b.close();srv.close()})().catch(e=>{console.log('FAIL error: '+e.message);process.exit(1)});
