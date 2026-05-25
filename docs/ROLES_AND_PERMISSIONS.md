# Roles Y Permisos

- `VISITOR`: navegacion publica sin usuario persistido.
- `FOLLOWER`: sigue artistas, guarda favoritos, envia solicitudes y reseñas.
- `ARTIST`: administra su perfil, portafolio, servicios, experiencia, logros, formacion, redes, eventos, campanas y metricas.
- `MANAGER`: administra artistas asignados mediante `ManagerArtist`.
- `PLATFORM_ADMIN`: administra toda la plataforma.

Ownership:

- `ARTIST` solo gestiona su propio `ArtistProfile`.
- `MANAGER` solo gestiona perfiles asignados.
- `PLATFORM_ADMIN` omite restricciones de ownership.
