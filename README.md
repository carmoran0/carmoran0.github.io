# :trollface: CarlOS ![GitHub last commit](https://img.shields.io/github/last-commit/carmoran0/carmoran0.github.io)
## Estructura del proyecto

La web está en [carmoran.com](https://carmoran.com) (ver `CNAME`). La versión anterior está archivada en `v1/` y la primera en `legacy/`.


Raíz del repositorio

- `index.html` — Página única en dos columnas. Izquierda: música (ListenBrainz y mapa de escuchas), «Agenda de Zaragoza» y «Lo que uso». Derecha: últimas películas (Letterboxd), fotos y estantería. Además, racha y contacto. En móvil las columnas se apilan en ese orden. El marcado y el `<style>` van en el propio fichero.
- `404.html` — Página de error 404. Usa `data/v1.json` para buscar la ruta en `v1/`.
- `CNAME` — Dominio de GitHub Pages.
- `robots.txt` — Solo bloquea `v1/` y `legacy/`. Las páginas actuales llevan `<meta name="robots" content="noindex">`: los buscadores las leen y no las indexan, y los bots de vista previa (X, LinkedIn, Slack) ven la tarjeta.
- `.nojekyll` — GitHub Pages sirve los archivos tal cual, sin pasar por Jekyll.
- `.gitattributes` — HTML siempre con saltos LF (la CSP depende del contenido exacto de los scripts en línea).
- `README.md` — (este archivo) estructura del proyecto.

Directorios principales

- `assets/` — Recursos compartidos por todas las páginas.
	- `main.js` — Lógica de la portada: racha de Duolingo, ListenBrainz (ahora suena, top de artistas y preview de 30 s), carátula (Spotify; si no, iTunes o Cover Art Archive) y acento de color sacado de ella, mapa de escuchas del último año, feed de Letterboxd y pie «Actualizada hace X».
	- `agenda.js` — «Agenda de Zaragoza»: pide los eventos a la API pública de Gancio de convoca.la (`https://zgz.convoca.la/api/events`, sin token) y los pinta como carteles con su fecha en hora de Madrid. Si la API falla o no hay eventos, deja una línea con enlace a convoca.la. La función pura `agenda()` se exporta para los tests.
	- `fotos.js` — Sección «Fotos»: una foto grande con su frase y miniaturas, a partir de `fotos/fotos.json`. Si el JSON no carga o está vacío, la sección sigue oculta.
	- `theme.js` — Botón de modo claro/oscuro. Dos estados: seguir al sistema o fijar el contrario; si se vuelve a lo del sistema, se borra lo guardado.
	- `base.css` — Fuentes, colores (`light-dark()`, siguen a `color-scheme`), marco, iconos (`.ico`: el SVG hace de máscara y toma el color del texto) y transiciones.
	- `fonts/` — Fuentes autoalojadas (IBM Plex Mono, Instrument Serif, Schibsted Grotesk) y su licencia `OFL.txt`. Schibsted es una instancia estática a 400 de la variable (el único peso que se usa) y la cursiva de Instrument Serif solo trae «O» y «S» (para Carl*OS*): si se usa cursiva en otro sitio, hay que regenerarla con más letras (`fontTools.subset`).
	- `logos/` — Iconos de los enlaces de contacto y redes.
	- `favicon.gif`, `og.png` (imagen para compartir), `streakico.svg` (icono de la racha) y `nb-flag.png`.

- `estanteria/` — La estantería vive en la portada; aquí solo quedan sus piezas.
	- `index.html` — Redirección a `/#estanteria`. Conserva el hash (`/estanteria/#slug` → `/#slug`) para que los enlaces antiguos abran la ficha de ese libro; por eso lleva un script en línea con hash en la CSP.
	- `estanteria.js` — Lee `libros.json` y completa lo que falte con Open Library.
	- `estanteria.css` — Estilos de la estantería. Va después de `base.css` y antes del `<style>` de la portada, y acota lo que pisaría a `#estanteria` y `.dlg`.
	- `libros.json` — Libros: título, autor, valoración, reseña, etc.

- `fotos/` — Fotos de la sección «Fotos».
	- `fotos.json` — Lista de entradas `{archivo, frase, alt, lugar, fecha}`. `frase`, `lugar` y `fecha` (`AAAA-MM`) son opcionales y pueden ir vacíos; `alt` describe la foto.
	- `mini/` — Miniaturas de 120×120, generadas con `developer/fotos.py`.
	- Para añadir una foto: copiar el JPG a `fotos/`, ejecutar `python developer/fotos.py` y añadir su entrada a `fotos.json`.

- `uso/` — `index.html` es solo una redirección a `/#uso`; «Lo que uso» está en la portada.

- `data/` — Datos de la web, la mayoría generados por las Actions.
	- `scrobbles.json` — Escuchas por día del último año, para el mapa de escuchas.
	- `letterboxd.xml` — Copia local del RSS de Letterboxd.
	- `v1.json` — Lista de ficheros de `v1/`. Si cambia `v1/`, hay que regenerarla.

- `developer/` — Scripts de mantenimiento.
	- `update-scrobbles.js` — Cuenta las escuchas por día (hora de Madrid) con la API pública de ListenBrainz (sin token) y guarda `data/scrobbles.json`, hasta ayer (hoy aún no ha acabado). Solo pide los días que faltan y los últimos 30; los días anteriores a lo que tiene ListenBrainz conservan el valor guardado.
	- `fotos.py` — Herramienta local (Python + Pillow, `pip install pillow`): crea en `fotos/mini/` las miniaturas de 120×120 que falten. La web no depende de ella.
	- `fotos.test.js`, `agenda.test.js` — `fotos.test.js` comprueba `fotos.json` (campos, que cada foto y su miniatura existan, miniaturas de 15 KB como mucho, sin nombres repetidos). `agenda.test.js` comprueba `agenda()`: hora de Madrid, medianoche, eventos de varios días, sin cartel, sin fecha de fin y lista vacía.
	- `main.test.js` — Comprueba que el resultado de iTunes es la misma canción y no otra del mismo artista.
	- `update-scrobbles.test.js` — Comprueba la medianoche de Madrid en los cambios de hora y que cada escucha cae en su día.
	- `csp.js` — La CSP va en una `<meta>` de cada página y permite los `<script>` en línea por su hash. **Si se toca un script en línea (o las speculation rules), hay que ejecutar `node developer/csp.js`**; si no, el navegador lo bloquea.
	- `csp.test.js` — Falla si alguna CSP no está al día.
	- Todos los tests: `node --test "developer/*.test.js"`.

- `.github/workflows/` — Automatizaciones.
	- `update-scrobbles.yml` — Diaria, después de medianoche en Madrid.
	- `update-letterboxd.yml` — Diaria: descarga el RSS de Letterboxd.
	- Las dos hacen el commit con `git` a mano, sin Actions de terceros, y hacen `pull --rebase` antes de empujar. El cron va en minutos raros: a las horas en punto GitHub va saturado y las retrasa horas.

- `en/`, `es/` — Redirecciones a `/` de las URLs antiguas. Las redirecciones llevan `noindex`. `uso/` y `estanteria/` no llevan `canonical` (junto a `noindex` manda señales contradictorias); `en/` y `es/` sí lo conservan.

- `v1/` — Versión anterior de la web, archivada. Tiene sus propios `css/`, `js/` e `images/`.

- `legacy/` — Versión muy antigua, archivada. Ver `legacy/README.md`.



Notas rápidas

- Los scripts de `assets/` se cargan con `defer` en cada página.
- Cada página (portada y 404; las redirecciones no) lleva speculation rules: Chrome y Edge precargan el HTML de los enlaces internos al pasar el ratón (prefetch, no prerender: no se ejecuta nada ni cuenta visitas). `v1/` y `legacy/` quedan fuera.
- La ficha de la Estantería es un `<dialog>` modal: el navegador se encarga del foco, de Esc y de dejar inerte lo de detrás.
- Los commits de las Actions llevan «(autogenerado)» en el mensaje y los firma `github-actions[bot]`. El pie de la portada pide a GitHub solo los de `carmoran0` para mostrar el último cambio hecho a mano.
- La analítica es Umami, cargada en la portada y el 404. Solo cuenta en `carmoran.com` (`data-domains`), así las pruebas en local no ensucian las estadísticas.
- Para desarrollo local, servir con un servidor estático (por ejemplo `npx serve`). Las rutas absolutas como `/assets/…` no funcionan abriendo `index.html` directamente.
