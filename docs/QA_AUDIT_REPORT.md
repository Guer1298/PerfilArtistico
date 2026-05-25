# QA Audit Report — PerfilArtístico

Fecha de auditoría: 2026-05-24  
Auditoría realizada sobre el proyecto local `perfilartistico-platform`.

## 1. Resumen ejecutivo

PerfilArtístico tiene una base técnica sólida para un MVP avanzado: monorepo con workspaces, backend Express/TypeScript modular, Prisma/PostgreSQL, seed realista, autenticación JWT, roles, ownership, frontend React/Vite y documentación base. La compilación, lint, Prisma validate, migración, seed y suite de integración pasaron cuando se ejecutaron con `DATABASE_URL`.

Estado para demo: **apto para demo controlada con datos locales**, siempre que se libere espacio en disco y se use una configuración local estable de puertos. La API respondió correctamente en `4100`, los usuarios demo iniciaron sesión y los endpoints públicos principales cargaron datos reales.

Estado para producción: **no listo todavía**. Faltan hardening de seguridad, rate limiting, headers HTTP, validación robusta de media/upload, rewrites para Vercel SPA, cobertura de pruebas más amplia y paneles frontend con operaciones reales de administración/CRUD.

Riesgos principales:

- El filesystem local está al 100% y bloqueó `npm run dev:frontend` con `ENOSPC`.
- `PATCH /api/artists/:id` acepta `status` desde el schema general de actualización, permitiendo que `ARTIST` o `MANAGER` modifiquen estado por ruta no especializada.
- Los paneles `ARTIST`, `MANAGER` y `PLATFORM_ADMIN` existen y están protegidos, pero varias pantallas son genéricas o de solo lectura.
- No existe `frontend/vercel.json` ni `_redirects`, aunque la documentación lo exige para SPA routing en Vercel.
- Seguridad MVP correcta en auth/ownership, pero sin rate limiting, Helmet/security headers, límites específicos por endpoint ni sanitización avanzada.

Recomendación general: ejecutar una ronda de corrección enfocada en permisos finos, deploy readiness y UI operativa antes de demo pública. Para producción, agregar hardening de seguridad, observabilidad, pruebas E2E y flujos CRUD completos.

## 2. Resultado de comandos ejecutados

| Comando | Resultado | Observaciones |
|---|---:|---|
| `pwd` | OK | Ruta confirmada: `/Users/anamaria/Desktop/AppWebComidas/Artistas/perfilartistico-platform`. |
| `npm install` | OK | `added 1 package in 596ms`. No falló instalación. |
| `npm run lint` | OK | Backend y frontend ejecutan `tsc --noEmit`. Sin errores de TypeScript. |
| `npm run build` | OK | Backend generó Prisma Client y `tsc`; frontend `vite build` completó. Warning de Prisma por `package.json#prisma` deprecated. |
| `npm run prisma:migrate` | OK con DB real | Primer intento en sandbox falló con `Schema engine error`; reejecutado con permisos y DB local: `Already in sync, no schema change or pending migration was found`. |
| `npm --workspace backend exec prisma validate` | OK | Schema válido. Warning de deprecación de config Prisma. |
| `npm run seed` | OK | `Seed completado para PerfilArtistico.` |
| `npm run test` | OK | `src/__tests__/platform.test.ts` pasó: 12 tests, 1 archivo. Supertest no abrió puerto. |
| `npm run dev:backend` | Falla por entorno | `EADDRINUSE: address already in use :::4100`; ya había un `node` escuchando en `4100`. |
| `GET /api/health` | OK | HTTP 200, contrato uniforme `{ ok: true, message, data }`. |
| `POST /api/auth/login` demos | OK | `platform`, `artist`, `manager`, `follower` respondieron 200 con token. |
| `GET /api/home` | OK | HTTP 200; devolvió artistas, categorías, oportunidades, eventos, campañas. |
| `GET /api/artists` | OK | HTTP 200; `total=8`. |
| `GET /api/artists/:slug` | OK | HTTP 200 para slug público obtenido de `/artists`. |
| `GET /api/portfolio` | OK | HTTP 200; cargó items públicos. |
| `GET /api/opportunities` | OK | HTTP 200; cargó 6 oportunidades abiertas. |
| `GET /api/events` | OK | HTTP 200; cargó eventos publicados. |
| `GET /api/campaigns` | OK | HTTP 200; cargó campañas activas. |
| `GET /api/admin/dashboard` admin | OK | HTTP 200 con token `PLATFORM_ADMIN`. |
| `GET /api/artist/dashboard` artist | OK | HTTP 200 con token `ARTIST`. |
| `GET /api/manager/dashboard` manager | OK | HTTP 200 con token `MANAGER`. |
| `GET /api/manager/artists` manager | OK | HTTP 200 con token `MANAGER`. |
| `GET /api/admin/dashboard` follower | OK esperado | HTTP 403. Permiso bloqueado. |
| `npm run dev:frontend -- --host 127.0.0.1` | Parcial / falla de uso | El script raíz pasó argumentos como `vite 127.0.0.1`, levantó 5174 pero respondió 404. |
| `cd frontend && npm run dev -- --host 127.0.0.1 --port 5175` | OK | Servidor Vite respondió HTTP 200. |
| `npm run dev:frontend` | Falla por entorno | `ENOSPC: no space left on device` escribiendo en `frontend/node_modules/.vite-temp`. |
| `df -h .` | Riesgo alto | `/System/Volumes/Data` al 100%, solo `104Mi` libres. |
| `git status --short` | No verificable por Git | El directorio no contiene `.git`; no se pudo auditar diff por control de versiones. |

## 3. Estado general por área

| Área | Estado | Calificación | Comentario |
|---|---|---:|---|
| Backend | Bueno con hallazgos | 8/10 | Modular, tipado, con servicios/repositorios y ownership. Requiere hardening de seguridad y ajuste de status en artistas. |
| Frontend | Funcional parcial | 6.5/10 | Rutas, layouts, hooks y estados base existen. Paneles protegidos son genéricos y faltan mutaciones reales. |
| Base de datos | Buena | 8/10 | PostgreSQL/Prisma funcional. Índices razonables; faltan algunos índices relacionales y cautelas de seed. |
| Prisma | Bueno | 8/10 | Schema válido y alineado con dominio artístico. Warning por configuración deprecated. |
| Auth | Bueno | 8/10 | JWT, bcrypt, `/me`, login demo y ocultamiento de password correctos. |
| Roles | Bueno | 8/10 | Rutas sensibles usan `authMiddleware` y `requireRole`; frontend también protege por rol. |
| Ownership | Bueno con riesgo puntual | 7.5/10 | `canManageArtistProfile` cubre ARTIST/MANAGER/ADMIN; riesgo por `status` en update general de artista. |
| Seguridad | MVP básico | 6/10 | Faltan Helmet, rate limit, sanitización avanzada, upload validation y políticas de producción. |
| UI/UX | Correcta para demo interna | 6.5/10 | Home mejorada y listados legibles; dashboards y CRUD necesitan más producto real. |
| Accesibilidad | Parcial | 6/10 | Hay labels, skip links y focus visible; hay HTML inválido por `Link` + `Button` y gaps en diálogos/toasts. |
| Responsive | Parcial | 6.5/10 | Clases responsive presentes. No se verificó visualmente en navegador por limitación de entorno/espacio. |
| Testing | Básico-integración | 6.5/10 | 12 tests pasan con DB. Faltan tests de media, status bypass, admin mutations, dashboard y frontend/E2E. |
| Documentación | Parcialmente actualizada | 6.5/10 | Existen documentos clave; varios son muy cortos o tienen discrepancias con seed/API. |
| Deploy readiness | Parcial | 5.5/10 | Railway/Vercel documentados, pero faltan rewrites reales, CORS multi-origen y comandos/config específicos. |

## 4. Hallazgos críticos

No se detectaron hallazgos críticos de alcance. La búsqueda de términos y módulos prohibidos no encontró rutas, modelos ni componentes funcionales relacionados con escuelas, academias, programas educativos, instructores, sedes, horarios o clases de prueba.

Nota: existen referencias negativas/documentales en `README.md`, `docs/PRODUCT_SCOPE.md`, `docs/ARCHITECTURE.md` y `docs/SMOKE_TEST.md` para declarar exclusiones del producto. El modelo `Education` representa formación/trayectoria del artista y está dentro del alcance solicitado.

## 5. Hallazgos altos

### QA-ALTO-001 — `PATCH /artists/:id` permite modificar `status` desde la actualización general

- Severidad: Alta
- Archivo/ruta afectada: `backend/src/modules/artists/artists.schemas.ts:27`, `backend/src/modules/artists/artists.schemas.ts:47`, `backend/src/modules/artists/artists.service.ts:102`
- Descripción: `createArtistSchema` incluye `status` y `updateArtistSchema` se deriva de él con `.partial()`. La ruta general `PATCH /artists/:id` llama `artistsService.update` y no filtra `status`; solo valida ownership.
- Impacto: Un `ARTIST` sobre su perfil o un `MANAGER` sobre artista asignado puede cambiar estado por una ruta que no aplica la política específica de `updateStatus`. Esto debilita el control fino de publicación/suspensión.
- Evidencia: `updateArtistSchema = createArtistSchema.omit({ ownerId: true }).partial()` mantiene `status`; `artistsService.update` ejecuta `artistsRepository.update(id, input)`.
- Recomendación: excluir `status` de `updateArtistSchema` y permitirlo solo en `PATCH /artists/:id/status`; si solo admin puede suspender, codificarlo allí y agregar tests.
- Prioridad: P0 antes de demo pública.

### QA-ALTO-002 — Paneles protegidos existen, pero varias pantallas no ejecutan operaciones reales

- Severidad: Alta
- Archivo/ruta afectada: `frontend/src/pages/ArtistWorkspacePage.tsx:20`, `frontend/src/pages/ArtistWorkspacePage.tsx:61`, `frontend/src/pages/ResourceTablePage.tsx:30`, `frontend/src/App.tsx:121`
- Descripción: las secciones de artista se renderizan con un formulario genérico; el botón `Guardar cambios` es `type="button"` y no tiene handler/API call. Admin/manager usan `ResourceTablePage` de solo lectura sin acciones de verificar, destacar, archivar, cambiar estado o asignar.
- Impacto: La navegación protegida existe, pero el usuario no puede completar flujos clave de gestión desde la UI.
- Evidencia: `ArtistWorkspacePage` muestra microcopy de guardado vía API, pero no llama hooks ni `api`. `ResourceTablePage` solo lee endpoint y pinta una tabla.
- Recomendación: reemplazar pantallas genéricas por componentes por dominio o agregar acciones reales con mutaciones, validaciones y estados de feedback.
- Prioridad: P0 para demo pública orientada a producto.

### QA-ALTO-003 — Falta configuración real de rewrites para Vercel SPA

- Severidad: Alta
- Archivo/ruta afectada: `frontend/vercel.json`, `frontend/public/_redirects`
- Descripción: `docs/DEPLOYMENT.md` indica crear `_redirects` o `vercel.json`, pero ningún archivo existe.
- Impacto: En Vercel, rutas profundas como `/artists/:slug`, `/admin/dashboard` o `/manager/artists` pueden fallar al refrescar o abrir directamente.
- Evidencia: búsqueda de `vercel.json`, `_redirects`, `railway.json`, `Procfile`, `Dockerfile` no devolvió archivos.
- Recomendación: agregar `frontend/vercel.json` con rewrite `/(.*)` a `/index.html`, o configurar rewrites desde Vercel.
- Prioridad: P0 antes de deploy Vercel.

### QA-ALTO-004 — Entorno local sin espacio bloquea el dev server frontend

- Severidad: Alta
- Archivo/ruta afectada: entorno local, no código fuente
- Descripción: `npm run dev:frontend` falló con `ENOSPC: no space left on device` al crear archivo temporal de Vite.
- Impacto: bloquea validación manual local, revisión responsive y continuidad de desarrollo.
- Evidencia: `df -h .` reportó `/System/Volumes/Data` al 100% con `104Mi` libres.
- Recomendación: liberar espacio antes de nuevas pruebas; limpiar caches/builds antiguos fuera de esta auditoría con autorización explícita.
- Prioridad: P0 operativo.

### QA-ALTO-005 — Seguridad MVP sin rate limiting ni headers defensivos

- Severidad: Alta
- Archivo/ruta afectada: `backend/src/app.ts:12`, `backend/src/app.ts:18`, `backend/src/modules/analytics/analytics.routes.ts:9`
- Descripción: el backend no configura Helmet/security headers ni rate limiting en login, registro, solicitudes públicas o analytics.
- Impacto: exposición a brute force, spam de solicitudes, spam de analytics y falta de cabeceras básicas de protección.
- Evidencia: `app.ts` usa CORS, JSON parser y Morgan, pero no Helmet/rate-limit. Analytics usa `optionalAuthMiddleware`.
- Recomendación: agregar `helmet`, `express-rate-limit` por perfil de endpoint, límites de JSON por ruta y estrategia anti-spam.
- Prioridad: P1 antes de producción; P0 si demo pública recibe tráfico externo.

## 6. Hallazgos medios

### QA-MEDIO-001 — Media upload tiene fallback seguro, pero validación de archivo insuficiente

- Severidad: Media
- Archivo/ruta afectada: `backend/src/modules/media/media.schemas.ts:4`, `backend/src/modules/media/media.service.ts:74`, `backend/src/lib/cloudinary.ts`
- Descripción: el endpoint espera `file` como string y valida longitud mínima; no valida MIME real, tamaño por tipo, extensión, firma, ni multipart. El fallback 503 sin Cloudinary es correcto.
- Impacto: riesgo de abuso de payload, errores de UX y carga de archivos no esperados.
- Evidencia: `uploadMediaSchema` usa `file: z.string().min(8)` y `resourceType` libre entre `image/video/raw/auto`.
- Recomendación: definir contrato explícito: upload firmado directo a Cloudinary o multipart con `multer`, whitelist MIME, tamaño por tipo y scanning opcional.
- Prioridad: P1.

### QA-MEDIO-002 — Documentación de Cloudinary no coincide con API actual

- Severidad: Media
- Archivo/ruta afectada: `docs/SMOKE_TEST.md:206`
- Descripción: el smoke test usa `curl -F "file=@/tmp/test.jpg"`, pero el backend valida JSON `{ file: string, mediaType, ... }`.
- Impacto: un QA manual seguirá una instrucción que no pasa por la validación actual.
- Evidencia: `media.schemas.ts` no define multipart.
- Recomendación: actualizar smoke test según contrato real o implementar multipart.
- Prioridad: P1.

### QA-MEDIO-003 — Portfolio público no consume query string en paginación

- Severidad: Media
- Archivo/ruta afectada: `frontend/src/pages/PortfolioPage.tsx:22`, `frontend/src/hooks/usePortfolio.ts:4`
- Descripción: `goPage` actualiza `?page=`, pero `usePortfolio()` siempre consulta `"/portfolio"` sin `location.search`.
- Impacto: la paginación puede cambiar la URL sin recargar datos de la página seleccionada.
- Evidencia: `usePortfolio` no acepta argumentos ni key dependiente de búsqueda.
- Recomendación: cambiar hook a `usePortfolio(search)` y usar endpoint `/portfolio${search}`.
- Prioridad: P1.

### QA-MEDIO-004 — HTML inválido por anidar `Button` dentro de `Link`

- Severidad: Media
- Archivo/ruta afectada: `frontend/src/components/layout/PublicLayout.tsx:71`, `frontend/src/components/layout/PublicLayout.tsx:78`, `frontend/src/components/layout/PublicLayout.tsx:126`, `frontend/src/components/layout/PublicLayout.tsx:133`
- Descripción: varias acciones renderizan `<Link><Button /></Link>`, generando control interactivo dentro de otro control interactivo.
- Impacto: problemas de accesibilidad, navegación por teclado y validación HTML.
- Evidencia: enlaces de login/register/mi panel usan botón anidado.
- Recomendación: usar `Link` estilizado como botón o permitir `Button asChild` si se adopta patrón.
- Prioridad: P1.

### QA-MEDIO-005 — CORS limitado a un único origen

- Severidad: Media
- Archivo/ruta afectada: `backend/src/app.ts:12`, `backend/src/config.ts:15`
- Descripción: `cors({ origin: config.frontendUrl })` solo acepta un origen exacto.
- Impacto: previews de Vercel, dominios staging o dominios alternos fallarán por CORS.
- Evidencia: `FRONTEND_URL` es string único.
- Recomendación: soportar lista separada por coma `FRONTEND_URLS` o función de allowlist por entorno.
- Prioridad: P1 para deploy con previews.

### QA-MEDIO-006 — Seed destructivo sin guard de entorno

- Severidad: Media
- Archivo/ruta afectada: `backend/prisma/seed.ts:11`, `backend/prisma/seed.ts:43`
- Descripción: `clearDatabase()` ejecuta `deleteMany()` sobre todas las tablas al iniciar seed.
- Impacto: peligroso si se corre contra una DB no local o staging con datos relevantes.
- Evidencia: `await clearDatabase()` al inicio de `main()`.
- Recomendación: bloquear seed en `NODE_ENV=production`, requerir `ALLOW_DESTRUCTIVE_SEED=true` o confirmar base demo.
- Prioridad: P1.

### QA-MEDIO-007 — Tests pasan, pero cobertura de permisos críticos todavía es limitada

- Severidad: Media
- Archivo/ruta afectada: `backend/src/__tests__/platform.test.ts`
- Descripción: hay 12 tests de smoke/integración; cubren login, `/me`, listados, ownership básico, manager y acciones principales. No cubren status bypass, media upload fallback, reportes, admin mutations, notifications, dashboard granular ni frontend.
- Impacto: regresiones de permisos y UI pueden escapar.
- Evidencia: un solo archivo de tests con 12 casos.
- Recomendación: agregar suites por módulo y tests negativos específicos para `status`, media, reports, admin actions, manager apply y frontend E2E.
- Prioridad: P1.

### QA-MEDIO-008 — Frontend tiene filtros públicos incompletos frente al backend

- Severidad: Media
- Archivo/ruta afectada: `frontend/src/pages/ArtistsPage.tsx:26`, `backend/src/modules/artists/artists.schemas.ts:12`
- Descripción: backend soporta disciplina, ciudad, país, tipo, status, verified, featured, availability y sort. UI solo expone búsqueda, ciudad y tipo.
- Impacto: experiencia de catálogo menos potente de lo esperado.
- Evidencia: `ArtistsPage` maneja `search`, `city`, `artistType`.
- Recomendación: agregar filtros accesibles para disciplina, país, verificado, destacado, disponibilidad y ordenamiento.
- Prioridad: P2.

### QA-MEDIO-009 — Dashboard manager muestra métrica no respaldada por API

- Severidad: Media
- Archivo/ruta afectada: `frontend/src/pages/PanelDashboardPage.tsx:37`
- Descripción: `managerStats` incluye `portfolio`, pero el endpoint manager dashboard validado retorna totales de artistas, solicitudes, eventos, campañas y artistas.
- Impacto: puede mostrar cero o dato engañoso.
- Evidencia: `key: "portfolio"` en manager stats.
- Recomendación: alinear contrato del dashboard manager o cambiar la card a `totalCampaigns`.
- Prioridad: P2.

### QA-MEDIO-010 — Algunas imágenes seed usan IDs de Unsplash probablemente inválidos

- Severidad: Media
- Archivo/ruta afectada: `backend/prisma/seed.ts:265`, `backend/prisma/seed.ts:337`, `backend/prisma/seed.ts:338`, `backend/prisma/seed.ts:392`
- Descripción: se construyen URLs como `photo-${1510000000000 + index}` y similares.
- Impacto: riesgo de imágenes rotas en home, cards y portafolio.
- Evidencia: URLs generadas aritméticamente, no IDs reales de Unsplash.
- Recomendación: usar URLs reales validadas o assets propios.
- Prioridad: P2.

### QA-MEDIO-011 — Menú mobile de dashboard usa `dialog`, pero no tiene focus trap ni Escape

- Severidad: Media
- Archivo/ruta afectada: `frontend/src/components/layout/DashboardLayout.tsx:98`
- Descripción: overlay mobile se marca como `role="dialog" aria-modal="true"`, pero no atrapa foco ni cierra con Escape.
- Impacto: incumplimiento parcial WCAG en navegación móvil por teclado.
- Evidencia: no hay listener Escape ni gestión de foco en `DashboardLayout`.
- Recomendación: reutilizar el componente `Modal` existente o agregar foco inicial, trap y Escape.
- Prioridad: P2.

### QA-MEDIO-012 — Configuración Prisma usa formato deprecated

- Severidad: Media
- Archivo/ruta afectada: `backend/package.json`
- Descripción: Prisma advierte que `package.json#prisma` será removido en Prisma 7.
- Impacto: deuda de upgrade; puede romperse al actualizar Prisma.
- Evidencia: warnings en `build`, `test`, `migrate` y `validate`.
- Recomendación: migrar seed/config a `prisma.config.ts`.
- Prioridad: P2.

## 7. Hallazgos bajos

### QA-BAJO-001 — `server.ts` no maneja error de listen

- Severidad: Baja
- Archivo/ruta afectada: `backend/src/server.ts:5`
- Descripción: `app.listen` no registra handler de error para puerto ocupado.
- Impacto: el proceso cae con stack trace sin mensaje operacional claro.
- Evidencia: `npm run dev:backend` arrojó `EADDRINUSE`.
- Recomendación: capturar `server.on("error")` y mostrar acción sugerida.
- Prioridad: P3.

### QA-BAJO-002 — Fallback de Axios apunta a puerto 4000

- Severidad: Baja
- Archivo/ruta afectada: `frontend/src/lib/api.ts:5`
- Descripción: fallback `http://localhost:4000/api` puede no coincidir con el `.env` local actual en `4100`.
- Impacto: errores de conexión si falta `frontend/.env`.
- Evidencia: README explica `PORT=4100`; el fallback conserva `4000`.
- Recomendación: documentar como obligatorio o alinear fallback a la configuración local esperada.
- Prioridad: P3.

### QA-BAJO-003 — Documentación parcial y algunos documentos muy cortos

- Severidad: Baja
- Archivo/ruta afectada: `docs/ROLES_AND_PERMISSIONS.md`, `docs/PRODUCT_SCOPE.md`, `docs/FRONTEND_GUIDE.md`, `docs/BACKEND_GUIDE.md`
- Descripción: existen los documentos, pero algunos son resúmenes mínimos.
- Impacto: onboarding limitado para equipo externo.
- Evidencia: `ROLES_AND_PERMISSIONS.md` tiene 13 líneas, `PRODUCT_SCOPE.md` 7 líneas.
- Recomendación: ampliar matrices, flujos y ejemplos.
- Prioridad: P3.

### QA-BAJO-004 — Ruta `dashboardRoutes.get("/manager")` no parece montada

- Severidad: Baja
- Archivo/ruta afectada: `backend/src/modules/dashboard/dashboard.routes.ts:13`, `backend/src/routes.ts`
- Descripción: se declara `dashboardRoutes.get("/manager")`, pero el router general montado usa `managerRoutes` para `/manager/dashboard`.
- Impacto: código muerto/confuso.
- Evidencia: `routes.ts` importa y monta `adminDashboardRoutes`, `artistDashboardRoutes` y `managerRoutes`.
- Recomendación: eliminar router no usado o montarlo explícitamente si aplica.
- Prioridad: P3.

### QA-BAJO-005 — Documentación de seed no coincide con datos reales

- Severidad: Baja
- Archivo/ruta afectada: `docs/SMOKE_TEST.md:64`, `backend/prisma/seed.ts:120`
- Descripción: Smoke test dice 8 categorías; seed crea 4 categorías.
- Impacto: validaciones manuales confusas.
- Evidencia: `categories` en seed contiene 4 entradas.
- Recomendación: corregir conteos esperados del smoke test.
- Prioridad: P3.

## 8. Hallazgos informativos

### QA-INFO-001 — No hay alcance prohibido funcional

- Severidad: Informativa
- Archivo/ruta afectada: proyecto completo
- Descripción: la búsqueda de conceptos prohibidos solo encontró exclusiones documentales y un falso positivo en `useDefineForClassFields`.
- Impacto: el producto mantiene foco en artistas, portafolio, managers, oportunidades, eventos, campañas y comunidad.
- Evidencia: no hay modelos/rutas/módulos funcionales de dominios excluidos.
- Recomendación: mantener guardrails en `PRODUCT_SCOPE.md` y revisar en cada PR.
- Prioridad: Continua.

### QA-INFO-002 — Supertest está correctamente configurado sin conflicto de puerto

- Severidad: Informativa
- Archivo/ruta afectada: `backend/src/__tests__/platform.test.ts:3`
- Descripción: tests importan `app` y no `server.ts`.
- Impacto: los tests no hacen `listen`, por tanto no chocan con puertos.
- Evidencia: `npm run test` pasó aunque había proceso escuchando en `4100`.
- Recomendación: mantener esta separación.
- Prioridad: Continua.

### QA-INFO-003 — Cloudinary falla de forma segura sin credenciales

- Severidad: Informativa
- Archivo/ruta afectada: `backend/src/lib/cloudinary.ts`
- Descripción: sin credenciales, upload responde con error controlado 503.
- Impacto: el MVP puede correr sin Cloudinary localmente, excepto subida real.
- Recomendación: conservar el fallback y mejorar contrato de subida.
- Prioridad: Continua.

## 9. Matriz de permisos

| Recurso | Acción | FOLLOWER | ARTIST | MANAGER | PLATFORM_ADMIN | Observaciones |
|---|---:|---:|---:|---:|---:|---|
| Auth | Register/Login | Sí | Sí | No público | Seed | Registro público limitado a `FOLLOWER` y `ARTIST`. |
| Users | Listar/editar usuarios | No | No | No | Sí | `usersRoutes.use(authMiddleware, requireRole("PLATFORM_ADMIN"))`. |
| Artists público | Listar/ver detalle | Sí | Sí | Sí | Sí | Público con optional auth en detalle. |
| ArtistProfile | Crear perfil | No | Sí | No | Sí | Manager no crea perfiles. |
| ArtistProfile | Editar perfil propio/asignado | No | Solo propio | Solo asignado | Sí | Ownership correcto; revisar `status` en update general. |
| ArtistProfile | Verificar/destacar | No | No | No | Sí | Rutas `verify` y `feature` solo admin. |
| Portfolio | Ver público | Sí | Sí | Sí | Sí | Endpoint público. |
| Portfolio | Crear/editar/eliminar | No | Solo propio | Solo asignado | Sí | Ownership por `canManageArtistProfile`. |
| Services | Ver activos | Sí | Sí | Sí | Sí | Servicios públicos activos. |
| Services | CRUD | No | Solo propio | Solo asignado | Sí | Ownership aplicado en service. |
| Experience/Achievement/Education/SocialLinks | CRUD | No | Solo propio | Solo asignado | Sí | Dentro de perfil profesional del artista. |
| Requests | Crear contacto/booking/colaboración | Sí público | Sí | Sí | Sí | Optional auth permite visitante con datos. |
| Requests | Ver por artista | No | Solo propio | Solo asignado | Sí | Validado en requests service. |
| Requests | Cambiar estado global | No | No | No | Sí | `/admin/requests/:id/status`. |
| Opportunities | Ver abiertas | Sí | Sí | Sí | Sí | Público. |
| Opportunities | Crear/editar global | No | No | No | Sí | Solo admin. |
| Opportunities | Aplicar | No | Sí propio | Sí asignado | Sí | Manager requiere artista asignado. |
| Events | Ver publicados | Sí | Sí | Sí | Sí | Público. |
| Events | Crear/editar | No | Propios | Asignados | Sí | No-admin forzado a `ARTIST_EVENT` y no destacado. |
| Campaigns | Ver activas | Sí | Sí | Sí | Sí | Público. |
| Campaigns | Crear/editar | No | Propias | Asignadas | Sí | Ownership aplicado. |
| Follows/Favorites | Crear/eliminar | Sí autenticado | No | No | No | Rutas requieren `FOLLOWER`; admin puede listar `/me` según código. |
| Reviews | Crear | Sí autenticado | No | No | No | Solo `FOLLOWER`. |
| Reviews | Moderar | No | Autor solo update/delete propio si aplica | No | Sí | Service valida owner/admin. |
| Reports | Crear | Sí autenticado | Sí | Sí | Sí | Cualquier usuario autenticado. |
| Reports | Gestionar | No | No | No | Sí | Admin routes. |
| Media | Upload/list/delete | No | Propio | Asignado | Sí | Falta validación robusta de archivo. |
| Admin dashboard | Ver | No | No | No | Sí | Validado con follower 403 y admin 200. |
| Artist dashboard | Ver | No | Sí | No | No | RoleGuard y backend rol `ARTIST`. |
| Manager dashboard | Ver | No | No | Sí | No | Validado con token manager. |

## 10. Matriz de seguridad

| Riesgo | Severidad | Estado actual | Evidencia | Recomendación |
|---|---|---|---|---|
| Password hashing | Baja | Correcto | bcrypt salt rounds 12 | Mantener y considerar políticas de complejidad. |
| JWT secret | Media | Requerido solo en producción | `config.ts` permite fallback dev | Validar `JWT_SECRET` también en staging y longitud mínima. |
| JWT en localStorage | Media | MVP aceptable | `frontend/src/lib/auth.ts` | Producción: cookies httpOnly, refresh tokens, rotación y CSRF si aplica. |
| Exposición de password | Baja | Controlado | tests verifican ausencia de `passwordHash` | Mantener serializers seguros. |
| Rate limiting | Alta | Ausente | no `express-rate-limit` | Agregar límites por login/register/requests/analytics/media. |
| Security headers | Media | Ausentes | no Helmet en `app.ts` | Agregar Helmet con CSP ajustada a Vite/API. |
| CORS | Media | Single origin | `origin: config.frontendUrl` | Allowlist multi-entorno. |
| Upload validation | Media | Insuficiente | `file: string().min(8)` | MIME whitelist, tamaño, scanning y contrato explícito. |
| IDOR Artist | Baja | Mitigado | tests y ownership service | Agregar tests por cada módulo. |
| IDOR Manager | Baja | Mitigado | tests manager non-assigned 403 | Agregar tests de apply/media/events/campaigns con no asignado. |
| Status bypass profile | Alta | Riesgo confirmado por código | `updateArtistSchema` mantiene `status` | Sacar `status` del update general. |
| Internal errors | Baja | Controlado | error middleware | Mantener ocultamiento en producción. |
| Seed destructivo | Media | Riesgo operativo | `clearDatabase()` | Guard de entorno. |
| Analytics spam | Media | Público con optional auth | `/analytics/events` | Rate limit, deduplicación y validación target. |
| Logs sensibles | Baja | No se observó fuga crítica | Morgan dev | Desactivar detalles en producción y estructurar logs. |

## 11. Auditoría frontend

Fortalezas:

- React/Vite/TypeScript compilan sin errores.
- `api.ts` centraliza Axios y usa `VITE_API_URL`.
- Interceptor 401 limpia token y emite evento global.
- `AuthContext`, `ProtectedRoute` y `RoleGuard` protegen rutas por rol.
- Home, artistas, detalle, portafolio, oportunidades, eventos, campañas y artículos consumen API real.
- Componentes UI reutilizables existen: `Button`, `Input`, `Select`, `Textarea`, `Card`, `Table`, `Pagination`, `Modal`, `Toast`, `Skeleton`, `EmptyState`, `ErrorState`.

Hallazgos:

- Los paneles protegidos son principalmente lectura/formularios genéricos; faltan mutaciones reales para CRUD.
- `PortfolioPage` cambia URL de paginación pero el hook no usa query string.
- `ArtistsPage` no expone todos los filtros soportados por backend.
- `PublicLayout` anida botones dentro de enlaces.
- `DashboardLayout` mobile no implementa focus trap/Escape pese a `role="dialog"`.
- `PanelDashboardPage` tiene una métrica manager no alineada con API.
- No hay pruebas frontend ni E2E.
- No se pudo hacer verificación visual automática completa por `ENOSPC`; requiere prueba manual tras liberar espacio.

## 12. Auditoría backend

Fortalezas:

- Arquitectura modular consistente: rutas, controllers, services, repositories, schemas y types por módulo.
- Controllers delegan en services y usan contrato uniforme.
- Zod valida body/params/query en rutas relevantes.
- Auth JWT + bcrypt implementado correctamente para MVP.
- `authMiddleware`, `requireRole` y `canManageArtistProfile` cubren permisos centrales.
- Prisma schema cubre usuarios, perfiles, portafolio, media, servicios, formación artística, managers, solicitudes, oportunidades, eventos, campañas, artículos, reviews, follows, favorites, analytics, notifications, activity logs y reports.
- Supertest usa `app` sin abrir puerto.
- Cloudinary tiene fallback controlado si faltan credenciales.

Hallazgos:

- `PATCH /artists/:id` acepta `status` por schema general.
- Falta rate limiting y Helmet.
- Media upload requiere validación más estricta.
- Seed es destructivo sin guard.
- `server.ts` no maneja errores operacionales de listen.
- CORS de un solo origen limita previews/deploys.
- Algunos índices relacionales pueden mejorar en `MediaAsset`, `Experience`, `Achievement`, `Education` y `SocialLink` para consultas por artista.
- `InteractionEvent` no tiene `deletedAt`, aunque como evento histórico puede ser una decisión válida.

## 13. Auditoría UI/UX

| Área | Evaluación | Problema | Recomendación | Prioridad |
|---|---|---|---|---|
| Home | Buena | Hero claro, buscador y secciones de descubrimiento. | Mantener; validar imágenes reales y contraste final en navegador. | P2 |
| Listado de artistas | Correcto | Filtros incompletos frente al contrato. | Agregar filtros avanzados y ordenamiento. | P2 |
| Detalle artista | Correcto | Requiere prueba visual manual y validación de CTAs. | Verificar botones follow/favorite/contact con API real. | P2 |
| Portafolio | Parcial | Paginación no consulta página seleccionada. | Corregir hook con query string. | P1 |
| Oportunidades/Eventos/Campañas | Correcto básico | Menos filtros y acciones que el alcance esperado. | Añadir filtros y empty/error states más contextuales. | P2 |
| Login/Register | Funcional | Demo credentials útiles, pero revisar exposición en producción. | Ocultar credenciales demo por env o entorno. | P2 |
| Panel Artist | Parcial | Formulario genérico sin guardado real. | Implementar CRUD por sección. | P0 |
| Panel Manager | Parcial | Listas de lectura, sin acciones completas sobre artistas asignados. | Agregar acciones scoped. | P0 |
| Panel Admin | Parcial | Tablas sin operaciones administrativas clave. | Verificar/destacar/suspender/gestionar desde UI. | P0 |
| Tablas | Correctas | En mobile dependen de scroll horizontal. | Agregar cards mobile para recursos importantes. | P2 |
| Estados | Buenos básicos | Toast no tiene live region; algunos empty states genéricos. | Mejorar accesibilidad y microcopy por dominio. | P2 |

## 14. Auditoría de accesibilidad

| Área | Cumple | Problema | Recomendación | Prioridad |
|---|---|---|---|---|
| Skip links | Sí | Presentes en layouts público y dashboard. | Mantener. | Baja |
| Labels de formularios | Parcial | Home/listados tienen labels; formularios genéricos correctos. | Auditar cada form real al implementarlo. | Media |
| `aria-expanded`/`aria-controls` | Parcial | Menús usan atributos. | Asegurar IDs únicos y estado de foco. | Media |
| Controles interactivos | No parcial | `Link` contiene `Button`. | Usar solo un elemento interactivo. | Alta |
| Modales | Sí parcial | `Modal` tiene Escape/focus; dashboard mobile no. | Reutilizar `Modal` o implementar trap. | Media |
| Toasts/alertas | Parcial | No se confirmó `aria-live`/`role=status`. | Agregar live region para feedback. | Media |
| Tablas | Sí parcial | `Table` usa headers/caption; mobile depende de scroll. | Mantener `scope` y agregar resumen para mobile. | Baja |
| Imágenes | Parcial | Muchas tienen alt; algunas decorativas usan `alt=""`. | Validar alt contextual en cards y detail. | Media |
| Focus visible | Sí parcial | Clases `focus-visible` presentes en varios controles. | Revisar todos los enlaces tipo card. | Media |
| Contraste | No verificado automáticamente | Requiere inspección visual con navegador. | Ejecutar Lighthouse/axe tras liberar espacio. | Media |
| Navegación teclado | No verificado automáticamente | No hubo prueba visual completa por ENOSPC. | Prueba manual con teclado. | Media |

## 15. Auditoría responsive

No se pudo completar una verificación visual automatizada de mobile/tablet/desktop por el bloqueo `ENOSPC` del entorno local. La revisión estática muestra uso consistente de Tailwind responsive (`sm`, `md`, `lg`), grids adaptativos y navegación mobile.

Hallazgos:

- `PublicLayout` tiene menú mobile con toggle accesible, pero acciones anidan `Link` + `Button`.
- `DashboardLayout` tiene sidebar desktop y overlay mobile, pero requiere focus trap/Escape.
- Tablas administrativas usan overflow horizontal; aceptable para MVP, pero menos óptimo en 320px.
- Home usa hero con `min-h-[620px]`; puede requerir ajuste en pantallas muy bajas.
- Cards públicas usan grids responsive adecuados.
- Requiere prueba manual en 320px, 375px, 414px, tablet y desktop después de liberar espacio.

## 16. Auditoría de documentación

| Documento | Estado | Comentario |
|---|---|---|
| `README.md` | Parcialmente actualizado | Incluye stack, comandos, usuarios demo, puertos y troubleshooting. Puede ampliar setup de DB y deploy. |
| `docs/API.md` | Parcialmente actualizado | Buena lista de endpoints, pero faltan ejemplos por body/respuesta para muchos módulos y detalles reales de media. |
| `docs/ARCHITECTURE.md` | Parcialmente actualizado | Resume capas y flujos; corto para arquitectura senior. |
| `docs/DEPLOYMENT.md` | Parcialmente actualizado | Buena guía Railway/Vercel; indica rewrites pero el archivo no existe. |
| `docs/SMOKE_TEST.md` | Parcialmente actualizado | Útil, pero tiene conteos inconsistentes y ejemplo Cloudinary incompatible con API actual. |
| `docs/ROLES_AND_PERMISSIONS.md` | Parcialmente actualizado | Correcto pero demasiado breve; falta matriz completa. |
| `docs/DATABASE_MODEL.md` | Parcialmente actualizado | Existe, requiere más detalle de relaciones e índices. |
| `docs/FRONTEND_GUIDE.md` | Parcialmente actualizado | Muy corto; falta guía de patrones, estados y accesibilidad. |
| `docs/BACKEND_GUIDE.md` | Parcialmente actualizado | Muy corto; falta guía de permisos, repositorios y testing. |
| `docs/PRODUCT_SCOPE.md` | Actualizado pero mínimo | Declara exclusiones correctamente; conviene ampliar guardrails y criterios de alcance. |

## 17. Auditoría deploy readiness

| Item | Estado | Riesgo | Acción recomendada |
|---|---|---|---|
| Backend build | OK | Bajo | Mantener `npm run build:backend`. |
| Frontend build | OK | Bajo | Mantener `npm run build:frontend`. |
| PostgreSQL Railway | Parcial | Medio | Usar `DATABASE_URL` Railway y ejecutar `prisma migrate deploy`. |
| Prisma migrate deploy | Documentado | Medio | Agregar script explícito `prisma:migrate:deploy`. |
| Seed staging/demo | Funciona | Medio | Agregar guard para evitar seed destructivo en producción. |
| Backend start command | OK básico | Bajo | `npm --workspace backend run start` después de build. |
| Railway config file | Ausente | Bajo | Opcional, pero recomendable si se quiere reproducibilidad. |
| Health check | OK | Bajo | `/api/health` responde 200. |
| CORS producción | Parcial | Medio | Soportar allowlist de Vercel production/preview. |
| Cloudinary | Parcial | Medio | Fallback seguro; producción requiere credenciales reales y validación. |
| Vercel SPA redirects | Falla | Alto | Crear `frontend/vercel.json` o `_redirects`. |
| `VITE_API_URL` | OK si env existe | Medio | Configurar en Vercel para production y preview. |
| `FRONTEND_URL` | OK single origin | Medio | Configurar URL final sin barra; considerar previews. |
| JWT_SECRET | Parcial | Alto | Usar secreto fuerte por entorno; validar longitud en startup. |
| NODE_ENV production | Documentado | Bajo | Configurar en Railway. |
| Logs | Básicos | Medio | Agregar logs estructurados/observabilidad. |
| Espacio local | Falla | Alto | Liberar disco antes de pruebas finales. |

## 18. Backlog recomendado

| Prioridad | Tarea | Tipo | Impacto | Esfuerzo estimado |
|---|---|---|---|---|
| P0 | Excluir `status` de `updateArtistSchema` y cubrir con tests negativos. | Security | Alto | Bajo |
| P0 | Implementar `frontend/vercel.json` para SPA rewrites. | DevOps | Alto | Bajo |
| P0 | Liberar espacio local y repetir dev servers + prueba responsive. | DevOps | Alto | Bajo/externo |
| P0 | Convertir paneles Artist/Admin/Manager en flujos operativos reales. | UX/Bug | Alto | Alto |
| P1 | Agregar rate limiting a auth, requests, analytics y media. | Security | Alto | Medio |
| P1 | Agregar Helmet/security headers. | Security | Medio | Bajo |
| P1 | Definir contrato robusto de media upload. | Security | Medio | Medio |
| P1 | Corregir paginación de portafolio. | Bug | Medio | Bajo |
| P1 | Corregir `Link` + `Button` anidado. | Accessibility | Medio | Bajo |
| P1 | Agregar tests para status, media fallback, reports, admin mutations y manager edge cases. | Testing | Alto | Medio |
| P1 | Guard destructivo para seed. | DevOps | Medio | Bajo |
| P2 | Completar filtros de artistas y oportunidades en frontend. | UX | Medio | Medio |
| P2 | Alinear métricas de dashboard manager. | Bug | Medio | Bajo |
| P2 | Añadir focus trap/Escape al sidebar mobile dashboard. | Accessibility | Medio | Bajo |
| P2 | Reemplazar URLs seed potencialmente rotas por assets validados. | UX | Medio | Bajo |
| P2 | CORS allowlist para dominios production/preview. | DevOps | Medio | Bajo |
| P3 | Migrar Prisma config a `prisma.config.ts`. | Refactor | Bajo | Bajo |
| P3 | Ampliar documentación de roles, backend, frontend y DB. | Documentation | Medio | Medio |
| P3 | Agregar manejo operacional de `EADDRINUSE` en `server.ts`. | DevOps | Bajo | Bajo |

## 19. Checklist release candidate

- [ ] Disco local con espacio suficiente y dev servers corriendo sin `ENOSPC`.
- [ ] `npm install`, `npm run lint`, `npm run build`, `npm run test` en verde.
- [ ] `npm run prisma:migrate` y `npm run seed` validados en DB demo.
- [ ] `PATCH /artists/:id` no permite modificar `status`.
- [ ] Tests negativos para ARTIST/MANAGER/ADMIN sobre status y ownership.
- [ ] Panel Artist guarda perfil, portafolio, servicios, experiencia, logros, formación, redes, eventos y campañas vía API real.
- [ ] Panel Manager opera únicamente sobre artistas asignados.
- [ ] Panel Admin permite usuarios, artistas, verificación, destacados, solicitudes, reportes y actividad.
- [ ] Vercel SPA rewrites configurados.
- [ ] CORS permite dominio Vercel production y previews autorizados.
- [ ] Rate limiting y Helmet activos.
- [ ] Media upload validado por tipo/tamaño/contrato.
- [ ] Smoke test documentado coincide con API real.
- [ ] No hay módulos ni textos funcionales de alcance excluido.
- [ ] Prueba manual responsive en 320px, 375px, 414px, tablet y desktop.
- [ ] Prueba accesibilidad con teclado, focus visible, axe/Lighthouse.
- [ ] Usuarios demo documentados y disponibles solo en entornos demo/staging.
- [ ] Deploy Railway con `prisma migrate deploy`.
- [ ] Deploy Vercel con `VITE_API_URL` correcto.

## 20. Conclusión senior

PerfilArtístico está en buen estado como base técnica de MVP: compila, migra, seedea, testea y responde con datos reales. El backend tiene una arquitectura ordenada y los permisos centrales están razonablemente cubiertos. No se encontraron módulos funcionales fuera del alcance artístico.

Está listo para una **demo interna controlada** después de liberar espacio local y confirmar visualmente el frontend. No está listo para **demo pública o producción** hasta corregir el bypass potencial de `status`, agregar rewrites de Vercel, endurecer seguridad básica y convertir los paneles protegidos en flujos operativos reales.

Lo que debe corregirse antes: permisos finos de artista, dev/deploy readiness, paneles CRUD y seguridad perimetral. Lo que puede quedar para V2: optimización avanzada de índices, observabilidad completa, rich text sanitizado avanzado, analítica más profunda, pruebas E2E extensas y marketplace/pagos.

## 21. Correcciones aplicadas a hallazgos P0/P1

Fecha de corrección: 2026-05-24

Alcance de esta ronda: se corrigieron los hallazgos técnicos bloqueantes solicitados para demo pública sin modificar paneles ni agregar funcionalidades fuera del dominio de PerfilArtístico.

### Archivos modificados

| Archivo | Cambio aplicado | Hallazgo relacionado |
|---|---|---|
| `backend/src/modules/artists/artists.schemas.ts` | Se separó el shape editable del perfil artístico. `PATCH /api/artists/:id` ahora usa un schema estricto que no acepta `status`, `isVerified` ni `isFeatured`. | QA-ALTO-001 |
| `backend/src/__tests__/platform.test.ts` | Se agregaron tests negativos para `ARTIST` y `MANAGER` intentando cambiar `status` por el endpoint general, test negativo para `isVerified/isFeatured` y test positivo de `PLATFORM_ADMIN` por `/status`. | QA-ALTO-001 |
| `frontend/vercel.json` | Se agregó rewrite SPA de `/(.*)` a `/index.html` para rutas profundas en Vercel. | QA-ALTO-003 |
| `backend/src/config.ts` | Se agregó soporte para `FRONTEND_URLS` separado por coma, manteniendo `FRONTEND_URL` como origen compatible. | QA-MEDIO-005 |
| `backend/src/app.ts` | CORS ahora valida contra una allowlist de orígenes configurados y permite requests sin `Origin` para clientes server-to-server/curl. | QA-MEDIO-005 |
| `backend/.env.example` | Se documentó `FRONTEND_URLS`. | QA-MEDIO-005 |
| `backend/prisma/seed.ts` | Se bloqueó seed destructivo en `NODE_ENV=production` salvo `ALLOW_DESTRUCTIVE_SEED=true`, con mensaje explícito. | QA-MEDIO-006 |
| `docs/SMOKE_TEST.md` | Se actualizó el ejemplo de `/api/media/upload` a JSON base64/string y el conteo esperado de tests a 14. | QA-MEDIO-002 |
| `docs/QA_AUDIT_REPORT.md` | Se agregó esta sección de correcciones aplicadas. | Seguimiento QA |

### Pruebas ejecutadas

| Comando | Resultado | Observaciones |
|---|---:|---|
| `npm run lint` | OK | Backend y frontend pasaron `tsc --noEmit`. |
| `npm run build` | OK | Backend y frontend compilaron. Se mantiene warning informativo de Prisma por `package.json#prisma` deprecated. |
| `npm run test` | OK con permisos escalados | Primer intento dentro del sandbox falló por `EPERM` al abrir servidor efímero de Supertest. Reejecutado fuera del sandbox: `14 tests passed`. |

### Estado actualizado de hallazgos

| Hallazgo | Estado después de corrección | Nota |
|---|---|---|
| QA-ALTO-001 | Mitigado | El endpoint general de actualización rechaza campos administrativos con 422; status queda por ruta dedicada. |
| QA-ALTO-003 | Mitigado | Vercel SPA rewrite agregado. |
| QA-MEDIO-002 | Mitigado en documentación | El smoke test ya refleja el contrato JSON actual. |
| QA-MEDIO-005 | Mitigado | CORS soporta `FRONTEND_URL` y `FRONTEND_URLS`. |
| QA-MEDIO-006 | Mitigado | Seed destructivo bloqueado en producción por defecto. |

### Riesgos restantes fuera de esta ronda

- QA-ALTO-002 quedó pendiente en esta ronda técnica y se aborda posteriormente en la sección 22.
- QA-ALTO-005 sigue pendiente: todavía faltan rate limiting y security headers.
- Validación visual responsive completa sigue pendiente si el entorno local vuelve a quedarse sin espacio.

## 22. Correcciones aplicadas a QA-ALTO-002

Fecha de corrección: 2026-05-24

Alcance de esta ronda: se reemplazaron las pantallas genéricas principales de `ARTIST`, `MANAGER` y `PLATFORM_ADMIN` por vistas conectadas a endpoints reales existentes. No se agregaron rutas backend nuevas, no se cambiaron contratos públicos y no se incorporó ningún módulo escolar o fuera del alcance de PerfilArtístico.

### Archivos modificados

| Archivo | Cambio aplicado | Panel |
|---|---|---|
| `frontend/src/App.tsx` | Se reemplazaron rutas genéricas por páginas funcionales para perfil, portafolio, servicios, solicitudes, manager workspace y administración. | ARTIST / MANAGER / ADMIN |
| `frontend/src/lib/apiErrors.ts` | Se agregó helper compartido para extraer mensajes de error de la API y mantener feedback uniforme. | Todos |
| `frontend/src/types/index.ts` | Se ampliaron tipos frontend para portafolio, servicios, solicitudes, reportes y asignaciones manager-artista. | Todos |
| `frontend/src/pages/ArtistProfileEditorPage.tsx` | Permite editar datos básicos del perfil artístico usando `PATCH /artists/:id`, sin tocar `status`, `isVerified` ni `isFeatured`. | ARTIST |
| `frontend/src/pages/ArtistPortfolioManagerPage.tsx` | Lista, crea, edita y elimina ítems de portafolio con endpoints reales. | ARTIST / MANAGER |
| `frontend/src/pages/ArtistServicesManagerPage.tsx` | Lista, crea, edita y elimina servicios artísticos con endpoints reales. | ARTIST / MANAGER |
| `frontend/src/pages/ArtistRequestsPage.tsx` | Lista solicitudes recibidas por el artista con filtros de tipo y estado. | ARTIST |
| `frontend/src/pages/ArtistScopedResourcePage.tsx` | Muestra datos reales de experiencia, logros, formación artística y redes sociales cuando existen endpoints de lectura. | ARTIST |
| `frontend/src/pages/ManagerWorkspacePage.tsx` | Muestra artistas asignados desde `/manager/artists`, detalle operativo del artista seleccionado, solicitudes, eventos y campañas asignadas. | MANAGER |
| `frontend/src/pages/AdminUsersPage.tsx` | Lista usuarios reales con rol, estado y ubicación. | ADMIN |
| `frontend/src/pages/AdminArtistsPage.tsx` | Permite verificar, destacar y cambiar estado de artistas usando rutas administrativas existentes. | ADMIN |
| `frontend/src/pages/AdminReportsPage.tsx` | Lista reportes reales y permite cambiar su estado. | ADMIN |
| `docs/QA_AUDIT_REPORT.md` | Se documentó el cierre de QA-ALTO-002. | QA |

### Endpoints usados

| Panel | Endpoints |
|---|---|
| ARTIST | `GET /artist/dashboard`, `PATCH /artists/:id`, `GET /artists/:artistId/portfolio`, `POST /artists/:artistId/portfolio`, `PATCH /portfolio/:id`, `DELETE /portfolio/:id`, `GET /artists/:artistId/services`, `POST /artists/:artistId/services`, `PATCH /services/:id`, `DELETE /services/:id`, `GET /artists/:artistId/requests`, `GET /artists/:artistId/experience`, `GET /artists/:artistId/achievements`, `GET /artists/:artistId/education`, `GET /artists/:artistId/social-links`. |
| MANAGER | `GET /manager/artists`, `GET /manager/requests`, `GET /manager/events`, `GET /manager/campaigns` y los endpoints de portafolio/servicios sobre artistas asignados. El ownership sigue validado por backend. |
| PLATFORM_ADMIN | `GET /users`, `GET /admin/artists`, `PATCH /artists/:id/verify`, `PATCH /artists/:id/feature`, `PATCH /artists/:id/status`, `GET /admin/reports`, `PATCH /admin/reports/:id/status`. |

### Pruebas ejecutadas

| Comando | Resultado | Observaciones |
|---|---:|---|
| `npm run lint` | OK | Backend y frontend pasaron `tsc --noEmit`. |
| `npm run build` | OK | Backend y frontend compilaron. Se mantiene warning informativo de Prisma por `package.json#prisma` deprecated. |
| `npm run test` | OK con rerun escalado | Primer intento dentro del sandbox falló por `EPERM` de Supertest al abrir servidor efímero. Reejecutado fuera del sandbox: `14 tests passed`. |

### Estado actualizado de QA-ALTO-002

| Hallazgo | Estado después de corrección | Nota |
|---|---|---|
| QA-ALTO-002 | Mitigado para demo funcional mínima | Los paneles ya no dependen de formularios genéricos para los flujos críticos solicitados. Artist puede editar perfil y operar portafolio/servicios; Manager opera artistas asignados; Admin opera usuarios, artistas y reportes. |

### Riesgos restantes fuera de esta ronda

- El cambio no implementa CRUD completo de eventos/campañas/artículos/admin settings; esas secciones conservan lectura o pantallas existentes cuando no eran parte del bloqueo solicitado.
- `ARTIST` no cambia estado de solicitudes porque el endpoint existente para cambio de estado es administrativo (`PATCH /api/admin/requests/:id/status`).
- QA-ALTO-005 sigue pendiente: faltan rate limiting y security headers.
- La validación visual responsive completa sigue pendiente si el entorno local no tiene espacio suficiente para dev server estable.
