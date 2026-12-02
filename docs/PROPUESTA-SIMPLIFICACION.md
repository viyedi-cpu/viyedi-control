# VIYEDI Control — Propuesta de simplificación (para aprobar)

Fecha: 01/12/2026. Nada de este documento está implementado todavía, salvo lo indicado como «ya hecho».
Objetivo: una app completa por dentro y muy simple por fuera.

---

## 0. Antes que nada: el límite más importante hoy

**Los datos viven en el navegador de cada dispositivo.** No hay servidor ni base de datos compartida.

Consecuencias concretas para lo que acabamos de cargar:
- Las 6 cuentas de ventas existen **solo en el dispositivo donde Víctor las activa**. Si Maira abre la app en su propio celular, su cuenta **no existe ahí** y no ve los despachos que cargó Víctor.
- Los permisos (habituales y temporales) se controlan en un único punto central de la app (no solo ocultando botones), pero **no los valida un servidor**. Alguien con conocimientos técnicos podría alterarlos en su propio dispositivo.
- Las notificaciones solo se ven en el mismo dispositivo.

**Recomendación (prioridad 1):** pasar a Supabase *antes* de entregar cuentas a las sucursales. Es gratis para este volumen y resuelve: datos compartidos entre celulares, inicio de sesión real, permisos y vencimientos validados en la base de datos (políticas RLS), notificaciones entre dispositivos y fotos guardadas en la nube.
Mientras tanto, la app sirve para que **Víctor pruebe en un solo dispositivo** con datos reales.

---

## 1. Qué puede resultar confuso hoy

| Dónde | Problema | Propuesta |
|---|---|---|
| Jornadas, Semana de pago y Cargar pizarra | Tres lugares para cargar lo mismo. | Cargar solo desde **«Registrar jornada»**; la Semana de pago queda para **ver y corregir**. |
| Nombres | El menú dice «Jornadas» y el permiso dice «Faena del día»; el permiso de semana dice «(ver, modificar, control y exportar: solo ámbito Todas)». | Un solo nombre por cosa, sin aclaraciones técnicas en las etiquetas. |
| Palabras técnicas | «Ámbito», «Perfil ≠ permisos», «Anular», «Auditoría», «PENDIENTE DE DEFINICIÓN». | «Sucursales que ve», «Cargo», «Dejar sin efecto», «Historial», «Sin tarifa todavía». |
| Logística | Muestra apagados «Rutas, Entregas, Vehículos, Historial», que no existen. | Ocultarlos hasta que existan. |
| Reportes | Módulo casi vacío. | Ocultarlo hasta tener reportes reales. |
| Menú lateral | «Comodidad» repite tema y letra que ya están arriba. | Dejarlos solo arriba (y en el ingreso). |
| Barra inferior del celular | Siempre intenta mostrar Pollo, Jornadas y Semana; a una persona de ventas le quedan casi vacíos. | Mostrar los 4 accesos que **esa persona** usa más. |
| Formulario de permisos | ~40 casillas en una sola pantalla larga. | Plantillas + ajuste fino (punto 7). |
| Tabla de usuarios | 7 columnas: en el celular hay que deslizar de costado. | Tarjetas por persona en el celular. |

## 2. Botones, pantallas o pasos que se pueden reducir

- **Reemplazos (permisos temporales):** hoy son 5 pasos (abrir usuario → ⏱ → dar → tildar permisos → motivo). Propuesta: botón **«Reemplaza a…»** → elegís a Diego → la app tilda sola los permisos de Diego que Maira no tiene → «Solo hoy» viene marcado → motivo → listo. **3 toques.** El modo actual queda como «avanzado».
- **Crear cuenta desde la ficha del trabajador:** botón «Crear cuenta» en Trabajadores (hoy hay que ir a Usuarios y vincular a mano).
- **Activar cuenta:** botón «Activar» directo en la lista, sin abrir el formulario completo.
- **Pizarra:** si el día ya está cargado, abrir en modo «corregir» directamente.
- **Confirmaciones:** solo para acciones que no se pueden deshacer fácilmente (dejar sin efecto, restaurar respaldo, retirar permisos). No para guardar.

## 3. Módulos que se pueden agrupar

Hoy hay 13 entradas de menú. Propuesta: **4 áreas + Inicio**.

| Área | Contiene |
|---|---|
| **Producción** | Pollo vivo · Jornadas (pizarra) · Semana de pago |
| **Ventas** | Clientes y cobranza · Recibos · (futuro: recepción, ventas, cierre de caja) |
| **Logística** | Despachos |
| **Administración** | Trabajadores · Usuarios y permisos · Sucursales · Historial · Respaldo |

- Ventaja: el menú pasa de 13 a 5 entradas; cada persona solo ve las áreas que tiene permitidas.
- Desventaja: un toque más para llegar a algunas pantallas.
- Mitigación: las tareas frecuentes quedan como botones grandes en Inicio (ya existe).

## 4. Tareas que se pueden automatizar

| Tarea | Estado |
|---|---|
| Sumas de tandas, reparto de champado y matanza, pagos | **Ya hecho** |
| Descuento de limpieza, neto de pollo vivo | **Ya hecho** |
| Aviso de duplicados en notas de remisión | **Ya hecho** |
| Vencimiento de permisos temporales | **Ya hecho** (validación en servidor: requiere Supabase) |
| Precio del día cargado solo en despachos y recibos | Propuesta |
| Comparar despachado vs. recibido por sucursal | Propuesta (requiere «recibir despacho») |
| Recordatorio semanal de planilla sin guardar o borradores sin aceptar | Propuesta |
| Aviso de nombre parecido al crear trabajador (Dabeiba / Dadeiva) | Propuesta |

## 5. Pantalla de inicio según la persona

La pantalla de inicio **ya se arma según los permisos**: cada botón aparece solo si la persona lo puede usar. Se propone ordenar el contenido así:

| Persona | Arriba | Botones grandes | Avisos |
|---|---|---|---|
| **Administrador** | Saludo y fecha | Registrar jornada, Nota de remisión, Despacho, Semana de pago | Borradores sin aceptar, diferencia vivo/pelado, clientes por aprobar, permisos temporales activos, respaldo |
| **Encargado de sucursal** | Su sucursal y lo que llega hoy (cajas/kg) | Nuevo recibo, Registrar cobro, (futuro) Recibir despacho | Clientes por aprobar de su sucursal |
| **Ayudante** | Su sucursal | 2 o 3 botones como máximo | Ninguno |
| **Ayudante con permisos temporales** | Aviso naranja «Reemplazo hasta …» (**ya hecho**) | Los botones extra aparecen solos (**ya hecho**); propuesta: marcarlos con ⏱ | Cuánto falta para que venza |

## 6. Procesos con riesgo de error humano

| Riesgo | Cómo reducirlo |
|---|---|
| Cada celular con datos distintos | Supabase (punto 0) |
| Cargar la pizarra con la fecha equivocada (viene con la fecha de hoy) | Mostrar el día de la semana bien grande («LUNES 30») y avisar si ese día ya tenía datos (**ya avisa**). |
| Celular compartido con «Mantener la sesión»: operaciones a nombre de otro | Desmarcar «mantener sesión» en celulares compartidos, o cambio rápido de usuario. |
| Mismo trabajador escrito distinto | Aviso de nombre parecido (punto 4). Hoy ya se bloquea el nombre idéntico. |
| Tildar permisos de más | Plantillas (punto 7). |
| Salir de la planilla con cambios sin guardar | Aviso al salir. |
| Activar una cuenta y que otra persona cree la contraseña primero | Activar solo cuando la persona está presente; con Supabase, invitación por enlace. |

## 7. Permisos: cómo simplificarlos

### Permisos habituales
| Opción | Ventajas | Desventajas |
|---|---|---|
| A. Casillas una por una (como hoy) | Máxima precisión | Lento; fácil equivocarse |
| B. **Plantillas + ajuste fino** (recomendada) | Encargado / Ayudante / Producción en un toque; después se ajusta | Hay que mantener 3 o 4 plantillas |
| C. Roles fijos | Lo más simple | Contradice «cargo ≠ permisos»; no sirve para casos especiales |

**Recomendación: B.** La plantilla solo tilda casillas; no queda atada al cargo, así que se respeta la regla de que ser encargado no da permisos automáticamente.

### Permisos temporales — duraciones
**Ya implementado, simplificado** de 5 a 4 opciones:

| Opción | Uso |
|---|---|
| Solo hoy (hasta las 23:59) | El caso típico: alguien se enfermó hoy |
| 7 días | Vacaciones o reposo |
| Hasta una fecha y hora | Cualquier otro caso (cubre las 8 h y las 24 h) |
| Hasta que lo retire | Reemplazos sin fecha de vuelta |

Se quitaron **8 h** y **24 h**: si se da a las 7:00, «8 horas» vence a las 15:00 en plena jornada, y «24 horas» deja el permiso activo hasta la mañana siguiente. «Solo hoy» es lo que se quiere el 90 % de las veces.

**Propuesta pendiente:** el atajo **«Reemplaza a…»** del punto 2.

## 8. Fácil vs. cambios importantes

| Fácil (horas) | Importante (días) |
|---|---|
| Renombrar etiquetas técnicas | Supabase: base de datos, cuentas reales, permisos en servidor |
| Ocultar Reportes y los apagados de Logística | Agrupar el menú en 4 áreas |
| Barra inferior según la persona | Recepción de despachos y cierre de caja (si se aprueban) |
| Botones «Activar» y «Crear cuenta» | Notificaciones entre dispositivos |
| Plantillas de permisos | |
| Atajo «Reemplaza a…» | |
| Aviso de nombre parecido | |

## 9. Lo que conviene mantener exactamente igual

- Ingreso en dos pasos y creación de contraseña en el primer ingreso.
- Registrar jornada con imagen o manual, borradores y aceptar.
- Reglas de la pizarra y de liquidación (tarifas, champado incluye pintado, descuento de limpieza).
- Matriz semanal de lunes a domingo.
- Dejar sin efecto con motivo (nunca borrar) e historial de cambios.
- Modo día/noche, tamaño de letra y contraste.
- Respaldo en archivo (hasta tener Supabase).

## 10. Riesgos de cada propuesta

| Propuesta | Riesgo | Mitigación |
|---|---|---|
| Agrupar el menú | Quien ya se acostumbró busca donde estaba | Hacerlo de una vez, antes de sumar más usuarios |
| Plantillas | Aplicar una plantilla sin revisar | Mostrar el resumen antes de guardar |
| «Reemplaza a…» | Copiar permisos de más | Excluir siempre Usuarios y permisos; mostrar lista antes de activar |
| Cambiar nombres | Confusión con capturas o instrucciones viejas | Cambiarlos todos juntos |
| Ocultar Reportes | Que se piense que se perdió algo | Volver a mostrarlo cuando tenga contenido |
| Supabase | Migración de datos | Usar el respaldo actual como fuente; probar con una sucursal primero |
