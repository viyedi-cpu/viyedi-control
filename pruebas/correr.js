// Corre todas las pruebas de VIYEDI Control (datos ficticios; ninguna toca la base real ni el sitio publicado).
// Uso:  node pruebas/correr.js            → todas
//       node pruebas/correr.js cuaderno   → solo las que tienen «cuaderno» en el nombre
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
const dir=__dirname,filtro=process.argv[2]||'';
const L=fs.readdirSync(dir).filter(f=>/\.test\.m?js$/.test(f)&&f.includes(filtro)).sort();
if(!L.length){console.log('No hay pruebas con «'+filtro+'»');process.exit(1)}
let tot=0,mal=0;const res=[];const t0=Date.now();
for(const f of L){const t=Date.now();const r=spawnSync(process.execPath,[path.join(dir,f)],{encoding:'utf8',timeout:240000,cwd:dir});
 const out=(r.stdout||'')+(r.stderr||''),ok=(out.match(/^PASS/gm)||[]).length,fail=(out.match(/^FAIL/gm)||[]).length,err=r.status!==0&&!fail;
 const falla=out.split('\n').filter(l=>/^FAIL/.test(l)).concat(err?[(out.match(/(Error|Timeout)[^\n]*/)||['terminó con error'])[0]]:[]);
 tot+=ok;mal+=fail+(err?1:0);res.push({f,ok,fail,err,falla,s:((Date.now()-t)/1000).toFixed(0)});
 console.log(`${fail||err?'✗':'✓'} ${f.replace(/\.test\.m?js$/,'').padEnd(30)} ${String(ok).padStart(3)} bien${fail?` · ${fail} mal`:''}${err?' · se cortó':''}  (${res[res.length-1].s} s)`);
 falla.slice(0,3).forEach(l=>console.log('     '+l.slice(0,160)))}
console.log(`\n${mal?'✗ HAY FALLAS':'✓ TODO BIEN'} · ${L.length} pruebas · ${tot} comprobaciones bien · ${mal} mal · ${((Date.now()-t0)/1000).toFixed(0)} s`);
process.exit(mal?1:0);
