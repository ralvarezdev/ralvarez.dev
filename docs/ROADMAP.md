# Roadmap

Lista de pendientes con prioridades. No es fuente de verdad del diseño ni del
contenido: eso lo definen `README.md` y `profile.md`. Aquí solo se lleva la
cuenta de lo que falta. Al cerrar un punto se marca `[x]`.

Esfuerzo: S = menos de 1 h, M = unas horas, L = más de medio día.

## Estado (2026-10-05)

`task verify` pasa (tipos, hojas de fuentes, lint de contenido, 222 pruebas,
build, enlaces, confidencialidad, contraste, consola), también en un clon
limpio. Todo está subido a GitHub (repositorio privado) y `ci` ya ha corrido en
verde en `main` y en los PRs de Dependabot. `sync-projects` aún no se ha
ejecutado.

La verificación visual fue con capturas estáticas y con Chromium headless
(Playwright suelto para comportamiento: foco, movimiento reducido, fuentes,
consola). Nada se ha visto en movimiento ni en un dispositivo.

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
| 1 | [ ] Revisión en navegador, en movimiento: arranque de la primera visita, Signal vivo, transiciones (`wipe`, `tear`, `fade`, `circle`), revelado al hacer scroll (incluidas las filas de `site.status`), tipografía y barra de estado. Cada fallo con ruta y síntoma. Mejor sobre la `*.pages.dev`, antes del 5 | Tú | M | 7 |
| 2 | [ ] Móvil real: consola con teclado, escenas `play` a pantalla completa, Signal compacto en `/about` | Tú | M | 7 |
| 4 | [ ] Decidir si el repositorio pasa a público (hoy es privado). Si lo hace, sacar o recortar `docs/profile.md` (nacionalidad en la línea 17, datos del portátil en la 103). No hace falta para desplegar | Tú | S | |

## P1: antes o justo después de publicar

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| 22 | [ ] Job de GitHub Actions que despliega solo si `ci` pasa en `main` | Yo | S | Tras el primer despliegue manual y con los secrets creados |
| 23 | [ ] Commit de lo pendiente: `public/_headers`, el roadmap, `task deploy`, `task smoke` | Yo, con tu orden | S | Dos o tres commits con `commit-author` |
| 24 | [ ] Dependabot: cerrar #4 (`@types/node` 22→26, con Node 22 fijado) y añadir una regla que ignore las versiones mayores. Revisar #1 (`mise-action` 2→4), #2 (`checkout` 4→7) y #3 (`create-pull-request` 7→8, solo lo usa `sync-projects`) | Tú decides, yo actúo | S | Cerrar un PR es una acción en GitHub y necesito tu orden |
| 6 | [ ] Ejecutar `sync-projects` por primera vez y revisar el resultado | Yo, con tu orden | S | `ci` ya pasó en GitHub |
| A-3 | [ ] Activar «Allow GitHub Actions to create and approve pull requests». Opcional: los secrets `SYNC_PR_TOKEN` (sin él el PR no dispara el CI) y `CONFIDENTIAL_TERMS` | Tú | S | |
| 8 | [ ] Lector de pantalla: modal de la consola y marcos de `play` | Tú | S | El resto de la accesibilidad está comprobado |
| 9 | [ ] Medir el Signal a pantalla completa en tu equipo y en un móvil | Tú | S | En Chromium sin GPU va a 30 fps en reposo y 20 con el puntero. Si es malo en hardware real, añadir un regulador de calidad (M) |
| 10 | [ ] Decidir D-6 a D-12 | Tú | M | D-6 tipografía de cuerpo en `/about` y `/now` (mono o sans); D-7 cabecera común y posición del selector; D-8 barra azul solo en `/projects`; D-9 qué hacer con `lab`; D-10 qué copia del rol sobra; D-11 color de lenguajes; D-12 confirmar la home. Bloquea el 11 y el 16 |
| 11 | [ ] Implementar lo decidido en el punto 10, más T-4 (migrar `lab` a tokens) | Yo | M | Depende de 10 |
| 12 | [ ] Decidir si `/writing` queda enlazada vacía y qué hacer con «Beyond code» | Tú | S | Si cambia `about`, primero `docs/profile.md` |
| 13 | [ ] Decidir si hay analítica | Tú | S | Hoy no hay ninguna; Cloudflare Web Analytics no usa cookies |
| 14 | [x] Guardia de confidencialidad en CI | Yo | S | `task confidential:check` |
| 15 | [x] Comprobar en CI que las hojas de fuentes generadas coinciden con su fuente | Yo | S | `task fonts:check` |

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
| 18 | [ ] Pruebas de `loop.ts` y `lidar-*` | M | Necesitan Playwright, que hoy no es dependencia del repositorio |
| 19 | [ ] Seguir bajando el peso de `/about` (125 KB gzip, 20 de JS por el Signal) | M | No es urgente |

Código sin referenciar a propósito (no borrar): `NameAscii` con
`name-ascii.ts`, la sesión tmux y la figura hexagonal (sigue en `play tmux`).

## Orden recomendado

1. **Hecho:** 3, 3a, 3b, 20, 21, 7 y 5.
2. **Tú:** revisión en movimiento y en móvil (1 y 2), ya sobre `ralvarez.dev`.
3. **Yo:** 22, 23 y 24, y después 6 con A-3.
4. **Con tus decisiones del 10:** 11. Después Klevor (25), A-5, A-4, A-9 y el español.

## Decisiones que necesito

1. 4: repositorio público o privado.
2. 10: D-6 a D-12.
3. 12: `/writing` enlazada o no, y «Beyond code».
4. 13: analítica.
5. A-5 y A-4: qué es `updated` y dónde va el changelog.
6. 24: si puedo cerrar el PR #4.
7. 25: si migras Klevor, y si antes o después de publicar el portfolio.
