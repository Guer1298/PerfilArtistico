# Setup VPS — PerfilArtístico por Yebaam

Guía paso a paso para configurar un VPS limpio (Ubuntu 22.04 LTS recomendado)
y poner en producción la plataforma PerfilArtístico.

> **Reemplaza `tu-dominio.com` con tu dominio real en todos los pasos.**  
> Reemplaza `usuario` con el nombre de usuario que elijas.

---

## 0. Requisitos mínimos del VPS

| Recurso | Mínimo recomendado |
|---------|-------------------|
| CPU | 1 vCPU |
| RAM | 1 GB (2 GB para PostgreSQL + Node) |
| Disco | 20 GB SSD |
| OS | Ubuntu 22.04 LTS |
| Puertos | 22 (SSH), 80 (HTTP), 443 (HTTPS) |

---

## 1. Acceso inicial y usuario (opcional pero recomendado)

```bash
# Conectar como root
ssh root@IP_DEL_VPS

# Crear usuario de deploy (reemplaza "deploy" con tu preferencia)
adduser deploy
usermod -aG sudo deploy

# Copiar clave SSH al nuevo usuario
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy

# Probar acceso con el nuevo usuario antes de continuar
ssh deploy@IP_DEL_VPS
```

---

## 2. Actualizar el sistema

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl wget git unzip build-essential
```

---

## 3. Instalar Node.js LTS (v20+)

Usando nvm (Node Version Manager), método recomendado:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash

# Recargar shell
source ~/.bashrc

# Instalar Node.js LTS
nvm install --lts
nvm use --lts
nvm alias default lts/*

# Verificar
node --version   # Debe mostrar v20.x.x o superior
npm --version
```

---

## 4. Instalar PostgreSQL

```bash
# Instalar PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Iniciar y habilitar al boot
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Crear base de datos y usuario
sudo -u postgres psql <<SQL
CREATE USER perfilartistico WITH PASSWORD 'TU_PASSWORD_SEGURA_AQUI';
CREATE DATABASE perfilartistico_prod OWNER perfilartistico;
GRANT ALL PRIVILEGES ON DATABASE perfilartistico_prod TO perfilartistico;
SQL

# Verificar conexión
psql -h localhost -U perfilartistico -d perfilartistico_prod -c "SELECT version();"
```

> **Guarda bien las credenciales** — las necesitas para `DATABASE_URL`.

---

## 5. Instalar Nginx

```bash
sudo apt install -y nginx

# Iniciar y habilitar al boot
sudo systemctl start nginx
sudo systemctl enable nginx

# Verificar que responde
curl http://localhost
```

---

## 6. Instalar PM2 globalmente

```bash
npm install -g pm2

# Verificar
pm2 --version

# Configurar PM2 para arrancar al reiniciar el servidor
# (ejecutar el comando que este comando imprima)
pm2 startup
# Ejemplo: sudo env PATH=... pm2 startup systemd -u deploy --hp /home/deploy
```

---

## 7. Clonar el repositorio

```bash
sudo mkdir -p /var/www/perfilartistico-platform
sudo chown -R $USER:$USER /var/www/perfilartistico-platform

cd /var/www
git clone https://github.com/TU_USUARIO/perfilartistico-platform.git
# O si usas otro método:
# git clone git@github.com:TU_USUARIO/perfilartistico-platform.git

cd perfilartistico-platform
```

---

## 8. Crear archivo de variables de entorno del backend

```bash
cp backend/.env.example backend/.env
nano backend/.env
```

Contenido de `backend/.env` para producción:

```env
# ── Base de datos ──────────────────────────────────────────────────────
DATABASE_URL=postgresql://perfilartistico:TU_PASSWORD_SEGURA_AQUI@localhost:5432/perfilartistico_prod

# ── JWT ────────────────────────────────────────────────────────────────
# Genera un secreto con: openssl rand -base64 48
JWT_SECRET=REEMPLAZA_CON_SECRETO_ALEATORIO_MINIMO_32_CARACTERES
JWT_EXPIRES_IN=7d

# ── Servidor ───────────────────────────────────────────────────────────
PORT=4100
NODE_ENV=production

# ── CORS — URL de tu dominio (sin barra final) ─────────────────────────
FRONTEND_URL=https://tu-dominio.com
# FRONTEND_URLS=https://tu-dominio.com,https://www.tu-dominio.com

# ── Cloudinary (opcional — upload de media) ────────────────────────────
# Sin estas variables el upload responde 503 pero todo lo demás funciona.
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# ── Rate limiting (opcional — los defaults son seguros) ────────────────
# RATE_LIMIT_GENERAL=300
# RATE_LIMIT_AUTH=20
# RATE_LIMIT_PUBLIC_FORMS=30
# RATE_LIMIT_ANALYTICS=100
```

```bash
# Proteger el archivo .env
chmod 600 backend/.env
```

---

## 9. Ejecutar el script de deploy

```bash
cd /var/www/perfilartistico-platform
chmod +x deploy/deploy-vps.sh
./deploy/deploy-vps.sh
```

El script:
1. Verifica `DATABASE_URL`
2. Instala dependencias (`npm ci`)
3. Construye backend y frontend
4. Ejecuta `prisma migrate deploy`
5. Genera Prisma Client
6. Inicia el backend con PM2

**Verificar que el backend responde:**

```bash
curl http://localhost:4100/api/health
# Esperado: {"ok":true,"message":"...","data":null}
```

---

## 10. Configurar Nginx

```bash
# Copiar la configuración
sudo cp deploy/nginx/perfilartistico.conf \
        /etc/nginx/sites-available/perfilartistico

# Editar y reemplazar "tu-dominio.com" con tu dominio real
sudo nano /etc/nginx/sites-available/perfilartistico

# Activar el site con symlink
sudo ln -s /etc/nginx/sites-available/perfilartistico \
           /etc/nginx/sites-enabled/perfilartistico

# Eliminar el site default si existe
sudo rm -f /etc/nginx/sites-enabled/default

# Probar configuración de Nginx
sudo nginx -t
# Esperado: nginx: configuration file /etc/nginx/nginx.conf test is successful

# Reiniciar Nginx
sudo systemctl reload nginx
```

---

## 11. Verificar que el frontend y la API funcionan

```bash
# Verificar frontend (debe devolver HTML)
curl http://tu-dominio.com | head -5

# Verificar API (debe devolver JSON)
curl http://tu-dominio.com/api/health
```

---

## 12. Configurar dominio DNS

En tu proveedor de dominio (GoDaddy, Namecheap, Cloudflare, etc.):

| Tipo | Nombre | Valor | TTL |
|------|--------|-------|-----|
| A | @ | IP_DEL_VPS | 300 |
| A | www | IP_DEL_VPS | 300 |

Espera 5-30 minutos para propagación del DNS, luego verifica:

```bash
dig +short tu-dominio.com
# Debe devolver la IP de tu VPS
```

---

## 13. Activar SSL con Certbot (HTTPS)

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com

# Certbot configurará Nginx automáticamente.
# Cuando pregunte sobre redirect, elige "redirect" (opción 2).

# Verificar renovación automática
sudo certbot renew --dry-run
```

Después del certificado, edita `backend/.env`:

```bash
# Actualizar FRONTEND_URL a https
nano backend/.env
# FRONTEND_URL=https://tu-dominio.com

# Redeployar para aplicar el cambio de CORS
./deploy/deploy-vps.sh
```

---

## 14. Smoke test final

```bash
# Health check backend
curl https://tu-dominio.com/api/health

# Login demo (si ejecutaste seed)
curl -X POST https://tu-dominio.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"platform@perfilartistico.com","password":"Password123!"}' | head -c 200

# Frontend
curl -s https://tu-dominio.com | grep -o "<title>[^<]*</title>"
```

---

## 15. Comandos útiles de PM2

```bash
# Ver estado de todos los procesos
pm2 status

# Ver logs en tiempo real
pm2 logs perfilartistico-backend

# Ver últimas N líneas
pm2 logs perfilartistico-backend --lines 100

# Reiniciar (con corte breve)
pm2 restart perfilartistico-backend

# Reload sin corte (zero-downtime)
pm2 reload perfilartistico-backend

# Detener
pm2 stop perfilartistico-backend

# Eliminar proceso de PM2
pm2 delete perfilartistico-backend

# Monitoreo interactivo (CPU, RAM, logs)
pm2 monit
```

---

## 16. Cómo actualizar la aplicación en el VPS

```bash
cd /var/www/perfilartistico-platform

# Obtener últimos cambios del repositorio
git pull origin main   # o el branch que uses

# Re-deployar (instala deps, build, migra, recarga PM2)
./deploy/deploy-vps.sh
```

---

## 17. Troubleshooting

### El backend no responde

```bash
# Ver logs de PM2
pm2 logs perfilartistico-backend --lines 50

# Ver si el proceso está corriendo
pm2 status

# Ver si el puerto está abierto
ss -tlnp | grep 4100

# Revisar si la DB está respondiendo
psql -h localhost -U perfilartistico -d perfilartistico_prod -c "SELECT 1;"
```

### Error 502 Bad Gateway en Nginx

El backend no está corriendo o no responde en el puerto 4100.

```bash
pm2 start ecosystem.config.js --env production
curl http://localhost:4100/api/health
```

### Error CORS en el navegador

Verifica que `FRONTEND_URL` en `backend/.env` coincida exactamente
con el dominio que el navegador usa (con o sin `www`, `http` vs `https`).

```bash
grep FRONTEND_URL backend/.env
# Debe ser: FRONTEND_URL=https://tu-dominio.com  (sin barra final)
```

Reinicia el backend después de cualquier cambio en `.env`:

```bash
./deploy/deploy-vps.sh
# o:
pm2 reload ecosystem.config.js --env production --update-env
```

### El frontend muestra pantalla en blanco al navegar

Asegúrate que Nginx tiene el `try_files $uri $uri/ /index.html;` configurado
para el SPA routing de React. Verifica:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Error de migraciones

```bash
# Ver estado de migraciones
npm --workspace backend exec -- prisma migrate status

# Aplicar manualmente si el script no lo hizo
npm --workspace backend exec -- prisma migrate deploy
```

### Ver logs de Nginx

```bash
sudo tail -f /var/log/nginx/perfilartistico.access.log
sudo tail -f /var/log/nginx/perfilartistico.error.log
```

---

## 18. Seguridad adicional (recomendada post-deploy)

```bash
# Firewall básico
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status

# Desactivar acceso directo al puerto del backend (solo Nginx debe acceder)
# Ya está en 127.0.0.1:4100 — no debería ser accesible desde fuera.
# Verifica con: curl http://IP_DEL_VPS:4100/api/health (debe fallar desde fuera)

# Rotación de logs PM2
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 50M
pm2 set pm2-logrotate:retain 10

# Fail2ban (protección adicional contra brute force a nivel SO)
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```
