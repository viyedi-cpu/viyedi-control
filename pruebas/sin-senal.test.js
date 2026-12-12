// Prueba de «sin señal» con una nube simulada (no toca los datos reales).
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8814);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
let OFF=false,tick=0;const ts=()=>new Date(Date.UTC(2026,11,3,12,0,tick++)).toISOString();
const DB={perfiles:[{id:'u1',usuario:'victor28',nombre:'Victor',raiz:true,estado:'Activo',perfil:'Propietario',ambito:'all',permisos:{},auth_id:'auth-v',trabajador:null,ultimo:null}],tp:[],nt:[],reg:new Map(),fotos:{}};
const put=(col,id,data)=>DB.reg.set(col+'|'+id,{col,id,data,actualizado:ts()});
put('cfg','cfg',{mig2:1,seed1:1});put('br','b1',{id:'b1',name:'La Pampa',on:1});put('br','b2',{id:'b2',name:'Cotoca',on:1});
async function fake(route){if(OFF)return route.abort('internetdisconnected');const rq=route.request(),u=new URL(rq.url()),p=u.pathname,m=rq.method();let body=null;try{body=rq.postDataJSON()}catch(e){}
 const J=(o,s=200)=>route.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
 if(p==='/auth/v1/token')return J({access_token:'h.'+b64({sub:'auth-v'})+'.s',refresh_token:'r',expires_in:3600});
 if(p==='/auth/v1/logout')return J({});
 if(p==='/rest/v1/rpc/estado_usuario')return J({estado:'Activo',nombre:'Victor',crear:false});
 if(p.startsWith('/storage/v1/object/fotos/')){if(m==='POST'){DB.fotos[p.slice(25)]=1;return J({})}return route.fulfill({status:404,body:''})}
 if(p==='/rest/v1/perfiles'){if(m==='GET')return J(DB.perfiles);if(m==='PATCH'){const id=u.searchParams.get('id').slice(3);Object.assign(DB.perfiles.find(x=>x.id===id),body)}return J(null,201)}
 if(p==='/rest/v1/permisos_temporales')return J(m==='GET'?DB.tp:null);
 if(p==='/rest/v1/notificaciones'){if(m==='GET')return J(DB.nt);if(m==='POST')DB.nt.push({...body,creada_en:ts()});if(m==='PATCH'){const id=u.searchParams.get('id').slice(3);Object.assign(DB.nt.find(x=>x.id===id),body)}return J(null,201)}
 if(p==='/rest/v1/registros'){if(m==='GET'){const g=u.searchParams.get('actualizado');let a=[...DB.reg.values()];if(g)a=a.filter(x=>x.actualizado>=g.slice(4));return J(a.sort((x,y)=>x.actualizado<y.actualizado?-1:1))}
  if(m==='POST'){[].concat(body).forEach(x=>put(x.col,x.id,x.data));return J(null,201)}if(m==='DELETE'){DB.reg.delete(u.searchParams.get('col').slice(3)+'|'+u.searchParams.get('id').slice(3));return J(null,204)}}
 return J({message:'no simulado '+m+' '+p},404)}
(async()=>{const b=await chromium.launch();const ctx=await b.newContext(devices['Galaxy S9+']);await ctx.route('https://ocduttkmlsnzrydrxwgb.supabase.co/**',fake);
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));const dlg=[];pg.on('dialog',d=>{const a=dlg.shift();a===false?d.dismiss():d.accept()});
await pg.addInitScript(()=>{window.__badge=[];navigator.setAppBadge=n=>{window.__badge.push(n);return Promise.resolve()};navigator.clearAppBadge=()=>{window.__badge.push(0);return Promise.resolve()}});
const cst=()=>pg.evaluate(()=>C_ST);const srvW=()=>[...DB.reg.values()].filter(x=>x.col==='wk').map(x=>x.data.name).sort().join(',');
await pg.goto('http://localhost:8814/');await W(pg,800);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,500);await pg.fill('#lp','clave-larga');const rem=await pg.$('#rem');if(rem)await rem.check();await pg.press('#lp','Enter');await W(pg,1200);
ok((await cst()).includes('Guardado en la nube'),'ingresa con señal: '+await cst());
// ---- 1) se corta la señal y se siguen cargando cosas ----
OFF=true;
await pg.evaluate(()=>{S.wk.push({id:'wA',name:'Ana sin señal',type:'prod',br:''});save()});await W(pg,1200);
await pg.evaluate(()=>{S.wk.push({id:'wB',name:'Beto sin señal',type:'prod',br:''});save()});await W(pg,1200);
await pg.evaluate(()=>fput('live-x','data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2w=='));await W(pg,800);
let t=await cst();ok(/Sin señal · [34] cambios guardados en este celular/.test(t),'sin señal avisa cuántos cambios quedan en el celular: «'+t+'»');
ok(srvW()==='','la nube todavía no los tiene');
ok(await pg.evaluate(()=>!!document.getElementById('obar')&&document.getElementById('obar').offsetHeight>0),'franja visible arriba sin señal');await pg.screenshot({path:OUT+'senal-1.png'});
// ---- 2) se cierra la app SIN señal y se vuelve a abrir SIN señal ----
await pg.reload();await W(pg,1500);
const w1=await pg.evaluate(()=>S.me&&S.wk.map(w=>w.name).filter(n=>n.includes('sin señal')).join(','));
ok(w1==='Ana sin señal,Beto sin señal','reabre sin señal: sigue adentro y con lo cargado ('+w1+')');
t=await cst();ok(/Sin señal · [34] cambios/.test(t),'y recuerda que hay cambios pendientes: «'+t+'»');
await pg.evaluate(()=>{S.wk.push({id:'wC',name:'Ceci sin señal',type:'prod',br:''});save()});await W(pg,600);
// ---- 3) salir con cambios pendientes pide confirmación ----
dlg.push(false);await pg.evaluate(()=>H.out());await W(pg,800);ok(await pg.evaluate(()=>!!S.me),'cerrar sesión con cambios sin subir: avisa y «Cancelar» lo deja adentro');
// ---- 4) otro celular cambia algo mientras tanto ----
put('wk','wZ',{id:'wZ',name:'Zoe (otro celular)',type:'prod',br:''});
// ---- 5) vuelve la señal ----
OFF=false;await pg.evaluate(()=>dispatchEvent(new Event('online')));await W(pg,2500);
ok(srvW()==='Ana sin señal,Beto sin señal,Ceci sin señal,Zoe (otro celular)','vuelve la señal: TODO subió a la nube ('+srvW()+')');
ok(DB.fotos['live/live-x.jpg']===1,'la foto tomada sin señal también subió');
ok((await cst()).includes('Guardado en la nube')&&!(await pg.$('#obar')),'estado: «☁ Guardado en la nube» y la franja desaparece');
ok((await pg.textContent('#toast')).includes('Volvió la señal'),'aviso «Volvió la señal: todo subido» ');
await pg.evaluate(()=>cloudPull());await W(pg,600);ok(await pg.evaluate(()=>S.wk.some(w=>w.name==='Zoe (otro celular)')),'y trae lo que cargó otro celular');
// ---- 6) cerrar sin señal y abrir CON señal: sube antes de traer ----
OFF=true;await pg.evaluate(()=>{S.wk.push({id:'wD',name:'Dani sin señal',type:'prod',br:''});save()});await W(pg,800);OFF=false;
await pg.reload();await W(pg,2000);ok(srvW().includes('Dani sin señal')&&await pg.evaluate(()=>S.wk.some(w=>w.name==='Dani sin señal')),'cerró sin señal y abrió con señal: lo pendiente subió y no se perdió');
// ---- 7) globo en el ícono ----
DB.nt.push({id:'n1',para:'u1',texto:'Prueba',creado:'hoy',leida:false,creada_en:ts()});await pg.evaluate(()=>cloudPull());await W(pg,600);
let bd=await pg.evaluate(()=>window.__badge);ok(bd[bd.length-1]===1,'globo rojo en el ícono de la app: 1 ('+bd.join(',')+')');
await pg.evaluate(()=>{S.nt.forEach(n=>n.read=1);save();render()});await W(pg,300);bd=await pg.evaluate(()=>window.__badge);ok(bd[bd.length-1]===0,'al leerlas, el globo se borra');
// ---- 8) salir normal limpia el celular ----
await pg.evaluate(()=>H.out());await W(pg,800);ok(await pg.evaluate(()=>!S.me&&!localStorage.getItem('viyedi-nube-sync')&&!localStorage.getItem('viyedi-control-nube')),'cerrar sesión (sin pendientes) borra los datos del celular');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
