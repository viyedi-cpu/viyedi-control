// VIYEDI · envío de avisos push (Abastecimiento). La llama la base de datos (cron cada minuto) solo cuando hay avisos listos.
// Toma los avisos de forma atómica (push_tomar), registra cada envío en push_envios ANTES de mandarlo (así un reintento no repite) y borra suscripciones vencidas.
import { enviar } from './webpush.js';
const URL_ = Deno.env.get('SUPABASE_URL')!, SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: SR, Authorization: 'Bearer ' + SR, 'Content-Type': 'application/json' };
const rest = (p: string, init: RequestInit = {}) => fetch(URL_ + '/rest/v1/' + p, { ...init, headers: { ...H, ...(init.headers || {}) } });
Deno.serve(async req => {
  if (req.headers.get('x-viyedi') !== Deno.env.get('PUSH_SECRET')) return new Response('no', { status: 401 });
  const cfg = { jwk: JSON.parse(Deno.env.get('VAPID_PRIVATE_JWK')!), pub: Deno.env.get('VAPID_PUBLIC')!, contacto: 'https://viyedi-control.viyedicontrol.workers.dev' };
  const r = await rest('rpc/push_tomar', { method: 'POST', body: '{}' });
  if (!r.ok) return new Response('push_tomar ' + r.status + ' ' + await r.text(), { status: 500 });
  const filas: any[] = await r.json(); const res: any[] = [];
  for (const f of filas) {
    // reservar el envío: si ya existe (reintento), no se vuelve a mandar
    const ins = await rest('push_envios?on_conflict=clave,endpoint', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=representation' }, body: JSON.stringify({ clave: f.clave, endpoint: f.endpoint, perfil: f.perfil, estado: 'enviando' }) });
    const got = ins.ok ? await ins.json() : [];
    if (!got.length) { res.push({ clave: f.clave, perfil: f.perfil, estado: 'ya enviado' }); continue }
    let st = 0; try { st = await enviar({ endpoint: f.endpoint, p256dh: f.p256dh, auth: f.auth }, { t: f.titulo, b: f.cuerpo, u: f.url, tag: f.clave }, cfg) } catch (e) { st = -1 }
    const estado = st >= 200 && st < 300 ? 'enviado' : st === 404 || st === 410 ? 'vencida' : 'error ' + st;
    await rest('push_envios?clave=eq.' + encodeURIComponent(f.clave) + '&endpoint=eq.' + encodeURIComponent(f.endpoint), { method: 'PATCH', body: JSON.stringify({ estado }) });
    if (estado === 'vencida') await rest('push_subs?endpoint=eq.' + encodeURIComponent(f.endpoint), { method: 'DELETE' });
    res.push({ clave: f.clave, perfil: f.perfil, estado });
  }
  return new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json' } });
});
