# API

Todas las rutas cuelgan de `/api` y usan el contrato uniforme:

```json
{ "ok": true, "message": "Mensaje", "data": {} }
```

Errores:

```json
{ "ok": false, "message": "Error", "errors": {} }
```

Autenticacion: enviar `Authorization: Bearer <token>` en rutas privadas.

## Auth

- `POST /auth/register` publico. Body: `{ "firstName": "Ana", "lastName": "Ruiz", "email": "ana@example.com", "password": "Password123!", "role": "ARTIST" }`. Roles publicos: `FOLLOWER`, `ARTIST`.
- `POST /auth/login` publico. Body: `{ "email": "artist@perfilartistico.com", "password": "Password123!" }`.
- `GET /auth/me` autenticado.
- `POST /auth/logout` autenticado.
- `PATCH /auth/change-password` autenticado.

## Artistas

- `GET /artists` publico, paginado y filtrable por busqueda, ciudad, pais, disciplina, tipo, verificado y destacado.
- `GET /artists/:slug` publico.
- `GET /admin/artists` `PLATFORM_ADMIN`.
- `POST /artists` `ARTIST`, `PLATFORM_ADMIN`.
- `PATCH /artists/:id` `ARTIST`, `MANAGER`, `PLATFORM_ADMIN` con ownership.
- `PATCH /artists/:id/status` `ARTIST`, `MANAGER`, `PLATFORM_ADMIN` con ownership.
- `PATCH /artists/:id/verify` `PLATFORM_ADMIN`.
- `PATCH /artists/:id/feature` `PLATFORM_ADMIN`.
- `DELETE /artists/:id` soft delete con ownership.

Regla: `ARTIST` administra solo su perfil, `MANAGER` solo artistas asignados y `PLATFORM_ADMIN` todos.

## Portafolio, Servicios Y Media

- `GET /portfolio` publico.
- `GET /artists/:artistId/portfolio` publico.
- `POST /artists/:artistId/portfolio` `ARTIST`, `MANAGER`, `PLATFORM_ADMIN` con ownership.
- `PATCH /portfolio/:id` con ownership.
- `PATCH /portfolio/:id/feature` con ownership.
- `PATCH /portfolio/reorder` con ownership.
- `DELETE /portfolio/:id` soft delete con ownership.
- `GET /artists/:artistId/services` publico.
- `POST /artists/:artistId/services` con ownership.
- `PATCH /services/:id` con ownership.
- `DELETE /services/:id` soft delete con ownership.
- `POST /media/upload` autenticado. La asociacion a artista, portafolio, evento, campana, oportunidad o articulo valida ownership.
- `GET /media` autenticado.
- `DELETE /media/:id` uploader, owner relacionado o `PLATFORM_ADMIN`.

## Solicitudes

- `POST /contact-requests` publico o autenticado.
- `POST /booking-requests` publico o autenticado.
- `POST /collaboration-requests` publico o autenticado.
- `GET /admin/requests` `PLATFORM_ADMIN`.
- `GET /artists/:artistId/requests` `ARTIST`, `MANAGER`, `PLATFORM_ADMIN` con ownership.
- `PATCH /admin/requests/:id/status` `PLATFORM_ADMIN`.
- `GET /manager/requests` `MANAGER`, solo artistas asignados.

## Oportunidades

- `GET /opportunities` publico, solo abiertas.
- `GET /opportunities/:slug` publico.
- `POST /opportunities` `PLATFORM_ADMIN`.
- `PATCH /opportunities/:id` `PLATFORM_ADMIN`.
- `PATCH /opportunities/:id/status` `PLATFORM_ADMIN`.
- `DELETE /opportunities/:id` `PLATFORM_ADMIN`.
- `POST /opportunities/:id/apply` `ARTIST`, `MANAGER`, `PLATFORM_ADMIN`; manager solo con artistas asignados.
- `GET /opportunities/:id/applications` `PLATFORM_ADMIN`.
- `PATCH /opportunity-applications/:id/status` `PLATFORM_ADMIN`.

## Eventos Y Campanas

- `GET /events` publico, solo publicados.
- `GET /events/:slug` publico.
- `POST /events` `ARTIST`, `MANAGER`, `PLATFORM_ADMIN`; no-admin queda como `ARTIST_EVENT` y no puede auto-destacar.
- `PATCH /events/:id` con ownership.
- `PATCH /events/:id/status` con ownership.
- `DELETE /events/:id` soft delete con ownership.
- `GET /manager/events` `MANAGER`, solo artistas asignados.
- `GET /campaigns` publico, solo activas.
- `GET /campaigns/:slug` publico.
- `POST /campaigns` `ARTIST`, `MANAGER`, `PLATFORM_ADMIN`; no-admin no puede auto-destacar.
- `PATCH /campaigns/:id` con ownership.
- `PATCH /campaigns/:id/status` con ownership.
- `DELETE /campaigns/:id` soft delete con ownership.
- `GET /manager/campaigns` `MANAGER`, solo artistas asignados.

## Reviews, Follows, Favorites Y Reportes

- `POST /artists/:artistId/follow` `FOLLOWER`.
- `DELETE /artists/:artistId/follow` `FOLLOWER`.
- `GET /me/follows` `FOLLOWER`.
- `POST /artists/:artistId/favorite` `FOLLOWER`.
- `DELETE /artists/:artistId/favorite` `FOLLOWER`.
- `GET /me/favorites` `FOLLOWER`.
- `GET /artists/:artistId/reviews` publico.
- `POST /artists/:artistId/reviews` `FOLLOWER`.
- `PATCH /reviews/:id` reviewer o `PLATFORM_ADMIN`.
- `DELETE /reviews/:id` reviewer o `PLATFORM_ADMIN`.
- `POST /reports` usuario autenticado.
- `GET /admin/reports` `PLATFORM_ADMIN`.
- `PATCH /admin/reports/:id/status` `PLATFORM_ADMIN`.

## Dashboards Y Catalogo

- `GET /home` publico.
- `GET /catalog/search` publico.
- `GET /catalog/featured` publico.
- `GET /catalog/trending` publico.
- `GET /admin/dashboard` `PLATFORM_ADMIN`.
- `GET /admin/dashboard/platform` `PLATFORM_ADMIN`.
- `GET /artist/dashboard` `ARTIST`.
- `GET /manager/dashboard` `MANAGER`.

Errores comunes: `401` token ausente o expirado, `403` rol u ownership insuficiente, `404` recurso no encontrado, `409` duplicados como follow/favorite/review, `422` validacion Zod.
