// Prueba de «sin señal» con una nube simulada (no toca los datos reales).
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8893);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
let OFF=false,tick=0;const ts=()=>new Date(Date.UTC(2026,11,3,12,0,tick++)).toISOString();
const DB={perfiles:[{id:'u1',usuario:'pruebanube',nombre:'Prueba nube',raiz:true,estado:'Activo',perfil:'Propietario',ambito:'all',permisos:{},auth_id:'auth-v',trabajador:null,ultimo:null}],tp:[],nt:[],reg:new Map(),fotos:{}};
const put=(col,id,data)=>DB.reg.set(col+'|'+id,{col,id,data,actualizado:ts()});
put('cfg','cfg',{mig2:1,seed1:1});put('br','b1',{id:'b1',name:'La Pampa',on:1});put('br','b2',{id:'b2',name:'Cotoca',on:1});
async function fake(route){if(OFF)return route.abort('internetdisconnected');const rq=route.request(),u=new URL(rq.url()),p=u.pathname,m=rq.method();let body=null;try{body=rq.postDataJSON()}catch(e){}
 const J=(o,s=200)=>route.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
 if(p==='/auth/v1/token')return J({access_token:'h.'+b64({sub:'auth-v'})+'.s',refresh_token:'r',expires_in:3600});
 if(p==='/auth/v1/logout')return J({});
 if(p==='/rest/v1/rpc/estado_usuario')return J({estado:'Activo',nombre:'Prueba nube',crear:false});
 if(p.startsWith('/storage/v1/object/fotos/')){if(m==='POST'){DB.fotos[p.slice(25)]=1;return J({})}return route.fulfill({status:404,body:''})}
 if(p==='/rest/v1/perfiles'){if(m==='GET')return J(DB.perfiles);if(m==='PATCH'){const id=u.searchParams.get('id').slice(3);Object.assign(DB.perfiles.find(x=>x.id===id),body)}return J(null,201)}
 if(p==='/rest/v1/permisos_temporales')return J(m==='GET'?DB.tp:null);
 if(p==='/rest/v1/notificaciones'){if(m==='GET')return J(DB.nt);if(m==='POST')DB.nt.push({...body,creada_en:ts()});if(m==='PATCH'){const id=u.searchParams.get('id').slice(3);Object.assign(DB.nt.find(x=>x.id===id),body)}return J(null,201)}
 if(p==='/rest/v1/registros'){if(m==='GET'){const g=u.searchParams.get('actualizado');let a=[...DB.reg.values()];if(g)a=a.filter(x=>x.actualizado>=g.slice(4));return J(a.sort((x,y)=>x.actualizado<y.actualizado?-1:1))}
  if(m==='POST'){[].concat(body).forEach(x=>put(x.col,x.id,x.data));return J(null,201)}if(m==='DELETE'){DB.reg.delete(u.searchParams.get('col').slice(3)+'|'+u.searchParams.get('id').slice(3));return J(null,204)}}
 return J({message:'no simulado '+m+' '+p},404)}

// Todos los accesos a Supabase son interceptados antes de abrir la app.
const d='2026-12-10';put('cl','c1',{id:'c1',name:'Cliente ficticio',br:'b1',st:'Aprobado'});
for(const [id,neto,total,num] of [['r1',100.25,2005,'REC-000001'],['r2',101.45,2029,'REC-000002']])put('rc',id,{id,num,cl:'c1',cn:'Cliente ficticio',br:'b1',bn:'La Pampa',date:d,time:id==='r1'?'08:00':'14:00',w:[neto+4],d:[4],neto,price:20,sub:total,total,by:'Prueba'});
(async()=>{let b;try{b=await chromium.launch();
 const open=async()=>{const ctx=await b.newContext(devices['Galaxy S9+']);await ctx.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://localhost:8893/'))return route.continue();if(u.startsWith('https://ocduttkmlsnzrydrxwgb.supabase.co/'))return fake(route);return route.abort()});const pg=await ctx.newPage();await pg.goto('http://localhost:8893/');await pg.fill('#lu','pruebanube');await pg.press('#lu','Enter');await pg.fill('#lp','prueba-larga');await pg.press('#lp','Enter');await pg.waitForFunction(()=>S.me&&C_ST.includes('Guardado en la nube'));await pg.evaluate(()=>{CB.date='2026-12-10';location.hash='recibos'});return{ctx,pg}};
 const a=await open();await a.pg.waitForSelector('[data-a="rcuopen"]');await a.pg.click('[data-a="rcuopen"]');await a.pg.click('#dr [data-a="rcuprev"]');await a.pg.click('#dr [data-a="rcucommit"]');await a.pg.waitForSelector('#dr [data-a="rcupdf"]');await a.pg.waitForFunction(()=>!C_DIRTY&&!C_BUSY&&C_ST.includes('Guardado en la nube'));const actual=[...DB.reg.values()].filter(r=>r.col==='rc');ok(actual.length===2&&actual.filter(r=>r.data.rcu).length===1&&actual.reduce((t,r)=>t+r.data.total,0)===4034,'Nube simulada: existen solo las dos ventas originales y un vínculo');
 const other=await open();await other.pg.waitForSelector('[data-a="rcuview"]');await other.pg.click('[data-a="rcuview"]');ok((await other.pg.textContent('#pv')).includes('4.034,00'),'Otro dispositivo carga la unificación y el total original desde nube simulada');ok([...DB.reg.values()].filter(r=>r.col==='pay').length===0,'No se crea pago en nube simulada');
 await a.ctx.close();await other.ctx.close();
 }catch(e){console.log('FAIL nube: '+e.stack);process.exitCode=1}finally{if(b)await b.close();srv.close()}})();
