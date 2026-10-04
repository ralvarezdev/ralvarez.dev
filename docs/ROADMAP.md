# Roadmap

Lista de pendientes con prioridades. No es fuente de verdad del diseño ni del
contenido: eso lo definen `README.md` y `profile.md`. Aquí solo se lleva la
cuenta de lo que falta. Al cerrar un punto se marca `[x]`.

Esfuerzo: S = menos de 1 h, M = unas horas, L = más de medio día.
«Antes #N» enlaza con la numeración de la lista anterior.

## Estado (2026-10-04)

Hecho y verificado con `task verify` (tipos, 116 pruebas, build, enlaces,
contraste, consola), y también en un clon limpio:

- [x] Todo lo que no depende de decisiones tuyas: #1, #6, #7, #9 a #17, #21 a #23
  y #25; deriva de diseño D-1 a D-5; tokens T-1 a T-3.
- [x] Auditoría de contraste ampliada (estados, chips, barra) y tres `--danger`
  corregidos; `task size` por ruta, con fuentes; vitest; fuentes propias en lugar
  de Google Fonts; SEO básico (favicon, Open Graph, sitemap, robots, 404);
  verificador de enlaces; dependabot; CI escrito.

**Sin hacer porque depende de ti:** #2 y #3 (revisión en movimiento y móvil
real), #4 (hosting), D-6 a D-12 y T-4, #18 a #20. **Aplazado a propósito:** #24.
**Pendiente de medir en hardware real:** #26.

La verificación visual fue con capturas estáticas y con Chromium headless
(Playwright suelto para comportamiento: foco, movimiento reducido, fuentes,
consola). Nada se ha visto en movimiento ni en un dispositivo.

## P0: bloquea publicar

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| 1 | [x] Commitear el trabajo pendiente | Yo | S | Dos commits: `test` + auditoría + `task size`, y `style` de tipografía y docs. Antes, `task verify`. |
| 2 | [ ] Revisión en el navegador, en movimiento (antes #1) | Tú | M | Cada fallo con ruta y síntoma. Arranque de la primera visita y decodificado de la home; Signal vivo (puntero, fluidez); transiciones de ruta y paleta (`wipe`, `tear`, `fade`, `circle`); revelado al hacer scroll; filas de `site.status` (en capturas headless salen atenuadas; con movimiento reducido las 7 filas aparecen, así que es un artefacto de captura: confirma que en tu navegador resuelven en secuencia); barra de estado y tipografía (11 px). |
| 3 | [ ] Móvil real (antes #2) | Tú | M | Consola con teclado en pantalla, escenas `play` a pantalla completa, Signal compacto en `/about`. Solo se vieron capturas de 390 px. |
| 4 | [ ] Decisión de hosting (antes #3) | Tú | S | Cloudflare Pages, GitHub Pages u otro. Bloquea el paso de despliegue, no el CI de verificación. |
| 5 | [ ] CI con GitHub Actions (antes #4) | Yo | M | Escrito `.github/workflows/ci.yml`: `task verify` con las versiones de `mise.toml`. Probado en un clon limpio: `pnpm install --frozen-lockfile` y `task verify` pasan (`act` no está configurado, así que el workflow en sí no se ha ejecutado). Falta la primera ejecución real en GitHub y añadir el despliegue al elegir hosting. |
| 6 | [x] Revisión de confidencialidad | Yo | S | Barrer el repo contra `docs/profile.md`: nada de trabajo de Automation Labs, ningún proyecto no público, ningún «open to work», redes sin enlazar siguen sin enlazar, sin secretos en `docs/` ni `prototypes/` si se publican. Resultado (2026-10-04): sin hallazgos. «Automation Labs» solo aparece como empleador y rol, igual que en `profile.md`; todas las URL externas del sitio construido están en `profile.md` (GitHub, LinkedIn, los tres repos, klevor y skills, y `@kaucrow`, aprobado); ninguna otra red, ningún enlace a la tesis ni a Lightning Bolt; nada de «open to work»; sin secretos en los 230 archivos versionados ni en el historial. Si el repositorio es público, `docs/profile.md` también lo es (incluye datos como la nacionalidad y el portátil): es decisión tuya. |
| 7 | [x] Pasada pre-publicación | Yo | M | Open Graph y Twitter cards con imagen social; `sitemap` y `robots.txt`; comprobar que `Base.astro` enlaza el favicon (`public/favicon.ico` y `.svg` existen); página 404; enlaces rotos; `<title>` y `description` por ruta; decidir si hay analítica. Hecho: favicon propio (el que había era el logo de Astro) con `.ico` y `apple-touch-icon`; Open Graph y Twitter card con `og.png` (`task assets:build`); `sitemap.xml` y `robots.txt`; página 404; `task links:check` (285 enlaces y anclas internos, ya dentro de `task verify`); enlaces externos comprobados una vez (todos 200; LinkedIn responde 999, su respuesta anti-bot). Sin analítica: no hay ninguna instalada; si la quieres, dímelo (Cloudflare Web Analytics no usa cookies). |
| 8 | [ ] Push y despliegue (antes #5) | Yo, con tu orden | S | Subir commits, desplegar y comprobar el sitio publicado. Depende de 1 a 7 y del hosting (#4). **Ojo:** hoy `https://ralvarez.dev/` redirige a `https://klevor.ralvarez.dev/`; hay que cambiar esa regla (DNS o redirección) al desplegar. |

## P1: calidad antes de publicar

| # | Pendiente | Quién | Esf. | Detalle |
|---|---|---|---|---|
| 9 | [x] Autoalojar las fuentes | Yo | M | `Base.astro` carga una hoja de Google Fonts bloqueante (tercero, primer pintado). Migrar a archivos propios con `font-display: swap`, solo las dos familias activas, y mantener la carga bajo demanda de los otros pares en `src/lib/fonts.ts`. Re-medir con `task size`. Hecho: `scripts/build-fonts.mjs`, `task fonts:build`. Medido: ninguna petición externa; la pareja por defecto son 2 woff2 (86,6 KB), y `task size` ahora los cuenta. Al elegir otra pareja se descargan solo sus archivos. |
| 10 | [x] LinkedIn se sale de la pantalla en `/about` (móvil) | Yo | S | `overflow-wrap: anywhere` en `.cat-line`. |
| 11 | [x] Etiquetas de sección de dos líneas se pisan | Yo | S | `.t-label` usa `--lh-none`; pasar a `--lh-tight`. Visible en «ROBOTICS · TEAM LEAD & MAIN PROGRAMMER». |
| 12 | [x] «Ramon Alvarez» sin acentos en `/writing` | Yo | S | `WritingLayout.astro` usa `identity.namePlain`; usar `identity.name`. |
| 13 | [x] `/play/bus` en móvil | Yo | M | Lista de nodos en columnas de distinta altura con hueco; la fila de controles deja «reset view» sola. |
| 14 | [x] Puntos débiles de escenas (antes #11) | Yo | M | Hecho: corchetes de `site.status` (la barra de título ya no los tapa) y explorador del IDE en móvil (una fila de pastillas). Etiquetas NATS y DOMAIN: no se reproducen a 390 px (zoom 3×: ninguna etiqueta pisa a otra, solo «NATS» cae sobre la barra que nombra). Pendiente solo la barra de `lab` en móvil, que depende de D-9. |
| 15 | [x] Rendimiento del Signal (antes #6) | Yo, con datos tuyos | M | Medido con Chromium headless sin GPU (render por software, el peor caso): el Signal compacto de `/about` va a 60 fps (p95 16,8 ms), también a 390 px con DPR 3 y moviendo el puntero, así que no hace falta tocar su densidad. A pantalla completa (`/play/name`, 1280×800) baja a 30 fps en reposo y 20 con el puntero en movimiento; con una GPU real debería ir bien. Sigue pendiente la medida en tu equipo y en un móvil (ver P3 #26). |
| 16 | [~] Accesibilidad (antes #10) | Mitad y mitad | M | Modal de la consola y marcos de `play` con lector de pantalla (tú); teclado solo (tú); «reducir movimiento» cancela el Signal y el arranque (yo, con prueba); foco visible en todos los controles; el botón `>_` móvil no debe tapar contenido. Comprobado con navegador real: «reducir movimiento» detiene el arranque, el Lidar y el Signal (1 fotograma distinto en 1,2 s); el modal de la consola abre con el foco en el campo, lo mantiene dentro, ejecuta comandos, y Escape lo cierra devolviendo el foco; todas las paradas de Tab de las 9 rutas tienen indicador (la tarjeta de la home lo tiene en su marco); arreglado: el botón `>_` tapaba «writing» de la barra de estado a 320 px, y el campo de filtro de `/projects` perdía el contorno. **Pendiente tuyo:** lector de pantalla (modal y marcos de `play`). |
| 17 | [x] `font-size: max(13px, 16px)` en `Console.astro` | Yo | S | Siempre vale 16 px; escribir `16px` y dejar el comentario sobre el zoom de iOS. |

## P2: consistencia de diseño

### Deriva a unificar (sin decisión de diseño)

| # | Pendiente | Esf. | Detalle |
|---|---|---|---|
| D-1 | [x] Un solo orden de proyectos | S | Hoy hay cuatro (home; `/now` y `/about`; explorador por categoría; tarjetas de `/projects`). Ordenar en `src/lib/projects.ts` con una regla única. |
| D-2 | [x] Un solo ornamento de sección | S | Hay tres: `\| 02 WORK`, `// 01 …` y `01 …` sin marca. Elegir uno o documentar el `//` como propio de las escenas. |
| D-3 | [x] Un solo chip de estado | S | «active» se ve de cuatro formas. Usar siempre `Chip tone="ok"`. |
| D-4 | [x] Un solo estilo de enlace en prosa | S | Hay tres (subrayado con acento, solo color, botón con caja). `.fx-link` para prosa, `.fx-btn` para acciones. |
| D-5 | [x] Forma del chip de `writing/[slug]` | S | Redondeado y con tinte `accent-3`; usar el `.fx-chip` común. Igualar el `gap` de `.tags` (5 px en `/now`, 6 px en otros). |

### Con decisión tuya

| # | Pendiente | Decisión | Detalle |
|---|---|---|---|
| D-6 | [ ] Tipografía de cuerpo | ¿`/about` y `/now` mono por intención? | Home, `/projects` y `/writing` usan sans en la prosa; `/about` y `/now` mono entero, con tamaños distintos. Propuesta: mono para chrome y datos, sans para prosa corrida, un solo tamaño. |
| D-7 | [ ] Cabeceras y selector de paleta | ¿Cabecera común? | Cinco patrones de navegación. Mínimo: el selector siempre arriba a la derecha (hoy abajo a la izquierda en `/writing`). |
| D-8 | [ ] Barra de estado azul solo en `/projects` | ¿Guiño al IDE o deriva? | Si es guiño, documentarlo aquí y en `docs/README.md`. |
| D-9 | [ ] `src/lab/lab.astro` | ¿Página interna o se quita? | Sin ruta no se puede ver ni auditar. Si se queda, darle ruta bajo `/lab` y migrarla a tokens. |
| D-10 | [ ] Redundancia de rol y empresa (antes #17) | ¿Cuál sobra? | Aparece en el hero, en `site.status` y en la barra de `/writing`. |
| D-11 | [ ] Color de lenguajes | ¿Con color o sin? | `/now` y `/about` colorean Python y Go; la home usa chips neutros. |
| D-12 | [ ] Home y nombre (antes #13) | Confirmar | Decodificado simple en la home; Signal en `play name` y `/about`. Si se quiere otro arranque, hace falta la referencia. |

### Tokens pendientes

| # | Pendiente | Esf. | Detalle |
|---|---|---|---|
| T-1 | [x] 26 `line-height` con número suelto | M | En `CaseStudy`, `BusScene`, `LidarScene`, `TmuxSession` y `WritingLayout`. Usar `--lh-*`; añadir token si falta un valor (1.55, 1.7, 1.75). |
| T-2 | [x] `clamp()` de títulos grandes y tamaños de canvas | S | Pasar a tokens (`--fs-hero`, etc.) o documentar la excepción en `type.css`. |
| T-3 | [x] `letter-spacing` literal en `LidarScene.astro` | S | Usar `--track-*`. |
| T-4 | [ ] Migrar `src/lab/` a tokens | S | Depende de D-9. |

## P3: después

| # | Pendiente | Esf. | Detalle |
|---|---|---|---|
| 18 | [ ] Versión en español (antes #14) | L | Enrutado i18n, traducir todo (incluido el in memoriam y los datos de `site.ts`), consola y `console.json` bilingües. `identity.bio.es` ya existe. Después de D-1 a D-12, para no traducir copy que va a cambiar. |
| 19 | [ ] Párrafo «Beyond code» de `about` (antes #15) | S | Sin decidir. Si cambia, actualizar primero `docs/profile.md`. |
| 20 | [ ] `/writing` vacío (antes #16) | S | Muestra «Nothing published yet». Decidir si queda enlazada en el menú y la barra de estado, o se quita hasta que haya posts. |
| 21 | [x] Actualizar «Built so far» de `docs/README.md` (antes #19) | S | Describe la versión editorial antigua. |
| 22 | [x] Pruebas ampliadas (antes #8, resto) | M | Hecho: 116 pruebas (de 55). Nuevas: `projection`, `sortProjects` y el estado, `writing`, `themes` (cada tema tiene bloque en `tokens.css`, cada pareja de fuentes tiene su hoja generada y sus tokens), `bus-model`, `bus-geometry`, `bus-sim`, `insideFace` y que cada escena de `play` tenga su página. Comprobado con mutaciones que fallan cuando deben. Decidido no hacer: migrar `verify-console.mjs` a vitest (ya funciona y está en la puerta; no aporta); `loop.ts` y `lidar-*` dependen del DOM o del canvas y su prueba real es el navegador. Sin script de capturas de humo en el repo: necesitaría un Chromium; el método que uso (Playwright suelto, `--timeout=5000`) queda aquí documentado. |
| 23 | [x] Peso de `/about` y de `/play/*` (antes #7, resto) | M | Remedido tras D-1 a D-5 y T-1 (gzip, con los 86,6 KB de fuentes de la pareja por defecto): `/about` 125 KB (la más pesada: 20 de JS por el Signal), home 110 KB, `/projects` 104 KB. Los marcos `/play` cargaban el CSS de las cuatro escenas (13,3 KB); `/play/[scene]` pasó a una página por escena y ahora cargan 6,9 a 8,7 KB. |
| 24 | [ ] `wake()` en `loop.ts` (antes #18) | M | Aplazado a propósito: el bombeo del bus anima por tiempo e inercia; moverlo al kit es riesgo sin beneficio claro. |
| 25 | [x] Actualización de dependencias | S | `.github/dependabot.yml`: npm semanal (minor y patch agrupados) y Actions mensual. Se activa al subir el repo a GitHub; las herramientas de `mise.toml` quedan fuera. |
| 26 | [ ] Signal a pantalla completa en render por software | M | `/play/name` a 1280×800 va a 30 fps en reposo y 20 con el puntero en movimiento en Chromium headless sin GPU. Con GPU debería ir bien: confirmar en tu equipo y en un móvil (cada cuadro hace 1 a 3 `drawImage` por partícula, unas 4000, con composición aditiva, más tres pasadas de bloom). Si sale mal en hardware real, añadir un regulador de calidad (bajar densidad o resolución cuando el cuadro supere el presupuesto). |

Código sin referenciar a propósito (no borrar): `NameAscii` con
`name-ascii.ts`, la sesión tmux y la figura hexagonal (sigue en `play tmux`).
`intro` ya no está en el catálogo de `play`.

## Orden recomendado

| Fase | Contenido | Quién |
|---|---|---|
| A. Ya | #1, #5 (solo verificación), #10, #11, #12, #17 | Yo |
| B. En paralelo | #2 y #3: revisión en movimiento y en móvil real | Tú |
| C. Con tus decisiones | D-6 a D-12 y hosting (#4) | Tú |
| D. Diseño | D-1 a D-5, T-1 a T-4, #13, #14 | Yo |
| E. Rendimiento y fuentes | #9, #15, #16, #23 | Yo (mide) + tú (medida real y lector de pantalla) |
| F. Cierre pre-publicación | #6, #7, #8 | Yo |
| G. Después | #18 a #25 | Yo |

## Decisiones que necesito

1. Hosting (#4).
2. D-6: ¿mono entero en `/about` y `/now` es intención o inercia?
3. D-7 y D-8: ¿cabecera común, y barra azul solo en `/projects`?
4. D-9: ¿`lab` se queda o se quita?
5. D-10 y D-11: qué copia del rol sobra y si los lenguajes llevan color.
6. D-12: confirmar la home con decodificado simple.
7. #20 y #19: `/writing` enlazada o no, y qué hacer con «Beyond code».

## No revisado

Hasta cerrar #6 y #7 no se ha mirado: confidencialidad del repo completo, SEO
y compartir, 404, enlaces rotos y analítica.
