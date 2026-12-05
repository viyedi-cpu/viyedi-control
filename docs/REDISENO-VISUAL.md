# Rediseño visual (copia de prueba)

Encargo: «Rediseño exclusivamente visual» (guía del 05/12/2026). Rama `claude/rediseno-visual`. **No publicado en producción.**

## Qué cambió (solo apariencia)
- Fondo crema cálido, bordes más suaves y tarjetas con esquinas de 14 px.
- Títulos negros más gruesos; subtítulos en cursiva; títulos de sección («¿Qué querés hacer?», «Atención») en negrita cursiva.
- Botones: amarillo con texto oscuro; los secundarios con borde amarillo; cursiva solo en los botones grandes y los de cabecera.
- Selectores Hoy / Mañana y Hoy / Ayer / Semana / Todo como un control segmentado (mismos botones, misma acción).
- Barra superior con el **logotipo original** de VIYEDI (proporción intacta) + «VIYEDI Control».
- Menú: grupos en negrita cursiva; opción activa en amarillo. Barra inferior: activa en amarillo.
- Montos grandes (Debe hoy, Pidieron/Lleva/Faltan) con etiqueta en cursiva.
- Tablas: columnas con números alineadas a la derecha (detección automática solo de presentación); los nombres largos pasan a dos líneas.
- Inicio: si hay algo para resolver, la tarjeta «Atención» aparece antes de los accesos (mismo contenido).
- Demostración: el botón «Reiniciar» se veía blanco sobre blanco; ahora se lee.

## Qué no cambió
Funciones, cálculos, datos, base de datos, sincronización, lectura de fotos, auditoría, respaldos, permisos, sucursales, nombres de pantallas, rutas y accesos.

## Archivos
- `index.html`: bloque CSS «Rediseño visual» al final de los estilos; logo en la barra superior; clase `seg` en dos grupos de botones; orden de «Atención» en Inicio; alineación de números.
- `docs/rediseno/cmp-*.png`: antes y después (demostración, mismos casos).

## Pruebas
Las 12 baterías automáticas pasan (264 comprobaciones). Capturas en celular (Pixel 7) de 8 pantallas en modo demostración, sin errores de JavaScript.

## Pendiente / para decidir
- Perfiles («Mi espacio»), favoritos, menú plegable con buscador, pestañas por sucursal y «Deudas y pagos» son **funciones nuevas** (páginas 5 y 6): no se hicieron.
- Para publicarlo: unir la rama a `main` (Cloudflare publica solo).
