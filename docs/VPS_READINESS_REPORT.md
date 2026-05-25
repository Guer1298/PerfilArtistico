# VPS Readiness Report — PerfilArtístico por Yebaam

**Fecha:** 2026-05-25  
**Alcance:** Preparación completa para deploy en VPS con seguridad básica, PM2, Nginx y script de automatización.  
**Auditoría base:** QA_AUDIT_REPORT.md (2026-05-24)

---

## 1. Resumen ejecutivo

PerfilArtístico ha completado la ronda de hardening de infraestructura y seguridad perimetral requerida para el deploy en VPS. Los bloqueantes identificados en el análisis anterior han sido corregidos: el proyecto ya cuenta con seguridad HTTP básica (Helmet + rate limiting), gestión de procesos (PM2), reverse proxy (Nginx), script de deploy automatizado, guía de setup y documentación actualizada.

**Estado actual:**

| Dimensión | Estado |
|-----------|--------|
| Seguridad perimetral (Helmet + rate limit) | ✅ Implementado |
| Infraestructura VPS (PM2 + Nginx) | ✅ Implementado |
| Script de deploy automatizado | ✅ Implementado |
| Ruta de build correcta (`dist/src/server.js`) | ✅ Corregido |
| Paginación de portafolio | ✅ Ya corregido en ronda anterior |
| Link + Button anidados | ✅ Ya corregido en ronda anterior |
| Validación de media upload | ✅ Mejorado |
| npm run lint | ✅ 0 errores |
| npm run build | ✅ Backend + Frontend OK |
| npm run test | ✅ 14/14 tests pasando |

**Veredicto:**

> ✅ **Listo para VPS demo/staging**  
> ⚠️ **Listo para VPS producción básica** (con checklist completo de esta sección)  
> 🔜 **Pendiente para producción robusta** (ver Sección 10)

---

## 2. Bloqueantes corregidos en esta ronda

### BLQ-001 — Sin seguridad perimetral (Helmet + rate limiting)
**Severidad original:** Alta  
**Estado:** ✅ Corregido

`backend/src/app.ts` ahora incluye:
- `helmet()` con `contentSecurityPolicy: false` (API JSON, no HTML) y `crossOriginResourcePolicy: cross-origin`
- `trust proxy: 1` para que Express lea la IP real detrás de Nginx
- Rate limiter general: 300 req / 15 min por IP (configurable via `RATE_LIMIT_GENERAL`)
- Rate limiter auth: 20 req / 15 min (configurable via `RATE_LIMIT_AUTH`)
- Rate limiter formularios públicos: 30 req / 15 min (configurable via `RATE_LIMIT_PUBLIC_FORMS`)
- Rate limiter analytics: 100 req / 5 min (configurable via `RATE_LIMIT_ANALYTICS`)
- Todos los limiters están desactivados en `NODE_ENV=test` para no interferir con la suite

### BLQ-002 — Sin PM2 (gestión de procesos Node en VPS)
**Severidad original:** Alta  
**Estado:** ✅ Corregido

`ecosystem.config.js` en la raíz configura:
- `name: perfilartistico-backend`
- `script: backend/dist/src/server.js` ← ruta corregida
- `instances: 1`, `autorestart: true`, `watch: false`
- `max_memory_restart: 512M`
- Logs en `./logs/backend-error.log` y `./logs/backend-out.log`
- Variables por entorno: `env_production`, `env_development`

### BLQ-003 — Sin Nginx (reverse proxy + static file serving)
**Severidad original:** Alta  
**Estado:** ✅ Corregido

`deploy/nginx/perfilartistico.conf` incluye:
- Upstream `perfilartistico_backend` → `127.0.0.1:4100` con keepalive
- Gzip para JS, CSS, JSON, SVG, fonts y assets
- Bloque HTTP con `server_name` placeholder para el dominio
- SPA fallback: `try_files $uri $uri/ /index.html`
- Cache de 1 año para assets con hash (Vite), `no-cache` para `index.html`
- Reverse proxy `/api` con headers: `Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`, `Upgrade`/`Connection` para futuros WebSockets
- `client_max_body_size 20M` para uploads
- ACME challenge para Certbot
- Bloque HTTPS comentado y documentado con configuración SSL moderna

### BLQ-004 — Sin script de deploy automatizado
**Severidad original:** Alta  
**Estado:** ✅ Corregido

`deploy/deploy-vps.sh` ejecuta en orden:
1. Verifica directorio de trabajo y `ecosystem.config.js`
2. Valida que `DATABASE_URL` esté definida (sale con error si no)
3. `npm ci` (o `npm install` si no hay lock file)
4. `npm run build` (backend + frontend)
5. Verifica existencia de `backend/dist/src/server.js` y `frontend/dist/index.html`
6. `prisma migrate deploy` (nunca `migrate dev`)
7. `prisma generate`
8. Detecta si el proceso PM2 existe: `pm2 reload` (zero-downtime) o `pm2 start`
9. `pm2 save`
10. Muestra URLs y comandos de verificación

### BLQ-005 — Ruta de build incorrecta en `package.json` y `ecosystem.config.js`
**Severidad original:** Alta (impediría arrancar el backend en VPS)  
**Estado:** ✅ Corregido — bug pre-existente detectado en esta ronda

`backend/package.json` tenía:
```
"main": "dist/server.js",      ← INCORRECTO
"start": "node dist/server.js" ← INCORRECTO
```

El compilador TypeScript con `rootDir: "."` genera `dist/src/server.js`. Corregido a:
```
"main": "dist/src/server.js",
"start": "node dist/src/server.js"
```

`ecosystem.config.js` también corregido a `backend/dist/src/server.js`.

### BLQ-006 — Validación de media upload insuficiente
**Severidad original:** Media  
**Estado:** ✅ Mejorado

`backend/src/modules/media/media.schemas.ts` ahora valida:
- **URLs externas**: acepta `https://` o `http://` (Cloudinary valida el recurso)
- **Data URIs**: valida formato, MIME contra whitelist de 17 tipos (imagen, video, audio, PDF) y tamaño estimado ≤ 20 MB
- **Base64 puro**: acepta charset base64 válido con mínimo 8 chars
- Mensajes de error descriptivos con la lista de MIME permitidos

---

## 3. Archivos creados

| Archivo | Descripción |
|---------|-------------|
| `ecosystem.config.js` | Configuración PM2 para arranque y gestión del backend |
| `deploy/nginx/perfilartistico.conf` | Configuración Nginx completa (HTTP + HTTPS comentado) |
| `deploy/deploy-vps.sh` | Script de deploy automatizado con validaciones |
| `deploy/setup-vps.md` | Guía paso a paso de setup de VPS desde cero |
| `logs/` | Directorio de logs para PM2 |
| `docs/VPS_READINESS_REPORT.md` | Este informe |

---

## 4. Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `backend/src/app.ts` | Helmet + rate limiters + trust proxy + morgan producción |
| `backend/src/modules/media/media.schemas.ts` | Validación robusta de `file` (URL, data URI, base64) |
| `backend/package.json` | Corregido: `"start": "node dist/src/server.js"` |
| `docs/DEPLOYMENT.md` | Añadida sección completa de deploy en VPS |

---

## 5. Seguridad aplicada

| Capa | Mecanismo | Configuración |
|------|-----------|---------------|
| Headers HTTP | Helmet 8.x | X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, HSTS (cuando Nginx tiene SSL) |
| Brute force auth | express-rate-limit | 20 req / 15 min por IP en login y registro |
| Spam formularios | express-rate-limit | 30 req / 15 min por IP en contacto, booking, colaboración |
| Analytics spam | express-rate-limit | 100 req / 5 min por IP |
| Límite general API | express-rate-limit | 300 req / 15 min por IP |
| IP real detrás de Nginx | trust proxy: 1 | Express lee `X-Forwarded-For` correctamente |
| Auth | JWT + bcrypt (salt 12) | Pre-existente, correcto |
| Roles y Ownership | requireRole + canManageArtistProfile | Pre-existente, correcto |
| CORS | Allowlist multi-origen | Pre-existente, correcto |
| JWT secret en producción | Validación en config.ts | Pre-existente, correcto |
| Seed destructivo | Guard NODE_ENV=production | Pre-existente, correcto |
| Upload MIME | Whitelist en media.schemas.ts | Corregido en esta ronda |

---

## 6. PM2

| Parámetro | Valor |
|-----------|-------|
| Nombre del proceso | `perfilartistico-backend` |
| Script | `backend/dist/src/server.js` |
| Instancias | 1 (fork mode) |
| Autorestart | true |
| Watch | false |
| Max memory restart | 512M |
| Log out | `./logs/backend-out.log` |
| Log error | `./logs/backend-error.log` |
| NODE_ENV (prod) | production |
| PORT (prod) | 4100 |

**Comandos de uso:**
```bash
pm2 start ecosystem.config.js --env production   # Primera vez
pm2 reload ecosystem.config.js --env production  # Actualización sin downtime
pm2 save                                          # Persistir en sistema
pm2 startup                                       # Arrancar al reiniciar VPS
pm2 logs perfilartistico-backend                  # Ver logs
pm2 status                                        # Estado
pm2 monit                                         # Monitor interactivo
```

---

## 7. Nginx

| Parámetro | Valor |
|-----------|-------|
| Puerto | 80 (HTTP), 443 (HTTPS comentado) |
| Frontend root | `/var/www/perfilartistico-platform/frontend/dist` |
| SPA fallback | `try_files $uri $uri/ /index.html` |
| API proxy | `127.0.0.1:4100` |
| Gzip | Habilitado para JS/CSS/JSON/SVG/fonts |
| Cache assets | 1 año (immutable) para archivos con hash |
| Cache index.html | no-cache (siempre fresco) |
| Body max | 20M |
| SSL | Soportado (Certbot, TLS 1.2/1.3, HSTS) |

---

## 8. Script de deploy

El script `deploy/deploy-vps.sh`:

- Usa `set -euo pipefail` (falla rápido en cualquier error)
- Verifica `DATABASE_URL` antes de continuar
- Detecta si existe `package-lock.json` para usar `npm ci`
- Verifica existencia de artefactos de build antes de arrancar PM2
- Detecta si el proceso PM2 ya existe (reload vs start)
- Muestra URLs de verificación post-deploy
- **Nunca ejecuta seed automáticamente**

---

## 9. Bugs corregidos identificados en esta ronda

### BUG-001 — Paginación de portafolio (QA-MEDIO-003)
**Estado:** ✅ Ya corregido en ronda anterior (2026-05-24)

Verificación: `usePortfolio.ts` ya acepta `search` como argumento y lo incluye en la URL (`/portfolio${search}`). `PortfolioPage.tsx` ya pasa `location.search`. El bug había sido corregido durante la implementación de QA-ALTO-002.

### BUG-002 — Link + Button anidados (QA-MEDIO-004)
**Estado:** ✅ Ya corregido en ronda anterior (2026-05-24)

Verificación: `PublicLayout.tsx` usa exclusivamente `Link` con clases de botón directas (sin `<Button>` anidado). Búsqueda exhaustiva en todos los `.tsx` del frontend no encontró patrones de anidamiento.

---

## 10. Riesgos pendientes (producción robusta)

| Riesgo | Severidad | Acción recomendada | Prioridad |
|--------|-----------|--------------------|-----------|
| JWT en localStorage | Media | Migrar a cookies httpOnly + refresh tokens en V2 | P2 |
| Upload sin multipart real | Media | Implementar multer + upload firmado a Cloudinary | P2 |
| Rate limiters en memoria | Media | Si se escala a múltiples instancias, migrar a Redis store | P2 |
| bcrypt con vulnerabilidad en `tar` | Media | Actualizar bcrypt a v6+ cuando sea compatible | P2 |
| Sin tests E2E de frontend | Media | Implementar Playwright o Cypress | P2 |
| Sin observabilidad estructurada | Baja | Agregar logs JSON + Sentry o similar | P2 |
| Dashboard manager: métrica `portfolio` | Baja | Alinear con contrato de API del dashboard | P3 |
| Sidebar mobile sin focus trap | Baja | Reutilizar Modal o agregar trap/Escape | P3 |
| Prisma config deprecated | Baja | Migrar a `prisma.config.ts` antes de Prisma 7 | P3 |
| Sin rate limiter en Redis | Baja | Para deploy multi-instancia futuro | P3 |
| Imágenes seed con IDs Unsplash inválidos | Baja | Reemplazar por URLs reales en demo estable | P3 |
| Documentación incompleta (roles, backend, frontend) | Baja | Ampliar antes de onboarding de equipo | P3 |

---

## 11. Comandos ejecutados y resultados

| Comando | Resultado |
|---------|-----------|
| `npm install helmet express-rate-limit --workspace backend` | ✅ helmet@8.2.0 + express-rate-limit@8.5.2 instalados |
| `npm run lint` | ✅ 0 errores TypeScript (backend + frontend) |
| `npm run build` | ✅ backend/dist/src/ + frontend/dist/ generados |
| `npm run test` | ✅ 14/14 tests pasando |

---

## 12. Checklist para subir al VPS

### Setup del servidor (una sola vez)
- [ ] VPS Ubuntu 22.04 LTS con acceso SSH
- [ ] Seguir `deploy/setup-vps.md` paso a paso
- [ ] Node.js 20+ instalado (nvm recomendado)
- [ ] PostgreSQL instalado y configurado
- [ ] Nginx instalado y corriendo
- [ ] PM2 instalado globalmente (`npm install -g pm2`)
- [ ] `pm2 startup` ejecutado y el comando resultante ejecutado como root

### Variables de entorno
- [ ] `backend/.env` creado con `DATABASE_URL` correcta
- [ ] `JWT_SECRET` generado con `openssl rand -base64 48` (≥ 32 chars)
- [ ] `NODE_ENV=production`
- [ ] `PORT=4100`
- [ ] `FRONTEND_URL=https://tu-dominio.com` (sin barra final)
- [ ] Credenciales Cloudinary configuradas (si se usa upload de media)
- [ ] `chmod 600 backend/.env`

### Deploy inicial
- [ ] Repositorio clonado en `/var/www/perfilartistico-platform`
- [ ] `chmod +x deploy/deploy-vps.sh`
- [ ] `./deploy/deploy-vps.sh` ejecutado sin errores
- [ ] `curl http://localhost:4100/api/health` responde `{"ok":true,...}`
- [ ] `pm2 status` muestra `perfilartistico-backend online`
- [ ] `pm2 save` ejecutado

### Nginx
- [ ] `deploy/nginx/perfilartistico.conf` copiado a `/etc/nginx/sites-available/`
- [ ] `tu-dominio.com` reemplazado con el dominio real
- [ ] Symlink creado en `sites-enabled`
- [ ] `sudo nginx -t` sin errores
- [ ] `sudo systemctl reload nginx`
- [ ] Frontend accesible en `http://tu-dominio.com`
- [ ] API accesible en `http://tu-dominio.com/api/health`
- [ ] Rutas profundas React (p.ej. `/artists/slug`) funcionan al refrescar

### SSL (si se usa dominio)
- [ ] DNS propagado: `dig +short tu-dominio.com` devuelve la IP del VPS
- [ ] Certbot ejecutado: `sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com`
- [ ] `FRONTEND_URL` actualizado a `https://tu-dominio.com` en `backend/.env`
- [ ] `./deploy/deploy-vps.sh` re-ejecutado para aplicar CORS con HTTPS
- [ ] `curl https://tu-dominio.com/api/health` responde OK
- [ ] `sudo certbot renew --dry-run` sin errores

### Smoke test post-deploy
- [ ] `GET /api/health` → `{"ok":true}`
- [ ] `POST /api/auth/login` con credenciales demo → token JWT
- [ ] `GET /api/home` → datos de artistas, oportunidades, eventos
- [ ] Frontend carga correctamente con estilos y navegación
- [ ] Rutas protegidas redirigen a login si no autenticado
- [ ] Panel Artist/Manager/Admin accesible con los roles correctos

### Seguridad post-deploy
- [ ] Firewall habilitado: `sudo ufw enable` (puertos 22, 80, 443)
- [ ] Puerto 4100 NO accesible desde fuera (solo via Nginx en 127.0.0.1)
- [ ] `pm2-logrotate` instalado y configurado

---

## 13. Conclusión

PerfilArtístico ha completado la ronda de preparación para VPS. Los tres bloqueantes técnicos críticos que impedían el deploy han sido resueltos: seguridad perimetral (Helmet + rate limiting), gestión de procesos (PM2) e infraestructura de deploy (Nginx + script). Adicionalmente se corrigió un bug pre-existente en la ruta del artefacto de build que habría impedido que el backend arrancara en producción.

**El proyecto está:**

| Escenario | Estado |
|-----------|--------|
| ✅ Demo interna controlada (staging) | **Listo** |
| ✅ VPS producción básica (con checklist completo) | **Listo** |
| 🔜 Producción robusta con usuarios reales a escala | **Pendiente** — ver riesgos en Sección 10 |

Para la ronda de producción robusta se recomienda: cookies httpOnly + refresh tokens, upload multipart con multer, rate limiters en Redis, tests E2E, observabilidad estructurada y alertas.
