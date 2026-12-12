# Pruebas automáticas de VIYEDI Control

Cada prueba abre la app en un navegador (celular simulado), hace un recorrido real
(tocar botones, cargar datos, guardar) y comprueba el resultado.

**Siempre con datos ficticios.** Ninguna prueba toca la base real ni el sitio publicado:
- las de modo nube usan un servidor falso que imita a Supabase;
- la lectura con IA está simulada;
- las fotos de `datos/` son imágenes ficticias.

## Cómo correrlas

Necesita Node y Playwright (con Chromium).

```
node pruebas/correr.js              # todas
node pruebas/correr.js cuaderno     # solo las que tienen «cuaderno» en el nombre
```

Al final muestra un resumen: cuántas comprobaciones salieron bien y cuáles fallaron.
Las capturas y archivos que generan quedan en `pruebas/salida/` (no se guarda en el repositorio).

## Cómo se trabaja un arreglo

1. Primero se agrega (o se ajusta) una prueba que **reproduce el error** con datos ficticios: tiene que fallar.
2. Se hace el cambio en una **rama aparte**.
3. Esa prueba pasa a estar bien **y todas las demás siguen bien** (`node pruebas/correr.js`).
4. Se informa qué pruebas pasaron y qué no se pudo comprobar. Se publica solo con aprobación.

Si una prueba vieja falla porque la app cambió a propósito, se actualiza la prueba
(y se explica por qué), no se la borra.
