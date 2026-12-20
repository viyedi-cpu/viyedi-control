// PDF del pesaje (solo pesos y completo, Descargar y Compartir): mismo diseño; al lado del N.º, la etiqueta de la fila (cuadrito del color, cliente y nota).
// Reparto en una sola sección. Datos inventados; el PDF se abre y se revisa fila por fila con pruebas/ver-pdf.py (pdfplumber).
const ROOT=require('path').resolve(__dirname,'..'),SAL=require('path').join(__dirname,'salida')+'/';require('fs').mkdirSync(SAL,{recursive:true});
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(8944);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};const W=(p,t=250)=>p.waitForTimeout(t);
const leer=f=>JSON.parse(execFileSync('python3',['-I',path.join(__dirname,'ver-pdf.py'),f],{encoding:'utf8',maxBuffer:1<<24}));
const num=s=>+String(s).replace(/\./g,'').replace(',','.');
const NOTA='entregar primero: la clienta pidió separar la menudencia en una bolsa aparte y avisar antes de salir del matadero';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7'],acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
// «Compartir»: se simula el menú de compartir del celular y se guarda el archivo que recibiría WhatsApp
await pg.addInitScript(()=>{navigator.canShare=()=>true;navigator.share=async o=>{const f=o.files[0],b=new Uint8Array(await f.arrayBuffer());let s='';for(const x of b)s+=String.fromCharCode(x);window.__comp={name:f.name,b64:btoa(s)}}});
await pg.goto('http://localhost:8944/?local');await pg.evaluate(()=>localStorage.clear());await pg.reload();await W(pg,500);
await pg.fill('#lu','victor28');await pg.press('#lu','Enter');await W(pg);await pg.fill('#np1','Prueba-Local-2026');await pg.fill('#np2','Prueba-Local-2026');await pg.click('[data-a="npw"]');await W(pg);
const BR=await pg.evaluate(()=>Object.fromEntries(S.br.map(b=>[b.name,b.id])));
await pg.evaluate(({BR,NOTA})=>{const t=today(),L=[];
 for(let i=0;i<30;i++)L.push({kg:45+(i%7)*0.5,cj:2,d:BR['Retoño']});
 L.push({kg:47,cj:2,d:'rep',cn:'Ana Prueba',cl:'cA',col:'azul',nt:'caja rajada',src:{k:'dA:0',dp:'dA',i:0,br:BR['Cotoca']}});   // 31
 L.push({kg:46.5,cj:2,d:BR['Cotoca']},{kg:47.2,cj:2,d:BR['Cotoca']});                                                               // 32, 33 (sin etiqueta)
 L.push({kg:48.5,cj:2,d:'rep',cn:'Ana Prueba',cl:'cA',src:{k:'dA:1',dp:'dA',i:1,br:BR['Cotoca']}});                                // 34 misma clienta
 L.push({kg:23.1,cj:1,d:'rep',cn:'Beto Prueba',cl:'cB',col:'otro',colT:'Fucsia',colH:'#C2185B',nt:NOTA,src:{k:'dB:0',dp:'dB',i:0,br:BR['La Pampa']}}); // 35 otra sucursal, color elegido con el selector + nota larga
 L.push({kg:24,cj:1,d:'rep',col:'blanco'});                                                                                         // 36 cargada a mano, sin cliente
 L.push({kg:22.4,cj:1,d:'rep',col:'otro',colT:'Bordó'});                                                                           // 37 otro color de antes del selector (solo nombre)
 S.pf=[{id:'pfE',date:t,br:'',lines:L,taraM:0,tara:null,kgCaja:2,pollos:0,precio:19,nota:'',note:'',mu:0,muD:'*',muQ:0,muT:null,muL:0,muNota:0,by:'Prueba',at:t+' 05:00'}];save();location.hash='logistica'},{BR,NOTA});
await W(pg,400);const antes=await pg.evaluate(()=>JSON.stringify(S.pf));
await pg.click('tr[data-a="pfed"]');await W(pg,500);
const scr=(await pg.textContent('#pftot')).replace(/\s+/g,' ');const k=await pg.evaluate(()=>pfCalc(S.pf[0]));
const P={};
for(const [m,full] of [['p',0],['c',1]]){
 const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:20000}),pg.click(`#dr [data-a="pfpdf"][data-i="dl:${m}"]`)]);const f=SAL+`etiquetas-${m}-descargar.pdf`;await dl.saveAs(f);
 await pg.evaluate(()=>{window.__comp=null});await pg.click(`#dr [data-a="pfpdf"][data-i="sh:${m}"]`);await pg.waitForFunction(()=>window.__comp,null,{timeout:20000});
 const c=await pg.evaluate(()=>window.__comp);const g=SAL+`etiquetas-${m}-compartir.pdf`;fs.writeFileSync(g,Buffer.from(c.b64,'base64'));
 P[m]={d:leer(f),c:leer(g),f,g}}
const cerca=(a,b)=>a&&a.length===3&&a.every((v,i)=>Math.abs(v-b[i])<=1.5);   // el PDF guarda el tono con 2 decimales
for(const [m,nom] of [['p','solo pesos'],['c','completo']]){const D=P[m].d,F=D.filas,by=n=>F.filter(x=>x.n===n);
 ok(JSON.stringify(D.cabecera)===JSON.stringify(['N.º','Bruto','(kg)','Cajas','Tara','(kg)','Neto','(kg)']),`${nom}: mismas columnas de siempre (${D.cabecera.join(' ')})`);
 ok(D.paginas>=2,`${nom}: la tabla pasa a otra página (${D.paginas} páginas)`);
 ok(F.length===37&&new Set(F.map(x=>x.n)).size===37,`${nom}: 37 pesadas, cada una una sola vez (sin duplicar)`);
 const a31=by('31')[0],a34=by('34')[0],b35=by('35')[0],m36=by('36')[0],c32=by('32')[0],r01=by('01')[0];
 ok(a31&&a31.etiqueta==='Ana Prueba · caja rajada'&&a31.numeros==='47,0 2 4,0 43,0',`${nom}: fila 31 → al lado del número «Ana Prueba · caja rajada», kilos sin cambios (${a31&&a31.etiqueta} | ${a31&&a31.numeros})`);
 ok(a34&&a34.etiqueta==='Ana Prueba',`${nom}: fila 34 → misma clienta, sin nota`);
 ok(b35&&b35.etiqueta==='Beto Prueba · Fucsia · '+NOTA,`${nom}: fila 35 → Beto Prueba, nombre del color elegido y la nota larga completa`);
 ok(m36&&m36.etiqueta==='',`${nom}: fila 36 cargada a mano sin cliente ni nota → solo el cuadrito`);
 ok(c32&&c32.etiqueta===''&&r01&&r01.etiqueta==='',`${nom}: filas sin etiqueta → solo el número, como antes`);
 ok(F.filter(x=>x.etiqueta.includes('Ana Prueba')).length===2&&F.filter(x=>x.etiqueta.includes('Beto Prueba')).length===1,`${nom}: Ana 2 veces, Beto 1 vez: no se repite ni se inventa`);
 const sw=n=>D.cuadritos.filter(q=>{const f=by(n)[0];return f&&q.pag===f.pag&&q.top>=f.top-3&&q.top<f.fin});
 ok(sw('35').length===1&&cerca(sw('35')[0].color,[194,24,91]),`${nom}: fila 35 con el cuadrito del color elegido con el selector (#C2185B): ${JSON.stringify(sw('35').map(q=>q.color))}`);
 ok(by('37')[0]&&by('37')[0].etiqueta==='Otro color: Bordó'&&!sw('37').length,`${nom}: fila 37 (color con solo nombre, sin tono elegido) → escrito, sin cuadrito inventado`);
 ok(sw('31').length===1&&cerca(sw('31')[0].color,[30,99,214])&&sw('31')[0].x0>by('31')[0].x_num&&sw('31')[0].x0<by('31')[0].x_num+8,`${nom}: fila 31 con el cuadrito azul de la app (#1E63D6) al ladito del número: ${JSON.stringify(sw('31').map(q=>q.color))}`);
 ok(sw('36').length===1&&cerca(sw('36')[0].color,[255,255,255]),`${nom}: fila 36 con el cuadrito blanco (con borde)`);
 ok(!sw('34').length&&!sw('32').length,`${nom}: sin color → sin cuadrito`);
 const t=D.texto,sec=t.split('\n').filter(l=>l.startsWith('Estos pesos son de:'));
 ok(sec.filter(l=>l.includes('Reparto')).length===1&&sec.length===3,`${nom}: Reparto en una sola sección; secciones: ${sec.join(' | ')}`);
 const orden=F.filter(x=>['31','34','35','36','37'].includes(x.n)).map(x=>x.n).join(',');ok(orden==='31,34,35,36,37',`${nom}: Reparto en el orden de Faenado (${orden})`);
 ok(!/Cotoca|La Pampa/.test(F.filter(x=>['31','34','35','36','37'].includes(x.n)).map(x=>x.etiqueta).join(' ')),`${nom}: no se muestra la sucursal de origen dentro de Reparto`);
 const tot=t.split('\n').find(l=>l.startsWith('Total ')).split(' ');ok(num(tot[1])===k.bruto&&+tot[2]===k.cj&&num(tot[3])===k.tara&&num(tot[4])===k.neto,`${nom}: totales del PDF = cálculo (${tot.slice(1).join(' ')})`);
 ok(scr.includes(String(k.neto).replace('.',','))&&scr.includes(String(k.bruto).replace('.',',')),`${nom}: y coinciden con la pantalla (bruto ${k.bruto}, neto ${k.neto})`);
 const st=t.split('\n').filter(l=>l.startsWith('Subtotal'));ok(st.length===3,`${nom}: subtotales por destino, como antes: ${st.join(' | ')}`);
 ok(JSON.stringify(P[m].c.filas)===JSON.stringify(F)&&P[m].c.texto===t,`${nom}: «Compartir» y «Descargar» dan el mismo PDF`);
 if(m==='p')ok(!/Bs|PLATA|precio|costo|margen|venta/i.test(t),'solo pesos: sin precios, costos ni montos');else ok(/Bs/.test(t),'completo: con plata');
}
ok(await pg.evaluate(a=>JSON.stringify(S.pf)===a,antes),'el pesaje guardado no cambió (kilos, cajas, etiquetas)');
for(const m of ['p','c'])execFileSync('pdftoppm',['-png','-r','70',P[m].f,SAL+`etiquetas-${m}`]);
ok(!errs.length,'sin errores '+errs);await b.close();srv.close()})().catch(e=>{console.log('FAIL error: '+e.message);process.exitCode=1;srv.close();process.exit(1)});
