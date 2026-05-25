# Smoke Test — PerfilArtístico

Guía de validación manual y automatizada. Ejecutar antes de cada deploy.

---

## 1. Requisitos previos

| Dependencia    | Versión mínima |
|---------------|---------------|
| Node.js       | 20.x          |
| PostgreSQL    | 14.x          |
| npm           | 10.x          |

---

## 2. Configuración inicial

```bash
# Desde la raíz del proyecto
npm install

# Crear base de datos local (solo primera vez)
createdb perfilartistico_dev

# Configurar variables de entorno del backend
cp backend/.env.example backend/.env
# Editar backend/.env y completar DATABASE_URL:
# DATABASE_URL=postgresql://USER@localhost:5432/perfilartistico_dev
```

**Variables mínimas para desarrollo:**
```
DATABASE_URL=postgresql://USER@localhost:5432/perfilartistico_dev
JWT_SECRET=perfilartistico-local-development-secret
PORT=4100
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```
> `CLOUDINARY_*` son opcionales en desarrollo. Si no se configuran, la subida de archivos devuelve HTTP 503 con mensaje descriptivo. El resto de la plataforma funciona normalmente.

---

## 3. Migración y seed

```bash
# Aplicar migraciones
npm run prisma:migrate

# Poblar datos demo
npm run seed
```

**Resultado esperado del seed:**
```
Seed completado para PerfilArtistico.
```

**Datos creados:**
- 1 `PLATFORM_ADMIN`: `platform@perfilartistico.com`
- 1 `MANAGER`: `manager@perfilartistico.com`
- 8 `ARTIST` con perfiles publicados
- 3 `FOLLOWER`
- 8 categorías artísticas, 24 ítems de portafolio, 6 eventos, 5 campañas, 6 oportunidades

---

## 4. Tests automatizados

```bash
npm run test
```

**Resultado esperado:**
```
✓ src/__tests__/platform.test.ts (14 tests)
Test Files  1 passed (1)
     Tests  14 passed (14)
```

> La suite completa (14 tests, incluyendo integración y permisos negativos) corre cuando `DATABASE_URL` está presente en `.env`. No hay tests skipped con la configuración correcta.

---

## 5. Arrancar el proyecto

```bash
# Terminal 1 — Backend (API)
npm run dev:backend
# API disponible en: http://localhost:4100/api

# Terminal 2 — Frontend
npm run dev:frontend
# App disponible en: http://localhost:5173
```

---

## 6. Verificación de endpoints base

```bash
# Health check
curl http://localhost:4100/api/health
# Esperado: {"ok":true,"data":{"service":"perfilartistico-api","status":"ok",...}}

# Login admin
curl -X POST http://localhost:4100/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"platform@perfilartistico.com","password":"Password123!"}'
# Esperado: {"ok":true,"data":{"user":{"role":"PLATFORM_ADMIN"},"token":"..."}}

# Lista pública de artistas
curl http://localhost:4100/api/artists
# Esperado: {"ok":true,"data":{"items":[...],"meta":{...}}}

# Home feed
curl http://localhost:4100/api/home
# Esperado: {"ok":true,"data":{"featuredArtists":[...],"upcomingEvents":[...],...}}
```

---

## 7. Verificación de rutas del frontend

Abrir `http://localhost:5173` y validar:

| Ruta               | Descripción                         | Requiere login |
|-------------------|-------------------------------------|----------------|
| `/`               | Home con artistas destacados y feed | No             |
| `/artists`        | Directorio de artistas              | No             |
| `/artists/:slug`  | Detalle del artista                 | No             |
| `/portfolio`      | Portafolio público                  | No             |
| `/opportunities`  | Convocatorias abiertas              | No             |
| `/events`         | Eventos publicados                  | No             |
| `/campaigns`      | Campañas activas                    | No             |

---

## 8. Verificación de logins demo

Contraseña universal: `Password123!`

| Email                            | Rol             | Dashboard esperado     |
|----------------------------------|-----------------|------------------------|
| `platform@perfilartistico.com`   | PLATFORM_ADMIN  | `/admin/dashboard`     |
| `manager@perfilartistico.com`    | MANAGER         | `/manager/dashboard`   |
| `artist@perfilartistico.com`     | ARTIST          | `/artist/dashboard`    |
| `follower@perfilartistico.com`   | FOLLOWER        | Feed público           |

---

## 9. Verificación de dashboards por rol

### ARTIST (`artist@perfilartistico.com`)
1. Iniciar sesión → redirige a `/artist/dashboard`
2. Ver sección "Mi portafolio" → muestra ítems del artista
3. Ver "Mis eventos" y "Mis campañas"
4. Intentar editar un artista ajeno → debe bloquear con error 403

### MANAGER (`manager@perfilartistico.com`)
1. Iniciar sesión → redirige a `/manager/dashboard`
2. Ver "Artistas asignados" → solo los 4 asignados en seed
3. Ver solicitudes, eventos y campañas de sus artistas
4. Intentar editar un artista NO asignado → debe bloquear con error 403

### PLATFORM_ADMIN (`platform@perfilartistico.com`)
1. Iniciar sesión → redirige a `/admin/dashboard`
2. Ver totales: 13 usuarios, 8 artistas, 24 portafolio, 6 eventos, 5 campañas, 6 oportunidades
3. Acceder a `/admin/users`, `/admin/artists`, `/admin/reports`, `/admin/activity`
4. Puede editar cualquier perfil artístico

---

## 10. Verificación de ownership y permisos

```bash
# Obtener tokens
ARTIST_TOKEN=$(curl -s -X POST http://localhost:4100/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"artist@perfilartistico.com","password":"Password123!"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

FOLLOWER_TOKEN=$(curl -s -X POST http://localhost:4100/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"follower@perfilartistico.com","password":"Password123!"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

# Follower no puede acceder a /api/users → 403
curl -s -o /dev/null -w "%{http_code}" \
  -H "Authorization: Bearer $FOLLOWER_TOKEN" \
  http://localhost:4100/api/users
# Esperado: 403

# ARTIST no puede editar perfil ajeno → 403
# (obtener ID de artista diferente al propio)
curl -s -o /dev/null -w "%{http_code}" \
  -X PATCH http://localhost:4100/api/artists/OTRO_ARTISTA_ID \
  -H "Authorization: Bearer $ARTIST_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"biography":"intento fallido"}'
# Esperado: 403
```

---

## 11. Verificación de Cloudinary (sin credenciales)

```bash
curl -s -X POST http://localhost:4100/api/media/upload \
  -H "Authorization: Bearer $ARTIST_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "file": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD",
    "resourceType": "image",
    "mediaType": "IMAGE",
    "altText": "Archivo de smoke test"
  }'
# Esperado: HTTP 503 con mensaje descriptivo (no crash 500)
```

---

## 12. Scope del proyecto

> **PerfilArtístico** es exclusivamente una plataforma de perfil y visibilidad para artistas.
> No contiene ni debe contener: escuelas, academias, programas educativos, instructores, sedes, horarios ni clases de prueba.
