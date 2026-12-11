// Prueba del cifrado y la firma: un "celular" de prueba descifra el aviso y verifica la firma VAPID.
import http from 'node:http';
import { cifrar, enviar, b64u, ub64 } from '../supabase/functions/push/webpush.js';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const S=crypto.subtle,enc=new TextEncoder(),dec=new TextDecoder();
const hk=async(salt,ikm,info,len)=>{const k=await S.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await S.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,len*8))};
const cat=(...a)=>{const o=new Uint8Array(a.reduce((t,x)=>t+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
// celular de prueba
const ua=await S.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),uaPub=new Uint8Array(await S.exportKey('raw',ua.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));
async function descifrar(body){const salt=body.slice(0,16),idlen=body[20],as=body.slice(21,21+idlen),ct=body.slice(21+idlen);
 const asK=await S.importKey('raw',as,{name:'ECDH',namedCurve:'P-256'},false,[]),ecdh=new Uint8Array(await S.deriveBits({name:'ECDH',public:asK},ua.privateKey,256));
 const ikm=await hk(auth,ecdh,cat(enc.encode('WebPush: info\0'),uaPub,as),32),cek=await hk(salt,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hk(salt,ikm,enc.encode('Content-Encoding: nonce\0'),12);
 const k=await S.importKey('raw',cek,'AES-GCM',false,['decrypt']),pt=new Uint8Array(await S.decrypt({name:'AES-GCM',iv:nonce},k,ct));return dec.decode(pt.slice(0,pt.lastIndexOf(2)))}
// claves VAPID de prueba
const vk=await S.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),jwk=await S.exportKey('jwk',vk.privateKey),pub=b64u(await S.exportKey('raw',vk.publicKey));
const sub={endpoint:'http://localhost:8871/push/abc',p256dh:b64u(uaPub),auth:b64u(auth)};
const got=[];const srv=http.createServer((q,r)=>{const ch=[];q.on('data',c=>ch.push(c));q.on('end',()=>{got.push({h:q.headers,b:new Uint8Array(Buffer.concat(ch))});r.writeHead(201);r.end()})}).listen(8871);
const st=await enviar(sub,{t:'VIYEDI Control',b:'Abastecimiento · La Pampa: nuevo pedido registrado. Hay 3 solicitudes pendientes',u:'./?ab=b1#abastecimiento',tag:'abs:ab-b1-2026-12-12'},{jwk,pub,contacto:'https://viyedi-control.viyedicontrol.workers.dev'});
ok(st===201,'el servicio de avisos de prueba lo acepta (201)');const g=got[0];
ok(g.h['content-encoding']==='aes128gcm'&&g.h['ttl']&&g.h['urgency']==='high','encabezados de Web Push correctos');
const txt=await descifrar(g.b);ok(JSON.parse(txt).b.includes('Hay 3 solicitudes pendientes'),'el celular de prueba descifra el mensaje: '+JSON.parse(txt).b);
const m=/vapid t=([^,]+), k=(.+)$/.exec(g.h.authorization);const [h,p,s]=m[1].split('.');const pk=await S.importKey('raw',ub64(m[2]),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
ok(await S.verify({name:'ECDSA',hash:'SHA-256'},pk,ub64(s),enc.encode(h+'.'+p))&&JSON.parse(Buffer.from(p,'base64url')).aud==='http://localhost:8871','firma VAPID válida y dirigida al servicio correcto');
const otro=await S.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);let falla=false;try{const salt=g.b.slice(0,16),as=g.b.slice(21,86);const asK=await S.importKey('raw',as,{name:'ECDH',namedCurve:'P-256'},false,[]);const e2=new Uint8Array(await S.deriveBits({name:'ECDH',public:asK},otro.privateKey,256));const ikm=await hk(auth,e2,cat(enc.encode('WebPush: info\0'),uaPub,as),32);const cek=await hk(salt,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hk(salt,ikm,enc.encode('Content-Encoding: nonce\0'),12);await S.decrypt({name:'AES-GCM',iv:nonce},await S.importKey('raw',cek,'AES-GCM',false,['decrypt']),g.b.slice(86))}catch(e){falla=true}
ok(falla,'otro celular no puede leer el mensaje (va cifrado solo para el destinatario)');srv.close();
