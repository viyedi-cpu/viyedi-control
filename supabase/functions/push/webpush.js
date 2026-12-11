// Web Push (RFC 8030 / 8291 aes128gcm / 8292 VAPID) solo con WebCrypto: funciona igual en Deno (Supabase) y en Node.
const enc = new TextEncoder();
export const b64u = b => { let s = ''; new Uint8Array(b).forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
export const ub64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const r = atob(s); return Uint8Array.from(r, c => c.charCodeAt(0)) };
const cat = (...a) => { const n = a.reduce((t, x) => t + x.length, 0), o = new Uint8Array(n); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o };
const hkdf = async (salt, ikm, info, len) => { const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8)) };

// Cifra el mensaje para una suscripción (p256dh y auth en base64url). Devuelve el cuerpo listo para mandar.
export async function cifrar(sub, texto, saltFijo) {
  const ua = ub64(sub.p256dh), auth = ub64(sub.auth);
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
  const ikm = await hkdf(auth, ecdh, cat(enc.encode('WebPush: info\0'), ua, as), 32);
  const salt = saltFijo || crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, cat(enc.encode(texto), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);  // 4096
  return cat(salt, rs, new Uint8Array([as.length]), as, ct);
}

// Firma VAPID (JWT ES256). jwk: clave privada P-256 en formato JWK; pub: clave pública en base64url (65 bytes).
export async function vapid(endpoint, jwk, pub, contacto) {
  const aud = new URL(endpoint).origin, now = Math.floor(Date.now() / 1000);
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), p = b64u(enc.encode(JSON.stringify({ aud, exp: now + 12 * 3600, sub: contacto })));
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(h + '.' + p));
  return `vapid t=${h}.${p}.${b64u(sig)}, k=${pub}`;
}

// Envía un aviso. Devuelve el código HTTP del servicio de avisos (201 = aceptado; 404/410 = la suscripción ya no existe).
export async function enviar(sub, datos, cfg) {
  const body = await cifrar(sub, JSON.stringify(datos));
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { Authorization: await vapid(sub.endpoint, cfg.jwk, cfg.pub, cfg.contacto), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(cfg.ttl || 86400), Urgency: 'high', Topic: (datos.tag || 'viyedi').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || 'viyedi' }, body });
  return r.status;
}
