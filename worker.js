// VIYEDI Control: sirve la app y lee fotos con la IA gratis de Cloudflare (Workers AI).
// La IA solo se usa con una sesión válida de la app y con un tope diario (ver ia_cupo en supabase/esquema.sql).
const SB = 'https://ocduttkmlsnzrydrxwgb.supabase.co';
const KEY = 'sb_publishable_9-zpE5B4phsUDwEdAH-VhA_jHbc8MgP'; // clave publicable (pública por diseño)
const MODELO = '@cf/meta/llama-4-scout-17b-16e-instruct';

const PROMPTS = {
  nota: `Esta es la foto de una NOTA DE ENTREGA / NOTA DE REMISIÓN de pollo vivo (Bolivia). Puede ser de distintas granjas y formatos.
Devolvé SOLO un JSON, sin explicación, con esta forma:
{"nro":"","fecha":"AAAA-MM-DD","granja":"","chofer":"","precio":"","pollos":"","peso_bruto":"","destare":"","peso_neto":"","total_bs":"","promedio":"",
 "filas":[[1,"peso_cajas","peso_kg"]]}
MUY IMPORTANTE con los números: copiá cada número EXACTAMENTE como está escrito, como texto entre comillas, con sus puntos y comas tal cual.
No agregues ni quites ceros, no muevas la coma, no conviertas unidades. Ejemplos: si dice 7450 escribí "7450"; si dice 2.929,6 escribí "2.929,6"; si dice 14.00 escribí "14.00".
"destare" es la tara (puede decir Destare, Peso Tara o Tara). "granja" es la granja o empresa del membrete.
"chofer" es el nombre escrito junto a «Chofer»; si no hay, el de «Entregué conforme» o «Entregado por».
"filas" son solo los renglones de la tabla que tienen números de peso (si la tabla está vacía o tiene texto, dejá "filas":[]).
Si un número no se lee, poné null.`,
  balanza: `Esta es la foto de una NOTA DE ENTREGA / NOTA DE REMISIÓN de pollo vivo pesado en BALANZA CHICA (por cajas).
Devolvé SOLO un JSON, sin explicación, con esta forma:
{"nro":"","filas":[[1,"peso_cajas_vacias","peso_cajas_llenas"],[2,"...","..."]],"vacias":[],"llenas":[],"neto_nota":""}
- "filas": los renglones NUMERADOS de la tabla que tienen datos. En cada uno: el número de renglón, el peso de cajas vacías (columna «Peso Cajas», «Tara» o «Vacías») y el peso de cajas llenas con pollo (columna «PESO KG», «Bruto» o «Llenas»).
- Si los pesajes de vacías y llenas están en listas separadas o tienen distinta cantidad (por ejemplo 3 de vacías y 5 de llenas), NO los emparejes: dejá "filas":[] y poné cada pesaje en "vacias" y "llenas".
- NO incluyas la fila de totales de cada columna, ni «Peso Bruto», «Destare», «Peso Neto», promedio ni precio.
- "neto_nota": el peso neto escrito en la nota (Peso Neto / Neto).
- Copiá cada número EXACTAMENTE como está escrito, como texto, con sus puntos y comas. No muevas la coma ni agregues ceros.
- Si un número existe pero no se entiende, poné null en su lugar. Si el neto no se lee, "neto_nota": null.`,
  pizarra: `Foto de una pizarra de producción de un matadero de pollos, escrita a mano en español.
Transcribí SOLO lo escrito, una línea por renglón, con este formato exacto y nada más:
Lunes 30 de noviembre
Nombre = número + número + número = total
Champ Nombre
Mato Nombre
Reglas: copiá los nombres tal como están escritos. Los números de cada persona son las tandas que peló, separados por +. Si al lado de Champ o Mato hay un número, ponelo después del nombre (ej.: Mato Santiago 200). No copies sumas de columnas ni totales generales sueltos; si hay un total general encerrado, escribilo como: Total 1001. Si un número no se entiende, poné ? en su lugar. No agregues explicaciones.`,
};

const J = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

async function leer(req, env) {
  const auth = req.headers.get('authorization') || '';
  if (!/^Bearer \S{20,}$/.test(auth)) return J({ error: 'Tenés que ingresar a la app.' }, 401);
  let b;
  try { b = await req.json(); } catch { return J({ error: 'Pedido inválido.' }, 400); }
  const tipo = b && b.tipo;
  if (!PROMPTS[tipo]) return J({ error: 'Tipo de lectura inválido.' }, 400);
  const img = String((b && b.img) || '');
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > 4_000_000) return J({ error: 'La foto no es válida o es muy grande.' }, 400);

  // ¿Usuario activo y queda cupo hoy? (lo decide la base de datos con la sesión del usuario)
  const c = await fetch(SB + '/rest/v1/rpc/ia_cupo', {
    method: 'POST', headers: { apikey: KEY, Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo }),
  });
  if (c.status === 401 || c.status === 403) return J({ error: 'Tu sesión venció o tu cuenta no está activa. Volvé a ingresar.' }, 401);
  if (!c.ok) return J({ error: 'No se pudo verificar tu cuenta. Probá de nuevo.' }, 502);
  const q = await c.json();
  if (!q.ok) return J({ error: `Ya se usaron las ${q.limite} lecturas gratis de hoy. Cargá los números a mano; mañana se puede de nuevo.`, usadas: q.usadas, limite: q.limite }, 429);

  try {
    const r = await env.AI.run(MODELO, {
      messages: [{ role: 'user', content: [{ type: 'text', text: PROMPTS[tipo] }, { type: 'image_url', image_url: { url: img } }] }],
      max_tokens: tipo === 'pizarra' ? 800 : 2500, temperature: 0,
    });
    const texto = typeof r.response === 'string' ? r.response : JSON.stringify(r.response ?? '');
    return J({ texto, usadas: q.usadas, limite: q.limite });
  } catch (e) {
    return J({ error: 'La IA no respondió. Probá de nuevo o cargá los números a mano.' }, 502);
  }
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/leer') return req.method === 'POST' ? leer(req, env) : J({ error: 'Método no permitido' }, 405);
    return env.ASSETS.fetch(req);
  },
};
