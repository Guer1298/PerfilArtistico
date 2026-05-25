# Arquitectura

El proyecto es un monorepo npm con dos workspaces: `backend` y `frontend`.

## Backend

- `app.ts` configura Express, CORS, parsers, rutas y errores.
- `routes.ts` centraliza rutas bajo `/api`.
- Cada modulo tiene `routes`, `controller`, `service`, `repository`, `schemas` y `types`.
- Controladores traducen HTTP a servicios.
- Servicios contienen reglas de negocio, roles y ownership.
- Repositorios contienen acceso a Prisma.
- Middlewares gestionan auth, roles, ownership, validacion, activity logs, errores y 404.

Capas:

- Routes: componen middlewares y validaciones Zod.
- Controllers: leen `req`, llaman servicios y devuelven `successResponse`.
- Services: aplican reglas de negocio, ownership, roles y eventos de actividad.
- Repositories: encapsulan Prisma.
- Middlewares: auth JWT, roles, ownership, validacion, activity, error y 404.

## Autenticacion Y Permisos

- JWT se firma en backend y se envia como Bearer token.
- `authMiddleware` adjunta `req.user`.
- `requireRole` restringe por `FOLLOWER`, `ARTIST`, `MANAGER` y `PLATFORM_ADMIN`.
- `canManageArtistProfile` permite a `ARTIST` su propio perfil, a `MANAGER` artistas asignados y a `PLATFORM_ADMIN` todo.
- Media valida tanto uploader como ownership del recurso asociado para evitar adjuntar o borrar assets ajenos.

## Flujo Manager-Artista

- `ManagerArtist` asigna un manager a perfiles.
- `MANAGER` consume `/manager/artists`, `/manager/requests`, `/manager/events`, `/manager/campaigns` y `/manager/dashboard`.
- Las escrituras de manager pasan por ownership antes de actualizar artista, portafolio, servicios, eventos, campanas o solicitudes.

## Frontend

- SPA React con React Router.
- Axios centralizado en `src/lib/api.ts`.
- `AuthContext` mantiene usuario, token y permisos.
- `ProtectedRoute` y `RoleGuard` protegen paneles.
- Layout publico y layouts por rol.
- Hooks por dominio consumen endpoints reales con `VITE_API_URL`.
- Estados de loading, empty, error y unauthorized son componentes reutilizables.

## Decisiones

- PostgreSQL y Prisma sostienen relaciones, indices, soft delete y enums de dominio.
- Cloudinary queda aislado en `lib/cloudinary.ts` y `media`.
- El MVP usa `localStorage` para JWT; en produccion avanzada se recomienda cookies `httpOnly`, refresh tokens y proteccion CSRF.
- No hay dependencias funcionales con escuelas, academias, instructores, sedes, horarios ni clases de prueba.
