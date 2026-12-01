# VIYEDI Control en Supabase

- Proyecto: `viyedi-control` (organización VIYEDI-CONTROL), región São Paulo, plan gratuito.
- Esquema y reglas de seguridad: `supabase/esquema.sql` (se puede volver a ejecutar).

## Cómo funciona
- **Ingreso:** cada persona entra con su usuario (ej. `maira01`). Por dentro se usa el identificador `maira01@usuarios.viyedi.invalid`, que no es un correo real. La primera vez crea su contraseña; la cuenta tiene que estar **Activa**.
- **Permisos:** se validan en la base de datos (RLS). Una pantalla manipulada no puede saltarlos: el servidor rechaza escribir sin permiso, en otra sucursal o darse permisos a uno mismo.
- **Permisos temporales:** vencen en el servidor (tarea automática cada minuto), con aviso y registro en el historial.
- **Sincronización:** cada cambio se sube al instante; cada 20 s se traen los cambios de los demás dispositivos.
- **Fotos:** almacenamiento privado `fotos` (notas de remisión y pizarras), con copia en el dispositivo.
- **Primera vez:** el administrador raíz ve «Primera vez en la nube» para subir los datos del dispositivo o cargar el personal inicial.
- **Modo sin nube (solo pruebas):** abrir la app con `?local`.

## Restablecer la contraseña del administrador raíz
Si alguien creara la contraseña de `victor28` antes que Víctor, se borra el acceso desde el panel de Supabase (Authentication → Users) y Víctor la vuelve a crear.

## Límites del plan gratuito
500 MB de base de datos, 1 GB de fotos, 5 GB de transferencia por mes. El proyecto se pausa si nadie lo usa durante 7 días (se reactiva desde el panel).
