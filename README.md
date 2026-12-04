# Slack API

API REST de Slack, una aplicación de colaboración con autenticación por correo, canales y mensajes. Está construida con Node.js, Express y MongoDB/Mongoose, organizada en capas (`routes`, `controllers`, `services`, `repositories`).

## Requisitos

- Node.js 20 o superior
- Una instancia MongoDB local o MongoDB Atlas
- Una cuenta de Resend con API key y un dominio remitente verificado

## Instalación y ejecución local

Desde PowerShell, en la carpeta `backend`:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

Completa primero `backend/.env` con tus valores. La API inicia en `http://localhost:4000` por defecto. Comprueba el servicio en `GET http://localhost:4000/api/health`.

Para iniciar sin modo watch:

```powershell
npm start
```

## Variables de entorno

| Variable | Requerida | Descripción |
| --- | --- | --- |
| `MONGO_DB_URI` | Sí | URI de conexión a MongoDB. |
| `MONGO_DB_NAME` | No | Base de datos a seleccionar; opcional si la URI ya la especifica. |
| `JWT_SECRET` | Sí | Secreto largo, único y aleatorio para firmar los JWT. Reemplaza el marcador del ejemplo. |
| `RESEND_API_KEY` | Sí para registro | Clave de API para enviar correos mediante HTTPS. |
| `RESEND_FROM` | Sí para registro | Remitente autorizado en Resend, por ejemplo `Slack <no-reply@tu-dominio-verificado.com>`. |
| `URL_FRONTEND` | Sí para registro | Origen del frontend y enlace de activación. En local: `http://localhost:5173`. Si contiene varios orígenes separados por comas, el primero se usa para el correo. |
| `URL_BACKEND` | Despliegue | URL pública de esta API; úsala como base para `VITE_API_URL` en el frontend. |
| `PORT` | No | Puerto HTTP; predeterminado `4000` o el puerto que asigne el hosting. |
| `JWT_EXPIRES_IN` | No | Vigencia del JWT, predeterminada `1d`. |

`MYSQL_DB_*` y `LOGGER_PRIVATE_KEY` no son utilizados por esta API. La persistencia usa MongoDB y la autenticación usa `JWT_SECRET`. No publiques `.env` ni pongas credenciales reales en `.env.example`.

## Endpoints

Las rutas de espacios, canales y mensajes, y `/api/auth/me`, requieren `Authorization: Bearer <JWT>`. Las rutas de canales y mensajes también requieren `X-Workspace-Id`. Los cuerpos se envían como JSON. Las respuestas de error tienen la forma `{ "error": "..." }`.

| Método | Ruta | Entrada | Respuesta / comportamiento |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | `200`, `{ "status": "ok" }`. |
| `GET` | `/api/workspaces` | JWT | `200`, lista el espacio compartido y los espacios privados del usuario; crea el espacio compartido y asocia los canales existentes si aún no existen. |
| `POST` | `/api/workspaces` | JWT; `{ "name": string }` | `201`, crea un espacio vacío y privado para quien lo creó. Nombre: 2–80 caracteres. |
| `POST` | `/api/auth/register` | `{ "name": string, "email": string, "password": string }` | `201`, mensaje de confirmación. Crea una cuenta pendiente y envía un enlace de activación mediante Resend. Nombre: 2–80 caracteres; contraseña: 8–128. |
| `GET` | `/api/auth/verify-email?token=...` | Token recibido por correo | `200`, mensaje de verificación. El token vence en 24 horas. |
| `POST` | `/api/auth/login` | `{ "email": string, "password": string }` | `200`, `{ "token": string, "user": { "id", "name", "email" } }`. Requiere cuenta verificada. |
| `GET` | `/api/auth/me` | JWT | `200`, `{ "user": { "id", "name", "email" } }`. |
| `GET` | `/api/channels` | JWT | `200`, `{ "channels": [...] }`, con el nombre del creador. |
| `POST` | `/api/channels` | JWT; `{ "name": string, "description"?: string }` | `201`, `{ "channel": {...} }`. El nombre tiene 2–60 caracteres y la descripción hasta 280. |
| `GET` | `/api/channels/:id` | JWT | `200`, `{ "channel": {...} }`; `404` si no existe. |
| `PUT` | `/api/channels/:id` | JWT del creador; `{ "name": string, "description"?: string }` | `200`, `{ "channel": {...} }`. Solo el creador puede editar. |
| `DELETE` | `/api/channels/:id` | JWT del creador | `204`. Elimina el canal y sus mensajes. |
| `GET` | `/api/channels/:channelId/messages` | JWT | `200`, `{ "messages": [...] }`; devuelve hasta los 500 mensajes más recientes en orden cronológico. |
| `POST` | `/api/channels/:channelId/messages` | JWT; `{ "content": string }` | `201`, `{ "message": {...} }`. Contenido de 1–4000 caracteres. |
| `PUT` | `/api/messages/:id` | JWT del autor; `{ "content": string }` | `200`, `{ "message": {...} }`. Solo el autor puede editar. |
| `DELETE` | `/api/messages/:id` | JWT del autor | `204`. Solo el autor puede eliminar. |

Errores comunes: `401` token ausente o inválido; `403` cuenta no verificada o falta de permisos; `404` recurso inexistente; `409` correo o canal duplicado; `422` datos de entrada inválidos.

El espacio compartido existente conserva los canales y mensajes actuales. Cada espacio nuevo aísla sus canales y mensajes y solo es accesible para su creador; todavía no hay invitaciones ni miembros adicionales. Las solicitudes de canales y mensajes deben incluir el identificador activo en `X-Workspace-Id`.

## Postman

Importa [`postman/slack.postman_collection.json`](./postman/slack.postman_collection.json). Registra y verifica un usuario, inicia sesión y define la variable `token`. Ejecuta `List workspaces` y define `workspaceId`; después crea un canal y asigna su `_id` a `channelId` para probar sus mensajes.

## Despliegue

`render.yaml` configura el servicio de Render para esta API. Define en el panel las variables requeridas, MongoDB Atlas, Resend y el origen público del frontend en `URL_FRONTEND`. Verifica el dominio remitente en Resend antes de enviar a destinatarios externos. Usa HTTPS y secretos únicos en producción.
