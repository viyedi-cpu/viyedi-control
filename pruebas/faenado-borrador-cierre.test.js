// Pedido 19/12: si el celular se bloquea y el sistema cierra el navegador de golpe (sin avisar a la página),
// el borrador del pesaje tiene que estar en el disco. Se emula: pestaña congelada + navegador matado (kill -9) + volver a abrir.
// Datos ficticios, modo local. NO es un Android real: es Chromium de escritorio con perfil en disco.
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8843);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=200)=>p.waitForTimeout(t);
const PW='Prueba-Local-2026',DIR=path.join(SAL,'perfil-cierre-'+Date.now()),{viewport,userAgent,deviceScaleFactor,isMobile,hasTouch}=devices['Galaxy S9+'];
const abrir=()=>chromium.launchPersistentContext(DIR,{viewport,userAgent,deviceScaleFactor,isMobile,hasTouch});
async function entrar(pg){await W(pg,600);if(await pg.$('#lu')){await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg,300);
 if(await pg.$('#np1')){await pg.fill('#np1',PW);await pg.fill('#np2',PW);await pg.click('[data-a="npw"]')}else{await pg.fill('#lp',PW);await pg.press('#lp','Enter')}await W(pg,800)}}
const matar=()=>{try{execSync(`pkill -9 -f -- "${DIR}"`)}catch(e){}};
async function ronda(espera,filas,ultima){let ctx=await abrir();let pg=ctx.pages()[0]||await ctx.newPage();pg.on('dialog',d=>d.accept());
 await pg.goto('http://localhost:8843/?local');await entrar(pg);await pg.evaluate(()=>location.hash='logistica');await W(pg,400);
 await pg.click('[data-a="pfnew"]');await W(pg,300);
 for(const [i,v] of filas.entries()){await pg.click(`#dr [data-pfk="${i}"]`);await pg.keyboard.type(v);await pg.keyboard.press('Enter');await W(pg,150);if(v.includes('..'))await pg.click('#dr [data-a="pfadd"]'),await W(pg,150)}
 await pg.keyboard.type(ultima);                            // la última se está escribiendo
 await W(pg,espera);
 try{const c=await ctx.newCDPSession(pg);await c.send('Page.setWebLifecycleState',{state:'frozen'})}catch(e){}
 matar();await new Promise(z=>setTimeout(z,800));try{await ctx.close()}catch(e){}
 ctx=await abrir();pg=ctx.pages()[0]||await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('http://localhost:8843/?local');await entrar(pg);await W(pg,900);
 const r=await pg.evaluate(()=>({open:$('#dr').classList.contains('on')&&!!PF,kg:PF?PF.lines.map(l=>l.kg).filter(Boolean):[],st:($('#pfst')||{}).textContent||''}));
 await pg.evaluate(()=>{PF&&pfbDel(PF.id)});await W(pg,300);await ctx.close();return{...r,errs}}
(async()=>{
 const F=['45','47.8....','48.2....'],E=[...F,'46.9..'];
 let r=await ronda(1000,F,'46.9..');
 ok(r.open&&JSON.stringify(r.kg)===JSON.stringify(E),'navegador matado 1 s después de la última tecla: vuelven las 4 filas tal cual → '+r.kg.join(' | '));
 ok(r.st.includes('Borrador recuperado'),'muestra «Borrador recuperado» → '+r.st.trim());
 ok(!r.errs.length,'sin errores '+r.errs.join(' | '));
 r=await ronda(300,['44'],'45.1..');
 console.log(`INFO navegador matado 0,3 s después de la última tecla: ${r.open?'se recuperó → '+r.kg.join(' | '):'NO se recuperó'}`);
 ok(r.open&&r.kg.includes('44'),'aun con 0,3 s, lo que ya estaba escrito antes vuelve');
 fs.rmSync(DIR,{recursive:true,force:true});srv.close()})().catch(e=>{console.log('FAIL error: '+e.message);matar();process.exit(1)});
