import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { config } from "./config";
import { activityMiddleware } from "./middlewares/activity.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";
import { notFoundMiddleware } from "./middlewares/not-found.middleware";
import { routes } from "./routes";

export const app = express();

// ── Trust proxy (necesario si hay Nginx o cualquier reverse proxy delante) ──
// Permite que express-rate-limit lea la IP real del cliente desde
// X-Forwarded-For en lugar de la IP del proxy.
app.set("trust proxy", 1);

const allowedFrontendOrigins = new Set(config.frontendUrls);

// ── Security headers (Helmet) ──────────────────────────────────────────
// contentSecurityPolicy deshabilitado: la API solo devuelve JSON, no HTML.
// crossOriginResourcePolicy en "cross-origin": permite que el frontend
// (servido por Nginx en otro puerto u origen) consuma la API.
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

// ── CORS ───────────────────────────────────────────────────────────────
app.use(
  cors({
    origin(origin, callback) {
      // Permitir requests sin Origin (server-to-server, curl, Supertest)
      if (!origin || allowedFrontendOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true
  })
);

// ── Rate limiters ──────────────────────────────────────────────────────
// En tests omitimos los limitadores para no interferir con la suite.
const isTest = config.env === "test";

function makeLimiter(windowMs: number, max: number, message: string) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,   // Devuelve RateLimit-* headers (draft-6)
    legacyHeaders: false,    // Omite X-RateLimit-* headers deprecated
    skip: () => isTest,
    message: { ok: false, message, data: null }
  });
}

/**
 * Limiter general: 300 req / 15 min por IP para todas las rutas /api.
 * Controla uso excesivo general y scraping básico.
 * Configurable via RATE_LIMIT_GENERAL (entero).
 */
const generalLimiter = makeLimiter(
  15 * 60 * 1000,
  Number(process.env.RATE_LIMIT_GENERAL ?? 300),
  "Demasiadas solicitudes. Intenta de nuevo en unos minutos."
);

/**
 * Limiter de auth: 20 req / 15 min por IP.
 * Protege login y registro contra brute force y credential stuffing.
 * Configurable via RATE_LIMIT_AUTH (entero).
 */
const authLimiter = makeLimiter(
  15 * 60 * 1000,
  Number(process.env.RATE_LIMIT_AUTH ?? 20),
  "Demasiados intentos de autenticacion. Intenta de nuevo en 15 minutos."
);

/**
 * Limiter de formularios públicos: 30 req / 15 min por IP.
 * Protege contacto, booking y colaboración contra spam.
 * Configurable via RATE_LIMIT_PUBLIC_FORMS (entero).
 */
const publicFormsLimiter = makeLimiter(
  15 * 60 * 1000,
  Number(process.env.RATE_LIMIT_PUBLIC_FORMS ?? 30),
  "Demasiadas solicitudes de contacto. Intenta de nuevo en 15 minutos."
);

/**
 * Limiter de analytics: 100 req / 5 min por IP.
 * Limita el registro masivo de eventos analíticos.
 * Configurable via RATE_LIMIT_ANALYTICS (entero).
 */
const analyticsLimiter = makeLimiter(
  5 * 60 * 1000,
  Number(process.env.RATE_LIMIT_ANALYTICS ?? 100),
  "Demasiadas solicitudes de analitica. Intenta de nuevo."
);

// Aplicar limitadores específicos ANTES del limiter general.
// Los requests a estas rutas pasan por su limiter específico y también
// por el general; el específico (más restrictivo) será el cuello de botella.
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/analytics/events", analyticsLimiter);
app.use("/api/contact-requests", publicFormsLimiter);
app.use("/api/booking-requests", publicFormsLimiter);
app.use("/api/collaboration-requests", publicFormsLimiter);

// ── Body parsers ───────────────────────────────────────────────────────
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Logger ─────────────────────────────────────────────────────────────
// En producción usamos formato "combined" (Apache-style con IP y UA).
// En desarrollo "dev" (colorido y compacto).
// En test se omite para mantener el output limpio.
if (config.env !== "test") {
  app.use(morgan(config.env === "production" ? "combined" : "dev"));
}

// ── API routes (limiter general incluido) ─────────────────────────────
app.use("/api", generalLimiter, activityMiddleware, routes);

// ── Fallbacks ──────────────────────────────────────────────────────────
app.use(notFoundMiddleware);
app.use(errorMiddleware);
