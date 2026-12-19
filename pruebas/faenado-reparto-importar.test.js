// Pedido 19/12: en Faenado, «Reparto» es UNA sola lista. Se traen las pesadas registradas en Reparto (con vista previa),
// sin duplicar al importar dos veces ni al recargar, sin inventar cajas ni repartir totales, y sin tocar Reparto ni Cobros.
// Clientes y pesos ficticios, modo local.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8842);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=200)=>p.waitForTimeout(t);
const PW='Prueba-Local-2026';
async function entrar(pg){await W(pg,600);if(await pg.$('#lu')){await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,300);
 if(await pg.$('#np1')){await pg.fill('#np1',PW);await pg.fill('#np2',PW);await pg.click('[data-a="npw"]')}else{await pg.fill('#lp',PW);await pg.press('#lp','Enter')}await W(pg,800)}}
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
const T=s=>pg.textContent(s);
await pg.goto('http://localhost:8842/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await entrar(pg);
// Reparto ficticio de hoy: Cotoca «Cliente Uno» (1 viaje, 3 pesadas, 5 cajas) · La Pampa «Cliente Dos» (1 pesada, 1 caja) · La Pampa «Cliente Tres» (3 cajas sin pesar)
const ids=await pg.evaluate(()=>{const t=today(),LP=S.br.find(b=>b.name==='La Pampa').id,CO=S.br.find(b=>b.name==='Cotoca').id;
 const c1={id:'cf1',name:'Cliente Uno',br:CO},c2={id:'cf2',name:'Cliente Dos',br:LP},c3={id:'cf3',name:'Cliente Tres',br:LP};S.cl.push(c1,c2,c3);
 S.rp=S.rp||[];const rp=(id,c,br,pide)=>({id,date:t,br,cl:c.id,cn:c.name,pide,aut:null,cobs:[],aj:[],by:'Prueba',at:t+' 05:00'});S.rp.push(rp('rp1',c1,CO,5),rp('rp2',c2,LP,1),rp('rp3',c3,LP,3));
 const dp=(id,r,br,cl,boxes,w,time)=>({id,date:t,br,dt:'cli',cl,boxes,kg:+w.reduce((a,b)=>a+b,0).toFixed(2),w,price:0,by:'Prueba',time,at:t,rp:r});
 S.dp.unshift(dp('dp1','rp1',CO,'cf1',5,[44.1,45.2,22.6],'05:10'),dp('dp2','rp2',LP,'cf2',1,[23.4],'05:12'),dp('dp3','rp3',LP,'cf3',3,[],'05:14'));
 S.rp.find(x=>x.id==='rp2').cobs=[{id:'cb2',st:'pend',dps:['dp2'],w:[23.4],cj:1,cl:'cf2',cn:'Cliente Dos',date:t,br:LP,by:'Prueba',at:t+' 05:20',hist:[]}];save();return{LP,CO}});
const antes=await pg.evaluate(()=>JSON.stringify({dp:S.dp,rp:S.rp}));
await pg.evaluate(()=>location.hash='logistica');await W(pg,500);
await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);await pg.click(`#dr [data-a="pfdest"][data-i="${ids.CO}"]`);await W(pg);
await pg.click('#dr [data-pfk="0"]');await pg.keyboard.type('45,2');await pg.keyboard.press('Enter');await W(pg,150);   // pesada anotada a mano que coincide con una de Reparto
await pg.click('#dr [data-a="pfdest"][data-i="rep"]');await W(pg);
ok(!!await pg.$('#dr [data-a="pfimp"]'),'al elegir «Reparto» aparece «Traer pesadas de Reparto»');
await pg.click('#dr [data-a="pfimp"]');await W(pg,300);
let pv=await T('#pfimp');console.log('   vista previa: '+pv.replace(/\s+/g,' ').slice(0,420));
ok(pv.includes('Cliente Uno')&&pv.includes('44,1 kg')&&pv.includes('22,6 kg')&&pv.includes('Cliente Dos')&&pv.includes('23,4 kg · 1 cjs'),'vista previa antes de traer: cada pesada con su cliente');
ok(pv.includes('¿ya anotada a mano? · fila 1'),'la de 45,2 kg aparece como posible repetida de la fila 1');
ok(pv.includes('Cliente Tres: viaje de 3 cajas sin pesadas individuales')&&pv.includes('No se trae ni se reparte'),'un viaje sin pesadas individuales: avisa y no se inventa ni reparte');
ok(pv.includes('cajas: falta (viaje de 5 cjs en 3 pesadas)'),'si un viaje tiene varias pesadas, no se inventan las cajas de cada una');
ok(await pg.evaluate(()=>PF.lines.filter(l=>l.src).length===0),'la vista previa todavía no agrega nada');
await pg.click('#dr [data-a="pfimpok"]');await W(pg,300);
const H=await pg.$$eval('#dr .pfh select',e=>e.map(x=>x.selectedOptions[0].textContent));
ok(H.join(',')==='Cotoca,Reparto','una sola lista «Reparto» (sin secciones por Cotoca/La Pampa): encabezados '+H.join(', '));
const R=await pg.evaluate(()=>PF.lines.filter(l=>l.src).map(l=>({kg:l.kg,cj:l.cj,cn:l.cn,ob:l.ob,d:l.d,rv:l.rv})));
ok(R.length===4&&R.every(x=>x.d==='rep'),'se trajeron 4 pesadas, todas en Reparto');
ok(R.map(x=>x.cn).join()==='Cliente Uno,Cliente Uno,Cliente Uno,Cliente Dos'&&(await T('#pfl')).includes('👤 Cliente Uno'),'cada fila con el cliente como etiqueta automática (un cliente con varias pesadas mantiene cada fila)');
ok(R[0].ob===ids.CO&&R[3].ob===ids.LP,'la sucursal de origen queda guardada adentro (para rastrear), no como sección');
ok(R[3].cj==='1'&&R[0].cj===''&&(await T('#pflist, #pfl')).includes('Faltan las cajas (ese viaje de Reparto tiene 5 cajas en 3 pesadas)'),'viaje de 1 pesada: cajas del viaje; de varias: «Faltan las cajas»');
ok((await T('#pfl')).includes('Parece la misma pesada que la fila 1')&&R[1].rv==='dup','la posible repetida queda para revisar con «Sumar igual» / «Quitar esta»');
let tot=await T('#pftot');ok(tot.includes('2 pesadas')&&tot.includes('68,6 kg'),'mientras tanto solo cuentan la de a mano y la de Cliente Dos (68,6 kg)');
// importar otra vez: no duplica
await pg.click('#dr [data-a="pfimp"]');await W(pg,300);pv=await T('#pfimp');
ok(!await pg.$('#dr [data-a="pfimpok"]')&&(pv.match(/ya está en este pesaje/g)||[]).length===4,'importar de nuevo: las 4 dicen «ya está en este pesaje» y no hay nada para traer');
await pg.click('#dr [data-a="pfimpx"]');await W(pg);
// recargar e importar otra vez: tampoco duplica
await pg.reload();await entrar(pg);await W(pg,700);
ok(await pg.evaluate(()=>!!PF&&PF.lines.filter(l=>l.src).length===4),'al recargar vuelven las 4 filas traídas (borrador)');
await pg.click('#dr [data-a="pfdest"][data-i="rep"]');await W(pg);await pg.click('#dr [data-a="pfimp"]');await W(pg,300);
ok(!await pg.$('#dr [data-a="pfimpok"]'),'después de recargar, importar no agrega nada');await pg.click('#dr [data-a="pfimpx"]');await W(pg);
// completar: cajas de Cliente Uno y decidir la repetida
const iU=await pg.evaluate(()=>PF.lines.map((l,i)=>l.cn==='Cliente Uno'?i:-1).filter(i=>i>=0));
for(const [n,c] of [[0,'2'],[1,'2'],[2,'1']]){await pg.fill(`#dr [data-pfc="${iU[n]}"]`,c);await pg.dispatchEvent(`#dr [data-pfc="${iU[n]}"]`,'change');await W(pg,320)}
await pg.click(`#pfwn_${iU[1]} [data-a="pfdupok"]`);await W(pg,200);
tot=await T('#pftot');ok(tot.includes('5 pesadas')&&tot.includes('180,5 kg')&&!tot.includes('sin contar'),'con cajas y la repetida confirmada: 5 pesadas · 180,5 kg');
await pg.click('#dr [data-a="pfok"]');await W(pg,700);
ok(await pg.evaluate(()=>{const l=S.pf[0].lines.filter(x=>x.src);return l.length===4&&l.every(x=>x.cn&&x.ob&&x.d==='rep')}),'el pesaje guardado lleva cliente, origen y la marca de dónde vino cada pesada');
await pg.click('#dr [data-a="close"]');await W(pg,300);
// otro pesaje del mismo día: no vuelve a sumar lo que ya está en el primero
await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.click('#dr [data-a="pfdest"][data-i="rep"]');await W(pg);await pg.click('#dr [data-a="pfimp"]');await W(pg,300);
pv=await T('#pfimp');ok(!await pg.$('#dr [data-a="pfimpok"]')&&(pv.match(/ya está en otro pesaje/g)||[]).length===4,'en otro pesaje del mismo día: «ya está en otro pesaje», no se duplica');
ok(await pg.evaluate(a=>JSON.stringify({dp:S.dp,rp:S.rp})===a,antes),'Reparto (viajes y pedidos) y lo enviado a Cobros quedan iguales');
await pg.screenshot({path:SAL+'faenado-reparto-importar.png'});
ok(!errs.length,'sin errores en la página '+errs.join(' | '));
await b.close();srv.close()})().catch(e=>{console.log('FAIL error: '+e.message);process.exit(1)});
