# Roadmap

Lista de pendientes con prioridades. No es fuente de verdad del diseño ni del
contenido: eso lo definen `README.md` y `profile.md`. Aquí solo se lleva la
cuenta de lo que falta. Al cerrar un punto se marca `[x]`.

Esfuerzo: S = menos de 1 h, M = unas horas, L = más de medio día.

## Estado (2026-10-05)

`task verify` pasa (tipos, hojas de fuentes, lint de contenido, 222 pruebas,
build, enlaces, confidencialidad, contraste, consola), también en un clon
limpio. Hay commits locales sin subir.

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

| # | Pendiente | Quién | Esf. | Depende de |
|---|---|---|---|---|
| 1 | [ ] Revisión en el navegador, en movimiento: arranque de la primera visita, Signal vivo, transiciones (`wipe`, `tear`, `fade`, `circle`), revelado al hacer scroll (incluidas las filas de `site.status`), tipografía y barra de estado. Cada fallo con ruta y síntoma | Tú | M | |
| 2 | [ ] Móvil real: consola con teclado, escenas `play` a pantalla completa, Signal compacto en `/about` | Tú | M | |
| 3 | [ ] Decidir hosting: Cloudflare Pages, GitHub Pages u otro | Tú | S | |
| 4 | [ ] Decidir si el repositorio es público. Si lo es, `docs/profile.md` también (incluye nacionalidad y datos del portátil) | Tú | S | |
| 5 | [ ] Cambiar la regla por la que `https://ralvarez.dev/` redirige hoy a `https://klevor.ralvarez.dev/` | Tú (DNS) / yo (config) | S | 3 |
| 6 | [ ] Subir los commits y comprobar la primera ejecución real de los workflows (`ci`, `sync-projects`) | Yo, con tu orden | S | 4 |
| 7 | [ ] Añadir el despliegue al workflow, desplegar y comprobar el sitio publicado (rutas, fuentes, paleta guardada, consola, Open Graph) | Yo | M | 3, 5, 6 |

## P1: antes o justo después de publicar

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| 8 | [ ] Lector de pantalla: modal de la consola y marcos de `play` | Tú | S | El resto de la accesibilidad está comprobado |
| 9 | [ ] Medir el Signal a pantalla completa en tu equipo y en un móvil | Tú | S | En Chromium sin GPU va a 30 fps en reposo y 20 con el puntero. Si es malo en hardware real, añadir un regulador de calidad (M) |
| 10 | [ ] Decidir D-6 a D-12 | Tú | M | D-6 tipografía de cuerpo en `/about` y `/now` (mono o sans); D-7 cabecera común y posición del selector; D-8 barra azul solo en `/projects`; D-9 qué hacer con `lab`; D-10 qué copia del rol sobra; D-11 color de lenguajes; D-12 confirmar la home |
| 11 | [ ] Implementar lo decidido en el punto 10, más T-4 (migrar `lab` a tokens) | Yo | M | Depende de 10 |
| 12 | [ ] Decidir si `/writing` queda enlazada vacía y qué hacer con «Beyond code» | Tú | S | Si cambia `about`, primero `docs/profile.md` |
| 13 | [ ] Decidir si hay analítica | Tú | S | Hoy no hay ninguna; Cloudflare Web Analytics no usa cookies |
| 14 | [x] Guardia de confidencialidad en CI | Yo | S | `task confidential:check`; términos privados por `CONFIDENTIAL_TERMS` o `.confidential-terms` (secret opcional del repositorio) |
| 15 | [x] Comprobar en CI que las hojas de fuentes generadas coinciden con su fuente | Yo | S | `task fonts:check` |

## P2: automatización

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| A-1 | [x] Lista de repos permitidos | Yo | S | `data/repos.json`, con pruebas |
| A-2 | [x] Sincronización con GitHub | Yo | M | `task projects:sync`: informe, `--write` (solo `status: archived` y `demo`), `--scaffold`. No es el fetch en el build que se descartó: lo revisa una persona |
| A-3 | [x] Workflow programado con PR diario | Yo | M | `.github/workflows/sync-projects.yml`. Pendiente: activar «Allow GitHub Actions to create and approve pull requests» y, opcional, el secret `SYNC_PR_TOKEN` (sin él, el PR no dispara el CI) |
| A-4 | [~] Changelog | Yo | M | Hecho: `cliff.toml`, `CHANGELOG.md` y `task changelog`. Pendiente: dónde se publica (`/changelog`, dentro de `/writing`, o solo en el repositorio), y los releases por proyecto desde GitHub Releases |
| A-5 | [ ] Decidir qué significa `updated` | Tú | S | Hoy es manual a propósito. Propuesta: fecha del último release, no del último commit |
| A-6 | [x] Paridad `profile.md` ↔ `site.ts` | Yo | M | `tests/profile-parity.test.ts`; encontró y corrigió «I've led» |
| A-7 | [x] Campo `draft` en el esquema | Yo | S | Fuera de páginas, sitemap, `console.json` y escenas; todo se lee por `src/lib/content.ts` |
| A-8 | [x] `task content:lint` | Yo | M | Confidencialidad para todo, completitud solo para lo publicado |
| A-9 | [~] Skills de redacción | Yo, entrevistándote | M cada una | Hechas: `site-authoring`, `site-add-project`, `site-update-now`, `site-write-post`, `site-profile-edit`. Pendiente: probarlas contigo en una entrevista real, que es donde se ve si la guía de voz suena a ti |
| A-10 | [x] Hook de Claude Code | Yo | S | `.claude/settings.json`: lint y paridad tras cada edición de contenido o del perfil |
| A-11 | [ ] MCP `site-content` | Yo | L | Capa fina sobre los scripts, con herramientas tipadas y validación en el servidor. Solo si las skills demuestran que lo necesitas o quieres editar desde otros clientes |
| A-12 | [x] Aviso al publicar un release en un proyecto | Yo | S | `docs/templates/notify-site.yml` y el disparo `repository_dispatch` en el workflow. Opcional: sin él, basta el cron diario |

## P3: después

| # | Pendiente | Esf. | Detalle |
|---|---|---|---|
| 16 | [ ] Versión en español | L | Enrutado i18n, todo traducido, consola y `console.json` bilingües. Encaja con una skill `site-translate`. Mejor después de los puntos 10 y 11 |
| 17 | [ ] `wake()` en `loop.ts` | M | Aplazado a propósito: el bombeo del bus anima por tiempo e inercia; moverlo al kit es riesgo sin beneficio claro |
| 18 | [ ] Pruebas de `loop.ts` y `lidar-*` | M | Dependen del DOM y del canvas: se harían con Playwright, que hoy no es dependencia del repo |
| 19 | [ ] Seguir bajando el peso de `/about` (125 KB gzip, 20 de JS por el Signal) | M | No es urgente |

Código sin referenciar a propósito (no borrar): `NameAscii` con
`name-ascii.ts`, la sesión tmux y la figura hexagonal (sigue en `play tmux`).

## Orden recomendado

1. **Tú, en paralelo:** 1, 2, 3, 4, 8, 13.
2. **Con tus decisiones del punto 10:** implementar el 11.
3. **Con el hosting:** 5, 6, 7.
4. **Cuando se suba al repositorio:** activar el ajuste de Actions para A-3,
   comprobar el primer PR de sincronización y probar las skills (A-9) con un caso
   real.
5. **Después:** A-5, A-4 (dónde publicar), A-11 si hace falta, y el español (16).

## Decisiones que necesito

1. Hosting (3) y si el repositorio es público (4).
2. D-6: ¿mono entero en `/about` y `/now` es intención o inercia?
3. D-7 y D-8: ¿cabecera común, y barra azul solo en `/projects`?
4. D-9: ¿`lab` se queda o se quita?
5. D-10 y D-11: qué copia del rol sobra y si los lenguajes llevan color.
6. D-12: confirmar la home con decodificado simple.
7. 12: `/writing` enlazada o no, y qué hacer con «Beyond code».
8. A-5: qué significa `updated`.
9. A-4: dónde se publica el changelog.
10. 13: analítica.
