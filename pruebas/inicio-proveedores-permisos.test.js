const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL+'ip/';fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/vendor/')?ROOT+q.url.split('?')[0]:ROOT+'/index.html';r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8841);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[];pg.on('dialog',d=>{const a=dlg.shift();if(a===false)d.dismiss();else d.accept(a===true||a==null?undefined:a)});
const login=async(u,pw)=>{await pg.fill('#lu',u);await pg.press('#lu','Enter');await W(pg);await pg.fill('#lp',pw);await pg.press('#lp','Enter');await W(pg,500)};
const logout=async()=>{await pg.evaluate(()=>{close();location.hash=''});await W(pg);await pg.click('[data-a="menu"]');await pg.click('#sd [data-a="out"]');await W(pg)};
const shot=async n=>{await pg.screenshot({path:OUT+n+'.png'})};
const tiles=()=>pg.$$eval('#hbody .hprio b, #hbody .hrow b',L=>L.map(e=>e.textContent.trim()));
await pg.goto('http://localhost:8841/?local');
await pg.evaluate(()=>{const t=new Date().toISOString().slice(0,10);localStorage.clear();localStorage.setItem('viyedi-control-v1',JSON.stringify({me:null,cfg:{mig2:1},
 users:[{id:'u1',name:'Victor',user:'victor28',profile:'Propietario',status:'Activo',scope:'all',perms:{},root:1,last:'',pw:'Prueba-Local-2026'},
 {id:'u3',name:'Yessi',user:'yessi',profile:'Gerencia',status:'Activo',scope:['b1'],perms:{rec:['ver','crear','precio'],disp:['ver','editar'],cli:['ver','cobrar'],abs:['pedir'],prov:['ver','registrar']},pw:'Prueba-2026'},
 {id:'u4',name:'Nair',user:'nair',profile:'Tienda / Sucursal',status:'Activo',scope:['b2'],perms:{rec:['ver','crear']},pw:'Prueba-2026'},
 {id:'u5',name:'Luna',user:'luna',profile:'Administración y Contabilidad',status:'Activo',scope:'all',perms:{disp:['ver','registrar'],live:['ver','registrar'],abs:['pedir','preparar'],cli:['ver','cobrar']},pw:'Prueba-2026'}],
 pref:[{id:'u5',home:['rep','live','pf','pay','cob','abs']}],
 br:[{id:'b1',name:'La Pampa',on:1},{id:'b2',name:'Cotoca',on:1},{id:'b3',name:'Retoño',on:1}],wk:[],as:[],sh:[],adv:[],dsc:[],dp:[],cl:[{id:'c1',name:'Carmen',br:'b2',st:'Aprobado'}],pay:[],aud:[],rc:[],pr:[],wd:[],rp:[],nt:[],
 live:[{id:'n1',date:t,ticket:'008307',farm:'Granja Prueba',birds:1000,gross:3300,tare:500,price:14}],
 gp:[{id:'g0',date:t,br:'b2',prov:'Avícola Cotoca SRL',conc:'Maples',monto:300,medio:'Efectivo',by:'Nair',at:t+' 08:00'}]}))});
await pg.reload();await W(pg,500);
// ===== Inicio =====
await login('yessi','Prueba-2026');let hero=await pg.textContent('.opd');ok(hero.includes('Yessi · Gerente de La Pampa'),'Yessi: debajo de «Operación diaria» dice «Yessi · Gerente de La Pampa»');
let T=await tiles();ok(T.slice(0,4).join('|')==='Cuaderno del día|Recibos|Abastecimiento|Calculadora de precio','Yessi: 1 Cuaderno · 2 Recibos · 3 Abastecimiento · 4 Calculadora ('+T.join(', ')+')');
ok(T.includes('Pagos a proveedores')&&!T.includes('Reparto de hoy'),'Yessi ve «Pagos a proveedores» y no ve atajos que no tiene habilitados (Reparto de hoy)');
await shot('1-inicio-gerente');await logout();
await login('victor28','Prueba-Local-2026');T=await tiles();ok(T[0]==='Reparto de hoy'&&T[1]==='Anotar nota de remisión'&&T[2]==='Abastecimiento','Víctor: Reparto de hoy y Anotar remisión primero, Abastecimiento tercero ('+T.slice(0,4).join(', ')+')');
hero=await pg.textContent('.opd');ok(hero.includes('Victor · Todas las sucursales'),'Víctor: «Victor · Todas las sucursales»');await shot('2-inicio-victor');await logout();
await login('luna','Prueba-2026');T=await tiles();ok(T.indexOf('Abastecimiento')===2,'Luna eligió Abastecimiento en 6.º lugar: igual queda 3.º ('+T.join(', ')+')');await logout();
await login('nair','Prueba-2026');T=await tiles();ok(!T.includes('Abastecimiento')&&!T.includes('Pagos a proveedores'),'Nair (sin Abastecimiento ni Proveedores): no le aparecen esos atajos');
ok((await pg.textContent('.opd')).includes('Encargada de tienda de Cotoca'),'Nair: «Encargada de tienda de Cotoca»');
await pg.evaluate(()=>location.hash='proveedores');await W(pg,400);ok(!(await pg.textContent('#mn')).includes('Total pagado'),'Nair abre el enlace directo #proveedores: no ve los pagos');
await pg.evaluate(()=>location.hash='abastecimiento');await W(pg,400);ok(await pg.evaluate(()=>!document.querySelector('[data-a="abadd"],[data-ab]')),'Nair abre #abastecimiento: sin acceso');
const nav=await pg.$$eval('#sd .nv',L=>L.map(e=>e.textContent));ok(!nav.some(x=>x.includes('Proveedores')||x.includes('Abastecimiento')),'el menú tampoco los muestra');
await logout();
// ===== Pagos a proveedores =====
await login('yessi','Prueba-2026');await pg.evaluate(()=>location.hash='proveedores');await W(pg,400);
ok(await pg.$$eval('[data-gp="br"] option',L=>L.map(o=>o.textContent).join())==='La Pampa','Yessi solo puede elegir La Pampa');
ok(!(await pg.textContent('#mn')).includes('Avícola Cotoca'),'no ve el pago de Cotoca');
await pg.click('[data-a="gpnew"]');await W(pg);await pg.fill('#dr [name="prov"]','Sofía');await pg.fill('#dr [name="conc"]','Quesos');await pg.fill('#dr [name="monto"]','450,50');await pg.selectOption('#dr [name="medio"]','QR');await pg.fill('#dr [name="comp"]','F-123');await shot('3-proveedor-form');await pg.click('#sv');await W(pg,400);
await pg.click('[data-a="gpnew"]');await W(pg);await pg.fill('#dr [name="prov"]','Distribuidora El Sol');await pg.fill('#dr [name="conc"]','Bolsas');await pg.fill('#dr [name="monto"]','120');await pg.click('#sv');await W(pg,400);
let g=await pg.evaluate(()=>S.gp.filter(r=>r.br==='b1').map(r=>[r.prov,r.conc,r.monto,r.medio,r.comp]));ok(g.length===2&&JSON.stringify(g[1])==='["Sofía","Quesos",450.5,"QR","F-123"]','se guarda fecha, sucursal, proveedor, concepto, importe, medio y comprobante');
let txt=await pg.textContent('#mn');ok(txt.includes('Bs 570,50')||txt.includes('570,50'),'total pagado del día en La Pampa: Bs 570,50');ok(!(await pg.$('[data-a="gpvoid"]')),'sin permiso «anular»: no aparece Anular');
ok(await pg.evaluate(()=>S.pay.length===0&&S.rc.length===0),'no toca cobros ni recibos de clientes');
await shot('4-proveedores');
const blocked=await pg.evaluate(()=>{GP.br='b2';H.gpnew();const sel=[...document.querySelectorAll('#dr [name="br"] option')].map(o=>o.value);close();return sel.join()});ok(blocked==='b1','aunque fuerce Cotoca, el formulario solo ofrece La Pampa');
await logout();await login('victor28','Prueba-Local-2026');await pg.evaluate(()=>location.hash='proveedores');await W(pg,400);txt=await pg.textContent('#mn');ok(txt.includes('Cotoca')&&txt.includes('La Pampa')&&txt.includes('870,50'),'Víctor ve todas las sucursales: total 870,50 con detalle por sucursal');
dlg.push('Cargado dos veces');await pg.click('[data-a="gpvoid"]');await W(pg,400);ok(await pg.evaluate(()=>S.gp.filter(r=>r.void).length===1&&S.gp.length===3),'anular deja el registro marcado (no lo borra)');
// ===== Usuario nuevo con un solo módulo =====
await pg.evaluate(()=>location.hash='usuarios');await W(pg,400);await pg.click('[data-a="usr"]');await W(pg);
const anyChecked=await pg.$$eval('#dr input[type=checkbox][name^="p_"]:checked',L=>L.length);ok(anyChecked===0,'crear usuario: ningún módulo viene marcado');
await pg.fill('#dr [name="name"]','Mery');await pg.fill('#dr [name="user"]','mery');await pg.check('#dr [name="scope"][value="b3"]');await pg.check('#dr [name="p_prov"][value="registrar"]');await pg.click('#sv');await W(pg,400);
const mery=await pg.evaluate(()=>{const u=S.users.find(x=>x.user==='mery');return{sc:u.scope,p:Object.entries(u.perms).filter(([k,v])=>v.length)}});ok(JSON.stringify(mery)==='{"sc":["b3"],"p":[["prov",["registrar"]]]}','Mery: solo Retoño y solo «Pagos a proveedores · Registrar»');
// ===== Cuaderno en todas las sucursales =====
const cu=await pg.evaluate(()=>{S.br.push({id:'b9',name:'Sucursal Nueva',on:1});return S.br.map(b=>brCu(b)).every(Boolean)});ok(cu,'Cuaderno en La Pampa, Cotoca, Retoño y en una sucursal nueva');
await pg.evaluate(()=>location.hash='reparto');await W(pg,400);await pg.selectOption('#mn [data-rv="br"]',{label:'Cotoca'});await W(pg);await pg.fill('#rptx','Carmen 1');await pg.click('[data-a="rppaste"]');await W(pg,400);
const cid=await pg.evaluate(()=>S.rp.find(l=>l.cl==='c1').id);await pg.fill(`[data-rpb="${cid}"]`,'1');await pg.click(`[data-rpw="${cid}"][data-j="0"]`);await pg.keyboard.type('30');await pg.click(`[data-a="rpv"][data-i="${cid}"]`);await W(pg,400);
ok((await pg.textContent('[data-a="rpcob"]')).includes('Cuaderno del día'),'Cotoca: el reparto ahora manda al Cuaderno del día');
dlg.push(true);await pg.click('[data-a="rpcob"]');await W(pg,400);ok(await pg.evaluate(()=>S.nt.some(n=>n.to==='u4'&&n.msg.includes('Cotoca'))),'avisa a la encargada de Cotoca (Nair), no a la de La Pampa');
ok(await pg.evaluate(()=>!S.nt.some(n=>n.to==='u3')),'Yessi (La Pampa) no recibe avisos de Cotoca');
await pg.evaluate(()=>{CU.br='b2';CU.date=today();location.hash='cuaderno'});await W(pg,400);ok((await pg.textContent('#mn')).includes('Carmen'),'el Cuaderno de Cotoca muestra a Carmen');
await logout();await login('yessi','Prueba-2026');await pg.evaluate(()=>{CU.br='b2';location.hash='cuaderno'});await W(pg,400);const yb=await pg.evaluate(()=>CU.br);ok(yb==='b1'&&!(await pg.textContent('#mn')).includes('Carmen'),'Yessi no puede ver el Cuaderno de Cotoca (vuelve a La Pampa)');
await logout();
// ===== Estimación por muestra =====
await login('victor28','Prueba-Local-2026');await pg.evaluate(()=>{close();pfOpen(null)});await W(pg);
await pg.click('#dr [data-a="pfdest"][data-i="b1"]');await W(pg,200);
for(const w of ['50,00','49,50','50,50','50,00','50,00']){const i=await pg.evaluate(()=>PF.lines.length-1);await pg.fill(`[data-pfk="${i}"]`,w);await pg.press(`[data-pfk="${i}"]`,'Enter');await W(pg,120)}
await pg.click('#dr [data-a="pfdest"][data-i="b2"]');await W(pg,200);{const i=await pg.evaluate(()=>PF.lines.length-1);await pg.fill(`[data-pfk="${i}"]`,'48,00');await pg.press(`[data-pfk="${i}"]`,'Enter');await W(pg,150)}
await pg.check('#dr [data-pf="mu"]');await W(pg,300);await pg.selectOption('#dr [data-pf="muD"]','b1');await W(pg,150);
await pg.fill('#dr [data-pf="muQ"]','100');await pg.fill('#dr [data-pf="muT"]','10');await pg.fill('#dr [data-pf="muL"]','1000');await W(pg,200);
let k=await pg.evaluate(()=>{const k=pfCalc({...PF,lines:PF.lines.map(l=>({kg:n2(l.kg),cj:l.cj,d:l.d}))});return{neto:k.neto,mu:k.mu}});
ok(k.mu.bruto===250&&k.mu.neto===240&&Math.abs(k.mu.kpp-2.4)<1e-9&&k.mu.est===2400,'muestra La Pampa: 250 − 10 = 240 kg ÷ 100 pollos = 2,40 kg/pollo × 1.000 = 2.400 kg estimados');
ok(k.neto===274,'el neto medido sigue aparte: 298 brutos − 24 de tara = 274 kg (no se suma al estimado)');
const tt=await pg.textContent('#pftot');ok(tt.includes('Neto medido (pesado de verdad)')&&(tt.includes('2.400')||tt.includes('2400'))&&tt.includes('no un pesaje'),'pantalla: medido y estimado por separado, avisando que es estimación');
await pg.evaluate(()=>{document.querySelector('#pftot').scrollIntoView()});await shot('5-muestra');
await pg.selectOption('#dr [data-pf="nota"]','n1');await W(pg,300);await pg.fill('#dr [data-pf="muL"]','');await W(pg);await pg.click('#dr [data-a="pfmun"]');await W(pg,300);
k=await pg.evaluate(()=>({L:PF.muL,n:PF.muNota}));ok(k.L==='1000'&&k.n===1,'lote completo: botón toma los 1.000 pollos de la nota de Pollo Vivo');
await pg.click('#dr [data-a="pfok"]');await W(pg,400);const sv=await pg.evaluate(()=>{const r=S.pf[S.pf.length-1];return[r.mu,r.muD,r.muQ,r.muT,r.muL,pfCalc(r).mu.est]});ok(JSON.stringify(sv)==='[1,"b1",100,10,1000,2400]','se guarda y al reabrir da lo mismo');
await pg.evaluate(()=>location.hash='logistica');await W(pg,500);ok((await pg.textContent('#mn')).includes('estimado del lote: 2.400,00'),'la lista muestra el estimado aparte');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
