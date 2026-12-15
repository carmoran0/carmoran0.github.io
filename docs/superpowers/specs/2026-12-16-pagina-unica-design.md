# Página única con agenda y fotos

Fecha: 2026-12-16 · Maqueta de referencia: [2026-12-16-pagina-unica-maqueta.html](2026-12-16-pagina-unica-maqueta.html) (abrirla con un servidor estático; carga fuentes de carmoran.com e imágenes de convoca.la y Letterboxd).

## Por qué

La portada actual se ve demasiado genérica. Carlos quiere que transmita lo que le define: **conciencia social (lucha de clases), software libre y lo friki que es**. v1 estaba demasiado cargada; la actual se queda en lo contrario. Se busca el punto medio: más personalidad sin volver al ruido.

Lo friki ya existe (Cosillas que uso: GrapheneOS, LibreWolf, Bazzite, piratería…) pero está escondido a un clic. Lo político no aparece. Carlos no quiere escribir un blog (no le gusta escribir), pero sí hace fotografía y quiere contar ideas con fotos.

## Objetivos

- Todo en **una sola página** que se recorre con scroll: lo que antes eran subpáginas pasa a ser sección.
- **Agenda combativa**: eventos de [zgz.convoca.la](https://zgz.convoca.la/) automáticamente, mostrados como **carteles con su fecha**.
- **Fotos**: una foto grande con una frase de Carlos (la idea que transmite), más miniaturas para cambiar de foto. Sustituye al blog.
- Mantener lo que ya funciona: ListenBrainz, mapa de escuchas, Letterboxd, estantería, racha, tema claro/oscuro, acento sacado de la portada del disco.

## No objetivos

- Blog o textos largos.
- Filtrar los eventos de convoca.la: el sitio entero ya es la agenda de centros sociales y asociaciones vecinales (solo hay ~17 eventos futuros; un filtro por palabras clave deja ~5 y mete falsos positivos como «Jornadas de Tenis de Mesa»).
- Índice de secciones fijo arriba (se probó; con dos columnas la página es lo bastante corta).

## Anti-objetivos (fracaso aunque funcione)

- Que vuelva a parecer v1: ruido, gifs, todo apretado.
- Que los carteles se coman la página: van contenidos en su columna y su rejilla.
- Que suene a panfleto. Lo político sale de la agenda, los libros y las cosillas, no de un cartel.

## Enfoques considerados

**Estructura**
1. Portada + subpáginas (como ahora). Descartado: lo friki sigue a un clic.
2. Página única en una columna con índice. Probado en maqueta; Carlos la vio demasiado larga.
3. **Página única en dos columnas** (como `.act` de la portada actual). **Elegido**: compacta, misma estética.

**Agenda**
1. Lista dentro de la rejilla. Poca personalidad.
2. Semana en 7 columnas. Ordenada, pero no gustó tanto.
3. **Carteles reales de cada evento con la fecha encima. Elegido** por Carlos.

**De dónde sale la agenda** (decisión del diseñador)
- **Fetch en el navegador desde `main.js`**, igual que ListenBrainz: la API de Gancio devuelve `Access-Control-Allow-Origin: *`. Siempre al día, nada que mantener. Elegido.
- Action diaria que guarda `data/convoca.json` (como Letterboxd). Descartado: más piezas para un dato que cambia a diario.

## Diseño

### Disposición (escritorio)

Arriba, sin cambios: barra (pronombres, racha, ◐), «CarlOS», rejilla de 10 enlaces.

Debajo, dos columnas separadas por una línea de 1 px (`.act` actual, `repeat(auto-fit,minmax(min(380px,100%),1fr))`):

| Izquierda | Derecha |
|---|---|
| **Música**: suena ahora + top 5 + mapa de escuchas | **Fotos**: foto grande + frase + miniaturas |
| **Pasa en Zaragoza**: 8 carteles + línea «Y además» | **Últimas pelis**: 12 carteles, 6 por fila, más pequeños que ahora |
| **Cosillas que uso**: frase de entrada + Software / Webs guays | **Estantería**: el mueble actual, más pequeño |

Pie: «Desde agosto de 2024», «Actualizada hace X», versiones anteriores v0 · v1.

La última sección de cada columna se estira (`flex:1`) para que no quede hueco negro bajo la columna más corta.

En móvil las columnas se apilan en el orden de la tabla (izquierda primero).

### Música

Igual que ahora (ahora suena, preview de 30 s, top 5 semanal, mapa de escuchas). Solo cambia de sitio: arriba a la izquierda.

*Decisión del diseñador*: la maqueta pone el top y el mapa lado a lado con 26 semanas. Al construir, el mapa conserva el **año completo (53 semanas) a lo ancho de la columna, debajo del top**, como ahora. Partido por la mitad, las celdas quedarían de ~4 px.

### Pasa en Zaragoza (agenda)

- Fuente: `GET https://zgz.convoca.la/api/events` (Gancio). Devuelve los eventos futuros y los que están en curso, ordenados por inicio. Campos usados: `title`, `slug`, `start_datetime`/`end_datetime` (Unix, segundos), `multidate`, `media[0].url`, `place.name`.
- Cartel: `https://zgz.convoca.la/media/thumb/<media[0].url>` (unos 100 KB). Enlace del cartel: `https://zgz.convoca.la/event/<slug>`, en pestaña nueva.
- Se muestran los **8 primeros** como carteles en una rejilla de 4 por fila, cada uno girado entre −2° y +2° (rotación fija por posición, no aleatoria en cada carga). Los siguientes van en una línea de texto «Y además» con día + título, como mucho 3–4.
- Etiqueta de fecha encima de cada cartel, en la esquina superior izquierda: número de día grande (Instrument Serif) y debajo, en mono, día de la semana + hora (`JUE 19:30`), con fondo `--ink`. Fechas en hora de Madrid (`Europe/Madrid`).
- Eventos en curso de varios días (`multidate` y empezados): etiqueta `HASTA` + día de fin, con fondo `--accent`. Los de hoy, también en `--accent`.
- Evento sin cartel (pasa: la «Asamblea Zaragoza No se Vende» no tiene): una tarjeta del mismo tamaño con el título en serif sobre `--sep`.
- Bajo el título del evento, el sitio en `--muted`.
- Los carteles pesan ~100 KB cada uno: `loading="lazy"`, `decoding="async"` y `width`/`height` para que la página no salte.
- Cabecera de la sección: «Pasa en Zaragoza» + enlace «convoca.la».
- Si la API falla o no hay eventos: la sección muestra una línea con el enlace a convoca.la (no desaparece).
- Todo lo que llega de la API pasa por `safe()` antes de ir a `href`/`src`, y se mete con `textContent`, nunca con `innerHTML`.
- Móvil: 2 carteles por fila. *Decisión del diseñador*: en pantallas estrechas solo 4 carteles; el resto pasa a «Y además».

### Fotos

- Una foto grande (3:2), debajo la frase en Instrument Serif (~1.6rem), una línea pequeña en mono con lugar · mes, y una fila de miniaturas (la activa con contorno `--accent`). Al pulsar una miniatura cambia la foto grande y su frase. Contador «3 / 12» en la cabecera.
- Accesible: cada miniatura es un `<button>` con `aria-label` = la frase; la foto grande lleva `alt` (descripción) aparte de la frase.
- **Origen: archivos en el repo + JSON** (decidido por Carlos; se descartó Pixelfed porque reduce a 1920×1080 / 1080×1350 y recomprime a calidad 80).
  - Carpeta `fotos/`, con `fotos/fotos.json`: un array, de la más reciente a la más antigua, de objetos `{ "archivo", "frase", "alt", "lugar", "fecha" }` (`fecha` en `AAAA-MM`). Mismo estilo que `estanteria/libros.json`.
  - Foto grande: WebP de unos 2000 px en el lado largo, calidad alta (~85). Solo se descarga la que está activa; la siguiente se puede precargar al pasar el ratón por su miniatura.
  - Miniaturas: un archivo aparte por foto, de unos 120 px y ≤ 15 KB, para no bajar todas las grandes. *Queda para quien lo construya* cómo se generan (un script en `developer/` sin dependencias nuevas, o exportarlas a mano), siempre que añadir una foto siga siendo: soltar el archivo + una entrada en el JSON (+ la miniatura, si es a mano).
  - Las fotos se sirven con `width`/`height` para que la página no salte.
- Mientras `fotos.json` esté vacío, la sección no se muestra y Últimas pelis sube al principio de la columna derecha.

### Últimas pelis

Del `data/letterboxd.xml` (ya tiene 50 entradas): **12** carteles, 6 por fila, estrellas debajo. En móvil, 4 por fila.

### Estantería

- Se integra `estanteria/estanteria.js` en la página (con los mismos ids: `fondo`, `sorts`, `reading`, `stats`, `ficha`) y su `<dialog>` de ficha.
- Más pequeña que ahora: la maqueta la reduce al 72 %. Las medidas del mueble van en px a propósito (son un dibujo): hay que escalarlas en el CSS (alto del hueco 236 px → unos 170 px, lomos, letras).
- Cabecera de la sección: «Estantería» + resumen en mono («8 leídos · 1.611 págs»), sustituyendo al bloque grande de estadísticas.
- *Decisión del diseñador*: se conservan los botones de ordenar en una sola línea pequeña bajo el mueble, junto a «Leyendo ahora». La maqueta no los muestra, pero quitarlos sería perder algo que ya funciona.

### Cosillas que uso

- Frase de entrada en serif. Ahora mismo es un hueco: **la escribe Carlos**. La propuesta de la maqueta, «Cómo pagarle lo mínimo al capital sin perderme nada», es solo un ejemplo.
- Dos sublistas lado a lado (una debajo de otra en móvil): Software y Webs guays, con nombre a la izquierda y para qué a la derecha en mono.
- Se conservan los enlaces que ya tiene `uso/index.html` (11) y las notas cortas («Chromium si toca», «Con cs.rin.ru»…) como segunda línea pequeña. La maqueta las quitó por espacio; si alargan demasiado la columna, se pueden quitar.

### Lo que desaparece o se mueve

- `#subs` (enlaces a Cosillas y Estantería) y el script en línea de view transitions de `index.html` que depende de él, y el `<link rel="expect" href="#subs" blocking="render">`.
- `uso/index.html` y `estanteria/index.html` pasan a ser redirecciones a `/#uso` y `/#estanteria`, como `es/` y `en/` (`meta refresh` + `canonical` + enlace visible). `estanteria/libros.json` y `estanteria.js` se quedan donde están.

## Restricciones del proyecto

- CSP en `<meta>` con hashes de los scripts en línea: si cambia un script en línea o las speculation rules, ejecutar `node developer/csp.js`. Tests: `node --test "developer/*.test.js"`.
- HTML con saltos LF (`.gitattributes`).
- Colores con `light-dark()` de `base.css`: todo debe verse en claro y en oscuro. La etiqueta de fecha usa `--ink`/`--paper`, que se invierten solos.
- `--accent` cambia con la portada del disco que suena; la agenda y las fotos lo heredan.
- Fuentes propias en `assets/fonts/`. La cursiva de Instrument Serif solo tiene «O» y «S»: no usar cursiva en otra parte sin regenerarla.
- Umami, `noindex` y speculation rules se quedan como están.
- Actualizar el README (estructura, que `uso/` y `estanteria/` ahora son redirecciones, la fuente de convoca.la) y la `og:description`.
- Según la costumbre del repo: trabajar en una rama aparte y hacer el merge a `main` cuando esté probado. Commits sin `Co-Authored-By`.

## Pendiente de Carlos

1. ~~De dónde salen las fotos~~ → decidido: repo + JSON (ver Fotos). Faltan las fotos en sí y sus frases.
2. **La frase de entrada de Cosillas que uso.**
3. **La línea del pie sobre privacidad** («Sin Google…»): Umami cuenta visitas sin cookies. O se explica así o se quita.
4. La agenda deja claro que Carlos vive en Zaragoza. Antes se quitaron datos personales del repo (commit `6a6cb0f`), así que hay que confirmarlo.
5. Este documento y la maqueta están en `docs/`, que GitHub Pages también publica en carmoran.com/docs/…. Antes de hacer push, decidir si se quedan ahí o salen del repo.

## Para quien lo construya

- Orden interno de `main.js`, nombres de clases y cómo se reparte el CSS entre `base.css` y el `<style>` de la página.
- Estados de carga (esqueletos como los de la portada actual).
- Ajuste fino de tamaños en móvil.
