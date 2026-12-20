// Peso del pollo faenado con una nube SIMULADA (no toca datos reales): si falla el guardado del pesaje terminado, el borrador NO se borra.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8943);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
let FALLA_PF=false;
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
  if(m==='POST'){if(FALLA_PF&&[].concat(body).some(x=>x.col==='pf'))return J({message:'falla simulada del servidor'},500);[].concat(body).forEach(x=>put(x.col,x.id,x.data));return J(null,201)}if(m==='DELETE'){DB.reg.delete(u.searchParams.get('col').slice(3)+'|'+u.searchParams.get('id').slice(3));return J(null,204)}}
 return J({message:'no simulado '+m+' '+p},404)}
(async()=>{const b=await chromium.launch();const ctx=await b.newContext(devices['Pixel 7']);await ctx.route('https://ocduttkmlsnzrydrxwgb.supabase.co/**',fake);
let pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8943/');await W(pg,800);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,500);await pg.fill('#lp','clave-larga');const rem=await pg.$('#rem');if(rem)await rem.check();await pg.press('#lp','Enter');await W(pg,1200);
await pg.evaluate(()=>location.hash='logistica');await W(pg,500);
await pg.click('[data-a="pfnew"]');await W(pg,400);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);
for(const [i,v] of [[0,'47,5'],[1,'48,1']]){await pg.click(`#dr [data-pfk="${i}"]`);await pg.keyboard.type(v);await pg.keyboard.press('Enter');await W(pg,200)}
await W(pg,1200);const id=await pg.evaluate(()=>PF.id);
ok(!!DB.reg.get('pf|'+id),'mientras se pesa, lo válido sube a la nube');
const hay=()=>pg.evaluate(id=>!!pfbGet(id),id);
FALLA_PF=true;   // el servidor empieza a rechazar el pesaje: la tercera pesada no puede subir
await pg.click('#dr [data-pfk="2"]');await pg.keyboard.type('47,9');await pg.keyboard.press('Enter');await W(pg,300);
await pg.click('#dr [data-a="pfok"]');await W(pg,2500);
const f=(await pg.textContent('#pffin')).trim();ok(f.includes('No se pudo confirmar'),'al terminar con el servidor fallando avisa: «'+f+'»');
ok(await hay(),'el borrador NO se borró');
const srvL=()=>{const r=DB.reg.get('pf|'+id);return r?r.data.lines.length:0};ok(srvL()===2,'en la nube sigue la versión anterior (2 pesadas)');
await pg.screenshot({path:SAL+'borrador-nube-falla.png'});
await pg.reload();await W(pg,1500);
ok(await hay(),'después de recargar, el borrador sigue');
ok(await pg.evaluate(()=>!!PF&&PF.lines.some(l=>l.kg==='47,9')),'y la tercera pesada está en pantalla');
FALLA_PF=false;await pg.evaluate(()=>cloudSoon());await W(pg,2500);
ok(!(await hay()),'cuando el servidor vuelve a aceptar y se confirma el guardado, recién ahí se borra el borrador');
ok(srvL()===3&&DB.reg.get('pf|'+id).data.lines.map(l=>l.kg).join('+')==='47.5+48.1+47.9','en la nube quedó el pesaje terminado, con las 3 pesadas');
ok(!errs.length,'sin errores '+errs.join(' | '));await b.close();srv.close()})();
