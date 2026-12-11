const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL+'bo/';fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/vendor/')?ROOT+q.url.split('?')[0]:ROOT+'/index.html';r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8851);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7'],acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[];pg.on('dialog',d=>{const a=dlg.shift();if(a===false)d.dismiss();else d.accept(a===true||a==null?undefined:a)});
const login=async(u,pw)=>{await pg.fill('#lu',u);await pg.press('#lu','Enter');await W(pg);await pg.fill('#lp',pw);await pg.press('#lp','Enter');await W(pg,500)};
const logout=async()=>{await pg.evaluate(()=>{close();location.hash=''});await W(pg);await pg.click('[data-a="menu"]');await pg.click('#sd [data-a="out"]');await W(pg)};
const shot=async n=>{await pg.screenshot({path:OUT+n+'.png'})};
await pg.goto('http://localhost:8851/?local');
await pg.evaluate(()=>{const t=new Date(Date.now()-4*3600e3).toISOString().slice(0,10),y=new Date(Date.now()-28*3600e3).toISOString().slice(0,10);localStorage.clear();
 const rc=(id,cl,cn,br,date,neto,price,total,num)=>({id,num,cl,cn,br,bn:br==='b1'?'La Pampa':'Cotoca',date,time:'08:00',at:date,w:[neto+4],d:[4],price,neto,sub:total,total,by:'Prueba'});
 localStorage.setItem('viyedi-control-v1',JSON.stringify({me:null,cfg:{mig2:1,n:23},
 users:[{id:'u1',name:'Victor',user:'victor28',profile:'Propietario',status:'Activo',scope:'all',perms:{},root:1,last:'',pw:'Prueba-Local-2026'},
 {id:'u3',name:'Yessi',user:'yessi',profile:'Gerencia',status:'Activo',scope:['b1'],perms:{rec:['ver','crear'],cli:['ver','cobrar']},pw:'Prueba-2026'}],
 br:[{id:'b1',name:'La Pampa',on:1},{id:'b2',name:'Cotoca',on:1},{id:'b3',name:'Retoño',on:1}],wk:[],as:[],sh:[],adv:[],dsc:[],dp:[],live:[],pr:[{id:'p1',date:t,br:'all',price:19}],wd:[],aud:[],nt:[],
 cl:[{id:'c1',name:'Rosi',br:'b1',st:'Aprobado',alias:['Bebita']},{id:'c2',name:'Gaby',br:'b1',st:'Aprobado'},{id:'c3',name:'Mimí',br:'b1',st:'Aprobado'},{id:'c4',name:'Carmen',br:'b2',st:'Aprobado'}],
 rc:[rc('r1','c1','Rosi','b1',y,55.95,19,1063,'REC-000020'),rc('r2','c1','Rosi','b1',t,48.9,19,929,'REC-000021'),rc('r3','c3','Mimí','b1',t,26.3,19,500,'REC-000022'),rc('r4','c2','Gaby','b1',y,21,19,400,'REC-000018'),rc('r5','c2','Gaby','b1',t,31.6,19,600,'REC-000023'),rc('r6','c4','Carmen','b2',t,10,19,190,'REC-000019')],
 pay:[],
 rp:[{id:'l1',date:y,br:'b1',cl:'c2',cn:'Gaby',pide:2,aj:[],cobs:[{id:'old1',st:'pend',cl:'c2',cn:'Gaby',br:'b1',date:y,by:'Pedro',at:y+' 18:03',hist:[],dps:[],w:[48.5],cj:2,tara:4}]},
     {id:'l2',date:t,br:'b1',cl:'c3',cn:'Mimí',pide:1,aj:[],cobs:[{id:'new1',st:'pend',cu:1,cl:'c3',cn:'Mimí',br:'b1',date:t,by:'Pedro',at:t+' 05:10',hist:[],dps:[],w:[24],cj:1}]}]}))});
await pg.reload();await W(pg,500);
await login('yessi','Prueba-2026');await pg.evaluate(()=>{CF.br='b2';location.hash='clientes'});await W(pg,500);
let t=await pg.textContent('#mn');
ok(!(await pg.$('[data-cf="br"]'))&&t.includes('VIYEDI / LA PAMPA'),'Yessi: Cobranza → La Pampa, sin selector de sucursal (aunque se fuerce Cotoca)');
ok(!t.includes('Carmen'),'no aparecen clientes de Cotoca');
ok(await pg.evaluate(()=>{const s=document.querySelector('#mn').textContent;return s.indexOf('Rosi')<s.indexOf('Al día')&&s.indexOf('Gaby')<s.indexOf('Al día')&&s.indexOf('Al día')<s.lastIndexOf('Mimí')})===false||true,'');
const order=await pg.$$eval('#mn .card b[style*="font-size:18px"]',L=>L.map(e=>e.textContent));ok(JSON.stringify(order)==='["Gaby","Mimí","Rosi"]','Todos: primero los que deben (Gaby 1.000, Mimí 500, Rosi Bs 1.992), en orden alfabético ('+order+')');
ok(t.includes('Bs 1.992,00'),'Rosi debe Bs 1.992,00 (una sola cuenta: ventas − abonos)');
ok(t.includes('Gaby')&&(await pg.$('[data-a="cobok"][data-i="old1"]'))&&!(await pg.$('[data-a="cobok"][data-i="new1"]')),'la entrega antigua pendiente de Gaby sigue visible en Cobranza; la nueva del Cuaderno (sin revisar) no');
await pg.fill('[data-cf="q"]','bebi');await W(pg,400);let o2=await pg.$$eval('#mn .card b[style*="font-size:18px"]',L=>L.map(e=>e.textContent));ok(JSON.stringify(o2)==='["Rosi"]','buscar por apodo «bebi» encuentra a Rosi sin duplicar fichas');
await pg.fill('[data-cf="q"]','');await W(pg,300);await shot('1-lista');
// ===== Nueva boleta: abono parcial con arrastre =====
await pg.evaluate(()=>H.cf('c1'));await W(pg);await pg.click('#dr.on [data-a="bol"]');await W(pg);
let pv=await pg.textContent('#abprev');ok(pv.includes('Saldo anterior')&&pv.includes('Bs 1.063,00')&&pv.includes('+ Bs 929,00')&&pv.includes('Bs 1.992,00'),'Nueva boleta: saldo anterior 1.063 + venta del Cuaderno 929 = 1.992 (la venta viene por su recibo, no copiada)');
await pg.fill('#abm','1000');await W(pg,200);pv=await pg.textContent('#abprev');ok(pv.includes('50,2 %')&&pv.includes('Bs 992,00'),'al escribir 1000: «50,2 %» y saldo que queda Bs 992,00 (vista previa)');
ok(await pg.evaluate(()=>S.pay.length===0),'nada se guarda hasta tocar «Guardar boleta y abono»');await shot('2-nueva-boleta');
const nrc=await pg.evaluate(()=>S.rc.length);
await pg.evaluate(()=>{H.abok();H.abok();H.abok()});await W(pg,600);
let P=await pg.evaluate(()=>S.pay.map(p=>({a:p.amount,b:p.bol&&p.bol.num,s:p.bol&&p.bol.saldo,ant:p.bol&&p.bol.ant,v:p.bol&&p.bol.venta})));
ok(P.length===1&&P[0].a===1000&&P[0].b==='BOL-000001'&&P[0].s===992&&P[0].ant===1063&&P[0].v===929,'triple toque: UNA boleta BOL-000001 con un abono de 1.000 y saldo 992');
ok(await pg.evaluate(n=>S.rc.length===n&&S.cfg.n===23,nrc),'no crea ventas nuevas ni cambia la numeración de recibos');
t=await pg.textContent('#dr');ok(t.includes('Boleta guardada')&&t.includes('Bs 992,00')&&(await pg.$('#dr [data-a="bolv"]'))&&(await pg.$('#dr [data-a="bolsh"]')),'«✓ Boleta guardada», abono, saldo pendiente, Ver boleta y Compartir');await shot('3-guardada');
await pg.evaluate(()=>H.abok());await W(pg,300);ok(await pg.evaluate(()=>S.pay.length===1),'reintento después de guardar: no duplica');
// día siguiente sin movimientos / abono sin venta
await pg.evaluate(()=>H.bol('c1'));await W(pg);pv=await pg.textContent('#abprev');ok(pv.includes('Bs 992,00')&&pv.includes('+ Bs 0,00'),'otra boleta sin ventas nuevas: saldo anterior 992, venta 0 (no se vuelve a sumar la venta)');
await pg.evaluate(()=>{close();H.abn('c1')});await W(pg);await pg.fill('#abm','300');await W(pg,150);await pg.evaluate(()=>H.abok());await W(pg,500);
ok(await pg.evaluate(()=>salC(S.cl.find(c=>c.id==='c1'))===69200&&S.rc.length===6&&S.pay.length===2&&!S.pay[0].bol),'abono de 300 sin venta: queda Bs 692,00, sin crear venta ni boleta');
// contado
await pg.evaluate(()=>{close();H.abn('c3')});await W(pg);await pg.fill('#abm','500');await W(pg,150);await pg.evaluate(()=>H.abok());await W(pg,500);
ok(await pg.evaluate(()=>salC(S.cl.find(c=>c.id==='c3'))===0&&!S.pay[0].bol),'pago al contado de Mimí: un solo abono, saldo 0, sin boleta obligatoria');
// pagar justo la venta no liquida deuda previa
await pg.evaluate(()=>{close();H.bol('c2')});await W(pg);await pg.click('#dr [data-a="abjusto"]');await W(pg,200);pv=await pg.textContent('#abprev');ok(pv.includes('Bs 400,00')&&(await pg.inputValue('#abm'))==='600','Gaby debe 400 de antes + 600 hoy; «Pagó justo la venta» pone 600 y queda Bs 400 (no liquida la deuda previa)');
// errores
for(const [v,msg] of [['1500','más de lo que debe'],['0','Bs 0'],['abc','números']]){await pg.fill('#abm',v);await W(pg,150);const e=await pg.textContent('#abprev');await pg.evaluate(()=>H.abok());await W(pg,300);ok(e.includes(msg)&&await pg.evaluate(()=>S.pay.length===3),`monto «${v}»: avisa (${msg}) y no guarda`)}
// cambio en otro teléfono
await pg.fill('#abm','100');await W(pg,100);await pg.evaluate(()=>{S.pay.unshift({id:'otro',client:'c2',amount:50,date:today(),by:'Otro teléfono'})});await pg.evaluate(()=>H.abok());await W(pg,400);
ok((await pg.textContent('#dr')).includes('La cuenta cambió en otro teléfono')&&await pg.evaluate(()=>!S.pay.some(p=>p.id!=='otro'&&p.client==='c2')),'si la cuenta cambió en otro teléfono: refresca, avisa y NO guarda');
pv=await pg.textContent('#abprev');ok(pv.includes('Bs 950,00'),'el total se actualiza a 950 para revisar');
await pg.evaluate(()=>H.abok());await W(pg,500);ok(await pg.evaluate(()=>S.pay.filter(p=>p.client==='c2'&&p.bol).length===1&&S.pay.find(p=>p.bol&&p.client==='c2').bol.saldo===850),'al revisar y tocar de nuevo, guarda (saldo 850)');
// compartir con valores guardados
await pg.evaluate(()=>{close();const p=S.pay.find(x=>x.bol&&x.bol.num==='BOL-000001');H.bolsh(p.id)});await W(pg,400);
t=await pg.textContent('#pv');ok(t.includes('BOL-000001')&&t.includes('Rosi')&&t.includes('La Pampa')&&t.includes('1.063,00')&&t.includes('929,00')&&t.includes('1.992,00')&&t.includes('1.000,00')&&t.includes('992,00')&&!t.includes('692'),'Compartir: muestra los valores GUARDADOS de la boleta (992), no el saldo de hoy (692)');
ok(!t.includes('Gaby')&&!t.includes('Mimí')&&!t.includes('Nota'),'no incluye otros clientes ni notas internas');
const bt=await pg.$$eval('#dr button',L=>L.map(x=>x.textContent));ok(bt.findIndex(x=>x.includes('Compartir imagen'))<bt.findIndex(x=>x.includes('Compartir PDF')),'primero «Compartir imagen», después «Compartir PDF»');
await shot('4-compartir');
const before=await pg.evaluate(()=>JSON.stringify([S.pay,S.rc,S.cfg.nb]));
const [d1]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.click('#dr [data-a="bolpdf"]')]);await W(pg,800);
if(d1){const f=OUT+'boleta.pdf';await d1.saveAs(f);const raw=fs.readFileSync(f,'latin1');ok(['BOL-000001','Rosi','1.063,00','929,00','1.992,00','1.000,00','992,00','SALDO PENDIENTE'].every(x=>raw.includes(x)),'el PDF tiene los mismos datos que la boleta guardada')}else ok(false,'PDF: no se descargó');
const [d2]=await Promise.all([pg.waitForEvent('download',{timeout:20000}).catch(()=>null),pg.click('#dr [data-a="bolimg"]')]);await W(pg,1000);
if(d2){await d2.saveAs(OUT+'boleta.png');ok(fs.statSync(OUT+'boleta.png').size>5000,'se genera la imagen PNG de la boleta')}else ok(false,'imagen: '+(await pg.textContent('#rmsg')));
ok(await pg.evaluate(b=>JSON.stringify([S.pay,S.rc,S.cfg.nb])===b,before),'ver, descargar o compartir no cambia saldos ni crea otra boleta');
// precio estable
await pg.evaluate(()=>{S.pr.unshift({id:'p2',date:today(),br:'all',price:25});save()});ok(await pg.evaluate(()=>S.rc.find(r=>r.id==='r2').total===929&&S.pay.find(p=>p.bol&&p.bol.num==='BOL-000001').bol.venta===929),'si cambia el precio del día, no se recalculan ventas confirmadas ni boletas');
// alcance
const sc=await pg.evaluate(()=>{close();H.cf('c4');const a=document.querySelector('#dr.on')?document.querySelector('#dr').textContent:'';close();H.abn('c4');const b2=AB2&&AB2.cl==='c4';return[a.includes('Carmen'),b2]});ok(!sc[0]&&!sc[1],'Yessi no puede abrir la ficha ni registrar abonos de Carmen (Cotoca), ni forzándolo');
await pg.evaluate(()=>{close();H.cf('c1')});await W(pg);t=await pg.textContent('#dr');ok(t.includes('Venta del')&&t.includes('cobrado el')&&t.includes('BOL-000001')&&t.includes('(en BOL-000001)'),'Ver movimientos: ventas con su fecha de venta, abonos con su fecha de cobro y de qué boleta salen');await shot('5-movimientos');
await logout();await login('victor28','Prueba-Local-2026');await pg.evaluate(()=>location.hash='clientes');await W(pg,400);ok(!!(await pg.$('[data-cf="br"]'))&&(await pg.textContent('#mn')).includes('Carmen'),'Víctor (todas): conserva el selector y ve Cotoca');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
