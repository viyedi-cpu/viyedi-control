// Prueba de «sin señal» con una nube simulada (no toca los datos reales).
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8818);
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
await pg.goto('http://localhost:8818/');await W(pg,800);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,500);await pg.fill('#lp','clave-larga');const rem=await pg.$('#rem');if(rem)await rem.check();await pg.press('#lp','Enter');await W(pg,1200);
ok((await cst()).includes('Guardado en la nube'),'ingresa con señal: '+await cst());
await pg.evaluate(()=>{S.cl.push({id:'cA',name:'Gaby',br:'b1',st:'Aprobado'},{id:'cB',name:'Repetida',br:'b1',st:'Aprobado'});S.pay.unshift({id:'pX',client:'cA',amount:65,date:today(),time:'06:00',by:'Victor'});save()});await W(pg,1500);
ok(DB.reg.has('pay|pX')&&DB.reg.has('cl|cB'),'cobro y cliente subidos a la nube');
await pg.evaluate(()=>{S.pay=S.pay.filter(p=>p.id!=='pX');S.cl=S.cl.filter(c=>c.id!=='cB');save()});await W(pg,1500);
ok(!DB.reg.has('pay|pX')&&!DB.reg.has('cl|cB')&&DB.reg.has('cl|cA'),'al borrar en la app, se borra en la nube');
OFF=true;await pg.evaluate(()=>{S.cl=S.cl.filter(c=>c.id!=='cA');save()});await W(pg,1200);ok(/Sin señal · 1 cambio/.test(await cst()),'borrar sin señal cuenta como cambio pendiente: '+await cst());
OFF=false;await pg.evaluate(()=>dispatchEvent(new Event('online')));await W(pg,2000);ok(!DB.reg.has('cl|cA'),'vuelve la señal: el borrado se sube');
put('cl','cZ',{id:'cZ',name:'Zoe',br:'b2',st:'Aprobado'});await pg.evaluate(()=>cloudPull());await W(pg,500);ok(await pg.evaluate(()=>S.cl.some(c=>c.id==='cZ')),'llega un cliente desde otro celular');
DB.reg.delete('cl|cZ');await pg.evaluate(()=>cloudPull());await W(pg,500);ok(await pg.evaluate(()=>!S.cl.some(c=>c.id==='cZ')),'si otro celular lo borra, también desaparece acá');
await pg.evaluate(()=>{S.rc.push({id:'RZ',num:'REC-000050',cl:'cA',cn:'x',br:'b1',bn:'La Pampa',date:today(),time:'08:00',w:[10],d:[],price:19,neto:10,sub:190,total:190,by:'V'});save()});await W(pg,1500);ok(DB.reg.has('rc|RZ'),'recibo subido');
await pg.evaluate(()=>{const r=S.rc.find(x=>x.id==='RZ');S.rc=S.rc.filter(x=>x!==r);S.pap=S.pap||[];S.pap.push({id:'rc-RZ',col:'rc',data:r,det:'x',why:'y',by:'V',at:'',until:Date.now()+6e8});save()});await W(pg,1500);
ok(!DB.reg.has('rc|RZ')&&DB.reg.has('pap|rc-RZ'),'eliminar recibo en la nube: sale de recibos y queda en la papelera');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
