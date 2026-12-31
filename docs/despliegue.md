# Estrategia de despliegue de Vida Activa

## Decisión actual

La primera publicación se realizará con dos servicios separados:

- **Frontend:** Vercel, tomando la carpeta `frontend/` del repositorio.
- **Backend:** Render como Web Service, tomando la carpeta `backend/`.
- **Base de datos:** SQLite sobre un disco persistente montado en el backend.

Esta combinación permite publicar el frontend como una aplicación estática y
mantener el backend Node.js ejecutándose como API. El backend no debe desplegarse
con SQLite sobre un sistema de archivos efímero: ante un reinicio o un nuevo
deploy se perdería la base de datos.

## Servicios y configuración

### Frontend en Vercel

- Root Directory: `frontend`.
- Install Command: `npm install`.
- Build Command: `npm run build`.
- Output Directory: `dist`.
- Variable de entorno:

  ```text
  VITE_API_URL=https://<url-publica-del-backend>
  ```

- `frontend/vercel.json` conserva el rewrite hacia `index.html` para que las
  rutas de React Router funcionen al recargar una página interna.

### Backend en Render

- Root Directory: `backend`.
- Runtime: Node.js.
- Versión: Node `20.19.0` o superior, según `.nvmrc` y `package.json`.
- Build Command: `npm install`.
- Start Command: `npm start`.
- Health Check Path: `/api/health`.
- Disco persistente montado, por ejemplo, en `/var/data`.
- Variable de base de datos:

  ```text
  DB_STORAGE=/var/data/vida-activa.sqlite
  ```

El disco persistente debe incluir también cualquier archivo SQLite auxiliar que
genere SQLite. No se debe usar `DB_STORAGE=./src/database/fitcoach.sqlite` en
producción si el proveedor no conserva el filesystem entre deploys.

## Variables de entorno de producción

Configurar estas variables únicamente en el panel del proveedor. No guardarlas
en GitHub ni dentro de los archivos `.env.example`.

### Backend

```text
NODE_ENV=production
PORT=<puerto-asignado-por-el-proveedor>
DB_STORAGE=/var/data/vida-activa.sqlite
JWT_SECRET=<secreto-aleatorio-de-al-menos-32-caracteres>
FRONTEND_URL=https://<dominio-publico-del-frontend>
ADMIN_NAME=<nombre-del-administrador>
ADMIN_EMAIL=<correo-del-administrador>
ADMIN_PASSWORD=<contraseña-inicial-segura>
EMAIL_HOST=<servidor-smtp>
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=<usuario-smtp>
EMAIL_PASSWORD=<clave-smtp>
EMAIL_FROM=<remitente>
```

`JWT_SECRET`, `ADMIN_PASSWORD` y `EMAIL_PASSWORD` son secretos. El backend
rechaza iniciar en producción si `JWT_SECRET` no tiene al menos 32 caracteres.
`FRONTEND_URL` debe coincidir exactamente con el origen que usa el navegador,
incluyendo `https://` y sin una barra final.

### Frontend

```text
VITE_API_URL=https://<dominio-publico-del-backend>
```

Vite incorpora esta variable durante el build. Si cambia la URL del backend,
hay que volver a ejecutar el deploy del frontend.

## Dominios

Para la primera puesta en marcha se pueden usar los subdominios proporcionados
por los proveedores:

- frontend: `https://<proyecto>.vercel.app`;
- backend: `https://<servicio>.onrender.com`.

Cuando se disponga del dominio de Vida Activa, la configuración recomendada es:

- aplicación: `https://app.vidaactiva.com`;
- API: `https://api.vidaactiva.com`.

En ese caso, actualizar `VITE_API_URL` en Vercel y `FRONTEND_URL` en Render,
crear un nuevo deploy y verificar CORS desde el navegador.

## Procedimiento de publicación

1. Ejecutar localmente `npm run lint` y `npm run build` desde `frontend/`.
2. Ejecutar `npm run test` y `npm run check:syntax` desde `backend/`.
3. Confirmar que no haya secretos ni bases SQLite en el commit.
4. Subir el commit a `main` en GitHub.
5. Verificar que Vercel construya el frontend con el `VITE_API_URL` correcto.
6. Verificar que Render inicie el backend y que `/api/health` responda con
   `ok: true`.
7. Ejecutar una prueba de inicio de sesión y consultar una pantalla privada.
8. Descargar un backup desde el panel y comprobar que el archivo se pueda
   recuperar.
9. Registrar en Jira el commit, las URLs y cualquier variable modificada, sin
   copiar valores secretos.

## Límites conocidos y próxima evolución

SQLite con disco persistente es adecuado para una primera instancia de Vida
Activa con una sola instancia del backend. No es la estrategia final para
escalar horizontalmente ni para disponer de alta disponibilidad.

Antes de tener múltiples instancias o una carga mayor, la tarea `KAN-16` debe
definir la migración a PostgreSQL, incluyendo backups, migraciones de Sequelize
y protección de datos sensibles. Ese plan está documentado en
[`docs/migracion-postgresql.md`](./migracion-postgresql.md). La tarea `KAN-17`
automatiza las validaciones del repositorio antes de permitir el despliegue.
