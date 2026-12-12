// Prueba con un Supabase FALSO (nada toca la base real): celular Android, nota ficticia, foto, IA, corrección a mano, fallo de subida, reintento, recarga.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL+'fn/';
const srv=http.createServer((q,r)=>{if(q.url.startsWith('/api/leer')){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({texto:'{"nro":"009999","granja":"Granja Prueba","chofer":"Juan Prueba","pollos":1000,"bruto":3300,"tara":500,"fecha":"2026-12-11"}',usadas:1,limite:60}))}
 const f=q.url.startsWith('/vendor/')?ROOT+q.url.split('?')[0]:ROOT+'/index.html';r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8862);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),SUB='11111111-1111-1111-1111-111111111111',JWT=b64({alg:'none'})+'.'+b64({sub:SUB,exp:9999999999})+'.x';
const DB={reg:{},fotos:{}},MODE={storage:'ok',calls:0};
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'*'};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Galaxy S9+']});
await ctx.route('https://ocduttkmlsnzrydrxwgb.supabase.co/**',async rt=>{const rq=rt.request(),u=new URL(rq.url()),m=rq.method(),J=(o,s=200)=>rt.fulfill({status:s,headers:{...CORS,'content-type':'application/json'},body:JSON.stringify(o)});
 if(m==='OPTIONS')return rt.fulfill({status:204,headers:CORS});
 const p=u.pathname;
 if(p==='/rest/v1/rpc/estado_usuario')return J({estado:'Activo',nombre:'Victor'});
 if(p.startsWith('/auth/v1/token'))return J({access_token:JWT,refresh_token:'r',expires_in:3600});
 if(p==='/rest/v1/perfiles')return J(m==='GET'?[{id:'u1',nombre:'Victor',usuario:'victor28',raiz:true,estado:'Activo',perfil:'Propietario',ambito:'all',permisos:{},auth_id:SUB}]:[]);
 if(p==='/rest/v1/permisos_temporales'||p==='/rest/v1/notificaciones')return J(m==='GET'?[]:[]);
 if(p.startsWith('/rest/v1/rpc/'))return J({});
 if(p==='/rest/v1/registros'){if(m==='GET'){if(u.searchParams.get('select')==='col,id')return J(Object.values(DB.reg).map(x=>({col:x.col,id:x.id})));return J(Object.values(DB.reg))}
  if(m==='POST'){let rows=JSON.parse(rq.postData()||'[]');if(!Array.isArray(rows))rows=[rows];rows.forEach(x=>DB.reg[x.col+'|'+x.id]={...x,actualizado:new Date().toISOString()});return rt.fulfill({status:201,headers:CORS,body:''})}
  return rt.fulfill({status:204,headers:CORS,body:''})}
 if(p.startsWith('/storage/v1/object/fotos/')){const k=p.slice('/storage/v1/object/fotos/'.length);
  if(m==='POST'){MODE.calls++;if(MODE.storage==='fail')return J({statusCode:'403',error:'Unauthorized',message:'new row violates row-level security policy'},403);DB.fotos[k]=rq.postDataBuffer();return J({Key:'fotos/'+k})}
  if(m==='GET'){if(!DB.fotos[k])return J({message:'not found'},400);return rt.fulfill({status:200,headers:{...CORS,'content-type':'image/jpeg'},body:DB.fotos[k]})}}
 return J({})});
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.goto('http://localhost:8862/');await W(pg,800);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,500);await pg.fill('#lp','x-prueba');await pg.press('#lp','Enter');await W(pg,1200);
ok(await pg.evaluate(()=>CLOUD&&!!S.me),'entró en modo nube (servidor falso de prueba)');
await pg.evaluate(()=>H.new('live'));await W(pg,300);
await pg.setInputFiles('#dr [name="photo"]',DATOS+'nota-simple.jpg');await W(pg,800);
ok(await pg.evaluate(()=>!!document.querySelector('#phprev img')),'1) la foto se ve en el formulario apenas se elige (sin leer con IA)');
await pg.click('#phprev img');await W(pg,200);ok(await pg.evaluate(()=>document.querySelector('#phprev img').style.width==='250%'),'tocar la foto la amplía');await pg.screenshot({path:OUT+'1-foto-ampliada.png'});await pg.click('#phprev img');await W(pg,150);
// simular Android: después de elegirla, el archivo del teléfono ya no se puede volver a leer
await pg.evaluate(()=>{window.__orig=URL.createObjectURL;URL.createObjectURL=()=>'blob:no-se-puede-leer'});
await pg.click('#dr [data-a="ianota"]');await W(pg,1500);ok((await pg.textContent('#iares')).includes('Leído'),'2) Leer con IA usa la foto ya cargada (aunque el archivo del teléfono ya no se pueda releer)');
await pg.fill('#dr [name="gross"]','3310');await pg.fill('#dr [name="tare"]','500');await pg.fill('#dr [name="price"]','14');await pg.selectOption('#dr [name="scale"]','grande');await W(pg,150);
// 3) falla la subida
MODE.storage='fail';await pg.click('#sv');await W(pg,1500);
let st=await pg.evaluate(()=>({open:!!document.querySelector('#dr.on #sv'),n:S.live.length,gross:document.querySelector('#dr [name="gross"]').value,ticket:document.querySelector('#dr [name="ticket"]').value,img:!!document.querySelector('#phprev img'),msg:(document.querySelector('#phprev')||{}).textContent||''}));
ok(st.open&&st.n===0&&st.gross==='3310'&&st.ticket==='009999'&&st.img,'3) si falla la subida: no se crea la nota, el formulario sigue abierto con la foto y el número corregido (3310)');
ok(st.msg.includes('No se pudo guardar la foto')&&st.msg.includes('reintentar'),'explica qué pasó: «'+st.msg.slice(0,150)+'»');
await pg.screenshot({path:OUT+'2-fallo-subida.png'});
// 4) reintento (sin volver a leer con IA), con doble toque
MODE.storage='ok';const calls0=MODE.calls;await pg.evaluate(()=>{document.querySelector('#sv').click();document.querySelector('#sv').click()});await W(pg,2000);
st=await pg.evaluate(()=>({open:!!document.querySelector('#dr.on #sv'),L:S.live.map(x=>[x.id,x.ticket,x.gross,x.photo])}));
ok(!st.open&&st.L.length===1&&st.L[0][1]==='009999'&&st.L[0][2]===3310&&st.L[0][3]===1,'4) reintento: UNA sola nota con foto y el número corregido (3310) '+JSON.stringify(st.L));
ok(MODE.calls-calls0===1&&!!DB.fotos['live/'+st.L[0][0]+'.jpg'],'la foto se subió una vez, con el nombre de la nota');
await W(pg,1500);ok(!!DB.reg['live|'+st.L[0][0]]&&DB.reg['live|'+st.L[0][0]].data.gross===3310&&DB.reg['live|'+st.L[0][0]].data.photo===1,'en la nube: nota con bruto 3310 y marca de foto');
// 5) recargar y volver a abrir, sin la copia local de la foto (como otro celular)
await pg.evaluate(async()=>{const db=await fdb();await new Promise(ok=>{const t=db.transaction('fotos','readwrite');t.objectStore('fotos').clear();t.oncomplete=ok})});
await pg.reload();await W(pg,2000);const nid=st.L[0][0];await pg.evaluate(id=>H.edit('live:'+id),nid);await W(pg,1500);
st=await pg.evaluate(()=>({img:!!document.querySelector('#phprev img'),gross:document.querySelector('#dr [name="gross"]').value}));
ok(st.img&&st.gross==='3310','5) después de recargar y volver a abrir: se ve la foto (bajada de la nube) y sigue el número corregido');await pg.screenshot({path:OUT+'3-reabierta.png'});
// 6) corregir sin cambiar la foto no la pierde
await pg.fill('#dr [name="price"]','14,5');await pg.click('#sv');await W(pg,800);ok(await pg.evaluate(id=>{const r=S.live.find(x=>x.id===id);return r.photo===1&&r.price===14.5},nid),'6) corregir otro dato sin tocar la foto: la foto sigue');
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})();
