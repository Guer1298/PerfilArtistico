# Frontend Guide

El frontend es una SPA React/Vite con Tailwind y React Router.

Puntos clave:

- `src/lib/api.ts` centraliza Axios y `VITE_API_URL`.
- El interceptor agrega `Authorization: Bearer`.
- El interceptor 401 limpia sesion.
- `AuthContext` expone `login`, `logout`, `refreshMe`, `isAuthenticated` y `hasRole`.
- `ProtectedRoute` protege autenticacion.
- `RoleGuard` protege roles.
- Los hooks de dominio consumen API real.

Rutas publicas: home, artistas, portafolio, oportunidades, eventos, campanas, articulos, login y registro.

Rutas protegidas: `/admin`, `/artist`, `/manager`, `/me`.
