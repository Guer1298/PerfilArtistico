# Deployment — PerfilArtístico

Guía paso a paso para deploy en **Railway** (backend + base de datos) y **Vercel** (frontend).

---

## Arquitectura de producción

```
Vercel (frontend SPA)
  └── React + Vite → dist/
      └── VITE_API_URL → Railway API

Railway (backend API)
  └── Node.js + Express → dist/server.js
      └── DATABASE_URL → Railway PostgreSQL
```

---

## 1. Railway — Base de datos PostgreSQL

1. Crear un proyecto en [Railway](https://railway.app/)
2. Hacer clic en **+ New** → **Database** → **PostgreSQL**
3. Una vez creada, ir a la pestaña **Variables** del servicio PostgreSQL
4. Copiar el valor de `DATABASE_URL` — se usará en el paso siguiente

---

## 2. Railway — Backend Node.js

### 2.1 Crear el servicio

1. En el mismo proyecto Railway, hacer clic en **+ New** → **GitHub Repo**
2. Seleccionar el repositorio `perfilartistico-platform`
3. Railway detectará automáticamente el `package.json` raíz

### 2.2 Configurar build y start

En la pestaña **Settings** → **Build & Deploy**:

| Campo         | Valor                                              |
|---------------|---------------------------------------------------|
| Root directory| `/` (raíz del repositorio)                        |
| Build command | `npm install && npm run build:backend`            |
| Start command | `node backend/dist/server.js`                     |

### 2.3 Variables de entorno (Railway → Variables)

| Variable              | Valor                            | Notas                                    |
|-----------------------|----------------------------------|------------------------------------------|
| `DATABASE_URL`        | (pegar de Railway PostgreSQL)    | Requerida                                |
| `JWT_SECRET`          | (cadena aleatoria ≥ 32 chars)    | Requerida — nunca reutilizar en staging  |
| `JWT_EXPIRES_IN`      | `7d`                             |                                          |
| `PORT`                | `4000`                           | Railway inyecta `PORT` automáticamente   |
| `NODE_ENV`            | `production`                     | Requerida                                |
| `FRONTEND_URL`        | `https://tu-app.vercel.app`      | URL de Vercel, sin barra final           |
| `CLOUDINARY_CLOUD_NAME` | (de Cloudinary dashboard)      | Opcional — sin esto, /media/upload → 503 |
| `CLOUDINARY_API_KEY`  | (de Cloudinary dashboard)        | Opcional                                 |
| `CLOUDINARY_API_SECRET` | (de Cloudinary dashboard)      | Opcional                                 |

> **Cloudinary:** Si no se configuran las credenciales, todos los endpoints de upload de archivos responden con HTTP 503 y un mensaje descriptivo. El resto de la plataforma funciona normalmente.

### 2.4 Migraciones y seed en producción

Railway tiene un panel de comandos o se puede ejecutar via CLI:

```bash
# Instalar Railway CLI
npm install -g @railway/cli
railway login

# Ejecutar desde la raíz del repo con el contexto de Railway
railway run --service <nombre-servicio-backend> \
  npm --workspace backend run prisma:migrate

# Seed (solo en staging / primera vez en prod)
railway run --service <nombre-servicio-backend> \
  npm --workspace backend run seed
```

También se puede agregar como **Deploy Hook** en Railway:
```
npm --workspace backend exec -- prisma migrate deploy
```

> En producción usar `prisma migrate deploy` (no `migrate dev`) — nunca crea migraciones nuevas, solo aplica las existentes.

### 2.5 Health check

Railway puede configurar un health check automático:

| Campo        | Valor               |
|--------------|---------------------|
| Path         | `/api/health`       |
| Port         | `4000`              |
| Interval     | `30s`               |
| Timeout      | `10s`               |

---

## 3. Vercel — Frontend

### 3.1 Importar el proyecto

1. Ir a [vercel.com](https://vercel.com/) → **Add New Project**
2. Conectar el repositorio GitHub
3. Configurar:

| Campo             | Valor              |
|-------------------|--------------------|
| Framework Preset  | **Vite**           |
| Root Directory    | `frontend`         |
| Build Command     | `npm run build`    |
| Output Directory  | `dist`             |
| Install Command   | `npm install`      |

### 3.2 Variables de entorno (Vercel → Settings → Environment Variables)

| Variable       | Valor                                    | Entorno              |
|----------------|------------------------------------------|----------------------|
| `VITE_API_URL` | `https://tu-backend.railway.app/api`    | Production, Preview  |

> La URL debe apuntar a la URL pública del servicio Railway. Copiarla desde Railway → **Settings** → **Domains**.

### 3.3 Routing SPA

Crear archivo `frontend/public/_redirects` para que Vercel maneje el router de React:

```
/*  /index.html  200
```

O equivalentemente, crear `frontend/vercel.json`:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 4. CORS en producción

Verificar que en Railway la variable `FRONTEND_URL` coincide exactamente con la URL de Vercel (sin barra al final):

```
FRONTEND_URL=https://perfilartistico.vercel.app
```

El backend configura CORS usando ese valor. Si hay mismatch, el navegador bloqueará las requests.

---

## 5. Checklist de deploy

```
[ ] DATABASE_URL configurada en Railway
[ ] JWT_SECRET configurado (≥ 32 chars, único por entorno)
[ ] NODE_ENV=production en Railway
[ ] FRONTEND_URL apunta a la URL de Vercel (sin barra final)
[ ] prisma migrate deploy ejecutado después de cada deploy
[ ] VITE_API_URL apunta al backend Railway
[ ] _redirects o vercel.json configurado en frontend/public/
[ ] Health check respondiendo: GET /api/health → {"ok":true}
[ ] Login demo funciona (platform@perfilartistico.com / Password123!)
[ ] Seed ejecutado (solo primera vez o en staging)
```

---

## 6. Comandos útiles desde la raíz

```bash
# Desarrollo local
npm run dev:backend     # Backend en puerto 4100
npm run dev:frontend    # Frontend en puerto 5173

# Tests (requiere DATABASE_URL configurada)
npm run test

# Build completo
npm run build

# Lint
npm run lint

# Migración local
npm run prisma:migrate

# Seed local
npm run seed

# Solo migrar (producción, sin crear nuevas migraciones)
npm --workspace backend exec -- prisma migrate deploy
```

---

## Deploy en VPS con Nginx + PM2

Para deploy en un VPS propio (Ubuntu 22.04 LTS recomendado) en lugar de Railway/Vercel.

### Arquitectura VPS

```
Internet (HTTPS 443)
  └── Nginx (reverse proxy + static files)
        ├── /          → frontend/dist/  (React SPA, archivos estáticos)
        └── /api       → 127.0.0.1:4100  (Express API via PM2)
                              └── PostgreSQL (local o remoto)
```

### Requisitos

- Node.js >= 20
- PostgreSQL 14+
- Nginx
- PM2 (`npm install -g pm2`)
- Dominio apuntando a la IP del VPS (para SSL)

### Variables de entorno para VPS

| Variable | Valor | Notas |
|----------|-------|-------|
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/db` | Requerida |
| `JWT_SECRET` | cadena aleatoria ≥ 32 chars | Requerida — `openssl rand -base64 48` |
| `JWT_EXPIRES_IN` | `7d` | |
| `PORT` | `4100` | Puerto interno del backend |
| `NODE_ENV` | `production` | Requerida |
| `FRONTEND_URL` | `https://tu-dominio.com` | Sin barra final |
| `CLOUDINARY_CLOUD_NAME` | de Cloudinary | Opcional |
| `CLOUDINARY_API_KEY` | de Cloudinary | Opcional |
| `CLOUDINARY_API_SECRET` | de Cloudinary | Opcional |
| `RATE_LIMIT_GENERAL` | `300` | Requests/15min por IP (default seguro) |
| `RATE_LIMIT_AUTH` | `20` | Requests auth/15min por IP (default seguro) |
| `RATE_LIMIT_PUBLIC_FORMS` | `30` | Requests forms/15min por IP |
| `RATE_LIMIT_ANALYTICS` | `100` | Requests analytics/5min por IP |

### Build

```bash
cd /var/www/perfilartistico-platform
npm ci
npm run build
```

### Migraciones

```bash
# En producción siempre usar migrate deploy (nunca migrate dev)
npm --workspace backend exec -- prisma migrate deploy
npm --workspace backend exec -- prisma generate
```

### PM2

```bash
# Primera vez
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup  # seguir las instrucciones que imprime

# Actualización sin downtime
pm2 reload ecosystem.config.js --env production --update-env
```

### Nginx

```bash
sudo cp deploy/nginx/perfilartistico.conf \
        /etc/nginx/sites-available/perfilartistico
# Editar y reemplazar "tu-dominio.com"
sudo nano /etc/nginx/sites-available/perfilartistico

sudo ln -s /etc/nginx/sites-available/perfilartistico \
           /etc/nginx/sites-enabled/perfilartistico
sudo nginx -t
sudo systemctl reload nginx
```

### SSL con Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com
sudo certbot renew --dry-run
```

### Script de deploy automatizado

El script `deploy/deploy-vps.sh` hace todo en un solo comando:

```bash
chmod +x deploy/deploy-vps.sh
./deploy/deploy-vps.sh
```

Pasos que ejecuta: verifica env → `npm ci` → `npm run build` →
`prisma migrate deploy` → `prisma generate` → `pm2 reload` → `pm2 save`.

### Smoke test post-deploy

```bash
curl https://tu-dominio.com/api/health
# {"ok":true,"message":"...","data":null}

curl -X POST https://tu-dominio.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"platform@perfilartistico.com","password":"Password123!"}'
```

### Cómo actualizar versión

```bash
cd /var/www/perfilartistico-platform
git pull origin main
./deploy/deploy-vps.sh
```

### Cómo ver logs

```bash
# Logs del backend (PM2)
pm2 logs perfilartistico-backend
pm2 logs perfilartistico-backend --lines 100

# Logs de Nginx
sudo tail -f /var/log/nginx/perfilartistico.access.log
sudo tail -f /var/log/nginx/perfilartistico.error.log
```

### Cómo reiniciar el backend

```bash
# Con downtime mínimo
pm2 restart perfilartistico-backend

# Sin downtime (recomendado)
pm2 reload perfilartistico-backend
```

### Rollback manual básico

```bash
cd /var/www/perfilartistico-platform

# Ver commits recientes
git log --oneline -10

# Volver a un commit específico
git checkout <hash-commit-anterior>

# Rebuildar y redeployar
./deploy/deploy-vps.sh

# Para volver a la rama principal después
git checkout main
```

### Advertencia sobre seed

> **NUNCA ejecutes seed destructivo en producción con datos reales.**
>
> El seed está protegido con `NODE_ENV=production`, pero si por algún motivo
> necesitas ejecutarlo en un entorno demo en el VPS:
>
> ```bash
> ALLOW_DESTRUCTIVE_SEED=true npm run seed
> ```
>
> Esto borrará TODOS los datos existentes. Úsalo solo en entornos de demo
> sin datos de usuarios reales.

### Documentación completa del setup VPS

Ver `deploy/setup-vps.md` para la guía paso a paso completa:
configuración de usuario, PostgreSQL, Nginx, PM2, Certbot y troubleshooting.
