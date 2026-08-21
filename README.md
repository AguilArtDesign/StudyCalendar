# Study Organizer

Aplicación full-stack para organizar tareas y actividades universitarias.

## Requisitos

- Node.js 20.19 o posterior
- npm 10 o posterior
- MySQL 8 o una versión compatible de MariaDB (XAMPP sirve para desarrollo local)

## Instalación

```bash
npm install
Copy-Item .env.example .env
```

En macOS o Linux, usa `cp .env.example .env` para crear la configuración local.

Configura `DATABASE_URL` con las credenciales reales de MySQL. En una instalación predeterminada de XAMPP suele utilizarse:

```env
DATABASE_URL=mysql://root:@localhost:3306/study_organizer
```

## Base de datos

Genera Prisma Client y aplica migraciones de desarrollo:

```bash
npm run prisma:generate
npm run prisma:migrate
```

Comprueba el estado de las migraciones y la conexión utilizada por la aplicación:

```bash
npm run prisma:status
npm run database:check --workspace server
```

En producción se aplican únicamente las migraciones versionadas:

```bash
npm run prisma:migrate:deploy
```

## Desarrollo

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3000
- Health check: http://localhost:3000/api/health
- Readiness check: http://localhost:3000/api/health/ready

Vite redirige las solicitudes `/api` al servidor local. El frontend puede usar rutas relativas en desarrollo y producción.

## Autenticación

La sesión utiliza un JWT almacenado en una cookie HttpOnly. El token no se guarda ni se expone a React.

Endpoints disponibles:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/verify-email
POST /api/auth/resend-verification
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

`JWT_SECRET` debe contener al menos 32 caracteres y ser impredecible. La aplicación rechaza valores de ejemplo cuando `NODE_ENV=production`.

Los enlaces de verificación vencen a las 24 horas y los de recuperación a los 30 minutos. Son de un solo uso y MySQL almacena únicamente su hash SHA-256. La recuperación siempre devuelve una respuesta neutra para no revelar si un correo está registrado.

## Materias

Todas las rutas de materias requieren una sesión válida y limitan los datos al usuario autenticado:

```text
GET    /api/subjects
POST   /api/subjects
PATCH  /api/subjects/:id
DELETE /api/subjects/:id
```

El nombre es único dentro de cada cuenta y el color se almacena como hexadecimal. Al eliminar una materia, sus tareas se conservan sin materia asociada.

## Calendario

La ruta `/calendar` utiliza FullCalendar 7 con integración React y ofrece:

- Vista mensual.
- Vista semanal con franjas horarias.
- Vista diaria con indicador de hora actual.
- Navegación anterior, siguiente y regreso a hoy.
- Localización en español y semana iniciando el lunes.
- Integración con los temas claro y oscuro de HeroUI.

Los controles externos de navegación y los formularios están construidos con HeroUI. La cuadrícula pertenece exclusivamente a FullCalendar.

## Tareas

Todas las rutas de tareas requieren una sesión válida y aíslan los datos por usuario:

```text
GET    /api/tasks?start=<fecha-ISO>&end=<fecha-ISO>
GET    /api/tasks/:id
POST   /api/tasks
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
```

El calendario solicita únicamente las tareas que se solapan con el rango visible. Cada tarea admite título, descripción, materia opcional, inicio y final, modalidad de día completo, color opcional, prioridad y estado pendiente o completado. Cuando no se define un color propio, el evento hereda visualmente el color de su materia.

Desde `/calendar` se puede crear una tarea, abrir un evento para editarlo, cambiar su estado y eliminarlo con confirmación. Las tareas completadas permanecen visibles con un tratamiento atenuado y tachado.

## Interacciones del calendario

En las vistas mensual, semanal y diaria se puede:

- Hacer clic en un día para abrir una tarea de día completo con la fecha precargada.
- Seleccionar varios días o arrastrar sobre una franja horaria para precargar inicio y final.
- Arrastrar una tarea para cambiar su fecha u hora.
- Redimensionar una tarea para cambiar su duración.

Los movimientos y cambios de duración se reflejan inmediatamente y se guardan mediante `PATCH /api/tasks/:id`. Si la API rechaza la operación, tanto el estado de React como el evento de FullCalendar regresan a sus valores anteriores y se muestra un aviso. En pantallas táctiles, la selección y el movimiento se activan mediante una pulsación prolongada.

## Dashboard

El resumen principal consume un endpoint protegido y agregado:

```text
GET /api/dashboard/summary?todayStart=<fecha-ISO>&todayEnd=<fecha-ISO>
```

La respuesta incluye los totales de tareas pendientes, completadas, programadas para el día y materias, además de un máximo de seis próximas tareas pendientes. El navegador envía el inicio y el final del día según la zona horaria local del usuario; Prisma realiza los conteos sin transferir todo el historial al frontend.

Cada próxima tarea muestra su horario, materia, color y prioridad. Al seleccionarla, el calendario navega a la fecha correspondiente y abre directamente el formulario de edición.

## Recordatorios y notificaciones

Cada tarea admite uno o varios recordatorios con estos intervalos:

```text
A la hora de la tarea
15 minutos antes
30 minutos antes
1 hora antes
1 día antes
```

Los recordatorios se recalculan cuando cambia el inicio de la tarea. Al alcanzar `remindAt`, el backend materializa una notificación interna de forma transaccional y evita duplicados mediante la relación única con `Reminder`. Un procesador en segundo plano ejecuta este trabajo periódicamente, por lo que no depende de que la campana esté abierta.

Endpoints protegidos:

```text
GET   /api/notifications
PATCH /api/notifications/:id/read
PATCH /api/notifications/read-all
```

La campana muestra el número de notificaciones sin leer, permite abrir la tarea relacionada y admite marcar una o todas como leídas. Las tareas completadas no generan nuevos avisos.

## Correo electrónico

Nodemailer concentra toda la entrega en un servicio independiente. Configura estas variables para utilizar un servidor SMTP real:

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=usuario
SMTP_PASSWORD=contraseña
SMTP_FROM="Study Organizer <no-reply@example.com>"
REMINDER_PROCESS_INTERVAL_MS=60000
```

Usa `SMTP_SECURE=true` normalmente con el puerto 465 y `false` con STARTTLS en el puerto 587, según indique el proveedor. Si `SMTP_HOST` está vacío durante el desarrollo, Nodemailer utiliza un transporte local que no envía mensajes y muestra en la consola del servidor el enlace de prueba.

El correo se utiliza para verificar cuentas, recuperar contraseñas y entregar recordatorios de tareas a usuarios verificados. El bloqueo temporal por recordatorio evita que dos ciclos intenten enviar el mismo mensaje simultáneamente; un fallo SMTP libera el recordatorio para reintentar en un ciclo posterior.

## Responsive y estados de interfaz

La navegación cambia de sidebar fija a Drawer en tablet y móvil. El dashboard, las materias, la configuración, el calendario, sus formularios y el centro de notificaciones están adaptados desde 320 px hasta pantallas de escritorio amplias.

Los flujos principales incluyen:

- Skeletons para carga de rutas, dashboard, materias y calendario.
- Estados vacíos con una acción siguiente clara.
- Errores recuperables con botón de reintento.
- Toasts de HeroUI para confirmar acciones CRUD, movimientos del calendario y operaciones de notificaciones.
- Formularios y confirmaciones con estados pendientes y controles deshabilitados.
- Redirección segura al inicio de sesión cuando una sesión expira.
- Soporte para tema claro, oscuro y preferencia de movimiento reducido.

## Optimización final

La revisión final mantiene TypeScript en modo estricto en ambos workspaces e incorpora comprobaciones adicionales para índices inseguros, propiedades opcionales exactas, parámetros sin uso y ramas incompletas. La autenticación de controladores, el tratamiento de errores del cliente y la transformación del formulario de tareas están centralizados para evitar lógica duplicada.

El calendario limita cada consulta a un máximo de 370 días y el dashboard acepta como máximo 48 horas para su rango diario. Esto evita consultas accidentales o abusivas sobre periodos históricos completos. El índice compuesto `Task(userId, status, startDate)` optimiza los conteos por estado y la lista de próximas tareas.

En el frontend:

- Las páginas continúan cargándose de forma diferida por ruta.
- FullCalendar se genera como un chunk independiente para mejorar caché y evitar un bloque JavaScript de más de 500 KB.
- Inter se sirve localmente y únicamente con el subconjunto latino necesario para la interfaz en español.
- El sondeo de notificaciones se pausa cuando la pestaña está oculta y evita solicitudes simultáneas.

La comprobación integral puede ejecutarse desde la raíz:

```bash
npm run verify
npm run prisma:status
npm run database:check --workspace server
```

## Producción

La configuración objetivo es xCloud **Deploy Any App From Git** con **Hybrid (Static + API)**. xCloud sirve el build de React y mantiene la API Node.js como proceso administrado por PM2.

Valores de configuración:

```text
Branch:            main
Node.js:           20.19.0 o una versión 20.x posterior
Serving Mode:      Hybrid (Static + API)
Static Web Root:   client/dist
API Proxy Path:    /api
Application Port:  3000
Start Command:     npm run start
Environment Path:  .env
Deploy Script:     bash deploy/xcloud/deploy.sh
```

El script de despliegue ejecuta `npm ci`, construye ambos workspaces, aplica `prisma migrate deploy` y conserva únicamente dependencias de producción. No utiliza `prisma migrate dev` ni inicia Vite en el servidor.

```bash
npm run build
npm run start
```

`npm run start` ejecuta únicamente el backend compilado. La guía completa, las variables de producción y la lista posterior al despliegue están en [`deploy/xcloud/README.md`](deploy/xcloud/README.md).

La API ofrece dos comprobaciones sin información sensible:

```text
GET /api/health        # proceso disponible
GET /api/health/ready  # proceso y conexión MySQL disponibles
```

La integración continua de GitHub comprueba typecheck, build, migraciones, conexión MySQL, arranque real, readiness y vulnerabilidades críticas en cada push a `main` y pull request. Dependabot revisa las dependencias semanalmente.

El repositorio todavía necesita un remoto de GitHub antes de activar Push to Deploy:

```bash
git remote add origin <URL_DEL_REPOSITORIO>
git push -u origin main
```

## Estructura

```text
client/         React + TypeScript + Vite
server/         Node.js + Express + TypeScript
server/prisma/  Esquema y migraciones de MySQL
```

El repositorio utiliza npm workspaces para administrar ambos paquetes desde la raíz.
