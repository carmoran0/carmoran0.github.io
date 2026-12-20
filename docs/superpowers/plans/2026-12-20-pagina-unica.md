# Página única con agenda y fotos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir la portada en una página única de dos columnas con música, agenda de convoca.la en carteles, fotos con su frase, pelis, estantería y cosillas que uso.

**Architecture:** Web estática (GitHub Pages), sin build ni dependencias. `index.html` lleva todo el marcado y su `<style>`; cada sección nueva tiene su script clásico con `defer` (`assets/fotos.js`, `assets/agenda.js`) además de `assets/main.js` y `estanteria/estanteria.js`. La lógica pura de la agenda se exporta para `node --test` con el mismo patrón `module.exports` que `developer/csp.js`.

**Tech Stack:** HTML, CSS, JS de navegador sin librerías; Node 24 (`node --test`) para tests; Python + Pillow solo como herramienta local para generar miniaturas.

**Spec:** `docs/superpowers/specs/2026-12-16-pagina-unica-design.md` (léelo entero antes de empezar). Maqueta: `docs/superpowers/specs/2026-12-16-pagina-unica-maqueta.html`.

## Global Constraints

- Rama: `pagina-unica`, sacada de `main`. Nada se mezcla en `main` hasta que Carlos lo pruebe. No hacer push.
- Commits en español, estilo del repo (`feat: …`, `docs: …`), **sin** `Co-Authored-By` ni ninguna atribución a IA.
- Sin dependencias nuevas en la web (ni npm, ni CDN). No hay `package.json` y no se crea.
- HTML con saltos LF (`.gitattributes`). Si cambia cualquier `<script>` en línea o las speculation rules de una página de `PAGES` en `developer/csp.js`, ejecutar `node developer/csp.js`.
- Tests: `node --test "developer/*.test.js"` debe pasar al final de cada tarea.
- Colores solo con las variables de `assets/base.css` (`--ink`, `--paper`, `--sep`, `--dot`, `--muted`, `--muted2`, `--accent`, `--ph`, `--uline`): todo tiene que verse en claro y en oscuro.
- No usar cursiva de Instrument Serif fuera de «Carl*OS*» (la fuente solo trae «O» y «S»).
- Todo lo que venga de una API o de un JSON va al DOM con `textContent`/propiedades (helper `h()` como en `main.js`), nunca con `innerHTML`; las URL pasan por `safe()` (https o fallback).
- Textos de la interfaz en español, con las mismas palabras que la maqueta: «Pasa en Zaragoza», «Y además», «Fotos», «Últimas pelis», «Todo en Letterboxd», «Estantería», «Cosillas que uso», «Software», «Webs guays».
- Comentarios en el código: en español, solo el porqué, como el resto del repo.

## Review Focus

1. **convoca.la no responde o devuelve `[]`**: la sección «Pasa en Zaragoza» enseña una línea con enlace a convoca.la y el resto de la página sigue funcionando (Task 3).
2. **Evento sin `media`** (hoy le pasa a «Asamblea Abierta Zaragoza No se Vende»): sale como tarjeta de texto del mismo tamaño, no como imagen rota (Task 3).
3. **Hora de Madrid cerca de medianoche y eventos de varios días**: un evento a las 23:30 UTC es del día siguiente en Madrid; uno de varios días ya empezado lleva «HASTA» y su día de fin (Task 3).
4. **Enlaces antiguos a `/estanteria/#slug-del-libro`**: siguen abriendo la ficha de ese libro en la página única (Task 4).
5. **Foto vertical** (`1.jpg` es 1339×2000): se ve entera en la caja 3:2, sin recortar (Task 2).

---

### Task 1: Esqueleto de dos columnas y música arriba

**Files:**
- Modify: `index.html`
- Modify: `assets/main.js`

**Interfaces:**
- Produces (marcado que las tareas siguientes rellenan; ids exactos):
  - Columna izquierda `<div class="col">`: `section.music` (la de hoy, tal cual: `#np-…`, `#top-list`, `#heat-box`), después `<section class="pad" id="agenda" aria-labelledby="agenda-t">` y `<section class="pad" id="uso" aria-labelledby="uso-t">`.
  - Columna derecha `<div class="col">`: `<section class="pad" id="fotos" aria-labelledby="fotos-t" hidden>`, `section.films` (la de hoy, con `#posters`), `<section class="pad" id="estanteria" aria-labelledby="estanteria-t">`.
  - Cabecera común de sección: `<div class="sh"><h2 id="…-t">Título</h2>[enlace o dato a la derecha]</div>`, con `h2` en Instrument Serif 1.75rem (`.sh h2`), como en la maqueta.

- [ ] **Step 1: Crear la rama**

Run: `git switch -c pagina-unica`
Expected: `Switched to a new branch 'pagina-unica'`

- [ ] **Step 2: Reestructurar `index.html`**

- Quitar `nav#subs` y su CSS (`.sub…`), el `<link rel="expect" href="#subs" blocking="render">` y el `<script>` en línea de view transitions que usa `#subs` (todo el bloque `pageswap`/`pagereveal`).
- `.act` pasa a tener dos hijos `.col` (`display:flex;flex-direction:column;gap:1px;background:var(--ink)`); cada `section` hija con `background:var(--paper)` y `.col>section:last-child{flex:1}` (evita el hueco negro bajo la columna más corta).
- Orden y ids exactamente como en Interfaces. Las secciones `#agenda`, `#uso` y `#estanteria` quedan con su `.sh` y vacías; `#fotos` con su `.sh` y `hidden`.
- Pelis: cabecera `.sh` con «Últimas pelis» + enlace «Todo en Letterboxd»; `#posters` con 12 esqueletos; rejilla fija `repeat(6,minmax(0,1fr))`, `gap:8px`, estrellas `.6875rem`; en `max-width:43.75em`, 4 columnas.
- Música: el mapa de escuchas conserva las 53 semanas a todo el ancho de la columna, debajo del top (no lado a lado como en la maqueta).
- `og:description` y `description`: «Carlos: lo que suena, lo que pasa en Zaragoza, fotos, pelis, libros y cosillas que uso.»

- [ ] **Step 3: Pelis fijas en `assets/main.js`**

Borrar `fitPosters`, `refit`, `fitting` y el `ResizeObserver` que los llama (ya no se igualan a la altura de la música). En el feed de Letterboxd, `.slice(0, 12)` en lugar de `.slice(0, 40)` y `sizes: 'auto, (min-width: 47.5em) 90px, 23vw'`.

- [ ] **Step 4: CSP y tests**

Run: `node developer/csp.js && node --test "developer/*.test.js"`
Expected: todos `ok`, 0 `fail`.

- [ ] **Step 5: Comprobación visual**

Servir con la configuración `static` de `.claude/launch.json` (`python -m http.server 8765`) y abrir `http://localhost:8765/`: dos columnas a 1280 px, una a 375 px; música arriba a la izquierda; 12 carteles de pelis a 6 por fila; sin errores en consola; claro y oscuro (`?theme=dark`).

- [ ] **Step 6: Commit**

```bash
git add index.html assets/main.js
git commit -m "feat: portada en dos columnas con la música arriba"
```

---

### Task 2: Fotos

**Files:**
- Create: `fotos/2025-07-01-1.jpg` … `fotos/2025-07-01-8.jpg`, `fotos/mini/2025-07-01-1.jpg` … `-8.jpg`
- Create: `fotos/fotos.json`
- Create: `developer/fotos.py`
- Create: `developer/fotos.test.js`
- Create: `assets/fotos.js`
- Modify: `index.html` (CSS de `#fotos` y `<script defer src="/assets/fotos.js">`)

**Interfaces:**
- Consumes: `section#fotos[hidden]` y su `.sh` (Task 1).
- Produces: `fotos/fotos.json` = array de `{ "archivo": string, "frase": string, "alt": string, "lugar": string, "fecha": "AAAA-MM" }`; `archivo` es el nombre del fichero en `fotos/`, y su miniatura está en `fotos/mini/<archivo>` (por convención, sin campo propio).

- [ ] **Step 1: Copiar las fotos tal cual**

Copiar `C:\Users\carmo\AppData\Local\Temp\claude\87777cf97c5a5b2e\8498b2b5-d43a-4138-8b1c-9666f51500fe\images\N.jpg` → `fotos/2025-07-01-N.jpg` (N = 1…8) **sin recomprimir**: ya miden 2000 px en el lado largo y no llevan EXIF (comprobado). Es una desviación consciente del spec («WebP ~85»): servir el JPEG original da más calidad y pesa 300–500 KB, y solo se descarga la foto activa.

- [ ] **Step 2: Escribir `developer/fotos.test.js` (falla)**

```js
// node --test developer/fotos.test.js
test('fotos.json: cada entrada tiene sus campos', () => { /* claves exactas: archivo, frase, alt, lugar, fecha; alt no vacío; fecha /^\d{4}-\d{2}$/; frase y lugar string (pueden ir vacíos) */ });
test('fotos.json: cada foto y su miniatura existen', () => { /* fs.existsSync(`fotos/${archivo}`) y `fotos/mini/${archivo}` */ });
test('miniaturas de 15 KB como mucho', () => { /* fs.statSync(mini).size <= 15000 */ });
test('sin nombres repetidos', () => { /* new Set(archivos).size === length */ });
```

Run: `node --test developer/fotos.test.js` → Expected: FAIL (`fotos/fotos.json` no existe).

- [ ] **Step 3: `developer/fotos.py`**

`python developer/fotos.py` genera `fotos/mini/<nombre>.jpg` para cada `fotos/*.jpg` que no tenga miniatura: Pillow, `ImageOps.exif_transpose`, recorte centrado a cuadrado, 120×120, JPEG calidad 80, sin metadatos. Cabecera del fichero: para qué sirve y `pip install pillow` (herramienta local, la web no depende de ella). Ejecutarlo.

- [ ] **Step 4: `fotos/fotos.json`**

8 entradas en el orden 1…8, `fecha: "2025-07"`, `frase: ""` y `lugar: ""` (los pone Carlos), y estos `alt`:

1. «Dos patos criollos caminan por el césped hacia la cámara.»
2. «Un pato criollo delante del tronco de un plátano; otro detrás, al sol.»
3. «Una pata azulón sacude las alas en el agua junto a tres patitos.»
4. «Una bandada de azulones sobre la hierba seca; uno mira a la cámara.»
5. «Una pata azulón nada seguida de tres patitos en fila.»
6. «Un azulón camina con una pata levantada y el pico abierto entre la bandada.»
7. «Una focha corre sobre el agua para despegar, dejando salpicaduras, con cañas y árboles al fondo.»
8. «Una focha despega sobre el agua verde junto a un neumático flotante.»

Run: `node --test developer/fotos.test.js` → Expected: PASS.

- [ ] **Step 5: `assets/fotos.js`**

Script clásico con `defer`, en un IIFE como `main.js`. Lee `/fotos/fotos.json`; si falla o está vacío, `#fotos` sigue `hidden`. Si hay fotos, quita `hidden` y pinta:
- `figure` con caja `aspect-ratio:3/2`, fondo `var(--ph)`, `img` con `object-fit:contain` (las verticales se ven enteras), `alt` de la entrada, `decoding="async"`.
- `p.foto-frase` en Instrument Serif ~1.6rem, oculta si `frase` está vacía.
- Línea en mono con `lugar · mes año` («julio de 2025» con `Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric'})`); sin `lugar`, solo la fecha.
- En la `.sh`, contador `N / total` en mono.
- Fila de miniaturas: un `<button type="button">` por foto con `aria-label` = frase, o el `alt` si no hay frase; `aria-pressed` en la activa, con contorno `2px var(--accent)`; `img` de la miniatura a 40×40 con `loading="lazy"`. Al pulsar, cambia la grande, la frase, la línea y el contador. Al pasar el ratón o enfocar una miniatura, `new Image().src` de su grande (precarga).

- [ ] **Step 6: Tests, comprobación visual y commit**

Run: `node developer/csp.js && node --test "developer/*.test.js"` → Expected: 0 `fail`.
Visual: la foto 1 (vertical) se ve entera; al pulsar miniaturas cambia sin saltar la página; sin frase no queda hueco.

```bash
git add fotos developer/fotos.py developer/fotos.test.js assets/fotos.js index.html
git commit -m "feat: sección de fotos desde fotos/fotos.json"
```

---

### Task 3: Agenda de convoca.la

**Files:**
- Create: `assets/agenda.js`
- Create: `developer/agenda.test.js`
- Modify: `index.html` (CSS de `#agenda`, `<script defer src="/assets/agenda.js">`)

**Interfaces:**
- Consumes: `section#agenda` con su `.sh` (Task 1).
- Produces: `agenda(events: GancioEvent[], now: number /* ms */) → { carteles: Item[], mas: Item[] }`, exportada con `if (typeof module !== 'undefined') module.exports = { agenda }`; en el navegador el mismo fichero hace el `fetch` y pinta.
  - `GancioEvent` (de `GET https://zgz.convoca.la/api/events`): `{ title, slug, start_datetime, end_datetime, multidate?, media: [{ url }], place: { name } }`, fechas en segundos UNIX.
  - `Item = { titulo: string, sitio: string, url: string, img: string|null, dia: number, arriba: string, enCurso: boolean, hoy: boolean, soloMovil: boolean }`.

- [ ] **Step 1: Escribir `developer/agenda.test.js` (falla)**

Fixtures con fechas explícitas, `const s = (iso) => Date.parse(iso) / 1000`:

```js
test('etiqueta en hora de Madrid', () => {
  // start s('2026-12-17T18:30:00Z') → { dia: 17, arriba: 'JUE 19:30' }
});
test('pasada la medianoche en Madrid es el día siguiente', () => {
  // start s('2026-12-17T23:30:00Z'), now Date.parse('2026-12-17T23:10:00Z') → { dia: 18, arriba: 'VIE 00:30', hoy: true }
});
test('evento de varios días ya empezado: HASTA y día de fin', () => {
  // multidate:true, start s('2026-12-14T18:00:00Z'), end s('2026-12-18T22:00:00Z'), now Date.parse('2026-12-16T10:00:00Z')
  // → { enCurso: true, arriba: 'HASTA', dia: 18, hoy: false }
});
test('sin cartel: img null', () => { /* media: [] → img === null */ });
test('url del evento y del cartel', () => {
  // slug 'vermut-solidario' → url 'https://zgz.convoca.la/event/vermut-solidario'
  // media[0].url 'c5f7.jpg' → img 'https://zgz.convoca.la/media/thumb/c5f7.jpg'
});
test('8 carteles; «Y además» con 5–8 solo en móvil y 9–12 siempre', () => {
  // 14 eventos → carteles.length 8; mas.length 8; mas[0..3].soloMovil true; mas[4..7].soloMovil false; carteles todos soloMovil false
});
test('descarta los ya terminados y lista vacía si no hay', () => {
  // end < now → fuera; agenda([], now) → { carteles: [], mas: [] }
});
```

Run: `node --test developer/agenda.test.js` → Expected: FAIL (`Cannot find module '../assets/agenda.js'`).

- [ ] **Step 2: Implementar `agenda()` en `assets/agenda.js`**

Días y horas con `Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })` y `formatToParts` (Node da `vie`, `sáb`: se pasa a mayúsculas sin quitar tildes). `enCurso = multidate && start <= now < end`; `hoy` = misma fecha de Madrid que `now` y no `enCurso`; ordenado por `start_datetime`; `carteles = items.slice(0, 8)`, `mas = [...items.slice(4, 8) con soloMovil, ...items.slice(8, 12)]`. `slug` y `media[0].url` con `encodeURIComponent`.

Run: `node --test developer/agenda.test.js` → Expected: PASS.

- [ ] **Step 3: Pintar la sección**

En el navegador (`typeof document !== 'undefined'`): `.sh` con «Pasa en Zaragoza» + enlace «convoca.la» (`https://zgz.convoca.la/`, pestaña nueva). `fetch('https://zgz.convoca.la/api/events')`, luego `agenda(json, Date.now())`:
- `.wall`: rejilla de 4 columnas (`gap:18px 12px`), 2 en `max-width:43.75em`, donde además se ocultan los carteles 5–8 (`:nth-child(n+5)`). Cada cartel es un `a` al evento, `target="_blank" rel="noopener"`, girado con `--r` fijo por posición (`[-1.5, 1, -0.5, 1.8, 0.8, -1.8, 1.2, -0.8]` grados).
- Imagen `aspect-ratio:3/4`, `object-fit:cover`, borde `1px var(--ink)`, `loading="lazy" decoding="async" width="300" height="400"`. Sin `img`: un `span` del mismo tamaño, fondo `var(--sep)`, con el título en Instrument Serif.
- Etiqueta encima, en la esquina (`top:-9px;left:-5px`): `arriba` en mono 500 .625rem sobre `dia` en Instrument Serif 1.375rem; fondo `var(--ink)` y texto `var(--paper)`; con `enCurso` u `hoy`, fondo `var(--accent)`.
- Debajo: título `.75rem` y sitio en `var(--muted)`.
- `p.more`: «Y además» + cada `mas` como `día-de-la-semana-y-día` en mono + título (enlace); los `soloMovil` solo se ven en `max-width:43.75em`.
- Si el `fetch` falla: un `p` con «La agenda no carga ahora. Está en convoca.la» (enlace en «convoca.la»). Si responde pero no hay carteles: «No hay nada a la vista. Mira en convoca.la». Nunca se oculta la sección.

- [ ] **Step 4: Tests, comprobación visual y commit**

Run: `node developer/csp.js && node --test "developer/*.test.js"` → Expected: 0 `fail`.
Visual: carteles reales con fecha; con la red de convoca.la bloqueada (DevTools → Block request URL), sale la línea de reserva y el resto de la página sigue igual.

```bash
git add assets/agenda.js developer/agenda.test.js index.html
git commit -m "feat: agenda de convoca.la en carteles"
```

---

### Task 4: Estantería dentro de la página

**Files:**
- Create: `estanteria/estanteria.css` (el CSS propio que hoy está en el `<style>` de `estanteria/index.html`: mueble, lomos, pilas, `.ctl`/`.sorts`, `#reading`, `.dlg` y keyframes; sin `.head`/`h1`)
- Modify: `estanteria/estanteria.js`
- Modify: `index.html`
- Modify: `estanteria/index.html` (pasa a redirección)

**Interfaces:**
- Consumes: `section#estanteria` con su `.sh` (Task 1).
- Mantiene los ids que usa `estanteria.js`: `#stats`, `#sorts`, `#reading`, `#fondo`, `#ficha`.

- [ ] **Step 1: Marcado en `index.html`**

En `#estanteria`: `.sh` con «Estantería» y, a la derecha, `#stats` en una sola línea en mono (`8 leídos · 1.611 págs · nota 3,4`: mismos datos que hoy, otro formato). Debajo, `.mueble > .marco > #fondo + .zocalo`; luego una línea `.ctl` pequeña con `#reading` a la izquierda y `#sorts` (Fecha, Autor, Tamaño, Nota, Color) a la derecha. `<dialog id="ficha" class="dlg" closedby="any">` al final del `body`. `<link rel="stylesheet" href="/estanteria/estanteria.css">` y `<script defer src="/estanteria/estanteria.js">`. Pie de sección: «Datos y portadas: Open Library».

- [ ] **Step 2: Más pequeña sin bajar del objetivo táctil**

En `dims()`: `const SCALE_H = 0.72` (declarada junto a las otras constantes) aplicada a la altura del lomo, `ht = Math.round((146 + Math.min(p, 1100) / 1100 * 66 + j) * SCALE_H)`. El ancho **no** se escala: tiene que seguir midiendo ≥ 24 px (WCAG 2.5.8, comentado en el código). En `estanteria.css`: `.hueco` pasa de 236 px a 170 px y `#fondo{min-height}` de 248 px a 182 px. `#stats` pinta la línea única del Step 1 en lugar de los tres bloques.

- [ ] **Step 3: `estanteria/index.html` → redirección que conserva el libro**

Página mínima como `es/index.html` (`noindex`, `canonical` a `https://carmoran.com/#estanteria`, enlace visible), con la CSP de las demás y este script en línea:

```html
<script>location.replace('/#'+(location.hash.slice(1)||'estanteria'))</script>
```

Y como reserva, `<meta http-equiv="refresh" content="0; url=/#estanteria">` (el script va antes y gana).

- [ ] **Step 4: Tests y comprobación visual**

Run: `node developer/csp.js && node --test "developer/*.test.js"` → Expected: 0 `fail`.
Visual: el mueble cabe en la columna derecha y se reorganiza al cambiar el ancho; pulsar un lomo abre la ficha y pone `#slug` en la URL sin mover el scroll; `http://localhost:8765/estanteria/#<slug de un libro>` acaba en `/#<slug>` con la ficha abierta; `/estanteria/` acaba en `/#estanteria`.

- [ ] **Step 5: Commit**

```bash
git add estanteria index.html
git commit -m "feat: la estantería pasa a la portada"
```

---

### Task 5: Cosillas que uso, redirección y README

**Files:**
- Modify: `index.html`
- Modify: `uso/index.html` (pasa a redirección)
- Modify: `README.md`

**Interfaces:**
- Consumes: `section#uso` con su `.sh` (Task 1).

- [ ] **Step 1: Marcado de `#uso`**

`.sh` con «Cosillas que uso». Debajo, `p.uso-intro` en Instrument Serif 1.25rem con el texto exacto `[Frase de Carlos]` y un comentario HTML `<!-- Pendiente: la escribe Carlos (spec, «Pendiente de Carlos» 2) -->`. Luego `.uso`, una rejilla de 2 columnas (1 en `max-width:43.75em`) con «Software» y «Webs guays»: los mismos elementos, enlaces y notas que `uso/index.html`, en el formato compacto de la maqueta (nombre a la izquierda, para qué en mono `.6875rem` a la derecha) con la nota como segunda línea `.75rem` en `var(--muted)`.

- [ ] **Step 2: `uso/index.html` → redirección**

Como `es/index.html`, a `/#uso` (`meta refresh` + `canonical` `https://carmoran.com/#uso` + enlace visible + CSP). Sin scripts en línea.

- [ ] **Step 3: Pie**

En el pie, el mismo texto que ahora; **no** se añade la línea «Sin Google…» (pendiente de Carlos, spec punto 3).

- [ ] **Step 4: README**

Actualizar la portada (secciones nuevas y su orden), que `uso/` y `estanteria/index.html` son redirecciones (la de la estantería conserva `#slug`), y las entradas nuevas: `assets/agenda.js` (convoca.la, Gancio `/api/events`, sin token), `assets/fotos.js`, `fotos/` + `fotos.json` (esquema y cómo añadir una foto: copiar el JPG, `python developer/fotos.py`, entrada en el JSON), `developer/fotos.py`, `developer/agenda.test.js`, `developer/fotos.test.js`, `estanteria/estanteria.css`. Quitar lo de las view transitions entre portada y subpáginas.

- [ ] **Step 5: Tests, comprobación visual y commit**

Run: `node developer/csp.js && node --test "developer/*.test.js"` → Expected: 0 `fail`.
Visual: Cosillas en la columna izquierda con sus enlaces; `/uso/` lleva a `/#uso`; a 375 px nada se sale de ancho (`document.documentElement.scrollWidth === innerWidth`).

```bash
git add index.html uso/index.html README.md
git commit -m "feat: cosillas que uso en la portada y README al día"
```
