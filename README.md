# Inventario QR Indeportes

Aplicación web modular para registrar bienes institucionales y asociar cada bien con una imagen QR, un responsable, una ubicación y un estado.

## Estructura

- `front/`: React + TypeScript + Vite + Tailwind CSS. La lógica de inventario está separada en `src/features/assets`.
- `back/inventory-service/`: microservicio Node.js + Express + TypeScript. Prisma valida y guarda los bienes en MySQL.
- `back/docker-compose.yml`: base de datos MySQL local para desarrollo.

La primera versión tiene un servicio de inventario. La base de datos es propiedad de este servicio; no es un servicio separado.

## Puesta en marcha local

Requisitos: Node.js 22+, npm y Docker Desktop con Docker Compose. MySQL se publica en el puerto local `3307` para no chocar con instalaciones locales que ya usan `3306`.

1. En `back/`, copia `inventory-service/.env.example` a `inventory-service/.env` y también a `back/.env` para Docker Compose. Los valores por defecto son solo para desarrollo local.
2. Inicia MySQL desde `back/`:

   ```powershell
   docker compose up -d mysql
   ```

   Prisma Migrate necesita crear una base temporal para preparar migraciones. En instalaciones nuevas, el script `back/mysql-init/01-prisma-migrate-privileges.sql` da esos permisos al usuario local `inventario`. Si ya habías iniciado MySQL antes de agregar ese script, ejecútalo una vez dentro de `back/` (te pedirá la contraseña root, por defecto `localroot`):

   ```powershell
   docker compose exec mysql mysql -uroot -p -e "GRANT CREATE, ALTER, DROP, REFERENCES ON *.* TO 'inventario'@'%';"
   ```

3. En `back/inventory-service/`, instala dependencias, genera Prisma Client y crea/aplica la migración del esquema:

   ```powershell
   npm install
   npm run db:generate
   npx prisma migrate dev --name upload_qr_image
   ```

   Si ya hay una migración pendiente en el repositorio, puedes ejecutar `npx prisma migrate dev` sin `--name` para aplicarla.

4. Desde `back/`, construye y levanta la base de datos y el microservicio Express:

   ```powershell
   docker compose up --build -d
   ```

   El contenedor del servicio espera a que MySQL esté saludable, aplica las migraciones pendientes y expone la API en `http://localhost:3001`. Las imágenes subidas se guardan en un volumen persistente de Docker.

5. En otra terminal, desde `front/`:

   ```powershell
   npm install
   npm run dev
   ```

El frontend usa `http://localhost:3001/api` por defecto. Puedes cambiarlo con `front/.env` a partir de `.env.example`. La comprobación del servicio está en `http://localhost:3001/health`.

## API del servicio

- `GET /api/assets`: listar bienes.
- `POST /api/assets`: registrar un bien.
- `PUT /api/assets/:id`: editar un bien.
- `DELETE /api/assets/:id`: eliminar un bien.

El código del bien es único. El formulario acepta una imagen QR PNG, JPG o WEBP de hasta 5 MB; el servicio guarda el archivo en un volumen de Docker y la base de datos conserva su ruta. El QR se muestra tal como lo subiste, sin generarlo ni modificarlo.

## Despliegue en Vercel y Railway

La aplicación puede desplegarse con el frontend en Vercel y el servicio de inventario y MySQL en Railway. Antes, aplica y confirma las migraciones con `prisma migrate dev`; el contenedor de Railway aplica las migraciones confirmadas con `prisma migrate deploy` al iniciar.

### Vercel (frontend)

- Importa el repositorio y define `front` como **Root Directory**.
- Build command: `npm run build`; output directory: `dist`.
- Agrega `VITE_API_URL=https://<dominio-publico-del-servicio-railway>/api` como variable de Production (y Preview si aplica). Vite la incorpora al compilar; vuelve a desplegar cuando la cambies.

### Railway (API y MySQL)

- Crea un servicio MySQL y otro servicio desde el repositorio, con `back/inventory-service` como **Root Directory** para que Railway use su Dockerfile.
- En la API agrega `DATABASE_URL=${{MySQL.MYSQL_URL}}` usando el nombre real del servicio MySQL de tu proyecto, y `FRONTEND_URLS=https://<dominio-de-vercel>`. Para permitir varios frontends, sepáralos por coma.
- Genera un dominio público para la API; ese será el host de `VITE_API_URL` en Vercel. Mantén MySQL en la red privada de Railway.
- Asocia un volumen persistente al servicio de la API con mount path `/app/uploads`; de lo contrario, las imágenes QR guardadas localmente pueden desaparecer al redeplegar.
- Asegúrate de que el servicio MySQL tenga su almacenamiento persistente conectado a `/var/lib/mysql`.
- El servicio escucha en el `PORT` que Railway proporciona y expone `/health` para verificar que está activo.
