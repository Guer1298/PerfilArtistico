# Backend Guide

El backend usa Express y TypeScript con arquitectura modular.

Reglas:

- Controladores solo manejan `req/res`.
- Servicios contienen negocio.
- Repositorios contienen Prisma.
- Zod valida body, params y query.
- JWT protege rutas privadas.
- `requireRole` valida roles.
- `canManageArtistProfile` valida ownership y manager asignado.
- `errorMiddleware` normaliza errores.
- Todas las respuestas usan contrato uniforme.

Comandos:

```bash
npm --workspace backend run dev
npm --workspace backend run build
npm --workspace backend run seed
npm --workspace backend run test
```
