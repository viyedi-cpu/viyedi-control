const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
// Pedido 12/12: notas de Pollo vivo y pizarras ordenadas por la FECHA de la nota/pizarra (la más nueva arriba), no por el día en que se subieron.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8931);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({...devices['Galaxy S9+']})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8931/?local');
// cargadas en este orden (la de más arriba se subió último): 11/12, 08/12, 12/12 (dos), 10/12
await pg.evaluate(()=>{localStorage.clear();const n=(id,date,time,ticket)=>({id,date,time,at:'2026-12-12',ticket,farm:'Granja Ejemplo',driver:'Chofer Ejemplo',birds:1000,gross:3300,tare:500,price:14,by:'Prueba'});
 localStorage.setItem('viyedi-control-v1',JSON.stringify({me:null,cfg:{mig2:1},users:[{id:'u1',name:'Victor',user:'victor28',profile:'Propietario',status:'Activo',scope:'all',perms:{},root:1,pw:'Prueba-Local-2026'}],
 br:[{id:'b1',name:'La Pampa',on:1}],wk:[],as:[],sh:[],adv:[],dsc:[],dp:[],cl:[],pay:[],aud:[],rc:[],pr:[],wd:[],nt:[],rp:[],
 live:[n('a','2026-12-11','09:00','111'),n('b','2026-12-08','07:00','108'),n('c','2026-12-12','06:00','121'),n('d','2026-12-12','08:30','122'),n('e','2026-12-10','10:00','110')],
 pzd:[{id:'p1',date:'2026-12-09',by:'Prueba',at:'2026-12-12 08:00',rows:{},ch:[],ma:[],tot:''},{id:'p2',date:'2026-12-11',by:'Prueba',at:'2026-12-12 07:00',rows:{},ch:[],ma:[],tot:''},{id:'p3',date:'2026-12-07',by:'Prueba',at:'2026-12-12 06:00',rows:{},ch:[],ma:[],tot:''},{id:'p4',date:'2026-12-12',by:'Prueba',at:'2026-12-12 05:00',rows:{},ch:[],ma:[],tot:''}]}))});
await pg.reload();await W(pg,500);await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#lp','Prueba-Local-2026');await pg.press('#lp','Enter');await W(pg,600);
await pg.evaluate(()=>location.hash='pollo');await W(pg,500);
const L=await pg.$$eval('#mn table tbody tr',R=>R.map(r=>r.children[0].textContent+' N.º'+r.children[1].textContent));
ok(JSON.stringify(L)===JSON.stringify(['2026-12-12 N.º122','2026-12-12 N.º121','2026-12-11 N.º111','2026-12-10 N.º110','2026-12-08 N.º108']),'Pollo vivo: la más nueva arriba, después ayer, antes de ayer… ('+L.join(' · ')+')');
await pg.screenshot({path:SAL+'orden-pollo.png'});
await pg.evaluate(()=>location.hash='jornadas');await W(pg,500);
const P=await pg.$$eval('#mn .mrow b',R=>R.map(r=>r.textContent));
ok(JSON.stringify(P)===JSON.stringify(['12/12/2026','11/12/2026','09/12/2026','07/12/2026']),'Pizarras (borradores): ordenadas por la fecha de la pizarra ('+P.join(' · ')+')');
ok(await pg.evaluate(()=>S.live.map(x=>x.id).join()==='a,b,c,d,e'&&S.pzd.map(x=>x.id).join()==='p1,p2,p3,p4'),'ordenar la vista no cambia los datos guardados');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
