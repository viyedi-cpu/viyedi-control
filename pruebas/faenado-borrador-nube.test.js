// Pedido 19/12: con la nube (simulada, no toca datos reales), si falla el guardado del pesaje definitivo el borrador NO se borra;
// se borra solo cuando la nube confirma. Datos ficticios.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/',DATOS=require('path').join(__dirname,'datos')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');
const OUT=SAL;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8844);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=300)=>p.waitForTimeout(t);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
let OFF=false,FALLA='',tick=0;const ts=()=>new Date(Date.UTC(2026,11,3,12,0,tick++)).toISOString();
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
  if(m==='POST'){if(FALLA&&[].concat(body).some(x=>x.col==='pf'))return FALLA==='503'?J({message:'servidor caído'},503):J({message:'rechazado (prueba)'},400);[].concat(body).forEach(x=>put(x.col,x.id,x.data));return J(null,201)}if(m==='DELETE'){DB.reg.delete(u.searchParams.get('col').slice(3)+'|'+u.searchParams.get('id').slice(3));return J(null,204)}}
 return J({message:'no simulado '+m+' '+p},404)}
(async()=>{const b=await chromium.launch();const ctx=await b.newContext(devices['Galaxy S9+']);await ctx.route('https://ocduttkmlsnzrydrxwgb.supabase.co/**',fake);
const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());const T=s=>pg.textContent(s);
const borr=()=>pg.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('viyedi-pfb:')).map(k=>JSON.parse(localStorage.getItem(k))));
const srvPf=()=>[...DB.reg.values()].filter(x=>x.col==='pf');
await pg.goto('http://localhost:8844/');await W(pg,800);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,500);await pg.fill('#lp','clave-larga');const rem=await pg.$('#rem');if(rem)await rem.check();await pg.press('#lp','Enter');await W(pg,1200);
await pg.evaluate(()=>location.hash='logistica');await W(pg,500);
const nuevo=async(vals)=>{await pg.click('[data-a="pfnew"]');await W(pg,300);await pg.click('#dr [data-a="pfpc"][data-i="2"]');await W(pg);for(const [i,v] of vals.entries()){await pg.click(`#dr [data-pfk="${i}"]`);await pg.keyboard.type(v);await pg.keyboard.press('Enter');await W(pg,150)}await W(pg,900)};
// 1) el servidor no responde (503) justo al terminar
await nuevo(['45']);FALLA='503';await pg.click('#dr [data-pfk="1"]');await pg.keyboard.type('46');await pg.keyboard.press('Enter');await W(pg,150);   // la última pesada no llega a subir
await pg.click('#dr [data-a="pfok"]');await pg.waitForFunction(()=>!/Confirmando/.test(($('#pffin')||{}).textContent||''),null,{timeout:25000});
ok((await T('#pffin')).includes('No se pudo confirmar')&&(await T('#pffin')).includes('en la nube'),'falla la nube al terminar → avisa: '+(await T('#pffin')).trim());
let B=await borr();ok(B.length===1&&B[0].fin===1&&B[0].pf.lines.filter(l=>l.kg).length===2,'el borrador sigue en el celular (marcado como terminado, falta confirmar)');
FALLA='';await pg.evaluate(()=>cloudSoon());await pg.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.startsWith('viyedi-pfb:')),null,{timeout:10000}).catch(()=>{});
B=await borr();ok(B.length===0&&srvPf().length===1&&srvPf()[0].data.lines.length===2,'cuando la nube confirma, recién ahí se borra el borrador (pesaje en la nube con 2 pesadas)');
await pg.click('#dr [data-a="close"]');await W(pg,300);
// 2) el servidor RECHAZA el pesaje (la app recarga los datos de la nube): el borrador lo salva
await nuevo(['44']);FALLA='400';
await pg.click('#dr [data-pfk="1"]');await pg.keyboard.type('47.8....');await pg.keyboard.press('Enter');await pg.click('#dr [data-a="pfadd"]');await W(pg);await pg.keyboard.type('43');await pg.keyboard.press('Enter');await W(pg,1800);
const id2=await pg.evaluate(()=>PF.id);
ok(await pg.evaluate(id=>{const r=S.pf.find(x=>x.id===id);return r&&r.lines.map(l=>l.kg).join()==='44'},id2),'el servidor rechazó el cambio y la app recargó la versión de la nube (solo 44)');
await pg.click('#dr [data-a="close"]');await W(pg,400);
ok((await T('#mn')).includes('Borradores sin terminar'),'pero en Logística aparece el borrador sin terminar');
await pg.click(`#mn [data-a="pfbopen"][data-i="${id2}"]`);await W(pg,400);
ok(JSON.stringify(await pg.evaluate(()=>PF.lines.map(l=>l.kg).filter(Boolean)))==='["44","47.8....","43"]'&&(await T('#pfst')).includes('Borrador recuperado'),'«Abrir» recupera todo, incluida la fila mal escrita');
FALLA='';await pg.fill('#dr [data-pfk="1"]','47,8');await pg.dispatchEvent('#dr [data-pfk="1"]','change');await W(pg,400);
await pg.click('#dr [data-a="pfok"]');await pg.waitForFunction(()=>!/Confirmando/.test(($('#pffin')||{}).textContent||''),null,{timeout:25000});
ok((await T('#pffin')).includes('El borrador se borró')&&(await borr()).length===0,'con la nube bien: se guarda, se confirma y se borra el borrador → '+(await T('#pffin')).trim());
ok(srvPf().some(x=>x.id===id2&&x.data.lines.map(l=>l.kg).join()==='44,47.8,43'),'en la nube quedó el pesaje con los 3 pesos');
ok(!errs.length,'sin errores en la página '+errs.join(' | '));
await b.close();srv.close()})().catch(e=>{console.log('FAIL error: '+e.message);process.exit(1)});
