// Pedido 15/12: la semana de pago va de domingo a sábado (antes lunes a domingo).
const ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});fs.createReadStream(ROOT+'/index.html').pipe(r)}).listen(8932);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext()).newPage();
await pg.goto('http://localhost:8932/?local');await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>[mon('2026-12-13'),mon('2026-12-15'),mon('2026-12-19'),mon('2026-12-20'),DIAS[new Date(mon('2026-12-17')+'T12:00:00Z').getUTCDay()]]);
ok(r[0]==='2026-12-13','el domingo 13 abre su semana');
ok(r[1]==='2026-12-13','el martes 15 cae en la semana del domingo 13');
ok(r[2]==='2026-12-13','el sábado 19 cierra la semana del domingo 13');
ok(r[3]==='2026-12-20','el domingo 20 abre semana nueva');
ok(r[4]==='Domingo','la semana siempre empieza en Domingo');
await b.close();srv.close()})();
