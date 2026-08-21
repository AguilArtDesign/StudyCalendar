# Despliegue en xCloud

Configuración prevista para **Deploy Any App From Git**:

| Campo | Valor |
| --- | --- |
| Tipo detectado | Node.js |
| Branch | `main` |
| Node.js | `20.19.0` o una versión 20.x posterior |
| Serving Mode | Hybrid (Static + API) |
| Web Root / Static Output | `client/dist` |
| API Proxy Path | `/api` |
| Application Port | `3000` |
| Start Command | `npm run start` |
| Environment File Path | `.env` en la raíz |
| Deploy Script | `bash deploy/xcloud/deploy.sh` |

El script instala exactamente el lockfile, construye frontend y backend, aplica solamente migraciones versionadas mediante `prisma migrate deploy` y elimina dependencias de desarrollo al finalizar.

## Antes del primer despliegue

1. Subir el repositorio a GitHub y seleccionar la rama `main`.
2. Crear o conectar MySQL en xCloud y colocar su URL en `DATABASE_URL`.
3. Copiar las variables de `deploy/xcloud/.env.example` al editor de entorno de xCloud, reemplazando todos los ejemplos.
4. Seleccionar Hybrid y verificar que el proxy `/api` apunte al puerto 3000.
5. Confirmar que las rutas del SPA regresen `client/dist/index.html` cuando el archivo solicitado no exista.
6. Activar HTTPS antes de usar cookies de producción.
7. Activar Push to Deploy y registrar en GitHub el webhook entregado por xCloud si la conexión no lo crea automáticamente.
8. En NGINX > Inside Server Block, agregar el contenido de `deploy/xcloud/security-headers.conf` y ejecutar **Run & Debug** antes de guardarlo.

## Comprobación posterior

```text
GET https://tu-dominio/api/health        -> {"status":"ok"}
GET https://tu-dominio/api/health/ready  -> {"status":"ok"}
```

Además, abre directamente `/calendar`, recarga la página y confirma que xCloud aplica el fallback del SPA sin devolver 404.
