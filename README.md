# ▶ CÓMO EJECUTAR Y QUÉ USUARIO USAR (leer primero)
```
npm install
npm run dev        → abre http://localhost:5173
```
Sin base de datos conectada el sistema corre en **modo demostración** y pide usuario y clave (los botones de la pantalla de entrada los autocompletan):

| Usuario | Clave demo | Qué ve |
|---|---|---|
| `coach` | `coach2026` | Todo menos Gastos y Control administrativo; es el único que edita Entrenamiento |
| `propietario` | `propietario2026` | Todo (incluye Gastos, Control y Tasa del día); edita Productos |
| `desarrollador` | `desarrollador2026` | Todo menos Gastos y Control; Promociones, precios, fotos y panel técnico |

> Para ver **Gastos, Control administrativo y Tasa del día** entra como **propietario**. Para editar **Entrenamiento**, como **coach**.
> Los datos del modo demo se guardan en el navegador. Si algo se ve raro por datos viejos: entra como desarrollador → *Desarrollador* → "Borrar datos locales".
> Al subir a Git: ya viene `.gitignore` (excluye `node_modules`). Si ya subiste `node_modules`: `git rm -r --cached node_modules`.

---
# Corex Arena · Gestión (React + Vite + TS)
## Correr
```
npm install
npm run dev
```
Compilar: `npm run build`.
## Estructura
- `src/store.ts` estado global (Zustand, persistido en localStorage)
- `src/data.ts` datos mock · `src/i18n.ts` ES/EN · `src/lib.ts` estados de membresía, moneda, WhatsApp
- `src/pages/` Dashboard, Socios, Clases (reservas + lista de espera), Planes
- `src/components/CheckIn.tsx` simulador QR
- `src/styles.css` identidad Corex · `tailwind.config.js` tokens
## Módulos
Panel, Socios (Lista, Métricas, Inactividad, Reactivación, Mensajes), Planes, Entrenamiento, Clases, Productos, Facturación (con CSV), Ajustes, check-in manual por nombre o ID.
Datos de ventas/caja/productos en `src/shop.ts` (localStorage).
## Supabase (login, roles y nube)
1. Crea un proyecto en supabase.com y ejecuta `supabase/schema.sql` en el SQL Editor.
2. Authentication → Users: crea los usuarios (y desactiva "Allow new users to sign up").
3. Asigna roles: `update profiles set role='admin' where email='tu@correo.com';` (otros roles: `recepcion`, `coach`).
4. Copia `.env.example` a `.env` y pon la URL y la anon key.
5. `npm run dev`. Sin `.env` la app funciona en modo demo (sin login, solo localStorage).

Qué se sincroniza: ventas, caja, productos, ajustes, plantillas, reservas de clases, check-ins y preferencias (tablas `app_state`).
Roles: el menú se filtra por rol en la interfaz y la base bloquea que el coach escriba ventas/caja/productos.
Socios y planes usan las tablas reales `socios` y `planes` (`src/members.ts`): alta, edición, baja, renovación/conversión (registra la venta) y check-in. La primera vez que entras con Supabase vacío se cargan los datos de ejemplo.

## Ficha del socio y reservas
- `/socio/:id`: pagos (de Facturación), asistencias (tabla `checkins`) y clases reservadas. Se abre desde el nombre en la lista de socios.
- Clases: las reservas se hacen por socio (solo membresías activas), con lista de espera que sube sola al cancelar. Las reservas se guardan con el estado de la app (`app_state`), no en la tabla `reservas`.
- Las ventas se ligan al socio si el nombre del cliente coincide en el punto de venta o si es una renovación.

## Roles (3)
- `coach`: Panel, Clases, Entrenamiento (sin ventas ni dinero).
- `propietario`: todo el negocio (socios, ventas, caja, métricas, ajustes).
- `desarrollador`: todo lo anterior + panel `/dev` (usuarios y roles, herramientas).
Nuevos usuarios entran como `coach`. Instalación nueva: ejecuta `supabase/schema.sql`. Si ya tenías tablas: `supabase/migracion_roles.sql`.

## Notificaciones (🔔)
Se generan solas con los datos: membresías vencidas o por vencer (días en Ajustes), socios inactivos, stock bajo (≤3) y clases llenas. El coach solo ve las de clases. Al tocar una, te lleva a la pantalla correspondiente; se pueden marcar como leídas. No son notificaciones push del navegador.

## Módulos retirados
Se quitaron Punto de venta, Caja y el escáner QR (cámara). El check-in se mantiene de forma manual (nombre o ID del socio) porque alimenta asistencias, inactividad y la ficha. Facturación muestra los pagos de renovaciones; Productos queda como inventario (el stock se ajusta a mano).

## Finanzas (Ventas, Gastos, Control administrativo)
- `src/ledger.ts`: libro único de movimientos (entradas/salidas). Lo alimentan las renovaciones y las ventas (`shop.sell`) y los gastos; lo leen el Panel y Control administrativo.
- Ventas: descuenta stock de Productos (valida existencias). Gastos: Pagos Local, Pagos Internet, Otros gastos.
- El header usa "Asistencia" y "Nuevo socio"; la hora de asistencia sale de `visits` (members.ts).

## Productos
Cada producto guarda costo del proveedor y precio de venta (calle); se muestra la ganancia por unidad y el valor del inventario. Se pueden agregar, modificar (nombre, categoría, costo, precio) y eliminar.

## Entrenamiento (calendario)
`src/train.ts` + `pages/Entrenamiento.tsx`: calendario semanal y mensual. El coach (y el desarrollador) agrega, edita y elimina entrenamientos, clases especiales y actividades por fecha y hora; el propietario solo consulta. Se sincroniza con `app_state` (clave `corex-train`).

### Planificar con anticipación
En Entrenamiento puedes ir a cualquier mes/año (flechas, selectores de mes y año, o "Ir a fecha"), repetir un evento cada semana hasta una fecha, y copiar la semana actual a la siguiente.

> Entrenamiento: **solo el coach** agrega/edita/elimina (también lo exige la base de datos). Propietario y desarrollador solo consultan. Si ya tenías Supabase, ejecuta de nuevo `supabase/migracion_roles.sql`.

## Permisos por rol (v3)
| | coach | propietario | desarrollador |
|---|---|---|---|
| Panel, Socios, Planes (ver), Clases, Productos, Ventas, Facturación, Ajustes | ✔ | ✔ | ✔ |
| Gastos y Control administrativo | ✘ | ✔ | ✔ |
| Entrenamiento (editar) | ✔ | solo ver | solo ver |
| Cambiar precios (planes/productos), fotos y promoción del mes | ✘ | ✘ | ✔ |
| Panel técnico `/dev` | ✘ | ✘ | ✔ |
Fotos y promoción se guardan en `corex-photos` / `corex-promo` (solo el desarrollador puede escribirlas en la base). Los planes también (tabla `planes`). El precio de productos está dentro de `corex-shop`, así que esa restricción es solo de interfaz. Ejecuta de nuevo `supabase/migracion_roles.sql` si ya tienes la base.

## Actualización de permisos (v3.1)
- **Desarrollador:** ya NO ve Gastos ni Control administrativo (solo el propietario). Tampoco ve "Actividad reciente" del Panel, que incluye gastos.
- **Promociones** (`/promos`, solo desarrollador): crea varias promociones con fechas (este mes, próximo mes, en 2 meses…), foto, etiqueta y encendido/apagado. El Panel muestra las que estén activas y dentro de sus fechas.

## Tasa del día (Bs./USD)
`src/rate.ts` + `pages/Tasa.tsx` (solo coach y propietario). Se guarda con historial y variación; todos los precios en Bs. se calculan como USD × tasa vigente (`money()` en `lib.ts`). Los montos se guardan siempre en USD, así que al cambiar la tasa los importes históricos mostrados en Bs. también se recalculan con la tasa actual. La tasa inicial (48) es de ejemplo. Hay aviso en la campana si no se actualizó hoy. Vuelve a ejecutar `supabase/migracion_roles.sql` para el candado en la base de datos.

## Usuarios y claves
Usuarios: `coach`, `propietario`, `desarrollador` (la app los convierte en `usuario@corexarena.app`). Para crearlos: edita las claves en `supabase/crear_usuarios.sql` y ejecútalo en el SQL Editor (o crea los 3 en Authentication → Users y asigna roles). Botón **Cerrar sesión** en la esquina derecha del header.

## Comprobante de pago por WhatsApp
Al renovar/convertir un socio se muestra el comprobante (socio, concepto, monto en USD y Bs. con la tasa del momento, método y fecha de vencimiento) y un botón que abre WhatsApp con el mensaje listo (`wa.me`). También está en cada pago de Facturación. Si el socio no tiene WhatsApp registrado, se puede copiar el texto.

## Productos
Solo el **propietario** agrega, edita (nombre/categoría), ajusta stock y elimina productos. Precios y foto siguen siendo del **desarrollador**. Coach: solo consulta. (Restricción de interfaz: el stock y precios viven en `corex-shop`.)

## Logo
El logo está en `public/logo.png` (fondo transparente) y se usa en la pantalla de entrada, en la barra lateral y como ícono de la pestaña. Para cambiarlo, reemplaza ese archivo.

## Base de datos MySQL con XAMPP (Fase 1: base de datos y acceso)
**Carpetas nuevas:** `database/` (SQL) y `api/` (PHP).
1. Abre el *XAMPP Control Panel* y pulsa **Start** en **Apache** y **MySQL**.
2. Entra a http://localhost/phpmyadmin → pestaña **Importar** → elige `database/corex_arena.sql` → **Importar**. (Opcional, una sola vez: `database/datos_demo.sql` para tener socios, productos y movimientos de ejemplo).
3. Copia la carpeta `api` a `C:\xampp\htdocs\corex-arena\api\` (queda `C:\xampp\htdocs\corex-arena\api\login.php`, etc.). Si tu MySQL tiene clave, ponla en `api/config.php`.
4. Prueba la conexión: http://localhost/corex-arena/api/health.php → debe mostrar `"ok":true`.
5. Asigna las claves: http://localhost/corex-arena/api/setup.php (solo funciona en ese computador).
6. Usuarios: `coach`, `propietario`, `desarrollador`. Inicio de sesión: `POST api/login.php` `{"usuario":"…","clave":"…"}` (sesión con cookie); `me.php`, `logout.php`.

**Tablas:** usuarios, ajustes, tasas_cambio, planes, socios (código CX-101…), asistencias (con hora), clases, reservas, productos (costo y precio), ventas, venta_items, movimientos (libro de entradas/salidas), entrenamientos, promociones, bitacora; vista `v_socios` (días restantes y estado de membresía).
**Permisos:** MySQL no tiene reglas por fila como Supabase; los permisos por rol se aplican en la API PHP con `need('rol',…)` (ver `api/lib.php`).
**Siguiente fase:** endpoints por módulo (socios, asistencia, planes, ventas, gastos, tasa, productos, entrenamientos, promociones) y conectar la app para dejar de usar Supabase/almacenamiento del navegador.
