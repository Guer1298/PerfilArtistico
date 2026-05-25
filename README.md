# PerfilArtistico

PerfilArtistico es una plataforma SaaS cultural para artistas profesionales, portafolios multimedia, managers, seguidores, oportunidades, eventos, campanas, solicitudes, comunidad, metricas y administracion de talento artistico.

No incluye escuelas artisticas, academias, programas educativos, instructores, sedes, horarios, clases de prueba ni administracion escolar.

## Stack

- Backend: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod, JWT, bcrypt, Cloudinary, Vitest y Supertest.
- Frontend: React 18, Vite, TypeScript, Tailwind CSS, React Router DOM y Axios.
- Monorepo: npm workspaces con `backend` y `frontend`.
- Deploy esperado: backend y PostgreSQL en Railway, frontend en Vercel.

## Instalacion

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm run prisma:migrate
npm run seed
npm run dev
```

Backend por defecto: `http://localhost:4000/api`  
Frontend: `http://localhost:5173`

Si el puerto `4000` esta ocupado, este workspace ya trae `backend/.env` con `PORT=4100` y `frontend/.env` con `VITE_API_URL=http://localhost:4100/api`. En ese caso ejecuta `npm run dev:backend` y abre la API en `http://localhost:4100/api`.

## Variables

Backend:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `PORT`
- `NODE_ENV`
- `FRONTEND_URL`

Frontend:

- `VITE_API_URL`

## Scripts

- `npm run dev`
- `npm run dev:backend`
- `npm run dev:frontend`
- `npm run build`
- `npm run lint`
- `npm run seed`
- `npm run test`
- `npm run prisma:migrate`
- `npm run prisma:studio`

## Usuarios Demo

Todos usan `Password123!`.

- `platform@perfilartistico.com` rol `PLATFORM_ADMIN`
- `artist@perfilartistico.com` rol `ARTIST`
- `manager@perfilartistico.com` rol `MANAGER`
- `follower@perfilartistico.com` rol `FOLLOWER`

## Endpoints Principales

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/home`
- `GET /api/artists`
- `GET /api/artists/:slug`
- `POST /api/artists`
- `GET /api/artists/:artistId/portfolio`
- `POST /api/contact-requests`
- `GET /api/opportunities`
- `GET /api/events`
- `GET /api/campaigns`
- `GET /api/admin/dashboard`
- `GET /api/manager/requests`
- `GET /api/manager/events`
- `GET /api/manager/campaigns`

## Seguridad

El MVP usa JWT en `localStorage` por simplicidad local. Backend valida roles y ownership para `ARTIST`, `MANAGER` y `PLATFORM_ADMIN`; media tambien valida uploader o recurso asociado. Para produccion avanzada se recomienda migrar a cookies `httpOnly`, refresh tokens, rotacion de sesiones y proteccion CSRF.

## Troubleshooting

- Si Prisma no encuentra tipos, ejecuta `npm --workspace backend run build` o `npx prisma generate` dentro de `backend`.
- Si el frontend no conecta, revisa `frontend/.env` y `VITE_API_URL`.
- Si Cloudinary falla, valida las credenciales en `backend/.env`.
