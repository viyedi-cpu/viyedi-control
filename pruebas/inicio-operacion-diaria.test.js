const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const D=SAL+'upd/';fs.mkdirSync(D,{recursive:true});
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8850);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=250)=>p.waitForTimeout(t);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext(devices['Pixel 7']);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const dlg=[];pg.on('dialog',d=>{const a=dlg.shift();if(a===false)d.dismiss();else d.accept()});
const shot=async n=>{await W(pg,200);await pg.screenshot({path:D+n+'.png'})};
await pg.goto('http://localhost:8850/?demo');await W(pg,900);await pg.evaluate(()=>{S.br.forEach(b=>delete b.cu);save();render()});
// ---------- Inicio ----------
let t=await pg.textContent('#mn');
ok(t.includes('Operación diaria')&&!t.includes('¿Qué querés hacer?'),'Inicio: encabezado «Operación diaria» (sin «¿Qué querés hacer?»)');
ok(!!(await pg.$('#mn [data-a="hgo"][data-i="dp"]')),'diseño aprobado 12/12: «Despacho a sucursal» está entre los accesos del administrador');
ok(t.includes('Precio del día')&&t.includes('Bs 19,00 / kg')&&!!(await pg.$('#mn [data-a="calc"]')),'Precio del día visible en Inicio con «Calculadora»');
const first=await pg.$$eval('#hbody .hprio b, #hbody .hrow b',e=>e.map(x=>x.textContent.trim()));ok(first[0].includes('Reparto de hoy'),'primer atajo: Reparto de hoy');
await shot('1-inicio');
// ---------- Editar Inicio ----------
await pg.click('[data-a="homeed"]');await W(pg);await pg.click('#dr [data-a="homeadd"][data-i="pollo"]');await W(pg);
let n=await pg.$$eval('#dr [data-a="homemv"]',e=>e.length/2);for(let i=n-1;i>0;i--){await pg.click(`#dr [data-a="homemv"][data-i="${i}:-1"]`);await W(pg,80)}
await pg.click('#dr [data-a="homerm"][data-i="abs"]');await W(pg);await shot('2-editar-inicio');await pg.click('#dr [data-a="homesv"]');await W(pg,400);
let tiles=await pg.$$eval('#hbody .hprio b, #hbody .hrow b',e=>e.map(x=>x.textContent.trim()));ok(tiles[0].includes('Pollo vivo')&&tiles.slice(0,3).some(x=>x.includes('Abastecimiento')),'Editar: Pollo vivo primero; Abastecimiento no se puede sacar de los 3 primeros');
await pg.reload();await W(pg,900);tiles=await pg.$$eval('#hbody .hprio b, #hbody .hrow b',e=>e.map(x=>x.textContent.trim()));ok(tiles[0].includes('Pollo vivo')&&tiles.slice(0,3).some(x=>x.includes('Abastecimiento')),'al volver a entrar se conserva el orden');
await pg.evaluate(()=>location.hash='abastecimiento');await W(pg,300);ok((await pg.textContent('#mn')).includes('Abastecimiento'),'quitar el atajo no desactiva el módulo (Abastecimiento sigue en el menú)');
// usuario limitado
const lim=await pg.evaluate(()=>{S.users.push({id:'ulim',name:'Cajera',user:'caja9',profile:'Tienda / Sucursal',status:'Activo',scope:['b1'],perms:{live:['ver','registrar']},pw:'x',last:''});const keep=S.me;S.me='ulim';const A=HOME_ALL().filter(x=>x.ok).map(x=>x.k);S.me=keep;return A});
ok(!lim.includes('rep')&&!lim.includes('sem')&&lim.includes('live'),'un usuario solo puede elegir lo que ya tiene permitido: '+lim.join(','));
// ---------- Calculadora ----------
await pg.evaluate(()=>location.hash='');await W(pg,300);const snap=await pg.evaluate(()=>JSON.stringify({...S,me:null,aud:null}));
await pg.click('#mn [data-a="calc"]');await W(pg);await pg.fill('#ckg','48,5');await W(pg);await pg.fill('#cta','2');await W(pg);t=await pg.textContent('#cres');
ok(t.includes('46,5 kg')&&t.includes('Bs 883,50'),'calculadora por caja: (48,5 − 2) × 19 = Bs 883,50 → '+t.replace(/\s+/g,' '));await shot('3-calculadora');
await pg.click('#dr [data-a="calct"][data-i="kilo"]');await W(pg);await pg.fill('#cpr','21');await W(pg);await pg.fill('#ckg','3,2');await W(pg);ok((await pg.textContent('#cres')).includes('Bs 67,20'),'por kilo/suelto: 3,2 × 21 = Bs 67,20');
ok(await pg.evaluate(s=>JSON.stringify({...S,me:null,aud:null})===s,snap),'la calculadora no guarda nada');await pg.click('#dr [data-a="close"]');
// ---------- Reparto: nombres, apodos, provisional ----------
const cls0=await pg.evaluate(()=>S.cl.length);
await pg.evaluate(()=>location.hash='reparto');await W(pg,400);await pg.selectOption('#mn [data-rv="br"]',{label:'La Pampa'});await W(pg);
await pg.evaluate(()=>{const d=document.querySelector('#mn details');if(d)d.open=true});await pg.fill('#rptx','Gaby 6\nYaneth 2\nDoña Tere 3\nVicky 1');await pg.click('[data-a="rppaste"]');await W(pg,400);
t=await pg.textContent('#dr');console.log('  RPQ:',await pg.evaluate(()=>JSON.stringify(RPQ.items.map(i=>[i.name,i.c.map(x=>x.c.name+'@'+bn(x.c.br)+':'+x.sc)]))));ok(t.includes('Revisar nombres (3)')&&!t.includes('«Gaby»'),'«Gaby» va solo a Gabriela (apodo); 3 nombres dudosos piden confirmar');
ok(await pg.evaluate(()=>RPQ.plan[0].c.name==='Gabriela Pérez'&&!RPQ.plan[0].dud),'Gaby 6 → Gabriela Pérez directo (por su apodo)');
ok(t.includes('Es Yanet')&&t.includes('Es Viky')&&t.includes('Vicky')&&t.includes('de Retoño'),'sugerencias: Yaneth → Yanet; Vicky → Viky (La Pampa) o Vicky (de Retoño)');
await shot('4-revisar-nombres');
ok(await pg.evaluate(()=>!document.querySelector('#dr [name="rq0"]:checked')&&!document.querySelector('#dr [name="rq1"]:checked')),'ninguna sugerencia viene marcada de antemano');
const pick=async(j,val)=>pg.check(`#dr input[name="rq${j}"][value="${val}"]`);
const yan=await pg.evaluate(()=>S.cl.find(c=>c.name==='Yanet').id),vik=await pg.evaluate(()=>S.cl.find(c=>c.name==='Viky').id);
await pick(0,'c:'+yan);await pick(1,'prov');await pick(2,'c:'+vik);await pg.click('#dr [data-a="rpqok"]');await W(pg,400);
let st=await pg.evaluate(()=>({n:S.cl.length,prov:S.cl.filter(c=>c.prov).map(c=>c.name+'/'+c.alias),yal:S.cl.find(c=>c.name==='Yanet').alias,lines:S.rp.filter(l=>l.date===today()&&l.br==='b1'||l.date===today()&&S.br.find(b=>b.id===l.br).name==='La Pampa').map(l=>S.cl.find(c=>c.id===l.cl).name+' '+l.pide)}));
console.log('  '+JSON.stringify(st));
ok(st.lines.slice(-4).join()==='Gabriela Pérez 6,Yanet 2,PROV-001 3,Viky 1','se cargan en el mismo orden de la lista');ok(st.n===cls0+1&&st.prov.length===1&&st.prov[0]==='PROV-001/Doña Tere','solo se crea el provisional PROV-001 («Doña Tere»); ninguna ficha duplicada');
ok((st.yal||[]).includes('Yaneth'),'«Yaneth» queda como apodo de Yanet (la próxima vez va directo)');
// sucursal equivocada: Gabriela en Retoño
await pg.selectOption('#mn [data-rv="br"]',{label:'Retoño'});await W(pg);await pg.evaluate(()=>{const d=document.querySelector('#mn details');if(d)d.open=true});await pg.fill('#rptx','Gabriela 2');await pg.click('[data-a="rppaste"]');await W(pg,400);
t=await pg.textContent('#dr');ok(t.includes('Es Gabriela Pérez')&&t.includes('de La Pampa'),'en Retoño, «Gabriela» sugiere la ficha de Gabriela Pérez (La Pampa)');
await pg.click('#dr [data-a="rpqok"]');await W(pg,300);ok((await pg.textContent('#toast')).includes('Elegí qué hacer'),'con parecidos no hay opción marcada: pide elegir');
const gid=await pg.evaluate(()=>S.cl.find(c=>c.name==='Gabriela Pérez').id);await pick(0,'c:'+gid);await pg.click('#dr [data-a="rpqok"]');await W(pg,400);ok(await pg.evaluate(()=>S.cl.filter(c=>/gabriela/i.test(c.name)).length)===1,'elegir la sucursal por error no crea un duplicado');
// ---------- Entrega La Pampa → Cobranza una sola vez; provisional cobra y emite recibo ----------
await pg.selectOption('#mn [data-rv="br"]',{label:'La Pampa'});await W(pg);
const lid=n=>pg.evaluate(n=>S.rp.find(l=>l.date===today()&&S.br.find(b=>b.id===l.br).name==='La Pampa'&&S.cl.find(c=>c.id===l.cl).name===n).id,n);
const trip=async(l,bx,w)=>{await pg.fill(`[data-rpb="${l}"]`,String(bx));await pg.click(`[data-rpw="${l}"][data-j="0"]`);await pg.keyboard.type(w);await pg.click(`[data-a="rpv"][data-i="${l}"]`);await W(pg,300)};
const G=await lid('Gabriela Pérez'),P=await lid('PROV-001');await trip(G,6,'150,5');await trip(P,3,'74,2');
dlg.push(true);await pg.click('[data-a="rpcob"]');await W(pg,400);ok(!(await pg.$('[data-a="rpcob"]')),'guardado en Cobranza: ya no se puede volver a mandar lo mismo');
await pg.evaluate(()=>{S.rp.forEach(l=>(l.cobs||[]).forEach(c=>{if(c.st==='pend'){c.env=1;c.envBy='Visitante';c.envAt=today()}}));save()});
const cnt=await pg.evaluate(()=>cobAll().filter(x=>x.c.st==='pend'&&['Gabriela Pérez','PROV-001'].includes(x.c.cn)).length);ok(cnt===2,'cada entrega llega una sola vez a Cobranza (2 pendientes: Gabriela y PROV-001)');
await pg.evaluate(()=>location.hash='clientes');await W(pg,400);t=await pg.textContent('#mn');ok(t.includes('Cobranza')&&t.includes('Reparto por cobrar')&&t.includes('PROV-001'),'menú y título: «Cobranza»; el provisional aparece para cobrar');
await shot('5-cobranza');
await pg.evaluate(()=>document.querySelectorAll("#mn details").forEach(d=>d.open=true));const cP=await pg.evaluate(()=>cobAll().find(x=>x.c.cn==='PROV-001'&&x.c.st==='pend').c.id);await pg.fill(`[data-cobt="${cP}"]`,'6');await pg.click(`[data-a="cobok"][data-i="${cP}"]`);await W(pg,500);
const rP=await pg.evaluate(()=>S.rc[0]);ok(rP.cn==='PROV-001'&&rP.total>0&&!!(await pg.$('#dr [data-a="rshare"]')),'el provisional cobra: recibo '+rP.num+' a nombre de PROV-001 por '+rP.total);
await pg.click('#dr [data-a="close"]');
const salP=await pg.evaluate(()=>sal(S.cl.find(c=>c.name==='PROV-001'))),salG=await pg.evaluate(()=>sal(S.cl.find(c=>c.name==='Gabriela Pérez')));ok(salP===rP.total&&salG===0,'su saldo va aparte (PROV-001 debe '+salP+'; Gabriela 0 hasta confirmar su recibo)');
// ---------- Recibo a mano ----------
const before=await pg.evaluate(()=>({dp:S.dp.length,pay:S.pay.length,rp:S.rp.length,cob:cobAll().length,pf:(S.pf||[]).length,rc:S.rc.length}));
await pg.evaluate(()=>location.hash='recibos');await W(pg,300);await pg.click('[data-a="rn"]');await W(pg);
await pg.selectOption('#rc_cl',{label:'Doña Rosa'});await pg.fill('#dr [data-k="w"][data-i="0"]','50');await pg.click('[data-a="rsave"]');await W(pg,400);
const after=await pg.evaluate(()=>({dp:S.dp.length,pay:S.pay.length,rp:S.rp.length,cob:cobAll().length,pf:(S.pf||[]).length,rc:S.rc.length}));
ok(after.rc===before.rc+1&&after.dp===before.dp&&after.pay===before.pay&&after.rp===before.rp&&after.cob===before.cob&&after.pf===before.pf,'recibo a mano: solo agrega el recibo (sin entrega, cobro ni pesaje)');await pg.click('#dr [data-a="close"]').catch(()=>{});
// ---------- Sucursales ----------
await pg.evaluate(()=>location.hash='sucursales');await W(pg,400);t=await pg.textContent('#mn');
ok(t.includes('Posibles clientes repetidos')&&t.includes('Yanetti')&&t.includes('Vicky'),'Sucursales: candidatos a repetidos (Yanet/Yanetti, Viky/Vicky), sin juntar nada');
await shot('6-sucursales');
await pg.click('[data-a="brf"][data-i="b1"].btn');await W(pg,400);t=await pg.textContent('#dr');
ok(t.includes('Trabajadores asignados')&&t.includes('Clientes asignados')&&t.includes('Gabriela Pérez')&&t.includes('también: Gaby'),'ficha de La Pampa: arriba trabajadores, abajo clientes (con apodos)');
await shot('7-ficha-sucursal');
await pg.fill('#brq','gaby');await W(pg,300);ok((await pg.textContent('#dr')).includes('Gabriela Pérez'),'buscar «gaby» en la ficha encuentra a Gabriela');
const clsN=await pg.evaluate(()=>S.cl.length);await pg.click('#dr [data-a="brcl"]');await W(pg);await pg.fill('#dr [name="name"]','Gabriela');dlg.push(false);await pg.click('#sv');await W(pg,300);
ok(await pg.evaluate(()=>S.cl.length)===clsN,'agregar «Gabriela» avisa que ya existe una parecida y no la crea si cancelás');await pg.click('#dr [data-a="close"]').catch(()=>{});
// menú
await pg.evaluate(()=>location.hash='');await W(pg,300);await pg.click('.top [data-a="menu"]');await W(pg,300);await shot('8-menu');const menu=await pg.textContent('#sd');
ok(menu.includes('Cobranza')&&!menu.includes('Clientes y Cobranza')&&menu.includes('Recibos')&&menu.includes('Logística')&&menu.includes('Abastecimiento'),'menú: «Cobranza»; Recibos, Logística y Abastecimiento siguen');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
