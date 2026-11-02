---
status: active
project: ralvarez-dev
date: 2026-11-02
related: []
---

# Roadmap

Lista de pendientes con prioridades. No es fuente de verdad del diseño ni del
contenido: eso lo definen `README.md` y `profile.md`. Aquí solo se lleva la
cuenta de lo que falta. Al cerrar un punto se marca `[x]`.

Esfuerzo: S = menos de 1 h, M = unas horas, L = más de medio día.

## Estado (2026-10-06)

`task verify` pasa (tipos, hojas de fuentes, lint de contenido, 222 pruebas,
build, enlaces, confidencialidad, contraste, consola), también en un clon
limpio. `ci` está en verde en `main` (run `37404696306`, 2026-10-06) y
`sync-projects` ya corrió por programación (run `37470605253`), sin PR porque no
había cambios. El repositorio sigue privado.

La rama `feat/shared-shell` lleva 3 commits sobre `main` (`acfd048`, `78c3218`,
`f776143`): sin subir y sin fusionar, así que el sitio en vivo todavía tiene el
diseño anterior. `task verify` pasa en local y las capturas a 320, 390, 768,
1440 y 2560 px no muestran desbordes ni errores de página. El sitio no se ha
visto en movimiento ni en un móvil real.

**Hecho** (detalle en el historial de commits y en `CHANGELOG.md`):

- Auditoría de contraste ampliada, `--danger` corregido en tres paletas.
- Deriva de diseño unificada: orden de proyectos, chip de estado, chip de
  etiquetas, etiqueta de sección, estilos de enlace; tokens de `line-height`.
- Bus, `site.status` y explorador del IDE en móvil; botón de la consola sin
  tapar la barra de estado; filtro con contorno.
- Fuentes propias en lugar de Google Fonts, con comprobación de deriva.
- SEO: favicon propio, Open Graph, sitemap, robots, 404, verificador de enlaces.
- Pruebas ampliadas (de 55 a 222): fx, escenas, orden y estado de proyectos,
  paridad `profile.md` ↔ `site.ts`, confidencialidad, lint de contenido,
  sincronización, skills.
- Confidencialidad en la puerta de CI: URL fuera de `profile.md`, menciones del
  empleador no aprobadas, «open to work», términos privados.
- Automatización: lista de repos permitidos, campo `draft`, `task content:lint`,
  `task projects:sync` (informe, `--write`, `--scaffold`), workflow diario con PR,
  plantilla `notify-site.yml`, hook de Claude Code, changelog con git-cliff,
  dependabot, y cinco skills de redacción.
- Medido: reducir movimiento detiene arranque, Lidar y Signal; el modal de la
  consola mantiene el foco; el Signal compacto va a 60 fps en render por
  software.
- Masthead compartido y escalera de anchos: `--shell-narrow` 820 (`/about`),
  `--shell` 1100 (`/`, `/projects`, `/writing`) y `--shell-wide` 1440 (`/now`);
  `SiteFooter` toma uno de los tres.
- Extracciones de layout: `Prompt`, `TerminalBlock`, `ActivityLog`, `Panel`,
  `Section`, `TrafficLights`, `SiteStatus`, `ProjectIndex` y `ProjectPanel`; los
  resúmenes de proyecto pasan a `lib/projects.ts`.
- Tokens: medios pasos de espaciado, escala de `z-index`, sombras y tiempos de
  permanencia. Los 5, 18 y 22 px ajustados a tokens.
- Huérfano de la rejilla en tableta, ajuste de `site.status`, pie en la 404 y
  banda del caso de estudio en pantallas anchas con el canal de código alineado.

## P0: bloquea publicar

Hosting: Cloudflare Pages Free con Direct Upload, proyecto `ralvarez-dev`. Publicado en `https://ralvarez.dev` (2026-10-05), `task smoke` pasa 28 de 28. El tipo de proyecto
se elige al crearlo y no se puede pasar a Git después.

| # | Pendiente | Quién | Esf. | Depende de |
|---|---|---|---|---|
| 3 | [x] Decidir hosting y método (propuesta: Pages, Direct Upload) | Tú | S | |
| 3a | [x] Crear el proyecto de Pages (tipo Direct Upload) y apuntar su nombre | Tú | S | 3 |
| 3b | [x] Crear un token (*Account → Cloudflare Pages → Edit*) y copiar el ID de cuenta. Guardarlos en `.env` (ver `.env.example`) y como secrets de GitHub (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) | Tú | S | 3a |
| 20 | [x] `task deploy`: ejecuta `task verify` y después `wrangler pages deploy dist`, con las variables de `.env`. Probado: primer despliegue a `ralvarez-dev.pages.dev` | Yo | S | 3 |
| 21 | [x] `task smoke -- URL`: rutas del sitemap, 404, cabeceras, caché, fuentes y `og.png`. Probado contra `pnpm preview` (las cabeceras se omiten en localhost, porque `preview` ignora `_headers`) | Yo | S–M | |
| 7 | [x] Primer despliegue a la URL `*.pages.dev`, con tu orden expresa, y pasar `task smoke` allí | Yo | S | 3b, 20, 21 |
| 5 | [x] Asociar `ralvarez.dev` al proyecto y quitar la regla que redirige a `klevor.ralvarez.dev`, todo en la misma sesión. Después, `task smoke` contra `https://ralvarez.dev` | Tú (panel), yo (smoke) | S | 7 |
| 1 | [ ] Revisión en navegador, en movimiento: masthead, banda del IDE, arranque de la primera visita, Signal, transiciones (`wipe`, `tear`, `fade`, `circle`), revelado al hacer scroll (incluidas las filas de `site.status`) y barra de estado. Cada fallo con ruta y síntoma | Tú | M | |
| 2 | [ ] Móvil real: masthead a dos filas, rejilla de la home, readouts con la clave encima del valor, pie a 320 y 390 px, consola con teclado y escenas `play`. Puedo reiniciar el servidor con `--host` | Tú | M | |
| 26 | [ ] Decidir fusionar `feat/shared-shell`: pasar a `main`, desplegar y correr `task smoke`. Después de 1 y 2 | Tú | S | 1, 2 |
| 4 | [ ] Decidir si el repositorio pasa a público (hoy es privado). Si lo hace, sacar o recortar `docs/profile.md` (nacionalidad en la línea 17, datos del portátil en la 103) | Tú | S | |

## P1: antes o justo después de publicar

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| — | [x] Comprobar el resultado de `ci` en `main` | Yo | S | Verde: run `37404696306` (2026-10-06) |
| — | [x] Actualizar `docs/ROADMAP.md` (este archivo) | Yo | S | Solo edición local |
| — | [x] Arreglar `docs/site-architecture.md`: describía la colocación de nav por ruta | Yo | S | Ahora describe el masthead compartido y las tres anchuras |
| — | [ ] Dependabot alerta #1 (alta): `http-cache-semantics` | Yo, luego tú decides | S | `pnpm why` → transitiva de `astro@7.3.5`; GHSA-ch52-4w7c-c8xp, sin versión parcheada. Es de build, no sirve respuestas. Descartar como «no afectado» o esperar parche |
| 22 | [ ] Job de GitHub Actions que despliega solo si `ci` pasa en `main` | Yo | S | Tras el primer despliegue manual y con los secrets creados |
| 23 | [x] Commit de lo pendiente: `public/_headers`, el roadmap, `task deploy`, `task smoke` | Yo, con tu orden | S | Dos o tres commits con `commit-author` |
| 24 | [ ] Dependabot: cerrar #4 (`@types/node` 22→26, con Node 22 fijado) y añadir una regla que ignore las versiones mayores. Revisar #1 (`mise-action` 2→4), #2 (`checkout` 4→7) y #3 (`create-pull-request` 7→8, solo lo usa `sync-projects`) | Tú decides, yo actúo | S | Cerrar un PR es una acción en GitHub y necesito tu orden |
| 3b-bis | [ ] Añadir los secrets `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en GitHub | Tú | S | Bloquea el 22 |
| 6 | [ ] Ejecutar `sync-projects` por primera vez y revisar el resultado | Yo, con tu orden | S | La programación ya corrió sin cambios; falta la revisión humana |
| A-3 | [ ] Activar «Allow GitHub Actions to create and approve pull requests». Opcional: los secrets `SYNC_PR_TOKEN` (sin él el PR no dispara el CI) y `CONFIDENTIAL_TERMS` | Tú | S | |
| 8 | [ ] Lector de pantalla: modal de la consola y marcos de `play`. También el masthead nuevo y los encabezados `Section` | Tú | S | El resto de la accesibilidad está comprobado |
| 9 | [ ] Medir el Signal a pantalla completa en tu equipo y en un móvil | Tú | S | En Chromium sin GPU va a 30 fps en reposo y 20 con el puntero. Si es malo en hardware real, añadir un regulador de calidad (M) |
| 13 | [ ] Decidir si hay analítica | Tú | S | Hoy no hay ninguna; Cloudflare Web Analytics no usa cookies |
| — | [x] Comprobar 320 px en el resto de paletas | Yo | S | 10 paletas × 7 rutas a 320 px: sin desbordes ni errores; contraste AA en las 10 |
| 14 | [x] Guardia de confidencialidad en CI | Yo | S | `task confidential:check` |
| 15 | [x] Comprobar en CI que las hojas de fuentes generadas coinciden con su fuente | Yo | S | `task fonts:check` |

## Espacio de trabajo (`feat/workspace`)

Rama sobre `feat/shared-shell`, sin subir. Marco común (explorador, barra de estado con el selector, panel deslizante en móvil) en la home, `/now`, `/about`, `/thesis`, `/projects`, `/writing` y el 404. Alcance y decisiones en `docs/workspace-scope.md`.

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| — | [ ] Revisar `feat/workspace` en el navegador y en un móvil real | Tú | M | Explorador deslizante, home a pantalla completa, clic en un proyecto, `/thesis` |
| — | [ ] Escena de lidar en `projects/klevor` | Yo | M | `LidarScene` lleva el nombre como `h1`; hace falta una variante sin identidad |
| — | [ ] La Signal sigue en `/about` | Tú | S | En el prototipo era el arranque de la home; en el repo la home ya tiene su arranque propio |
| — | [ ] Quitar de `docs/` las menciones de `SiteFooter` | Yo | S | El componente se borró; `docs/README.md` y `docs/site-architecture.md` lo citan |

## P1: diseño y contenido

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| 10 | [x] Decidir D-7 a D-12 | Tú | M | Decidido: D-7 el selector pasa a la barra de estado; D-8 una sola barra de estado en todas las páginas; D-9 `lab` se queda como página oculta de desarrollo; D-10 el rol se dice una vez en `/about` y una línea en la home; D-11 colores de lenguaje fijos desde tokens; D-12 la home es la raíz del espacio de trabajo. Ver `docs/workspace-scope.md` |
| 11 | [ ] Implementar lo decidido en el punto 10, más T-4 (migrar `lab` a tokens) | Yo | M | Hecho en `feat/workspace`: D-7, D-8, D-10 y D-12 (marco, explorador, `/now`, `/about`, `/thesis`, home). Falta T-4 y revisar el resultado en un móvil real |
| 12 | [ ] «Beyond code» en `/about` | Tú | S | `/writing` queda sin enlazar mientras esté vacía (hecho en `feat/workspace`). Si cambia `about`, primero `docs/profile.md` |
| — | [x] Decidir sobre el cromo duplicado del IDE | Tú | S | Decidido: se quita la barra de título (semáforo y `ralvarez.dev — …`). El masthead hace de barra de título y `/projects` lleva un `h1` oculto. La columna de iconos sigue |
| — | [x] Decidir sobre el borde izquierdo de `/now` | Tú | S | Decidido: `/now` pasa al escalón `--shell`. Se elimina `--shell-wide`; la escalera queda en dos escalones |
| — | [ ] Mover dos bloques de texto incrustados a `profile.md` y `site.ts` | Tú, luego yo | S | «Building this site in Astro.» en la home, y el párrafo de robótica en `/about`. Primero el perfil, luego extender la prueba de paridad |

## P2: pulido

| # | Pendiente | Esf. | Detalle |
|---|---|---|---|
| — | [x] Enlace huérfano del pie a 320 px | S | En móvil el correo va en su línea y GitHub y LinkedIn juntos debajo |
| — | [x] Solape del lanzador | S | Solo aparece en móvil y táctil. El botón `>_` se oculta al bajar y vuelve al subir, al enfocarlo o al parar el scroll |
| — | [x] Barra de estado de `/writing` | S | Una columna flex de al menos `100svh` en la que la página toma el resto; ya no hay constante de 187 px |
| — | [x] Literales fuera de escala que quedan | S | Los 7, 9, 13 y 26 px de relleno y huecos pasan a tokens. Quedan a propósito: los puntos de 7 px, los efectos (`fx.css`, transiciones), las escenas y `lab` (T-4) |
| — | [x] Borrar `defaultProject()` en `src/lib/projects.ts` | S | Hecho. Queda el `tone="accent"` sin usar de `StatusBar` hasta que se resuelva D-8 |
| — | [x] Comentario de cabecera obsoleto en `index.astro` | S | Comprobado: describe la página tal como está |
| — | [x] Selector de tema quedaba bajo el hero en móvil | S | La barra del masthead pasaba a `position: static` en ≤640px, perdía el `z-index` y el panel quedaba atrapado en su contexto de apilado (el `backdrop-filter` lo mantiene). Ahora es `position: relative`. Comprobado con hit-test a 320/390/1440 |

## P2: Klevor y automatización

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| 25 | [ ] Migrar `klevor.ralvarez.dev` a Cloudflare Pages. Hoy se publica con `mkdocs gh-deploy --remote-name dev` hacia `gh-pages` de `ralvarezdev/klevor` (privado) | Tú (Cloudflare, DNS, GitHub Pages), yo (scripts) | S–M | Después de publicar el portfolio. Proyecto de Pages `klevor` (Direct Upload); `deploy.sh` y `deploy.bat` pasan a `mkdocs build` más `wrangler pages deploy site`; probar en `*.pages.dev`; cambiar el DNS y desactivar Pages y el CNAME en `ralvarezdev/klevor` a la vez. Sirve el mismo token |
| A-5 | [ ] Decidir qué significa `updated` | Tú | S | Hoy es manual a propósito. Propuesta: fecha del último release, no del último commit |
| A-4 | [~] Changelog | Tú decides, yo implemento | M | Hecho: `cliff.toml`, `CHANGELOG.md` y `task changelog`. Pendiente: dónde se publica (`/changelog`, dentro de `/writing`, o solo en el repositorio), y los releases por proyecto desde GitHub Releases |
| A-9 | [~] Skills de redacción | Tú y yo | M | Hechas las cinco. Pendiente: probarlas en una entrevista real, que es donde se ve si la guía de voz suena a ti |
| A-11 | [ ] MCP `site-content` con herramientas tipadas y validación en el servidor | Yo | L | Solo si las skills demuestran que hace falta |

Hechos: A-1, A-2, A-6, A-7, A-8, A-10, A-12.

## P3: después

| # | Pendiente | Esf. | Detalle |
|---|---|---|---|
| 16 | [ ] Versión en español | L | Enrutado i18n, todo traducido, consola y `console.json` bilingües. Encaja con una skill `site-translate`. Mejor después de los puntos 10 y 11 |
| 17 | [ ] `wake()` en `loop.ts` | M | Aplazado a propósito |
| 18 | [ ] Pruebas de `loop.ts` y `lidar-*` | M | Necesitan Playwright, que hoy no es dependencia del repositorio. Añadirlo como devDependency también permitiría comprobaciones de regresión visual |
| 19 | [ ] Seguir bajando el peso de `/about` (125 KB gzip, 20 de JS por el Signal) | M | No es urgente |
| — | [ ] Fijar `wrangler` como devDependency | S | `task deploy` lo descarga en cada ejecución |

Código sin referenciar a propósito (no borrar): `NameAscii` con
`name-ascii.ts`, la sesión tmux y la figura hexagonal (sigue en `play tmux`).

## Orden recomendado

1. **Tú:** revisión en movimiento y en móvil (1 y 2), ya sobre `ralvarez.dev` o la `*.pages.dev`. Puedo reiniciar el servidor con `--host`.
2. **Yo:** comprobar `ci`, triar `http-cache-semantics`, actualizar el roadmap y `site-architecture.md`. **Hecho.**
3. **Tú:** decidir el 26 (fusionar), y después 10, 12 y 13. **Yo:** el 11.
4. **Tú:** los secrets de Cloudflare en GitHub. **Yo:** el 22.
5. **Tú:** A-3. **Yo:** el 24 y después el 6.
6. Klevor (25), A-5, A-4, A-9 y la versión en español.

## Decisiones que necesito

1. 26: fusionar a `main` después de tu revisión, o seguir revisando.
2. 4: repositorio público o privado.
3. 10: D-7 a D-12.
4. 12: `/writing` enlazada o no, y «Beyond code».
5. 13: analítica.
6. 24: si puedo cerrar el PR #4.
7. A-5 y A-4: qué es `updated` y dónde va el changelog.
8. 25: si migras Klevor.
9. Los dos bloques de texto incrustados: cuál es el texto real.
