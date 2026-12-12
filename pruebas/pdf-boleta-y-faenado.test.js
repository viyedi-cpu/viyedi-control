const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
// Error real (12/12): después de compartir una boleta en PDF, el PDF del pollo faenado fallaba con «doc.autoTable is not a function».
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/vendor/')?ROOT+q.url.split('?')[0]:ROOT+'/index.html';r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8901);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+'],acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8901/?local');
await pg.evaluate(()=>{const t=new Date(Date.now()-4*3600e3).toISOString().slice(0,10);localStorage.clear();localStorage.setItem('viyedi-control-v1',JSON.stringify({me:null,cfg:{mig2:1},
 users:[{id:'u1',name:'Victor',user:'victor28',profile:'Propietario',status:'Activo',scope:'all',perms:{},root:1,pw:'Prueba-Local-2026'}],br:[{id:'b1',name:'La Pampa',on:1}],wk:[],as:[],sh:[],adv:[],dsc:[],dp:[],aud:[],nt:[],rp:[],pr:[],wd:[],
 cl:[{id:'c1',name:'Rosi',br:'b1',st:'Aprobado'}],rc:[{id:'r1',num:'REC-000001',cl:'c1',cn:'Rosi',br:'b1',bn:'La Pampa',date:t,time:'08:00',w:[100],d:[4],price:19,neto:96,sub:1824,total:1824,by:'Prueba'}],
 pay:[{id:'pb1',client:'c1',amount:1000,date:t,time:'09:00',by:'Prueba',bol:{num:'BOL-000001',br:'b1',bn:'La Pampa',cn:'Rosi',date:t,time:'09:00',ant:0,venta:1824,total:1824,abono:1000,saldo:824,rcs:['r1'],ventas:[{num:'REC-000001',date:t,total:1824,neto:96,price:19}]}}],
 live:[{id:'n1',date:t,ticket:'009999',farm:'Granja Ejemplo',birds:100,gross:300,tare:20,price:14}],
 pf:[{id:'pf1',date:t,br:'',lines:[{kg:48.5,cj:2,d:'b1'},{kg:47.2,cj:2,d:'b1'}],taraM:0,tara:null,kgCaja:2,pollos:40,precio:19,nota:'n1',note:'',by:'Prueba',at:t+' 07:00'}]}))});
await pg.reload();await W(pg,500);await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#lp','Prueba-Local-2026');await pg.press('#lp','Enter');await W(pg,600);
// 1) compartir la boleta en PDF (Cobranza)
await pg.evaluate(()=>H.bolsh('pb1'));await W(pg,300);
const [d1]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.click('#dr [data-a="bolpdf"]')]);await W(pg,600);
ok(!!d1,'1) PDF de la boleta generado');
// 2) sin cerrar la app: PDF completo del pollo faenado
await pg.evaluate(()=>{close();pfOpen(S.pf[0])});await W(pg,400);
const [d2]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.click('#dr [data-a="pfpdf"][data-i="dl:c"]')]);await W(pg,800);
const t2=await pg.textContent('#toast').catch(()=>'');
ok(!!d2&&!/autoTable/.test(t2),'2) después, el PDF completo del pollo faenado se genera ('+(d2?'descargado':'error: '+t2)+')');
const [d3]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.click('#dr [data-a="pfpdf"][data-i="dl:p"]')]);await W(pg,800);
ok(!!d3,'3) y el PDF solo pesos también');
// 4) sin señal: la pieza de tablas no llega; avisa y al reintentar (con señal) funciona, sin cerrar la app
const pg2=await ctx.newPage();let corte=true;await pg2.route('**/vendor/jspdf.plugin.autotable.min.js',rt=>corte?rt.abort():rt.continue());
await pg2.goto('http://localhost:8901/?local');await W(pg2,600);await pg2.evaluate(()=>{pfOpen(S.pf[0])});await W(pg2,400);
await pg2.click('#dr [data-a="pfpdf"][data-i="dl:p"]');await W(pg2,800);const tt=await pg2.textContent('#toast');ok(/señal/.test(tt),'4) sin señal: avisa «'+tt.slice(0,90)+'»');
corte=false;const [d4]=await Promise.all([pg2.waitForEvent('download',{timeout:15000}).catch(()=>null),pg2.click('#dr [data-a="pfpdf"][data-i="dl:p"]')]);await W(pg2,800);ok(!!d4,'   al volver la señal, el mismo botón genera el PDF (sin cerrar VIYEDI)');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
