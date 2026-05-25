/**
 * PM2 Ecosystem Config — PerfilArtístico
 *
 * Uso:
 *   pm2 start ecosystem.config.js --env production
 *   pm2 reload ecosystem.config.js --env production   # zero-downtime reload
 *   pm2 save                                          # guardar lista de procesos
 *   pm2 startup                                       # generar script de arranque al boot
 *
 * Logs:
 *   pm2 logs perfilartistico-backend
 *   pm2 logs perfilartistico-backend --lines 100
 *
 * Estado:
 *   pm2 status
 *   pm2 show perfilartistico-backend
 */

module.exports = {
  apps: [
    {
      // ── Identidad ──────────────────────────────────────────────────
      name: "perfilartistico-backend",
      // TypeScript genera dist/src/ porque rootDir="." en tsconfig del backend
      script: "backend/dist/src/server.js",

      // ── Instancias ─────────────────────────────────────────────────
      // Para un VPS de un solo núcleo usa 1.
      // Para multi-núcleo puedes usar "max" o un número específico.
      // Con múltiples instancias necesitas un store Redis para rate-limit.
      instances: 1,
      exec_mode: "fork", // "cluster" si instances > 1

      // ── Proceso ────────────────────────────────────────────────────
      autorestart: true,
      watch: false,         // nunca en producción
      max_memory_restart: "512M",

      // ── Logs ───────────────────────────────────────────────────────
      // PM2 rotará logs automáticamente si tienes pm2-logrotate instalado.
      // npm install pm2-logrotate -g
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      error_file: "./logs/backend-error.log",
      out_file: "./logs/backend-out.log",
      merge_logs: true,

      // ── Tiempo de espera ───────────────────────────────────────────
      kill_timeout: 5000,    // ms para SIGKILL si SIGTERM no lo detiene
      wait_ready: false,     // no usamos process.send("ready")
      listen_timeout: 10000, // ms máximo para que el proceso empiece a escuchar

      // ── Variables de entorno ───────────────────────────────────────
      // Las sensibles (DATABASE_URL, JWT_SECRET, Cloudinary) deben estar
      // en el archivo backend/.env o en las variables del sistema.
      // NO pongas secretos en este archivo (está en el repositorio).
      env_production: {
        NODE_ENV: "production",
        PORT: 4100
      },

      env_development: {
        NODE_ENV: "development",
        PORT: 4100
      }
    }
  ]
};
