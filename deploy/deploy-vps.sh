#!/usr/bin/env bash
# =============================================================================
# deploy-vps.sh — Script de deploy para PerfilArtístico en VPS
# =============================================================================
#
# USO:
#   chmod +x deploy/deploy-vps.sh
#   ./deploy/deploy-vps.sh
#
# REQUISITOS PREVIOS:
#   - Node.js >= 20 instalado
#   - PM2 instalado globalmente (npm install -g pm2)
#   - PostgreSQL corriendo y DATABASE_URL definida en backend/.env
#   - Estar en el directorio raíz del proyecto
#     (cd /var/www/perfilartistico-platform)
#
# ADVERTENCIA:
#   Este script NO ejecuta seed automáticamente.
#   El seed es destructivo y solo debe ejecutarse de forma explícita
#   en entornos de demo, nunca en producción con datos reales.
# =============================================================================

set -euo pipefail

# ── Colores para output ─────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

print_step()  { echo -e "\n${BLUE}▶ $1${NC}"; }
print_ok()    { echo -e "${GREEN}✔ $1${NC}"; }
print_warn()  { echo -e "${YELLOW}⚠ $1${NC}"; }
print_error() { echo -e "${RED}✖ ERROR: $1${NC}"; }

# ── Banner ──────────────────────────────────────────────────────────────────
echo -e "\n${CYAN}======================================${NC}"
echo -e "${CYAN}  PerfilArtístico — Deploy VPS${NC}"
echo -e "${CYAN}  $(date '+%Y-%m-%d %H:%M:%S')${NC}"
echo -e "${CYAN}======================================${NC}"

# ── 1. Verificar directorio de trabajo ─────────────────────────────────────
print_step "1/8 Verificando directorio de trabajo"

if [ ! -f "package.json" ]; then
  print_error "No se encontró package.json. Ejecuta este script desde la raíz del proyecto."
  print_error "Ejemplo: cd /var/www/perfilartistico-platform && ./deploy/deploy-vps.sh"
  exit 1
fi

if [ ! -f "ecosystem.config.js" ]; then
  print_error "No se encontró ecosystem.config.js en la raíz del proyecto."
  exit 1
fi

print_ok "Directorio: $(pwd)"

# ── 2. Verificar variables de entorno críticas ──────────────────────────────
print_step "2/8 Verificando variables de entorno"

ENV_FILE="backend/.env"

if [ -f "$ENV_FILE" ]; then
  # Cargar variables del .env (solo para verificación, no exponemos valores)
  set -a
  # shellcheck source=/dev/null
  source "$ENV_FILE"
  set +a
  print_ok "Archivo $ENV_FILE cargado"
else
  print_warn "No se encontró $ENV_FILE"
  print_warn "Las variables deben estar definidas en el sistema o en $ENV_FILE"
fi

if [ -z "${DATABASE_URL:-}" ]; then
  print_error "DATABASE_URL no está definida."
  print_error "Defínela en backend/.env o como variable de entorno del sistema."
  print_error "Ejemplo: DATABASE_URL=postgresql://usuario:password@localhost:5432/perfilartistico"
  exit 1
fi
print_ok "DATABASE_URL: definida (valor oculto por seguridad)"

if [ -z "${JWT_SECRET:-}" ]; then
  print_warn "JWT_SECRET no está definida. En producción es obligatoria."
  print_warn "El servidor puede fallar al iniciar si NODE_ENV=production."
fi

# ── 3. Instalar dependencias ────────────────────────────────────────────────
print_step "3/8 Instalando dependencias"

if [ -f "package-lock.json" ]; then
  npm ci --prefer-offline 2>&1 | tail -5
  print_ok "Dependencias instaladas con npm ci"
else
  npm install 2>&1 | tail -5
  print_ok "Dependencias instaladas con npm install"
fi

# ── 4. Build ────────────────────────────────────────────────────────────────
print_step "4/8 Construyendo backend y frontend"

npm run build 2>&1 | tail -20

# Verificar que el artefacto de build existe
# TypeScript genera dist/src/ porque rootDir="." en tsconfig del backend
if [ ! -f "backend/dist/src/server.js" ]; then
  print_error "backend/dist/src/server.js no encontrado. El build falló."
  print_error "Ejecuta 'npm run build:backend' manualmente para ver el error completo."
  exit 1
fi

if [ ! -f "frontend/dist/index.html" ]; then
  print_error "frontend/dist/index.html no encontrado. El build del frontend falló."
  print_error "Ejecuta 'npm run build:frontend' manualmente para ver el error completo."
  exit 1
fi

print_ok "backend/dist/src/server.js generado"
print_ok "frontend/dist/index.html generado"

# ── 5. Prisma: migrate deploy ───────────────────────────────────────────────
print_step "5/8 Aplicando migraciones de base de datos (prisma migrate deploy)"

# migrate deploy: solo aplica migraciones existentes, nunca crea nuevas.
# Es seguro en producción a diferencia de migrate dev.
npm --workspace backend exec -- prisma migrate deploy 2>&1 | tail -10

print_ok "Migraciones aplicadas"

# ── 6. Generar Prisma Client ────────────────────────────────────────────────
print_step "6/8 Generando Prisma Client"

npm --workspace backend exec -- prisma generate 2>&1 | tail -5

print_ok "Prisma Client generado"

# ── 7. Crear directorio de logs ─────────────────────────────────────────────
print_step "7/8 Preparando directorio de logs"

mkdir -p logs
print_ok "Directorio logs/ listo"

# ── 8. Iniciar o recargar PM2 ───────────────────────────────────────────────
print_step "8/8 Iniciando/recargando proceso con PM2"

PM2_APP_NAME="perfilartistico-backend"

if pm2 describe "$PM2_APP_NAME" > /dev/null 2>&1; then
  echo "Proceso existente detectado. Realizando reload (zero-downtime)..."
  pm2 reload ecosystem.config.js --env production --update-env
  print_ok "PM2 reload completado"
else
  echo "Iniciando proceso por primera vez..."
  pm2 start ecosystem.config.js --env production
  print_ok "PM2 start completado"
fi

# Guardar lista de procesos para arranque automático al reiniciar el servidor
pm2 save
print_ok "Lista PM2 guardada"

# ── Resumen final ───────────────────────────────────────────────────────────
echo -e "\n${GREEN}======================================${NC}"
echo -e "${GREEN}  Deploy completado exitosamente${NC}"
echo -e "${GREEN}======================================${NC}\n"

echo -e "📋 ${CYAN}Verificación post-deploy:${NC}"
echo -e "   pm2 status"
echo -e "   pm2 logs $PM2_APP_NAME --lines 30"
echo -e ""
echo -e "🔍 ${CYAN}Health check:${NC}"

BACKEND_PORT="${PORT:-4100}"
echo -e "   curl http://localhost:${BACKEND_PORT}/api/health"
echo -e ""
echo -e "🌐 ${CYAN}Si Nginx está configurado:${NC}"
echo -e "   curl https://tu-dominio.com/api/health"
echo -e "   curl https://tu-dominio.com"
echo -e ""
echo -e "${YELLOW}⚠  ADVERTENCIA: Si necesitas ejecutar el seed (solo en demo/staging):${NC}"
echo -e "   ALLOW_DESTRUCTIVE_SEED=true npm run seed"
echo -e "   ${RED}NUNCA ejecutes seed en producción con datos reales.${NC}\n"
